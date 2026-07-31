/**
 * config.ts — Lee y valida las variables de entorno.
 *
 * En Vercel se cargan desde Settings → Environment Variables.
 * En local, desde un archivo .env (ver .env.example).
 */

export const config = {
  supabaseUrl: process.env.SUPABASE_URL ?? "",
  supabaseServiceKey: process.env.SUPABASE_SERVICE_ROLE_KEY ?? "",
  jwtSecret: process.env.JWT_SECRET ?? "",
  jwtExpires: process.env.JWT_EXPIRES ?? "7d",
  port: Number(process.env.PORT ?? 8787),
};

/** true si Supabase está configurado; si no, se usa el modo de desarrollo. */
export const hasSupabase = Boolean(config.supabaseUrl && config.supabaseServiceKey);

/**
 * En producción el JWT_SECRET es obligatorio. En desarrollo (sin Supabase)
 * se usa un secreto de relleno para poder probar el flujo localmente.
 */
export function requireJwtSecret(): string {
  if (config.jwtSecret) return config.jwtSecret;
  if (!hasSupabase) return "dev-insecure-secret-cambiar-en-produccion";
  throw new Error("Falta JWT_SECRET en las variables de entorno.");
}
