# PinaUndangan

Undangan digital (khitan, pernikahan, aqiqah, ulang tahun, dan acara lain) yang jalan di GitHub Pages.

Alamat: https://pinaundangan.hdt-bersama.web.id/

## Hak akses
| Peran | Bisa |
|---|---|
| Admin | Mengaktifkan/menonaktifkan pengguna, menjadikan admin, mengelola semua undangan dan ucapan |
| Pengguna | Membuat dan mengubah undangan miliknya sendiri, melihat ucapan tamunya |
| Tamu | Membuka undangan dan mengirim ucapan tanpa login |

Akun baru **belum aktif** sampai diaktifkan admin. Menonaktifkan pengguna juga menutup undangannya.

## Template undangan
Ada 12 template (`js/templat.js`) dan 7 warna (`js/dasar.js`). Dashboard dan halaman tamu memakai tampilan yang sama dari `js/undangan.js` dan `undangan.css`, jadi pratinjau selalu sama dengan yang dilihat tamu. Undangan lama yang belum punya template memakai **Gerbang Daun**.

Undangan baru disimpan lewat tombol **Simpan undangan** dan memakai 1 jatah. Setelah itu setiap perubahan tersimpan otomatis.

## Mode demo
Selama `js/config.js` kosong, aplikasi memakai data di browser saja. Link tamu tidak bisa dibuka di HP orang lain.

## Pasang Supabase (supaya bisa dipakai sungguhan)
1. Buat project di https://supabase.com.
2. SQL Editor: tempel seluruh isi `supabase/schema.sql`, klik Run.
3. Authentication > URL Configuration: isi **Site URL** dengan alamat GitHub Pages di atas.
4. Project Settings > API: salin **Project URL** dan kunci **anon public** ke `js/config.js`, lalu commit.
5. Buka aplikasi, pilih **Daftar** dengan email Anda, konfirmasi lewat email.
6. Di SQL Editor jalankan (ganti emailnya):
   `update public.profiles set role = 'admin', aktif = true where email = 'email-anda@contoh.com';`

Kunci anon memang boleh publik; aksesnya dibatasi aturan di database. Jangan pernah memasukkan kunci `service_role`.

Foto dan musik disimpan di Supabase Storage (musik maks. 15 MB, jatah gratis 1 GB). Jalankan juga `supabase/storage.sql` di SQL Editor, sekali saja. Di mode demo file dibatasi 2 MB.

## Konsol admin dan hapus pengguna

Jalankan `supabase/admin.sql` di SQL Editor (sekali saja, aman diulang). File ini memasang fungsi hapus pengguna dan izin baca daftar file untuk admin.

Konsol admin punya empat menu: **Pembayaran** (memeriksa bukti bayar), **Pengguna** (pencarian, filter, jatah, status akun), **Undangan** (garis waktu semua undangan), dan **Harga**. Undangan dianggap **kedaluwarsa 7 hari setelah tanggal sesi terakhir**. Admin bisa menghapus satu undangan, membersihkan semua yang kedaluwarsa, atau menghapus pengguna beserta semua undangan, ucapan, foto, dan musiknya. Penghapusan permanen. Undangan tanpa tanggal tidak pernah ditandai kedaluwarsa.

## Sembunyikan ucapan

Jalankan `supabase/ucapan.sql` di SQL Editor (sekali saja, aman diulang). Setelah itu setiap ucapan punya tombol **Tampil di undangan**. Sebelum dijalankan, tombolnya tidak muncul dan fitur lain tetap normal.

## Biaya aktivasi lewat Saweria

Jalankan `supabase/bayar.sql` di SQL Editor (sekali saja, aman diulang). Alurnya:
1. Pengguna daftar, akunnya belum aktif.
2. Dia membayar lewat link Saweria Anda, lalu mengunggah foto bukti bayar.
3. Di console admin, bukti muncul di menu **Pembayaran**. Klik **Setujui** (akun aktif) atau **Tolak** (boleh disertai alasan, pengguna bisa unggah ulang).

Satu pembayaran memberi **1 undangan**. Pengguna yang jatahnya habis bisa membayar lagi untuk undangan tambahan, dan admin bisa menambah atau mengurangi jatah dari kartu pengguna. Menghapus undangan tidak mengembalikan jatah.

Link Saweria awalnya `https://saweria.co/reksayp` (sama seperti PinaPos). Harga, link, dan petunjuk bayar bisa diubah di console admin, menu **Harga**. Foto bukti disimpan di bucket privat `bukti`, hanya bisa dilihat pemiliknya dan admin, dan ikut terhapus saat pengguna dihapus.

## Rating di situs ASKER

Pembuat undangan diajak memberi rating 3 hari setelah undangan pertamanya dibuat, lalu tiap 3 hari sampai akunnya menilai. Ada juga tombol **Beri rating** di menu. Tamu dan admin tidak pernah diajak. Rating dikirim ke server ASKER dan langsung tampil di situs ASKER; balas atau hapus lewat ASKER Admin. Satu akun satu rating.

## Aplikasi admin di Android

Buka alamat situs di Chrome Android dengan akun admin, lalu pilih menu Chrome, **Tambahkan ke layar utama**. Aplikasinya langsung membuka konsol admin. Ini aplikasi web (PWA), jadi pembaruan dari GitHub langsung terpakai tanpa memasang ulang.

## Link tamu
`u.html?u=alamat-undangan&to=Nama+Tamu` (dibuat otomatis di editor).
