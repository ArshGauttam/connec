import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { PUBLIC_DIR, IS_PROD, PORT, HOST, MIME_TYPES } from "./config.js";
import { createDbAdapter } from "./db/adapter.js";
import { sendJson } from "./lib/http.js";
import { createApiHandler } from "./routes/api.js";

function serveStatic(req, res, urlObj) {
  const reqPath = urlObj.pathname === "/" ? "/index.html" : urlObj.pathname;
  const safePath = path.normalize(reqPath).replace(/^(\.\.(\/|\\|$))+/, "");
  let fullPath = path.join(PUBLIC_DIR, safePath);
  if (!fs.existsSync(fullPath) || fs.statSync(fullPath).isDirectory()) {
    fullPath = path.join(PUBLIC_DIR, "index.html");
  }
  const ext = path.extname(fullPath);
  const data = fs.readFileSync(fullPath);
  res.writeHead(200, {
    "Content-Type": MIME_TYPES[ext] || "application/octet-stream",
    "Content-Length": data.length,
  });
  res.end(data);
}

export async function createApp(dbPath) {
  const resolvedDbPath = dbPath || process.env.CONNEC_DB_PATH || undefined;
  const db = await createDbAdapter(resolvedDbPath);
  const handleApi = createApiHandler(db);

  const server = http.createServer(async (req, res) => {
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("X-Frame-Options", "DENY");
    res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
    try {
      const urlObj = new URL(req.url || "/", `http://${req.headers.host || "localhost"}`);
      if (urlObj.pathname.startsWith("/api/")) {
        await handleApi(req, res, urlObj);
      } else {
        serveStatic(req, res, urlObj);
      }
    } catch (err) {
      console.error("Server error:", err);
      sendJson(res, 500, { error: err.message || "Internal server error" });
    }
  });

  return { server, db };
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const { server } = await createApp();
  server.listen(PORT, HOST, () => {
    const mode = IS_PROD ? "production" : "demo";
    const dbKind = process.env.DATABASE_URL ? "supabase-postgres" : "sqlite";
    console.log(`connec (${mode}, ${dbKind}) running at http://localhost:${PORT}`);
  });
}
