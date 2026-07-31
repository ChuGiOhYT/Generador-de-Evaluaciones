/**
 * tokens.ts — Firma y verificación de los tokens de sesión (JWT).
 *
 * Usa `jose` (APIs web estándar), que funciona igual en Node, en Bun y en
 * Vercel. El token se firma con HS256 y el secreto de JWT_SECRET.
 */
import { SignJWT, jwtVerify, type JWTPayload } from "jose";
import { config, requireJwtSecret } from "./config.js";

const secret = new TextEncoder().encode(requireJwtSecret());

export interface SesionPayload extends JWTPayload {
  sub: string; // id del usuario
  usuario: string;
  colegio: string | null;
}

export async function firmarToken(datos: Omit<SesionPayload, keyof JWTPayload>): Promise<string> {
  return await new SignJWT(datos as JWTPayload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(config.jwtExpires)
    .sign(secret);
}

export async function verificarToken(token: string): Promise<SesionPayload> {
  const { payload } = await jwtVerify(token, secret);
  return payload as SesionPayload;
}
