// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import type { FuocoCorreggibile } from "@catasto/shared";
import { renderWithProviders } from "../../../test/render";
import { ricordaCollegato } from "../collegato";
import ModificaFuoco from "./ModificaFuoco";

const DATI: FuocoCorreggibile = {
  id: 42,
  nome: "GIOVA5NI TONIO",
  valori: { nome: "GIOVA5NI TONIO", volume: 64, foglio: 12, fortune: 100, deduzioni: 40, imponibile: 60, mestiere: 1, "parente.3.eta": null, "parente.3.sesso": 1 },
  membri: [3],
  liste: { mestiere: [{ id: 1, label: "Lanaiolo" }, { id: 2, label: "Speziale" }], "parente.sesso": [{ id: 1, label: "M" }] },
  storico: [],
};

const json = (corpo: unknown, status = 200) =>
  new Response(JSON.stringify(corpo), { status, headers: { "Content-Type": "application/json" } });

let rispostaPatch: () => Response;
const server = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
  if (String(input).endsWith("/sessione")) return json({ data: { id: 1, nome: "Ada" } });
  return init?.method === "PATCH" ? rispostaPatch() : json({ data: DATI });
});
const corpoPatch = () => JSON.parse(String(server.mock.calls.find(([, init]) => init?.method === "PATCH")?.[1]?.body));

const apri = async (segnalazione?: { id: number; campo: string; valore_proposto: string }) => {
  renderWithProviders(
    <ModificaFuoco idFuoco={42} segnalazione={segnalazione} className="">
      Modifica i dati
    </ModificaFuoco>,
  );
  fireEvent.click(await screen.findByRole("button", { name: "Modifica i dati" }));
  await screen.findByLabelText("Motivo o fonte (obbligatorio)", {}, { timeout: 5000 });
};
const scrivi = (label: string, value: string) => fireEvent.change(screen.getByLabelText(label), { target: { value } });

describe("ModificaFuoco", () => {
  beforeEach(() => {
    server.mockClear();
    rispostaPatch = () => json({ data: DATI });
    vi.stubGlobal("fetch", server);
    ricordaCollegato(true);
  });

  it("chi non è della redazione non vede il pulsante e non interroga il server", () => {
    ricordaCollegato(false);
    renderWithProviders(<ModificaFuoco idFuoco={42} className="">Modifica i dati</ModificaFuoco>);
    expect(screen.queryByRole("button")).toBeNull();
    expect(server).not.toHaveBeenCalled();
  });

  it("manda solo ciò che è cambiato, con il valore di partenza, e si chiude", async () => {
    await apri();
    const salva = screen.getByRole("button", { name: /Salva/ });
    scrivi("Mestiere", "2");
    expect(salva).toHaveProperty("disabled", true);
    scrivi("Motivo o fonte (obbligatorio)", "Carta 12r");
    const membro = within(screen.getByRole("group", { name: "Membro 3" }));
    fireEvent.change(membro.getByLabelText("Età"), { target: { value: "7" } });
    fireEvent.click(salva);
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(corpoPatch()).toEqual({
      motivo: "Carta 12r",
      id_segnalazione: null,
      modifiche: [
        { campo: "mestiere", prima: 1, dopo: 2 },
        { campo: "parente.3.eta", prima: null, dopo: 7 },
      ],
    });
  });

  it("di volume e foglio si scrive solo il numero, la sigla è fissa", async () => {
    await apri();
    expect(screen.getByText("v.")).toBeTruthy();
    expect(screen.getByText("c.")).toBeTruthy();
    scrivi("Foglio (carta)", "c. 13v");
    expect(screen.getByLabelText("Foglio (carta)")).toHaveProperty("value", "13");
    scrivi("Motivo o fonte (obbligatorio)", "x");
    fireEvent.click(screen.getByRole("button", { name: "Salva la modifica" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(corpoPatch().modifiche).toEqual([{ campo: "foglio", prima: 12, dopo: 13 }]);
  });

  it.each([
    ["c. 13", "13"],
    ["13v", "12"],
  ])("una proposta %j di foglio parte da %s", async (valore_proposto, atteso) => {
    await apri({ id: 9, campo: "foglio", valore_proposto });
    expect(screen.getByLabelText("Foglio (carta)")).toHaveProperty("value", atteso);
  });

  it("l'imponibile segue fortune e deduzioni", async () => {
    await apri();
    scrivi("Fortune", "150");
    expect(screen.getByLabelText("Imponibile")).toHaveProperty("value", "110");
  });

  it("da una segnalazione parte con il valore proposto e la cita", async () => {
    await apri({ id: 9, campo: "nome", valore_proposto: "GIOVANNI TONIO" });
    expect(screen.getByLabelText("Nome fuoco")).toHaveProperty("value", "GIOVANNI TONIO");
    fireEvent.click(screen.getByRole("button", { name: "Salva la modifica" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(corpoPatch()).toMatchObject({
      motivo: "Segnalazione #9",
      id_segnalazione: 9,
      modifiche: [{ campo: "nome", prima: "GIOVA5NI TONIO", dopo: "GIOVANNI TONIO" }],
    });
  });

  it("se il dato è cambiato nel frattempo lo dice e tiene ciò che si è scritto", async () => {
    rispostaPatch = () => json({ error: "Nome: nel frattempo il valore è cambiato." }, 409);
    await apri();
    scrivi("Nome fuoco", "ALTRO");
    scrivi("Motivo o fonte (obbligatorio)", "x");
    fireEvent.click(screen.getByRole("button", { name: "Salva la modifica" }));
    expect((await screen.findByRole("alert")).textContent).toContain("nel frattempo");
    expect(screen.getByLabelText("Nome fuoco")).toHaveProperty("value", "ALTRO");
  });
});
