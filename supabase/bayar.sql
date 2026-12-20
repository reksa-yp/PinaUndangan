-- PinaUndangan: biaya aktivasi akun. Jalankan sekali di Supabase > SQL Editor (aman diulang).
-- Jalankan setelah schema.sql, storage.sql, dan admin.sql.

-- Jatah undangan per akun. 'terpakai' bertambah tiap undangan dibuat dan tidak berkurang saat dihapus.
alter table public.profiles add column if not exists kuota int not null default 1 check (kuota between 0 and 1000);
alter table public.profiles add column if not exists terpakai int not null default 0;
update public.profiles p set terpakai = greatest(terpakai, (select count(*) from public.undangan u where u.owner = p.id)::int);
update public.profiles set kuota = greatest(kuota, terpakai);

create or replace function public.hitung_terpakai() returns trigger
language plpgsql security definer set search_path = public as $$
begin update profiles set terpakai = terpakai + 1 where id = new.owner; return new; end $$;
drop trigger if exists undangan_terpakai on public.undangan;
create trigger undangan_terpakai after insert on public.undangan for each row execute function public.hitung_terpakai();

create or replace function public.boleh_tambah() returns boolean
language sql stable security definer set search_path = public as
$$ select exists (select 1 from profiles where id = auth.uid() and aktif and (role = 'admin' or terpakai < kuota)) $$;
drop policy if exists und_tambah on public.undangan;
create policy und_tambah on public.undangan for insert to authenticated with check (owner = auth.uid() and boleh_tambah());

-- Pengaturan pembayaran (satu baris). Boleh dibaca siapa saja agar harga tampil di halaman daftar.
create table if not exists public.pengaturan (
  id int primary key default 1 check (id = 1),
  harga int not null default 25000 check (harga between 0 and 100000000),
  saweria_url text not null default 'https://saweria.co/reksayp' check (length(saweria_url) < 300),
  petunjuk text not null default '' check (length(petunjuk) < 1000)
);
insert into public.pengaturan (id) values (1) on conflict (id) do nothing;
update public.pengaturan set saweria_url = 'https://saweria.co/reksayp' where id = 1 and saweria_url = '';
alter table public.pengaturan enable row level security;
drop policy if exists set_baca on public.pengaturan;
create policy set_baca on public.pengaturan for select to anon, authenticated using (true);
drop policy if exists set_ubah on public.pengaturan;
create policy set_ubah on public.pengaturan for update to authenticated using (is_admin()) with check (is_admin());
grant select on public.pengaturan to anon, authenticated;
grant update on public.pengaturan to authenticated;

-- Bukti pembayaran.
create table if not exists public.pembayaran (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  jumlah int not null default 0,
  bukti text not null,
  status text not null default 'menunggu' check (status in ('menunggu','disetujui','ditolak')),
  catatan text check (length(catatan) < 300),
  created_at timestamptz not null default now(),
  diputuskan_at timestamptz
);
create unique index if not exists pembayaran_satu_menunggu on public.pembayaran (user_id) where status = 'menunggu';
create or replace function public.isi_jumlah() returns trigger
language plpgsql security definer set search_path = public as $$
begin new.jumlah := (select harga from pengaturan where id = 1); return new; end $$;
drop trigger if exists pembayaran_jumlah on public.pembayaran;
create trigger pembayaran_jumlah before insert on public.pembayaran for each row execute function public.isi_jumlah();

alter table public.pembayaran enable row level security;
drop policy if exists byr_baca on public.pembayaran;
create policy byr_baca on public.pembayaran for select to authenticated using (user_id = auth.uid() or is_admin());
drop policy if exists byr_tambah on public.pembayaran;
create policy byr_tambah on public.pembayaran for insert to authenticated
  with check (user_id = auth.uid() and status = 'menunggu' and bukti like auth.uid()::text || '/%');
grant select, insert on public.pembayaran to authenticated;

-- Admin memutuskan. Akun belum aktif menjadi aktif; akun yang sudah aktif mendapat 1 jatah undangan tambahan.
create or replace function public.setujui_pembayaran(p_id uuid) returns void
language plpgsql security definer set search_path = public as $$
declare v uuid;
begin
  if not public.is_admin() then raise exception 'Hanya admin'; end if;
  update pembayaran set status = 'disetujui', catatan = null, diputuskan_at = now()
    where id = p_id and status = 'menunggu' returning user_id into v;
  if v is null then raise exception 'Pembayaran tidak ditemukan atau sudah diputuskan'; end if;
  if (select aktif from profiles where id = v) then update profiles set kuota = kuota + 1 where id = v;
  else update profiles set aktif = true where id = v; end if;
end $$;
create or replace function public.tolak_pembayaran(p_id uuid, p_catatan text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'Hanya admin'; end if;
  update pembayaran set status = 'ditolak', catatan = left(nullif(trim(p_catatan), ''), 300), diputuskan_at = now()
    where id = p_id and status = 'menunggu';
  if not found then raise exception 'Pembayaran tidak ditemukan atau sudah diputuskan'; end if;
end $$;
revoke all on function public.setujui_pembayaran(uuid), public.tolak_pembayaran(uuid, text) from public, anon;
grant execute on function public.setujui_pembayaran(uuid), public.tolak_pembayaran(uuid, text) to authenticated;

-- Tempat foto bukti (privat). Pemilik mengunggah ke foldernya sendiri; admin bisa melihat dan menghapus semua.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('bukti', 'bukti', false, 5242880, array['image/jpeg','image/png','image/webp'])
on conflict (id) do update set public = false, file_size_limit = 5242880, allowed_mime_types = excluded.allowed_mime_types;
drop policy if exists bukti_tambah on storage.objects;
create policy bukti_tambah on storage.objects for insert to authenticated
  with check (bucket_id = 'bukti' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists bukti_baca on storage.objects;
create policy bukti_baca on storage.objects for select to authenticated
  using (bucket_id = 'bukti' and ((storage.foldername(name))[1] = auth.uid()::text or public.is_admin()));
drop policy if exists bukti_hapus on storage.objects;
create policy bukti_hapus on storage.objects for delete to authenticated
  using (bucket_id = 'bukti' and public.is_admin());
