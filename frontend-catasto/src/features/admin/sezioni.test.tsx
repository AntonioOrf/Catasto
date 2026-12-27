// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import type { RedattoreRiga, Ruolo } from "@catasto/shared";
import { renderWithProviders } from "../../test/render";
import AdminPage from "../../pages/AdminPage";

const redattore = (id: number, nome: string, extra: Partial<RedattoreRiga> = {}): RedattoreRiga => ({
  id,
  nome,
  ruolo: "base",
  attivo: true,
  created_at: "2026-12-01T10:00:00.000Z",
  ultimo_accesso: null,
  decisioni: 0,
  correzioni: 0,
  eliminabile: false,
  ...extra,
});

let ruolo: Ruolo;
let righe: RedattoreRiga[];
let scritture: { metodo: string; percorso: string; corpo: unknown }[];

const json = (corpo: unknown, status = 200) =>
  new Response(JSON.stringify(corpo), { status, headers: { "Content-Type": "application/json" } });

const server = async (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
  const percorso = new URL(String(input), "http://localhost").pathname.replace(/.*\/admin/, "");
  const metodo = init?.method ?? "GET";
  if (percorso === "/sessione") return json({ data: { id: 1, nome: "Ada", ruolo } });
  if (metodo !== "GET") {
    scritture.push({ metodo, percorso, corpo: init?.body ? JSON.parse(String(init.body)) : null });
    if (metodo === "PATCH" || metodo === "DELETE") return json({ ok: true });
    return json({ data: { redattore: { id: 2, nome: "Bruno", ruolo: "base" }, token: "token-segreto" } });
  }
  if (percorso === "/redattori") return json({ data: righe, storia: [] });
  return json({ data: [], conteggi: {}, pagination: { total: 0, page: 1, limit: 50, totalPages: 0 } });
};

const apri = (percorso: string) => renderWithProviders(<AdminPage />, percorso);
const premi = (nome: string | RegExp) => fireEvent.click(screen.getByRole("button", { name: nome }));

describe("sezioni del pannello", () => {
  beforeEach(() => {
    ruolo = "admin";
    righe = [redattore(1, "Ada", { ruolo: "admin" }), redattore(2, "Bruno"), redattore(3, "Carla", { attivo: false })];
    scritture = [];
    vi.stubGlobal("fetch", vi.fn(server));
  });

  it("un redattore base non vede Redattori e Sistema, nemmeno dall'indirizzo", async () => {
    ruolo = "base";
    apri("/admin?sezione=redattori");
    const menu = await screen.findByRole("navigation", { name: "Sezioni del pannello" });
    expect(within(menu).getAllByRole("link").map((a) => a.textContent)).toEqual(["Segnalazioni", "Statistiche"]);
    expect(screen.queryByRole("heading", { name: "Redattori" })).toBeNull();
  });

  it("crea un redattore e mostra il token una volta sola", async () => {
    apri("/admin?sezione=redattori");
    fireEvent.change(await screen.findByLabelText("Nome e cognome"), { target: { value: " Bruno " } });
    fireEvent.change(screen.getByLabelText("Ruolo"), { target: { value: "admin" } });
    premi("Aggiungi");
    expect(await screen.findByText("token-segreto")).toBeTruthy();
    expect(scritture).toEqual([{ metodo: "POST", percorso: "/redattori", corpo: { nome: "Bruno", ruolo: "admin" } }]);
    premi("Ho finito, nascondi");
    expect(screen.queryByText("token-segreto")).toBeNull();
  });

  it("sospende solo dopo la conferma, e non offre di sospendere se stessi", async () => {
    apri("/admin?sezione=redattori");
    await screen.findByText("Bruno");
    expect(screen.queryByRole("button", { name: "Sospendi: Ada" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Sospendi: Carla" })).toBeNull();
    premi("Sospendi: Bruno");
    premi("Annulla");
    expect(scritture).toEqual([]);
    premi("Sospendi: Bruno");
    premi("Sospendi Bruno");
    await waitFor(() => expect(scritture).toEqual([{ metodo: "PATCH", percorso: "/redattori/2", corpo: { attivo: false } }]));
  });

  it("elimina, dopo la conferma, solo chi non ha mai lavorato e mai se stessi", async () => {
    righe = [
      redattore(1, "Ada", { ruolo: "admin", eliminabile: true }),
      redattore(2, "Bruno", { eliminabile: true }),
      redattore(3, "Carla", { attivo: false, decisioni: 4 }),
    ];
    apri("/admin?sezione=redattori");
    await screen.findByText("Bruno");
    expect(screen.queryByRole("button", { name: "Elimina: Ada" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Elimina: Carla" })).toBeNull();
    premi("Elimina: Bruno");
    expect(scritture).toEqual([]);
    premi("Elimina Bruno");
    await waitFor(() => expect(scritture).toEqual([{ metodo: "DELETE", percorso: "/redattori/2", corpo: null }]));
  });

  it("riattiva un sospeso con un token nuovo", async () => {
    apri("/admin?sezione=redattori");
    fireEvent.click(await screen.findByRole("button", { name: "Riattiva: Carla" }));
    premi("Riattiva con un token nuovo");
    expect(await screen.findByText("token-segreto")).toBeTruthy();
    expect(scritture[0].percorso).toBe("/redattori/3/token");
  });
});
