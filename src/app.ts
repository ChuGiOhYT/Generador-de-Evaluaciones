/**
 * app.ts — La aplicación Elysia con las rutas de cuentas.
 *
 * Rutas:
 *   GET  /health        → chequeo simple (público)
 *   POST /auth/login    → valida usuario/contraseña, devuelve token (público)
 *   GET  /auth/me       → confirma la sesión con el token (protegido)
 *
 * Elysia se apoya en APIs web estándar (Request/Response), por eso el mismo
 * `app` corre en local (Node), en Bun y como función en Vercel.
 */
import { Elysia, t } from "elysia";
import bcrypt from "bcryptjs";
import { getUsuario } from "./db.js";
import { firmarToken, verificarToken } from "./tokens.js";
import { hasSupabase } from "./config.js";

// Mismo mensaje para "usuario no existe" y "contraseña incorrecta": no revelar
// cuál de los dos falló (buena práctica de seguridad).
const CREDENCIALES_INVALIDAS = "Usuario o contraseña incorrectos.";

export const app = new Elysia()
  .get("/health", () => ({
    ok: true,
    servicio: "cuentas",
    modo: hasSupabase ? "supabase" : "desarrollo",
  }))

  .post(
    "/auth/login",
    async ({ body, set }) => {
      const usuario = String(body.usuario ?? "");
      const contrasena = String(body.contrasena ?? "");

      let registro;
      try {
        registro = await getUsuario(usuario);
      } catch (e) {
        set.status = 503;
        return { error: "No se pudo consultar la base de datos. Intenta más tarde." };
      }

      if (!registro) {
        set.status = 401;
        return { error: CREDENCIALES_INVALIDAS };
      }
      if (!registro.activo) {
        set.status = 403;
        return { error: "Tu cuenta está inactiva. Contacta al administrador." };
      }
      const ok = await bcrypt.compare(contrasena, registro.contrasena_hash);
      if (!ok) {
        set.status = 401;
        return { error: CREDENCIALES_INVALIDAS };
      }

      const token = await firmarToken({
        sub: registro.id,
        usuario: registro.usuario,
        colegio: registro.colegio,
      });
      return {
        token,
        usuario: registro.usuario,
        colegio: registro.colegio ?? "",
      };
    },
    {
      body: t.Object({
        usuario: t.String({ minLength: 1 }),
        contrasena: t.String({ minLength: 1 }),
      }),
    }
  )

  .get("/auth/me", async ({ headers, set }) => {
    const auth = headers.authorization ?? "";
    if (!auth.startsWith("Bearer ")) {
      set.status = 401;
      return { error: "Falta el token de sesión." };
    }
    try {
      const p = await verificarToken(auth.slice(7));
      return { usuario: p.usuario, colegio: p.colegio ?? "" };
    } catch {
      set.status = 401;
      return { error: "Sesión inválida o expirada. Vuelve a iniciar sesión." };
    }
  });

export type App = typeof app;
