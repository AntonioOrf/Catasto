// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, screen, waitFor } from "@testing-library/react";
import type { SegnalazioneDettaglio, SegnalazioneRiga } from "@catasto/shared";
import { renderWithProviders } from "../../test/render";
import AdminPage from "../../pages/AdminPage";

const riga = (id: number, extra: Partial<SegnalazioneRiga> = {}): SegnalazioneRiga => ({
  id,
  id_fuoco: null,
  nome_fuoco: null,
  id_registrazione: null,
  nome_luogo: null,
  tipo: "altro",
  campo: null,
  valore_attuale: null,
  valore_proposto: null,
  note: `nota ${id}`,
  email: null,
  stato: "nuova",
  created_at: "2026-12-01T10:00:00.000Z",
  copie: 0,
  ...extra,
});

/** Server finto: tiene lo stato, così il pannello si prova da fuori. */
let collegato: boolean;
let righe: SegnalazioneRiga[];
let patch: { id: number; corpo: Record<string, unknown> }[];
let rispostaPatch: { status: number; error?: string };

const json = (corpo: unknown, status = 200) =>
  new Response(JSON.stringify(corpo), { status, headers: { "Content-Type": "application/json" } });

const server = async (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
  const url = new URL(String(input), "http://localhost");
  const metodo = init?.method ?? "GET";
  if (url.pathname.endsWith("/sessione")) {
    if (metodo === "POST") {
      collegato = JSON.parse(String(init?.body)).token === "buono";
      return collegato ? json({ data: { id: 1, nome: "Ada" } }) : json({ error: "Token non valido o revocato" }, 401);
    }
    if (metodo === "DELETE") collegato = false;
    return collegato ? json({ data: { id: 1, nome: "Ada" } }) : json({ error: "Accesso richiesto" }, 401);
  }
  if (!collegato) return json({ error: "Accesso richiesto" }, 401);
  const id = Number(url.pathname.split("/")[4]);
  if (metodo === "PATCH") {
    const corpo = JSON.parse(String(init?.body));
    patch.push({ id, corpo });
    if (rispostaPatch.status !== 200) return json({ error: rispostaPatch.error }, rispostaPatch.status);
    righe = righe.filter((r) => r.id !== id && !(corpo.chiudi_copie && r.copie > 0));
    return json({ data: {} });
  }
  if (id) {
    const s = righe.find((r) => r.id === id)!;
    const dettaglio: SegnalazioneDettaglio = {
      ...s,
      nota_interna: null,
      decisa_at: null,
      fuoco: null,
      posizione_attuale: null,
      codice_archivio_proposta: null,
      copie: s.copie ? righe.filter((r) => r.copie > 0 && r.id !== id) : [],
      decisioni: [],
    };
    return json({ data: dettaglio });
  }
  return json({
    data: righe,
    conteggi: { nuova: righe.length, in_esame: 0, accettata: 0, respinta: 0 },
    pagination: { total: righe.length, page: 1, limit: 50, totalPages: 1 },
  });
};

const premi = (nome: string | RegExp) => fireEvent.click(screen.getByRole("button", { name: nome }));

describe("pannello della redazione", () => {
  beforeEach(() => {
    collegato = true;
    righe = [riga(1), riga(2), riga(3)];
    patch = [];
    rispostaPatch = { status: 200 };
    vi.stubGlobal("fetch", vi.fn(server));
  });

  it("chiede il token, rifiuta quello sbagliato e con quello giusto mostra le segnalazioni", async () => {
    collegato = false;
    renderWithProviders(<AdminPage />);
    const token = await screen.findByLabelText("Token personale");
    fireEvent.change(token, { target: { value: "sbagliato" } });
    premi("Accedi");
    expect((await screen.findByRole("alert")).textContent).toBe("Token non valido o revocato");
    fireEvent.change(token, { target: { value: "buono" } });
    premi("Accedi");
    expect(await screen.findByText("nota 1")).toBeTruthy();
  });

  it("dopo una decisione apre la segnalazione successiva", async () => {
    renderWithProviders(<AdminPage />);
    fireEvent.click(await screen.findByText("nota 2"));
    await screen.findByText(/#2 ·/);
    fireEvent.change(screen.getByLabelText("Nota interna"), { target: { value: "ok" } });
    premi("Accetta");
    await screen.findByText(/#3 ·/);
    expect(patch).toEqual([{ id: 2, corpo: { stato: "accettata", stato_atteso: "nuova", nota_interna: "ok" } }]);
  });

  it("chiude insieme le copie e passa alla prima diversa", async () => {
    righe = [riga(1, { copie: 1 }), riga(2, { copie: 1 }), riga(3)];
    renderWithProviders(<AdminPage />);
    fireEvent.click(await screen.findByText("nota 1"));
    await screen.findByLabelText("Respingi insieme l'altra segnalazione uguale");
    premi("Respingi");
    await screen.findByText(/#3 ·/);
    expect(patch[0].corpo).toEqual({ stato: "respinta", stato_atteso: "nuova", chiudi_copie: true });
  });

  it("se un altro ha già deciso resta sulla segnalazione e lo dice", async () => {
    rispostaPatch = { status: 409, error: "Nel frattempo è passata a «respinta»." };
    renderWithProviders(<AdminPage />);
    fireEvent.click(await screen.findByText("nota 1"));
    await screen.findByText(/#1 ·/);
    premi("Accetta");
    expect((await screen.findByRole("alert")).textContent).toContain("Nel frattempo");
    expect(screen.getByText(/#1 ·/)).toBeTruthy();
  });

  it("se l'accesso è revocato mentre si lavora torna alla pagina di accesso", async () => {
    renderWithProviders(<AdminPage />);
    fireEvent.click(await screen.findByText("nota 1"));
    await screen.findByText(/#1 ·/);
    collegato = false;
    premi("Accetta");
    await waitFor(() => expect(screen.getByLabelText("Token personale")).toBeTruthy());
  });
});
