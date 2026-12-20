-- PinaUndangan: tempat file foto dan musik. Jalankan sekali di Supabase > SQL Editor (aman diulang).
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', true, 15728640,
  array['image/jpeg','image/png','image/webp','audio/mpeg','audio/mp3','audio/mp4','audio/x-m4a','audio/aac','audio/wav','audio/ogg'])
on conflict (id) do update set public = true, file_size_limit = 15728640, allowed_mime_types = excluded.allowed_mime_types;

-- Hanya akun aktif yang bisa mengunggah, dan hanya ke folder miliknya sendiri.
drop policy if exists media_tambah on storage.objects;
create policy media_tambah on storage.objects for insert to authenticated
  with check (bucket_id = 'media' and (storage.foldername(name))[1] = auth.uid()::text and public.is_aktif());
drop policy if exists media_hapus on storage.objects;
create policy media_hapus on storage.objects for delete to authenticated
  using (bucket_id = 'media' and ((storage.foldername(name))[1] = auth.uid()::text or public.is_admin()));

-- Membaca daftar file (pemilik untuk foldernya sendiri, admin untuk semua), perlu untuk menghapus file lewat aplikasi.
drop policy if exists media_baca on storage.objects;
create policy media_baca on storage.objects for select to authenticated
  using (bucket_id = 'media' and ((storage.foldername(name))[1] = auth.uid()::text or public.is_admin()));
