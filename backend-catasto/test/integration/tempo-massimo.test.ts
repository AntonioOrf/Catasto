import "./env.js";
import { afterAll, describe, expect, it, vi } from "vitest";
import pool from "../../src/config/db.js";
import { DEFAULT_QUERY_TIMEOUT_S, isQueryTimeout } from "../../src/config/query-timeout.js";
import { FuocoModel } from "../../src/models/fuoco.model.js";

/**
 * Prodotto cartesiano enorme: senza limite non finirebbe mai. La condizione
 * unisce la prima e l'ultima tabella, così il database non può scartarla prima
 * (TiDB riconosce subito che `RAND() > 2` è falsa).
 */
const PESANTE = `SELECT COUNT(*) FROM ${Array.from({ length: 15 }, (_, i) => `parenti p${i}`).join(", ")} WHERE p0.ID_Parente * RAND() > p14.ID_Parente * 1000`;

afterAll(() => pool.end());

describe("tempo massimo delle query", () => {
  it("ogni connessione del pool parte con il limite", async () => {
    const [rows]: any = await pool.query("SELECT @@SESSION.max_execution_time AS ms");
    expect(Number(rows[0].ms)).toBe(DEFAULT_QUERY_TIMEOUT_S * 1000);
  });

  it("il database interrompe una query oltre il limite e l'errore è riconosciuto", async () => {
    const connection = await pool.getConnection();
    try {
      await connection.query("SET SESSION max_execution_time = 200");
      const error = await connection.query(PESANTE).then(
        () => null,
        (e: unknown) => e,
      );
      expect(isQueryTimeout(error)).toBe(true);
    } finally {
      connection.destroy();
    }
  });

  it("le query degli export hanno un limite proprio, accettato dal database", async () => {
    const spy = vi.spyOn(pool.pool, "query").mockReturnValue({ stream: () => null } as never);
    const q = { conditions: "WHERE 1=1", params: [], orderByClause: "ORDER BY f.ID_Fuochi", usedTables: new Set(["f"]) };
    FuocoModel.streamAll(q);
    FuocoModel.streamParenti(q);
    const queries = spy.mock.calls.map(([sql]) => String(sql));
    spy.mockRestore();

    expect(queries).toHaveLength(2);
    const connection = await pool.getConnection();
    try {
      for (const sql of queries) {
        expect(sql).toMatch(/^\s*SELECT \/\*\+ MAX_EXECUTION_TIME\(\d+\) \*\//);
        await connection.query(sql);
        // Un hint scritto male verrebbe ignorato con un avviso.
        const [avvisi]: any = await connection.query("SHOW WARNINGS");
        expect(avvisi).toEqual([]);
      }
    } finally {
      connection.release();
    }
  });
});
