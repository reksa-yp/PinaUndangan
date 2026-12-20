-- PinaUndangan: fitur hapus pengguna dan akses file untuk admin.
-- Jalankan sekali di Supabase > SQL Editor (aman diulang). Jalankan setelah schema.sql dan storage.sql.

-- Hapus pengguna beserta undangan dan ucapannya. Hanya admin; admin lain harus diturunkan dulu.
create or replace function public.hapus_pengguna(p_id uuid) returns void
language plpgsql security definer set search_path = public, auth as $$
begin
  if not public.is_admin() then raise exception 'Hanya admin yang boleh menghapus pengguna'; end if;
  if p_id = auth.uid() then raise exception 'Akun sendiri tidak bisa dihapus'; end if;
  if exists (select 1 from public.profiles where id = p_id and role = 'admin') then
    raise exception 'Turunkan dulu dari admin sebelum menghapus';
  end if;
  delete from auth.users where id = p_id;
end $$;
revoke all on function public.hapus_pengguna(uuid) from public, anon;
grant execute on function public.hapus_pengguna(uuid) to authenticated;

-- Membaca daftar file: pemilik untuk foldernya sendiri, admin untuk semua. Perlu agar penghapusan file lewat aplikasi berjalan.
drop policy if exists media_baca on storage.objects;
create policy media_baca on storage.objects for select to authenticated
  using (bucket_id = 'media' and ((storage.foldername(name))[1] = auth.uid()::text or public.is_admin()));
