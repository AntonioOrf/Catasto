import "./env.js";
import { afterAll, describe, expect, it } from "vitest";
import pool from "../../src/config/db.js";
import { CommonModel } from "../../src/models/common.model.js";
import { avvisiLuogo, buildLuoghiQuery } from "../../src/utils/luoghi-csv.js";

afterAll(() => pool.end());

describe("export dei luoghi", () => {
  it("prende i codici originali dai fuochi e conta zero dove non ce ne sono", async () => {
    // Un luogo in più, senza fuochi, visibile solo a questa connessione.
    const db = await pool.getConnection();
    try {
      await db.beginTransaction();
      await db.query("INSERT INTO t_struttura_catastale VALUES (99, 1, 1, 1, 2)");
      const [righe]: any = await db.query(buildLuoghiQuery());
      const luogo = (id: number) => righe.find((r: any) => r.id_registrazione === id);

      expect(luogo(1)).toMatchObject({ old_serie: 1, old_quartiere: 1, old_piviere: 2, old_popolo: 0, fuochi: 3 });
      expect(luogo(99)).toMatchObject({ old_serie: null, old_popolo: null, fuochi: 0 });
      expect(avvisiLuogo(luogo(99))).toEqual(["senza_fuochi"]);
    } finally {
      await db.rollback();
      db.release();
    }
  });
});

describe("parenti di un fuoco", () => {
  it("arrivano nell'ordine della fonte, non d'inserimento", async () => {
    expect((await CommonModel.getParenti(1)).map((p) => p.eta)).toEqual([45, 38, 12, 0]);
  });
});
