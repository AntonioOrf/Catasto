// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, screen } from "@testing-library/react";
import type { Fuoco, Parenti } from "@catasto/shared";
import { renderWithProviders } from "../../../test/render";

const mutate = vi.hoisted(() => vi.fn());
vi.mock("../api/create-segnalazione", () => ({
  useCreateSegnalazione: () => ({ mutate, reset: vi.fn(), isSuccess: false, isError: false, isPending: false, error: null }),
}));
const comprimi = vi.hoisted(() => vi.fn());
vi.mock("../lib/comprimi-immagine", async (originale) => ({ ...(await originale<object>()), comprimiImmagine: comprimi }));

const { ImmagineNonValida } = await import("../lib/comprimi-immagine");
const { default: SegnalazioneModal } = await import("./SegnalazioneModal");

const FUOCO = { id: 42, nome: "NUTO NARDO", casa: "Casa propria" } as Fuoco;
const PARENTI: Parenti[] = [
  { n: 1, eta: 45, parentela_desc: "Capofamiglia", sesso: "M", stato_civile: "Sposato", particolarita: "" },
  { n: 3, eta: 7, parentela_desc: "Figlia", sesso: "F", stato_civile: "", particolarita: "" },
];

const scrivi = (label: RegExp, value: string) => fireEvent.change(screen.getByLabelText(label), { target: { value } });
const invia = () => fireEvent.click(screen.getByRole("button", { name: "Invia segnalazione" }));

describe("SegnalazioneModal", () => {
  beforeEach(() => {
    mutate.mockClear();
    vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify(PARENTI), { headers: { "Content-Type": "application/json" } })));
    renderWithProviders(<SegnalazioneModal isOpen onClose={vi.fn()} row={FUOCO} />);
    scrivi(/Email/, "ada@example.org");
  });

  it("segnala il dato di un membro della famiglia, con il valore di adesso", async () => {
    fireEvent.change(await screen.findByLabelText("A chi si riferisce"), { target: { value: "3" } });
    scrivi(/Valore corretto/, "9");
    invia();
    expect(mutate).toHaveBeenCalledWith(
      expect.objectContaining({ id_fuoco: 42, campo: "parente.3.eta", valore_attuale: "7", valore_proposto: "9", email: "ada@example.org" }),
    );
  });

  it("segnala un membro che manca: vale il numero dei componenti", async () => {
    await screen.findByLabelText("A chi si riferisce");
    scrivi(/Campo errato/, "componenti");
    scrivi(/Valore corretto/, "Manca la moglie");
    invia();
    expect(mutate).toHaveBeenCalledWith(expect.objectContaining({ campo: "componenti", valore_attuale: "2" }));
  });

  it("di volume e foglio si propone solo il numero, con la sigla già scritta", () => {
    scrivi(/Valore corretto/, "carta 13v");
    scrivi(/Campo errato/, "foglio");
    expect(screen.getByLabelText(/Valore corretto/)).toHaveProperty("value", "13");
    expect(screen.getByText("c.")).toBeTruthy();
    scrivi(/Valore corretto/, "c. 14r");
    invia();
    expect(mutate).toHaveBeenCalledWith(expect.objectContaining({ campo: "foglio", valore_proposto: "14" }));
  });

  it("allega l'immagine compressa, e si può togliere", async () => {
    comprimi.mockResolvedValue("data:image/jpeg;base64,QUJD");
    const allega = async () => {
      fireEvent.change(screen.getByLabelText(/Immagine/), { target: { files: [new File(["x"], "carta.png", { type: "image/png" })] } });
      await screen.findByRole("img", { name: "Anteprima dell'immagine allegata" });
    };
    scrivi(/Valore corretto/, "NUTO DI NARDO");
    await allega();
    invia();
    expect(mutate).toHaveBeenLastCalledWith(expect.objectContaining({ immagine: "QUJD" }));
    fireEvent.click(screen.getByRole("button", { name: "Togli l'immagine" }));
    invia();
    expect(mutate).toHaveBeenLastCalledWith(expect.objectContaining({ immagine: null }));
  });

  it("dice se il file non è leggibile", async () => {
    comprimi.mockRejectedValue(new ImmagineNonValida("formato"));
    fireEvent.change(screen.getByLabelText(/Immagine/), { target: { files: [new File(["x"], "carta.heic")] } });
    expect(await screen.findByText(/non riesce a leggere questo file/)).toBeTruthy();
  });
});
