// @vitest-environment jsdom
import { afterEach, expect, it, vi } from "vitest";
import { act, renderHook, waitFor } from "@testing-library/react";
import type { SearchParams } from "../features/catasto/lib/simple-filters";

const fetchFuochi = vi.hoisted(() => vi.fn());
vi.mock("../api/catastoService", () => ({ fetchFuochi }));

const { LanguageProvider } = await import("../i18n");
const { useCatastoSidebar } = await import("./useCatastoSidebar");

afterEach(() => vi.restoreAllMocks());

it("una richiesta fallita è un errore, non un indice vuoto, e riprovare lo carica", async () => {
  vi.spyOn(console, "error").mockImplementation(() => {});
  fetchFuochi.mockRejectedValueOnce(new Error("500")).mockResolvedValueOnce([{ id: 1, nome: "NUTO NARDO" }]);
  const search = {} as SearchParams;

  const { result } = renderHook(() => useCatastoSidebar(search), { wrapper: LanguageProvider });
  await waitFor(() => expect(result.current.sidebarError).toBe(true));
  expect(result.current.sidebarLoading).toBe(false);

  act(() => result.current.loadMoreSidebar());
  await waitFor(() => expect(result.current.sidebarData).toHaveLength(1));
  expect(result.current.sidebarError).toBe(false);
  expect(fetchFuochi).toHaveBeenLastCalledWith(search, "sidebar", 1, 1000, expect.anything());
});
