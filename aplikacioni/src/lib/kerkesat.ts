import "server-only";
import { getSql } from "./db";
import { profiliIm } from "./lejet";
import type { GjendjaUdhetimit } from "./gjendja-udhetimit";
import { vleresoPranimin } from "./vlereso-pranimin.mjs";

export async function lexoGjendjenUdhetimit(
  udhetimId: string,
): Promise<GjendjaUdhetimit | null> {
  const profili = await profiliIm();
  const sql = getSql();
  const [udhetimet, teMiAt, rreshtat] = await sql.transaction(
    (tx) => [
      tx`
        SELECT u.id, u.nisja, u.destinacioni, u.ora, u.vendtakimi, u.vende,
          u.shofer_id, p.emri AS shofer_emri
        FROM udhetimet u
        LEFT JOIN profilet p ON p.github_id = u.shofer_id
        WHERE u.id = ${udhetimId}
      `,
      tx`
        SELECT k.id::text, p.emri AS udhetar_emri, k.status,
          k.krijuar_me::text AS krijuar_me
        FROM udhetim_kerkesa k
        JOIN profilet p ON p.github_id = k.udhetar_id
        WHERE k.udhetim_id = ${udhetimId}
          AND k.udhetar_id = ${profili?.id ?? null}
        LIMIT 1
      `,
      tx`
        SELECT k.id::text, p.emri AS udhetar_emri, k.status,
          k.krijuar_me::text AS krijuar_me
        FROM udhetim_kerkesa k
        JOIN profilet p ON p.github_id = k.udhetar_id
        JOIN udhetimet u ON u.id = k.udhetim_id
        WHERE k.udhetim_id = ${udhetimId}
          AND u.shofer_id = ${profili?.id ?? null}
        ORDER BY k.krijuar_me, k.id
      `,
    ],
    { isolationLevel: "RepeatableRead", readOnly: true },
  );
  const udhetimi = udhetimet[0];
  if (!udhetimi) return null;

  const jamShoferi = Boolean(profili && udhetimi.shofer_id === profili.id);
  const kerkesaIme: GjendjaUdhetimit["kerkesaIme"] = teMiAt[0]
    ? {
        id: String(teMiAt[0].id),
        udhetarEmri: String(teMiAt[0].udhetar_emri),
        status: teMiAt[0].status as "ne_pritje" | "pranuar" | "refuzuar",
        krijuarMe: String(teMiAt[0].krijuar_me),
      }
    : null;
  const kerkesat: GjendjaUdhetimit["kerkesat"] = jamShoferi
    ? rreshtat.map((rresht) => ({
        id: String(rresht.id),
        udhetarEmri: String(rresht.udhetar_emri),
        status: rresht.status as "ne_pritje" | "pranuar" | "refuzuar",
        krijuarMe: String(rresht.krijuar_me),
      }))
    : [];

  return {
    udhetim: {
      id: String(udhetimi.id),
      nisja: String(udhetimi.nisja),
      destinacioni: String(udhetimi.destinacioni),
      ora: String(udhetimi.ora),
      vendtakimi: String(udhetimi.vendtakimi),
      vende: Number(udhetimi.vende),
      shoferEmri: udhetimi.shofer_emri ? String(udhetimi.shofer_emri) : null,
    },
    iKycur: Boolean(profili),
    emriPerdoruesit: profili?.emri ?? null,
    jamShoferi,
    kerkesaIme,
    kerkesat,
  };
}

export async function lexoNjoftimet() {
  const profili = await profiliIm();
  if (!profili) return [];
  const sql = getSql();
  const rows = await sql`
    SELECT n.id::text, n.kerkesa_id::text, n.pergjigjja,
      n.lexuar_me IS NOT NULL AS lexuar, u.id AS udhetim_id,
      u.nisja, u.destinacioni
    FROM udhetim_njoftimet n
    JOIN udhetim_kerkesa k ON k.id = n.kerkesa_id
    JOIN udhetimet u ON u.id = k.udhetim_id
    WHERE n.udhetar_id = ${profili.id}
    ORDER BY n.krijuar_me DESC, n.id DESC
  `;
  return rows.map((r) => ({
    id: String(r.id), kerkesaId: String(r.kerkesa_id),
    pergjigjja: r.pergjigjja as "pranuar" | "refuzuar",
    lexuar: Boolean(r.lexuar), udhetimId: String(r.udhetim_id),
    nisja: String(r.nisja), destinacioni: String(r.destinacioni),
  }));
}

