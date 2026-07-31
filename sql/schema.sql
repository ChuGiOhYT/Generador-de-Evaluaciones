-- schema.sql — Estructura de la base de datos en Supabase.
-- Pégalo en Supabase → SQL Editor y ejecútalo.

-- Tabla de usuarios (docentes autorizados)
create table if not exists usuarios (
  id               uuid primary key default gen_random_uuid(),
  usuario          text unique not null,
  contrasena_hash  text not null,        -- bcrypt (compatible con los hashes actuales)
  activo           boolean not null default true,
  colegio          text,
  rol              text default 'docente',
  creado_en        timestamptz not null default now()
);

create index if not exists idx_usuarios_usuario on usuarios (usuario);

-- Seguridad: activar RLS. Sin políticas, la tabla queda inaccesible para la
-- clave pública (anon). La API usa la service_role key, que SALTA RLS, así que
-- solo el servidor puede leerla. Nadie más.
alter table usuarios enable row level security;

-- (Opcional — se usará en la fase de IA) registro de uso para cuotas/monitoreo
create table if not exists uso (
  id                bigint generated always as identity primary key,
  usuario_id        uuid references usuarios(id) on delete cascade,
  momento           timestamptz not null default now(),
  tipo_instrumento  text,
  proveedor         text
);
alter table uso enable row level security;

-- Ejemplo de inserción de un usuario (genera el hash con gestionar_usuarios.py
-- del cliente, o con: node -e "console.log(require('bcryptjs').hashSync('LA_CLAVE',10))")
-- insert into usuarios (usuario, contrasena_hash, activo, colegio)
-- values ('profe.ejemplo', '$2b$10$....hash....', true, 'Mi Colegio');
