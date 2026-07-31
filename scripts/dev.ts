/**
 * dev.ts — Servidor local para desarrollo con Node (sin Bun).
 *
 * Hace de puente entre el servidor HTTP de Node y el handler web-estándar de
 * Elysia (app.handle). Carga las variables de .env ANTES de importar la app
 * (por eso usa import dinámico). Si no hay .env, arranca en "modo desarrollo"
 * con el usuario de prueba en memoria (demo / demo1234).
 */
import { createServer } from "node:http";

// Cargar .env si existe (Node 20.12+). Debe ir antes del import dinámico.
try {
  process.loadEnvFile(".env");
  console.log("Variables cargadas desde .env");
} catch {
  console.log("Sin .env → modo desarrollo (usuario demo / demo1234)");
}

const { app } = await import("../src/app.js");
const { config } = await import("../src/config.js");

const server = createServer(async (req, res) => {
  try {
    const chunks: Buffer[] = [];
    for await (const c of req) chunks.push(c as Buffer);
    const raw = chunks.length ? Buffer.concat(chunks) : undefined;

    const headers = new Headers();
    for (const [k, v] of Object.entries(req.headers)) {
      if (typeof v === "string") headers.set(k, v);
      else if (Array.isArray(v)) headers.set(k, v.join(", "));
    }

    const method = req.method ?? "GET";
    const request = new Request(`http://localhost:${config.port}${req.url ?? "/"}`, {
      method,
      headers,
      body: raw && method !== "GET" && method !== "HEAD" ? raw : undefined,
    });

    const response = await app.handle(request);
    res.statusCode = response.status;
    response.headers.forEach((val, key) => res.setHeader(key, val));
    res.end(Buffer.from(await response.arrayBuffer()));
  } catch (e) {
    res.statusCode = 500;
    res.setHeader("content-type", "application/json");
    res.end(JSON.stringify({ error: "Error interno del servidor." }));
  }
});

server.listen(config.port, () => {
  console.log(`API de cuentas escuchando en http://localhost:${config.port}`);
});
