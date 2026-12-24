import { describe, expect, it } from "vitest";
import { DEFAULT_QUERY_TIMEOUT_S, parseQueryTimeoutMs } from "./query-timeout.js";

describe("parseQueryTimeoutMs", () => {
  it("legge i secondi; 0 toglie il limite", () => {
    expect(parseQueryTimeoutMs(" 30 ")).toBe(30_000);
    expect(parseQueryTimeoutMs("0")).toBe(0);
  });

  it("vuota o non valida: default, mai nessun limite", () => {
    for (const value of [undefined, "", "abc", "-1", "1.5"]) {
      expect(parseQueryTimeoutMs(value)).toBe(DEFAULT_QUERY_TIMEOUT_S * 1000);
    }
  });
});
