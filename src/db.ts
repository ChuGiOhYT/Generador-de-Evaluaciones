/**
 * db.ts — Acceso a los usuarios.
 *
 * Si Supabase está configurado, consulta la tabla `usuarios` con la service_role
 * key (acceso total del lado servidor). Si NO lo está, usa un usuario de prueba
 * en memoria para poder desarrollar y probar el flujo sin base de datos.
 */
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import bcrypt from "bcryptjs";
import { config, hasSupabase } from "./config.js";

export interface Usuario {
  id: string;
  usuario: string;
  contrasena_hash: string;
  activo: boolean;
  colegio: string | null;
  rol?: string | null;
}

let _client: SupabaseClient | null = null;
function client(): SupabaseClient {
  if (!_client) {
    _client = createClient(config.supabaseUrl, config.supabaseServiceKey, {
      auth: { persistSession: false },
    });
  }
  return _client;
}

// ── Usuario de prueba (solo modo desarrollo, sin Supabase) ──────────────
// usuario: "demo"  ·  contraseña: "demo1234"
const _devUsers: Usuario[] = [
  {
    id: "00000000-0000-0000-0000-000000000001",
    usuario: "demo",
    contrasena_hash: bcrypt.hashSync("demo1234", 10),
    activo: true,
    colegio: "Colegio de Prueba",
    rol: "docente",
  },
];

/** Busca un usuario por nombre (normalizado a minúsculas). Devuelve null si no existe. */
export async function getUsuario(nombre: string): Promise<Usuario | null> {
  const u = nombre.trim().toLowerCase();
  if (!hasSupabase) {
    return _devUsers.find((x) => x.usuario === u) ?? null;
  }
  const { data, error } = await client()
    .from("usuarios")
    .select("id, usuario, contrasena_hash, activo, colegio, rol")
    .eq("usuario", u)
    .maybeSingle();
  if (error) throw new Error(`Error de base de datos: ${error.message}`);
  return (data as Usuario) ?? null;
}
