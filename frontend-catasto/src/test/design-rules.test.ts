import { readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

/**
 * Regole del Design System "Archivio Fiorentino Contemporaneo":
 * - scala di raggi controllata (sm, ui, lg, full, none e varianti direzionali);
 * - nessun maiuscolo spaziato per le etichette (usare .small-caps);
 * - nessuna emoji strutturale usata come icona UI (usare SVG Lucide).
 */
const SRC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

const sources = (dir: string): string[] =>
  readdirSync(dir).flatMap((name) => {
    const full = path.join(dir, name);
    if (statSync(full).isDirectory()) return sources(full);
    return /\.(tsx?)$/.test(name) && !/\.test\./.test(name) ? [full] : [];
  });

const offending = (pattern: RegExp, except: (file: string) => boolean = () => false) =>
  sources(SRC).flatMap((file) => {
    if (except(file)) return [];
    const hits = readFileSync(file, "utf8").match(pattern) ?? [];
    return hits.map((hit) => `${path.relative(SRC, file)}: ${hit}`);
  });

describe("regole grafiche", () => {
  it("scala di raggi controllata: solo sm, ui, lg, full o none", () => {
    expect(
      offending(
        /(?<![\w-])rounded(?:-(?!(?:sm|ui|lg|full|none)\b|[tblr]-(?:sm|ui|lg|full|none)\b)[\w[\]-]+)?(?![\w-])/g,
      ),
    ).toEqual([]);
  });

  it("nessun maiuscolo spaziato: le etichette usano small-caps", () => {
    expect(offending(/(?<![\w-])(uppercase|tracking-wid(?:e|er|est))(?![\w-])/g)).toEqual([]);
  });

  it("nessuna emoji strutturale nei componenti UI", () => {
    expect(offending(/(?:🔍|🔎|📊|⚙️|🚀|📜|🏛️|🔥|💡|🎨|✨)/gu, (f) => !f.endsWith(".tsx"))).toEqual([]);
  });
});
