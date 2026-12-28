import { createDatabase } from "./db.js";

function toPgSql(sql) {
  let out = sql
    .replace(/datetime\('now',\s*'-7 days'\)/gi, "NOW() - INTERVAL '7 days'")
    .replace(/datetime\('now'\)/gi, "NOW()")
    .replace(/datetime\(([^)]+)\)/gi, "$1")
    .replace(/,\s*m\.rowid\s+ASC/gi, ", m.id ASC")
    .replace(/\bhelpful_rated\s*=\s*1\b/gi, "helpful_rated = TRUE")
    .replace(/\bis_read\s*=\s*0\b/gi, "is_read = FALSE")
    .replace(/\bis_read\s*=\s*1\b/gi, "is_read = TRUE")
    .replace(/\bis_alumni\s*=\s*1\b/gi, "is_alumni = TRUE")
    .replace(/excluded\.tags_json\s*!=\s*'\[\]'/gi, "excluded.tags_json::text != '[]'");

  if (/^\s*INSERT\s+OR\s+IGNORE\s+INTO/i.test(out)) {
    out = out.replace(/^\s*INSERT\s+OR\s+IGNORE\s+INTO/i, "INSERT INTO") + " ON CONFLICT DO NOTHING";
  }

  // Convert ? placeholders to $1, $2, ...
  let idx = 0;
  out = out.replace(/\?/g, () => `$${++idx}`);
  return out;
}

export async function createDbAdapter(sqlitePath) {
  const databaseUrl = process.env.DATABASE_URL;

  if (databaseUrl) {
    const { default: pg } = await import("pg");
    const pool = new pg.Pool({
      connectionString: databaseUrl,
      ssl: databaseUrl.includes("localhost") || databaseUrl.includes("127.0.0.1")
        ? false
        : { rejectUnauthorized: false },
      max: 10,
    });

    return {
      isPg: true,
      bool(val) {
        return Boolean(val);
      },
      async get(sql, ...params) {
        const res = await pool.query(toPgSql(sql), params);
        return res.rows[0] || undefined;
      },
      async all(sql, ...params) {
        const res = await pool.query(toPgSql(sql), params);
        return res.rows;
      },
      async run(sql, ...params) {
        const res = await pool.query(toPgSql(sql), params);
        return { changes: res.rowCount || 0 };
      },
      async close() {
        await pool.end();
      },
    };
  }

  // Default zero-config local / test driver (built-in node:sqlite)
  const raw = createDatabase(sqlitePath);
  return {
    isPg: false,
    bool(val) {
      return val ? 1 : 0;
    },
    async get(sql, ...params) {
      return raw.prepare(sql).get(...params);
    },
    async all(sql, ...params) {
      return raw.prepare(sql).all(...params);
    },
    async run(sql, ...params) {
      const info = raw.prepare(sql).run(...params);
      return { changes: info.changes || 0 };
    },
    async close() {
      raw.close();
    },
  };
}
