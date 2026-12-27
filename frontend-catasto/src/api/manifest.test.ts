import { afterEach, expect, it, vi } from "vitest";
import { fetchManifestPages } from "./catastoService";

afterEach(() => vi.unstubAllGlobals());

it.each([
  [502, /sito dell'Archivio di Stato al momento non risponde/],
  [504, /sito dell'Archivio di Stato al momento non risponde/],
  [500, /errore 500/],
])("manifest %i", async (status, testo) => {
  vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify({ error: "Internal Server Error" }), { status })));
  await expect(fetchManifestPages("1")).rejects.toMatchObject({ status, message: expect.stringMatching(testo) });
});