export async function hapNjoftimin(njoftimId: string, kerkesaId: string, udhetimId: string) {
  const profili = await profiliIm();
  if (!profili || !/^\\d+$/.test(njoftimId) || !/^\\d+$/.test(kerkesaId)) return null;
  const sql = getSql();
  const result = await sql`
    WITH e_sakta AS (
      SELECT n.id, k.status, k.udhetar_id, p.emri AS udhetar_emri,
        u.id AS udhetim_id, u.nisja, u.destinacioni, u.ora, u.vende
      FROM udhetim_njoftimet n
      JOIN udhetim_kerkesa k ON k.id = n.kerkesa_id
      JOIN udhetimet u ON u.id = k.udhetim_id
      JOIN profilet p ON p.github_id = k.udhetar_id
      WHERE n.id = ${njoftimId}::bigint AND k.id = ${kerkesaId}::bigint
        AND u.id = ${udhetimId} AND n.udhetar_id = ${profili.id}
        AND k.udhetar_id = ${profili.id}
    ), shenuar AS (
      UPDATE udhetim_njoftimet n
      SET lexuar_me = COALESCE(n.lexuar_me, NOW())
      FROM e_sakta
      WHERE n.id = e_sakta.id
      RETURNING n.id
    )
    SELECT e_sakta.id::text AS njoftim_id, e_sakta.status,
      e_sakta.udhetar_id::text, e_sakta.udhetar_emri,
      e_sakta.udhetim_id, e_sakta.nisja, e_sakta.destinacioni,
      e_sakta.ora, e_sakta.vende
    FROM e_sakta JOIN shenuar ON shenuar.id = e_sakta.id
  `;
  const row = result[0];
  if (!row) return null;
  return {
    njoftimId: String(row.njoftim_id), kerkesaId,
    status: row.status as "pranuar" | "refuzuar",
    udhetarId: String(row.udhetar_id), udhetarEmri: String(row.udhetar_emri),
    udhetimId: String(row.udhetim_id), nisja: String(row.nisja),
    destinacioni: String(row.destinacioni), ora: String(row.ora),
    vende: Number(row.vende),
  };
}

export async function krijoKerkesen(udhetimId: string) {
  const profili = await profiliIm();
  if (!profili) return { rezultat: "hyr" as const };

  const sql = getSql();
  const udhetimet = await sql`
    SELECT vende, shofer_id FROM udhetimet WHERE id = ${udhetimId}
  `;
  const udhetimi = udhetimet[0];
  if (!udhetimi) return { rezultat: "mungon" as const };
  if (udhetimi.shofer_id === profili.id) return { rezultat: "shofer" as const };
  if (!udhetimi.shofer_id) return { rezultat: "pa_shofer" as const };

  await sql`
    INSERT INTO udhetim_kerkesa (udhetim_id, udhetar_id)
    SELECT ${udhetimId}, ${profili.id}
    FROM udhetimet
    WHERE id = ${udhetimId} AND vende > 0
      AND shofer_id IS NOT NULL AND shofer_id <> ${profili.id}
    ON CONFLICT (udhetim_id, udhetar_id) DO NOTHING
  `;

  const ekzistueset = await sql`
    SELECT id::text FROM udhetim_kerkesa
    WHERE udhetim_id = ${udhetimId} AND udhetar_id = ${profili.id}
    LIMIT 1
  `;
  if (ekzistueset[0]) return { rezultat: "ruajtur" as const };

  const gjendjaFundit = await sql`
    SELECT vende, shofer_id FROM udhetimet WHERE id = ${udhetimId}
  `;
  if (!gjendjaFundit[0]) return { rezultat: "mungon" as const };
  if (gjendjaFundit[0].shofer_id === profili.id) return { rezultat: "shofer" as const };
  if (!gjendjaFundit[0].shofer_id) return { rezultat: "pa_shofer" as const };
  return { rezultat: "vende" as const };
}

