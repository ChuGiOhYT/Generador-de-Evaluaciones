# API de Cuentas — Generador de Evaluaciones

API mínima que maneja el **login** de las docentes. Reemplaza la autenticación
que hoy hace el cliente contra Google Sheets: ahora las credenciales viven en
**Supabase** y los secretos en el servidor, no dentro del instalador.

> Etapa actual: **solo cuentas (login)**. El consumo de IA se agregará después.

## Stack
- **Elysia** (framework web, APIs estándar → corre en Node, Bun y Vercel)
- **Supabase** (Postgres) como base de datos de usuarios
- **jose** para los tokens de sesión (JWT), **bcryptjs** para las contraseñas

## Rutas
| Método | Ruta | Protegida | Qué hace |
|---|---|---|---|
| GET | `/health` | No | Chequeo de estado |
| POST | `/auth/login` | No | Valida usuario/contraseña → devuelve `{ token, usuario, colegio }` |
| GET | `/auth/me` | Sí (Bearer token) | Confirma la sesión |

## Desarrollo local (con Node, sin Bun)
```bash
npm install
npm run dev
```
Sin un archivo `.env`, arranca en **modo desarrollo** con un usuario de prueba
(`demo` / `demo1234`) en memoria — útil para probar sin Supabase todavía.

Probar:
```bash
curl http://localhost:8787/health
curl -X POST http://localhost:8787/auth/login -H "Content-Type: application/json" -d "{\"usuario\":\"demo\",\"contrasena\":\"demo1234\"}"
```

## Puesta en marcha real

1. **Supabase**: crear un proyecto → SQL Editor → ejecutar `sql/schema.sql`.
2. **Variables de entorno** (copiar `.env.example` a `.env` en local; en Vercel,
   Settings → Environment Variables):
   - `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` (Project Settings → API)
   - `JWT_SECRET` (aleatorio y largo), `JWT_EXPIRES` (ej. `7d`)
3. **Cargar usuarios**: migrar los del Google Sheet actual a la tabla `usuarios`
   (los hashes bcrypt se conservan → las docentes mantienen su contraseña).
4. **Deploy a Vercel**: importar el repo (carpeta `servidor/`), cargar las
   variables de entorno, desplegar. `vercel.json` ya enruta todo a la función.

## Seguridad
- La `service_role` key y el `JWT_SECRET` viven **solo** en el servidor.
- La tabla `usuarios` tiene RLS activado: solo el servidor (service_role) la lee.
- El cliente solo guarda la URL del API y, tras el login, el token del usuario.
