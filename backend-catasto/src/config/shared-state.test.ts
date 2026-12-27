import { afterEach, describe, expect, it } from "vitest";
import { isCacheShared, isRateLimitShared, parseSharedState } from "./shared-state.js";

describe("parseSharedState", () => {
  it("vuota o memory = in memoria", () => {
    expect(parseSharedState(undefined)).toBe("memory");
    expect(parseSharedState("")).toBe("memory");
    expect(parseSharedState(" Memory ")).toBe("memory");
  });

  it("mysql = nel database", () => {
    expect(parseSharedState("mysql")).toBe("mysql");
    expect(parseSharedState("MYSQL")).toBe("mysql");
  });

  it("un valore sconosciuto blocca l'avvio invece di ricadere sulla memoria", () => {
    expect(() => parseSharedState("redis")).toThrow(/SHARED_STATE/);
  });
});

describe("cosa si condivide", () => {
  const prima = process.env.SHARED_STATE;
  afterEach(() => {
    if (prima === undefined) delete process.env.SHARED_STATE;
    else process.env.SHARED_STATE = prima;
  });

  it.each([
    ["memory", false, false],
    ["cache", true, false],
    ["mysql", true, true],
  ])("%s: cache %s, rate limit %s", (valore, cache, limiti) => {
    process.env.SHARED_STATE = valore;
    expect(isCacheShared()).toBe(cache);
    expect(isRateLimitShared()).toBe(limiti);
  });
});
