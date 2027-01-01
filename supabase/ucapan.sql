-- PinaUndangan: sembunyikan ucapan dari halaman undangan tanpa menghapusnya.
-- Jalankan sekali di Supabase > SQL Editor (aman diulang). Jalankan setelah schema.sql.

alter table public.ucapan add column if not exists tampil boolean not null default true;

-- Pemilik undangan dan admin hanya boleh mengubah kolom 'tampil', bukan isi ucapan tamu.
drop policy if exists ucp_ubah on public.ucapan;
create policy ucp_ubah on public.ucapan for update to authenticated
  using (exists (select 1 from undangan u where u.id = undangan_id and (u.owner = auth.uid() or is_admin())))
  with check (exists (select 1 from undangan u where u.id = undangan_id and (u.owner = auth.uid() or is_admin())));
revoke update on public.ucapan from anon, authenticated;
grant update (tampil) on public.ucapan to authenticated;

-- Halaman tamu hanya memuat ucapan yang ditampilkan.
create or replace function public.daftar_ucapan(p_slug text)
returns table (nama text, hadir text, ucapan text)
language sql stable security definer set search_path = public as
$$ select c.nama, c.hadir, c.ucapan from ucapan c
   join undangan u on u.id = c.undangan_id join profiles p on p.id = u.owner
   where u.slug = p_slug and p.aktif and c.tampil order by c.id desc limit 200 $$;
grant execute on function public.daftar_ucapan(text) to anon, authenticated;
