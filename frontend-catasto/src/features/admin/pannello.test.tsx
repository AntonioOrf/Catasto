// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, screen, waitFor } from "@testing-library/react";
import type { ModificaRiga, SegnalazioneDettaglio, SegnalazioneRiga } from "@catasto/shared";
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

const modifica = (id: number, extra: Partial<ModificaRiga>): ModificaRiga => ({
  id,
  id_fuoco: 42,
  nome_fuoco: "NUTO NARDO",
  campo: "nome",
  prima: "NUTO",
  dopo: "NUTO NARDO",
  motivo: "Letto sulla carta 12r",
  redattore: "Bruno",
  id_segnalazione: null,
  created_at: "2026-12-01T10:00:00.000Z",
  ...extra,
});
const MODIFICHE = [
  modifica(11, {}),
  modifica(12, { campo: "parente.3.eta", prima: null, dopo: "7", id_segnalazione: 9 }),
  modifica(13, { redattore: null }),
];

/** Server finto: tiene lo stato, così il pannello si prova da fuori. */
let collegato: boolean;
let righe: SegnalazioneRiga[];
let notaServer: string | null;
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
      return collegato ? json({ data: { id: 1, nome: "Ada", ruolo: "base" } }) : json({ error: "Token non valido o revocato" }, 401);
    }
    if (metodo === "DELETE") collegato = false;
    return collegato ? json({ data: { id: 1, nome: "Ada", ruolo: "base" } }) : json({ error: "Accesso richiesto" }, 401);
  }
  if (!collegato) return json({ error: "Accesso richiesto" }, 401);
  if (url.pathname.endsWith("/modifiche")) {
    return json({ data: MODIFICHE, pagination: { total: MODIFICHE.length, page: 1, limit: 50, totalPages: 1 } });
  }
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
      nota_interna: notaServer,
      decisa_at: null,
      fuoco: null,
      parenti: [],
      immagine: s.id === 2,
      posizione_attuale: null,
      codice_archivio_proposta: null,
      copie: s.copie ? righe.filter((r) => r.copie > 0 && r.id !== id).map((r) => ({ ...r, immagine: false })) : [],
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
    notaServer = null;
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
    expect(await screen.findByText("2 segnalazioni uguali")).toBeTruthy();
    expect(screen.getByLabelText(/Decidi per tutte/)).toHaveProperty("checked", true);
    premi("Respingi tutte e 2");
    await screen.findByText(/#3 ·/);
    expect(patch[0].corpo).toEqual({ stato: "respinta", stato_atteso: "nuova", chiudi_copie: true });
  });

  it("mostra l'immagine allegata", async () => {
    renderWithProviders(<AdminPage />);
    fireEvent.click(await screen.findByText("nota 2"));
    expect((await screen.findByRole("img", { name: /Allegata da chi segnala/ })).getAttribute("src")).toBe(
      "/api/admin/segnalazioni/2/immagine",
    );
  });

  it("vede da solo il lavoro di un altro redattore, senza toccare la nota che si sta scrivendo", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    try {
      renderWithProviders(<AdminPage />);
      fireEvent.click(await screen.findByText("nota 1"));
      await screen.findByText(/#1 ·/);
      const nota = screen.getByLabelText("Nota interna") as HTMLTextAreaElement;

      notaServer = "Ci penso io";
      righe = [riga(1, { stato: "in_esame" }), riga(4)];
      await act(() => vi.advanceTimersByTimeAsync(11_000));
      expect(await screen.findByText("nota 4")).toBeTruthy();
      expect(screen.queryByText("nota 2")).toBeNull();
      await waitFor(() => expect(nota.value).toBe("Ci penso io"));

      fireEvent.change(nota, { target: { value: "La mia" } });
      notaServer = "Altro testo";
      await act(() => vi.advanceTimersByTimeAsync(11_000));
      expect(nota.value).toBe("La mia");
      expect(await screen.findByText(/Un altro redattore ha cambiato la nota: «Altro testo»/)).toBeTruthy();
    } finally {
      vi.useRealTimers();
    }
  });

  it("«Dati modificati» elenca le correzioni e distingue quelle fatte a mano", async () => {
    renderWithProviders(<AdminPage />);
    fireEvent.click(await screen.findByRole("tab", { name: "Dati modificati 3" }));
    expect(await screen.findByText("Membro 3: età: vuoto → 7")).toBeTruthy();
    expect(screen.getByText("Da segnalazione #9")).toBeTruthy();
    expect(screen.getByText("Correzione del sito")).toBeTruthy();
    expect(screen.queryByText("nota 1")).toBeNull();

    fireEvent.click(screen.getByText("Modifica a mano"));
    expect(await screen.findByText("Letto sulla carta 12r")).toBeTruthy();
    expect(screen.getAllByText("Bruno").length).toBeGreaterThan(1);
    expect(screen.queryByRole("link", { name: /Apri la #/ })).toBeNull();

    fireEvent.click(screen.getByText("Da segnalazione #9"));
    expect((await screen.findByRole("link", { name: "Apri la #9" })).getAttribute("href")).toBe("/admin?id=9");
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
