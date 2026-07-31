/**
 * api/index.ts — Punto de entrada para Vercel.
 *
 * Vercel trata cada archivo dentro de /api como una función. Como Elysia usa
 * APIs web estándar, exponemos su handler (Request → Response) directamente.
 * El `vercel.json` reescribe todas las rutas hacia esta función, así Elysia
 * recibe la ruta original (/auth/login, /health, etc.) y enruta internamente.
 *
 * Vercel ya carga las variables de entorno en process.env antes de invocar,
 * por eso aquí basta con importar la app directamente.
 */
import { app } from "../src/app.js";

export const config = { maxDuration: 30 };

export default function handler(request: Request): Promise<Response> {
  return app.handle(request);
}
