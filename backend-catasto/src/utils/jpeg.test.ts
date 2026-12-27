import { describe, expect, it } from "vitest";
import { isJpeg } from "./jpeg.js";
import { jpegDiProva } from "../../test/fixtures/jpeg.js";

describe("isJpeg", () => {
  it("riconosce un JPEG", () => expect(isJpeg(jpegDiProva())).toBe(true));

  it.each([
    ["vuoto", Buffer.alloc(0)],
    ["testo", Buffer.from("<svg onload=alert(1)>")],
    ["PNG", Buffer.from("89504e470d0a1a0a0000000d49484452", "hex")],
    ["solo inizio e fine di un JPEG", Buffer.from("ffd8ffd9", "hex")],
    ["HTML fra inizio e fine di un JPEG", Buffer.concat([Buffer.from("ffd8", "hex"), Buffer.from("<script>"), Buffer.from("ffd9", "hex")])],
    ["troncato", jpegDiProva().subarray(0, 60)],
    ["troppo grande in pixel", jpegDiProva({ lato: 20_000 })],
  ])("rifiuta: %s", (_nome, dati) => expect(isJpeg(dati)).toBe(false));
});