export async function pranoKerkesen(udhetimId: string, kerkesaId: string) {
  const profili = await profiliIm();
  if (!profili) return { rezultat: "hyr" as const };
  // BIGINT IDs must be canonical positive decimal strings. This rejects
  // malformed and out-of-range values before PostgreSQL casts them.
  if (!/^[1-9]\d{0,18}$/.test(kerkesaId) || BigInt(kerkesaId) > BigInt("9223372036854775807")) {
    return { rezultat: "format_i_pavlefshem" as const };
  }

  const sql = getSql();
  const gjendjaFillestare = await sql`
    SELECT u.id, u.shofer_id, u.vende, k.status AS kerkesa_status
    FROM udhetimet u
    LEFT JOIN udhetim_kerkesa k
      ON k.udhetim_id = u.id AND k.id = ${kerkesaId}::bigint
    WHERE u.id = ${udhetimId}
  `;
  const udhetimiFillestar = gjendjaFillestare[0];
  const vendimi = vleresoPranimin({
    udhetimiEkziston: Boolean(udhetimiFillestar),
    shoferId: udhetimiFillestar?.shofer_id == null
      ? null
      : String(udhetimiFillestar.shofer_id),
    shoferiAktualId: profili.id,
    statusiKerkeses: (udhetimiFillestar?.kerkesa_status ?? null) as
      | "ne_pritje"
      | "pranuar"
      | "refuzuar"
      | null,
    vende: Number(udhetimiFillestar?.vende ?? 0),
  });
  if (vendimi.rezultat !== "vazhdo") return vendimi;

  const [pronari, ndryshimet] = await sql.transaction((tx) => [
    tx`
      SELECT id FROM udhetimet
      WHERE id = ${udhetimId} AND shofer_id = ${profili.id}
      FOR UPDATE
    `,
    tx`
      WITH pranuar AS (
        UPDATE udhetim_kerkesa
        SET status = 'pranuar', perditesuar_me = NOW()
        WHERE id = ${kerkesaId}::bigint
          AND udhetim_id = ${udhetimId}
          AND status = 'ne_pritje'
          AND EXISTS (
            SELECT 1 FROM udhetimet
            WHERE id = ${udhetimId}
              AND shofer_id = ${profili.id}
              AND vende > 0
          )
        RETURNING id, udhetim_id, udhetar_id
      ), njoftimi AS (
        INSERT INTO udhetim_njoftimet (kerkesa_id, udhetar_id, pergjigjja)
        SELECT id, udhetar_id, 'pranuar' FROM pranuar
        ON CONFLICT (kerkesa_id) DO UPDATE SET
          pergjigjja = EXCLUDED.pergjigjja, krijuar_me = NOW(), lexuar_me = NULL
        RETURNING kerkesa_id
      )
      UPDATE udhetimet u
      SET vende = u.vende + ${vendimi.ndryshimiVendeve}
      FROM pranuar JOIN njoftimi ON njoftimi.kerkesa_id = pranuar.id
      WHERE u.id = pranuar.udhetim_id AND u.vende > 0
      RETURNING u.id
    `,
  ], { isolationLevel: "ReadCommitted" });
  if (pronari.length === 0) return { rezultat: "ndaluar" as const };

  const kerkesat = await sql`
    SELECT status FROM udhetim_kerkesa
    WHERE id = ${kerkesaId}::bigint AND udhetim_id = ${udhetimId}
    LIMIT 1
  `;
  if (!kerkesat[0]) return { rezultat: "mungon" as const };
  if (kerkesat[0].status === "pranuar") {
    return {
      rezultat: ndryshimet.length > 0 ? "pranuar" as const : "ishte_pranuar" as const,
    };
  }

  const vendet = await sql`SELECT vende FROM udhetimet WHERE id = ${udhetimId}`;
  return Number(vendet[0]?.vende ?? 0) < 1
    ? { rezultat: "plot" as const }
    : { rezultat: "ne_pritje" as const };
}

export async function refuzoKerkesen(udhetimId: string, kerkesaId: string) {
  const profili = await profiliIm();
  if (!profili) return { rezultat: "hyr" as const };
  if (!/^\\d+$/.test(kerkesaId)) return { rezultat: "mungon" as const };
  const sql = getSql();
  const owner = await sql`SELECT id FROM udhetimet WHERE id = ${udhetimId} AND shofer_id = ${profili.id}`;
  if (!owner[0]) return { rezultat: "ndaluar" as const };
  const changed = await sql`
    WITH refuzuar AS (
      UPDATE udhetim_kerkesa SET status = 'refuzuar', perditesuar_me = NOW()
      WHERE id = ${kerkesaId}::bigint AND udhetim_id = ${udhetimId}
        AND status = 'ne_pritje'
      RETURNING id, udhetar_id
    )
    INSERT INTO udhetim_njoftimet (kerkesa_id, udhetar_id, pergjigjja)
    SELECT id, udhetar_id, 'refuzuar' FROM refuzuar
    ON CONFLICT (kerkesa_id) DO UPDATE SET
      pergjigjja = EXCLUDED.pergjigjja, krijuar_me = NOW(), lexuar_me = NULL
    RETURNING kerkesa_id
  `;
  if (changed.length) return { rezultat: "refuzuar" as const };
  const existing = await sql`SELECT status FROM udhetim_kerkesa WHERE id = ${kerkesaId}::bigint AND udhetim_id = ${udhetimId}`;
  if (!existing[0]) return { rezultat: "mungon" as const };
  return { rezultat: existing[0].status === "refuzuar" ? "ishte_refuzuar" as const : "perfunduar" as const };
}
