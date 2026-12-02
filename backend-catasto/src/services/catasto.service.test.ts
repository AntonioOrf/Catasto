import { describe, expect, it, vi } from "vitest";

vi.mock("../config/db.js", () => ({ default: {} }));

const { toPages } = await import("./catasto.service.js");

describe("toPages", () => {
  it("tiene solo etichetta e immagine https di ogni carta", () => {
    const manifest = {
      sequences: [
        {
          canvases: [
            { label: "c. 1r", images: [{ resource: { "@id": "https://iiif.example/1.jpg" } }], extra: "x" },
            { label: "c. 1v", images: [{ resource: { "@id": "javascript:alert(1)" } }] },
            { label: "c. 2r", images: [{ resource: { "@id": "http://iiif.example/2.jpg" } }] },
          ],
        },
      ],
    };
    expect(toPages(manifest)).toEqual([{ label: "c. 1r", image: "https://iiif.example/1.jpg" }]);
  });

  it("legge i manifest IIIF 3 del Portale Archivi Nazionali", () => {
    const canvas = (label: string, id: string) => ({
      label: { none: [label] },
      items: [{ items: [{ body: { id } }] }],
    });
    const manifest = {
      items: [
        canvas("Cat_68_0130_registro_c_0103", "https://iiif.example/3/a/full/max/0/default.jpg"),
        canvas("Cat_68_0131_registro_c_0104", "http://iiif.example/3/b/full/max/0/default.jpg"),
        { label: { it: ["senza immagine"] } },
      ],
    };
    expect(toPages(manifest)).toEqual([
      { label: "Cat_68_0130_registro_c_0103", image: "https://iiif.example/3/a/full/max/0/default.jpg" },
    ]);
  });

  it("degrada a lista vuota su un manifest malformato", () => {
    expect(toPages(null)).toEqual([]);
    expect(toPages({ sequences: "boh" })).toEqual([]);
  });
});
