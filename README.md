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

## Konsol admin dan hapus pengguna

Jalankan `supabase/admin.sql` di SQL Editor (sekali saja, aman diulang). File ini memasang fungsi hapus pengguna dan izin baca daftar file untuk admin.

Menu **Kelola pengguna** berisi ringkasan, pencarian, filter (Menunggu, Aktif, Admin, Kedaluwarsa), dan daftar undangan tiap pengguna. Undangan dianggap **kedaluwarsa 7 hari setelah tanggal sesi terakhir**. Admin bisa menghapus satu undangan, membersihkan semua yang kedaluwarsa, atau menghapus pengguna beserta semua undangan, ucapan, foto, dan musiknya. Penghapusan permanen. Undangan tanpa tanggal tidak pernah ditandai kedaluwarsa.

## Biaya aktivasi lewat Saweria

Jalankan `supabase/bayar.sql` di SQL Editor (sekali saja, aman diulang). Alurnya:
1. Pengguna daftar, akunnya belum aktif.
2. Dia membayar lewat link Saweria Anda, lalu mengunggah foto bukti bayar.
3. Di console admin, bukti muncul di bagian atas. Klik **Setujui** (akun aktif) atau **Tolak** (boleh disertai alasan, pengguna bisa unggah ulang).

Satu pembayaran memberi **1 undangan**. Pengguna yang jatahnya habis bisa membayar lagi untuk undangan tambahan, dan admin bisa menambah atau mengurangi jatah dari kartu pengguna. Menghapus undangan tidak mengembalikan jatah.

Link Saweria awalnya `https://saweria.co/reksayp` (sama seperti PinaPos). Harga, link, dan petunjuk bayar bisa diubah di console admin, bagian **Pengaturan pembayaran**. Foto bukti disimpan di bucket privat `bukti`, hanya bisa dilihat pemiliknya dan admin, dan ikut terhapus saat pengguna dihapus.

## Aplikasi admin di Android

Buka alamat situs di Chrome Android dengan akun admin, lalu pakai tombol **Pasang aplikasi** di bagian atas (atau menu Chrome, **Tambahkan ke layar utama**). Aplikasinya langsung membuka konsol admin. Ini aplikasi web (PWA), jadi pembaruan dari GitHub langsung terpakai tanpa memasang ulang.

## Link tamu
`u.html?u=alamat-undangan&to=Nama+Tamu` (dibuat otomatis di editor).
