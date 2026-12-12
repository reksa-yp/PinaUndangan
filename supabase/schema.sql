-- PinaUndangan: jalankan seluruh file ini di Supabase > SQL Editor (aman diulang).
create table if not exists public.profiles (
  id uuid primary key references auth.users on delete cascade,
  email text,
  nama text,
  role text not null default 'pengguna' check (role in ('admin','pengguna')),
  aktif boolean not null default false,
  created_at timestamptz not null default now()
);
create table if not exists public.undangan (
  id uuid primary key default gen_random_uuid(),
  owner uuid not null default auth.uid() references auth.users on delete cascade,
  slug text not null unique check (slug ~ '^[a-z0-9-]{3,60}$'),
  data jsonb not null check (length(data::text) < 8000000),
  created_at timestamptz not null default now()
);
create table if not exists public.ucapan (
  id bigint generated always as identity primary key,
  undangan_id uuid not null references public.undangan on delete cascade,
  nama text not null check (length(nama) between 1 and 80),
  hadir text not null check (hadir in ('Hadir','Tidak hadir','Masih ragu')),
  ucapan text not null check (length(ucapan) between 1 and 500),
  created_at timestamptz not null default now()
);

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as
$$ select exists (select 1 from profiles where id = auth.uid() and role = 'admin' and aktif) $$;
create or replace function public.is_aktif() returns boolean
language sql stable security definer set search_path = public as
$$ select exists (select 1 from profiles where id = auth.uid() and aktif) $$;

create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into profiles (id, email, nama)
  values (new.id, new.email, left(new.raw_user_meta_data->>'nama', 80))
  on conflict (id) do nothing;
  return new;
end $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();
insert into public.profiles (id, email) select id, email from auth.users on conflict (id) do nothing;

alter table public.profiles enable row level security;
alter table public.undangan enable row level security;
alter table public.ucapan enable row level security;

drop policy if exists profil_baca on public.profiles;
create policy profil_baca on public.profiles for select to authenticated using (id = auth.uid() or is_admin());
drop policy if exists profil_ubah on public.profiles;
create policy profil_ubah on public.profiles for update to authenticated using (is_admin()) with check (is_admin());

drop policy if exists und_baca on public.undangan;
create policy und_baca on public.undangan for select to authenticated using (owner = auth.uid() or is_admin());
drop policy if exists und_tambah on public.undangan;
create policy und_tambah on public.undangan for insert to authenticated with check (is_admin() or (is_aktif() and owner = auth.uid()));
drop policy if exists und_ubah on public.undangan;
create policy und_ubah on public.undangan for update to authenticated
  using (is_admin() or (is_aktif() and owner = auth.uid()))
  with check (is_admin() or (is_aktif() and owner = auth.uid()));
drop policy if exists und_hapus on public.undangan;
create policy und_hapus on public.undangan for delete to authenticated using (is_admin() or (is_aktif() and owner = auth.uid()));

drop policy if exists ucp_baca on public.ucapan;
create policy ucp_baca on public.ucapan for select to authenticated
  using (exists (select 1 from undangan u where u.id = undangan_id and (u.owner = auth.uid() or is_admin())));
drop policy if exists ucp_hapus on public.ucapan;
create policy ucp_hapus on public.ucapan for delete to authenticated
  using (exists (select 1 from undangan u where u.id = undangan_id and (u.owner = auth.uid() or is_admin())));

grant select, update on public.profiles to authenticated;
grant select, insert, update, delete on public.undangan to authenticated;
grant select, delete on public.ucapan to authenticated;

-- Tamu (tanpa login) hanya lewat fungsi di bawah, jadi daftar undangan tidak bisa diintip.
create or replace function public.lihat_undangan(p_slug text) returns jsonb
language sql stable security definer set search_path = public as
$$ select u.data from undangan u join profiles p on p.id = u.owner where u.slug = p_slug and p.aktif $$;

create or replace function public.daftar_ucapan(p_slug text)
returns table (nama text, hadir text, ucapan text)
language sql stable security definer set search_path = public as
$$ select c.nama, c.hadir, c.ucapan from ucapan c
   join undangan u on u.id = c.undangan_id join profiles p on p.id = u.owner
   where u.slug = p_slug and p.aktif order by c.id desc limit 200 $$;

create or replace function public.kirim_ucapan(p_slug text, p_nama text, p_hadir text, p_ucapan text) returns void
language plpgsql security definer set search_path = public as $$
declare v_id uuid;
begin
  select u.id into v_id from undangan u join profiles p on p.id = u.owner where u.slug = p_slug and p.aktif;
  if v_id is null then raise exception 'Undangan tidak ditemukan'; end if;
  if (select count(*) from ucapan where undangan_id = v_id and created_at > now() - interval '1 minute') >= 30 then
    raise exception 'Terlalu banyak kiriman, coba sebentar lagi';
  end if;
  insert into ucapan (undangan_id, nama, hadir, ucapan) values (v_id, trim(p_nama), p_hadir, trim(p_ucapan));
end $$;

grant execute on function public.lihat_undangan(text), public.daftar_ucapan(text),
  public.kirim_ucapan(text, text, text, text) to anon, authenticated;

-- Setelah mendaftar lewat aplikasi, jadikan akun Anda admin (ganti emailnya), jalankan terpisah:
-- update public.profiles set role = 'admin', aktif = true where email = 'email-anda@contoh.com';
