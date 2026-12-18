-- Ejecuta este archivo en Supabase > SQL Editor.
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  role text not null default 'member' check (role in ('member','admin')),
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "Users can read their own profile"
on public.profiles for select
to authenticated
using (auth.uid() = id);

-- Los cambios de perfil se habilitarán mediante una acción de servidor validada.
-- No se concede UPDATE directo para impedir escaladas de privilegios sobre el rol.


create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, new.raw_user_meta_data ->> 'full_name');
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- No se permite que un usuario se convierta en administrador desde el navegador.
-- Asigna el rol admin manualmente desde el panel SQL a cuentas de confianza:
-- update public.profiles set role = 'admin' where id = 'UUID_DEL_USUARIO';

-- Contenido gestionable desde el panel de administración.
create or replace function public.is_voltage_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
    where id = (select auth.uid()) and role = 'admin'
  );
$$;

create table if not exists public.channels (
  id text primary key,
  name text not null,
  category text not null default 'GENERAL',
  color text not null default '#e33b26',
  stream_url text not null default '',
  description text not null default '',
  sort_order integer not null default 0,
  updated_at timestamptz not null default now()
);
create table if not exists public.programs (
  id uuid primary key default gen_random_uuid(),
  channel_id text not null references public.channels(id) on delete cascade,
  title text not null,
  description text not null default '',
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  created_at timestamptz not null default now(),
  check (ends_at > starts_at)
);
create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null default '',
  status text not null default 'upcoming' check (status in ('upcoming','live','ended')),
  starts_at timestamptz,
  stream_url text not null default '',
  created_at timestamptz not null default now()
);
create table if not exists public.news (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  excerpt text not null default '',
  category text not null default 'VOLTAGE',
  published boolean not null default false,
  created_at timestamptz not null default now()
);
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category text not null default '',
  description text not null default '',
  published boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.channels enable row level security;
alter table public.programs enable row level security;
alter table public.events enable row level security;
alter table public.news enable row level security;
alter table public.projects enable row level security;

drop policy if exists "Public can read channels" on public.channels;
create policy "Public can read channels" on public.channels for select to anon, authenticated using (true);
drop policy if exists "Admins manage channels" on public.channels;
create policy "Admins manage channels" on public.channels for all to authenticated using (public.is_voltage_admin()) with check (public.is_voltage_admin());

drop policy if exists "Public can read programs" on public.programs;
create policy "Public can read programs" on public.programs for select to anon, authenticated using (true);
drop policy if exists "Admins manage programs" on public.programs;
create policy "Admins manage programs" on public.programs for all to authenticated using (public.is_voltage_admin()) with check (public.is_voltage_admin());

drop policy if exists "Public can read events" on public.events;
create policy "Public can read events" on public.events for select to anon, authenticated using (true);
drop policy if exists "Admins manage events" on public.events;
create policy "Admins manage events" on public.events for all to authenticated using (public.is_voltage_admin()) with check (public.is_voltage_admin());

drop policy if exists "Public can read published news" on public.news;
create policy "Public can read published news" on public.news for select to anon, authenticated using (published or public.is_voltage_admin());
drop policy if exists "Admins manage news" on public.news;
create policy "Admins manage news" on public.news for all to authenticated using (public.is_voltage_admin()) with check (public.is_voltage_admin());

drop policy if exists "Public can read published projects" on public.projects;
create policy "Public can read published projects" on public.projects for select to anon, authenticated using (published or public.is_voltage_admin());
drop policy if exists "Admins manage projects" on public.projects;
create policy "Admins manage projects" on public.projects for all to authenticated using (public.is_voltage_admin()) with check (public.is_voltage_admin());

-- Permisos SQL; las políticas RLS anteriores siguen aplicándose.
grant select on public.channels, public.programs, public.events, public.news, public.projects to anon, authenticated;
grant insert, update, delete on public.channels, public.programs, public.events, public.news, public.projects to authenticated;

-- VOLTAGE PLAY: catálogo audiovisual (series, temporadas, episodios y películas).
create table if not exists public.play_titles (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  synopsis text not null default '',
  content_type text not null default 'series' check (content_type in ('series','movie','documentary','special')),
  poster_url text not null default '',
  hero_url text not null default '',
  year integer,
  maturity_rating text not null default '',
  featured boolean not null default false,
  published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.play_seasons (
  id uuid primary key default gen_random_uuid(),
  title_id uuid not null references public.play_titles(id) on delete cascade,
  season_number integer not null,
  title text not null default '',
  unique(title_id, season_number)
);
create table if not exists public.play_episodes (
  id uuid primary key default gen_random_uuid(),
  season_id uuid not null references public.play_seasons(id) on delete cascade,
  episode_number integer not null,
  title text not null,
  synopsis text not null default '',
  duration_minutes integer,
  video_url text not null default '',
  thumbnail_url text not null default '',
  published boolean not null default false,
  unique(season_id, episode_number)
);
create table if not exists public.play_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  episode_id uuid references public.play_episodes(id) on delete cascade,
  title_id uuid references public.play_titles(id) on delete cascade,
  position_seconds integer not null default 0,
  duration_seconds integer not null default 0,
  updated_at timestamptz not null default now(),
  check (episode_id is not null or title_id is not null),
  unique(user_id, episode_id)
);
alter table public.play_titles enable row level security;
alter table public.play_seasons enable row level security;
alter table public.play_episodes enable row level security;
alter table public.play_progress enable row level security;
drop policy if exists "Public can read published play titles" on public.play_titles;
create policy "Public can read published play titles" on public.play_titles for select to anon, authenticated using (published or public.is_voltage_admin());
drop policy if exists "Admins manage play titles" on public.play_titles;
create policy "Admins manage play titles" on public.play_titles for all to authenticated using (public.is_voltage_admin()) with check (public.is_voltage_admin());
drop policy if exists "Public can read published seasons" on public.play_seasons;
create policy "Public can read published seasons" on public.play_seasons for select to anon, authenticated using (exists(select 1 from public.play_titles t where t.id=title_id and (t.published or public.is_voltage_admin())));
drop policy if exists "Admins manage play seasons" on public.play_seasons;
create policy "Admins manage play seasons" on public.play_seasons for all to authenticated using (public.is_voltage_admin()) with check (public.is_voltage_admin());
drop policy if exists "Public can read published episodes" on public.play_episodes;
create policy "Public can read published episodes" on public.play_episodes for select to anon, authenticated using (published or public.is_voltage_admin());
drop policy if exists "Admins manage play episodes" on public.play_episodes;
create policy "Admins manage play episodes" on public.play_episodes for all to authenticated using (public.is_voltage_admin()) with check (public.is_voltage_admin());
drop policy if exists "Users manage own play progress" on public.play_progress;
create policy "Users manage own play progress" on public.play_progress for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
grant select on public.play_titles, public.play_seasons, public.play_episodes to anon, authenticated;
grant insert, update, delete on public.play_titles, public.play_seasons, public.play_episodes to authenticated;
grant select, insert, update, delete on public.play_progress to authenticated;
