# PinaUndangan

Undangan digital (khitan, pernikahan, aqiqah, ulang tahun, dan acara lain) yang jalan di GitHub Pages.

Alamat: https://reksa-yp.github.io/PinaUndangan/

## Hak akses
| Peran | Bisa |
|---|---|
| Admin | Mengaktifkan/menonaktifkan pengguna, menjadikan admin, mengelola semua undangan dan ucapan |
| Pengguna | Membuat dan mengubah undangan miliknya sendiri, melihat ucapan tamunya |
| Tamu | Membuka undangan dan mengirim ucapan tanpa login |

Akun baru **belum aktif** sampai diaktifkan admin. Menonaktifkan pengguna juga menutup undangannya.

## Mode demo
Selama `js/config.js` kosong, aplikasi memakai data di browser saja. Link tamu tidak bisa dibuka di HP orang lain.

## Pasang Supabase (supaya bisa dipakai sungguhan)
1. Buat project di https://supabase.com.
2. SQL Editor: tempel seluruh isi `supabase/schema.sql`, klik Run.
3. Authentication > URL Configuration: isi **Site URL** dengan alamat GitHub Pages di atas.
4. Project Settings > API: salin **Project URL** dan kunci **anon public** ke `js/config.js`, lalu commit.
5. Buka aplikasi, klik **Daftar akun baru** dengan email Anda, konfirmasi lewat email.
6. Di SQL Editor jalankan (ganti emailnya):
   `update public.profiles set role = 'admin', aktif = true where email = 'email-anda@contoh.com';`

Kunci anon memang boleh publik; aksesnya dibatasi aturan di database. Jangan pernah memasukkan kunci `service_role`.

Foto dan musik disimpan di Supabase Storage (musik maks. 15 MB, jatah gratis 1 GB). Jalankan juga `supabase/storage.sql` di SQL Editor, sekali saja. Di mode demo file dibatasi 2 MB.

## Link tamu
`u.html?u=alamat-undangan&to=Nama+Tamu` (dibuat otomatis di editor).
