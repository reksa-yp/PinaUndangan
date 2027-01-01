/* Data dasar undangan: warna, jenis acara, pesan WhatsApp, dan pembersih data. Dipakai dashboard dan halaman tamu. */
const esc = window.esc;
const TEMA = {
  emas: {n:'Krem emas', c:'#f6f1e7', k:'#fffdf8', i:'#2e2a24', a:'#8a6a2f', d:'#e7d9b8', o:'#fff'},
  hijau:{n:'Hijau',     c:'#eef3ec', k:'#fbfdf9', i:'#1f2d24', a:'#1f6b4a', d:'#cfe0ce', o:'#fff'},
  biru: {n:'Biru',      c:'#ecf2f8', k:'#fbfdff', i:'#1c2736', a:'#1f5288', d:'#cbdbee', o:'#fff'},
  pink: {n:'Merah muda',c:'#fbeef0', k:'#fffafb', i:'#3a252b', a:'#a8485f', d:'#f0d1d8', o:'#fff'},
  malam:{n:'Malam',     c:'#141a2b', k:'#1d253a', i:'#f1ead9', a:'#d8b36a', d:'#3a4562', o:'#1a1a1a'},
  sogan:{n:'Cokelat sogan', c:'#f1e3cb', k:'#fff8ea', i:'#33210f', a:'#7a4518', d:'#e2c79b', o:'#fff'},
  marun:{n:'Marun emas', c:'#2b0d14', k:'#3b131d', i:'#f8e9dc', a:'#e3b26a', d:'#5d2430', o:'#2b0d14'}
};
const salam = 'Assalamu’alaikum Warahmatullahi Wabarakatuh.\n\n';
const tutup = 'Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu.\n\nWassalamu’alaikum Warahmatullahi Wabarakatuh.';
const SAPA = 'Assalamu’alaikum Warahmatullahi Wabarakatuh.\n\nKepada Yth. Bapak/Ibu/Saudara/i {tamu},\n\nTanpa mengurangi rasa hormat, perkenankan kami mengundang Bapak/Ibu/Saudara/i untuk hadir serta memberikan doa restu pada acara ';
const SALAM = '\n\nWassalamu’alaikum Warahmatullahi Wabarakatuh.\nHormat kami,\n{pengundang}';
const PESAN = {
  nikah: SAPA+'pernikahan kami:\n\n{nama}\n\n{acara}\n\nBerikut tautan undangan kami untuk info lengkap:\n{link}\n\nMerupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir di momen bahagia ini.'+SALAM,
  khitan: SAPA+'khitanan putra kami:\n\n{nama}\n\n{acara}\n\nBerikut tautan undangan kami untuk info lengkap:\n{link}\n\nMerupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu.'+SALAM,
  aqiqah: SAPA+'aqiqah anak kami:\n\n{nama}\n\n{acara}\n\nBerikut tautan undangan kami untuk info lengkap:\n{link}\n\nMerupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu.'+SALAM,
  ultah: 'Halo {tamu}!\n\nKami mengundang kamu ke acara ulang tahun {nama}.\n\n{acara}\n\nInfo lengkap acara ada di sini:\n{link}\n\nDitunggu kehadirannya ya.\nSalam,\n{pengundang}',
  lain: 'Kepada Yth. Bapak/Ibu/Saudara/i {tamu},\n\nDengan hormat, kami mengundang Anda untuk hadir pada acara {judul} {nama}.\n\n{acara}\n\nInfo lengkap acara:\n{link}\n\nTerima kasih atas kehadiran dan doa restunya.\nHormat kami,\n{pengundang}'
};
// [nama jenis, judul, nama utama, keterangan, kalimat pembuka, sesi, warna]
const JENIS = {
 khitan:['Khitan','Walimatul Khitan','Muhammad Fulan','Putra pertama dari\nBapak ... & Ibu ...',salam+'Dengan memohon rahmat Allah SWT, kami bermaksud menyelenggarakan syukuran khitanan putra kami:',['Syukuran Khitan'],'hijau'],
 nikah:['Pernikahan','The Wedding of','Andi & Sari','Andi, putra Bapak ... & Ibu ...\n\ndengan\n\nSari, putri Bapak ... & Ibu ...',salam+'Dengan memohon rahmat dan ridho Allah SWT, kami bermaksud menyelenggarakan pernikahan putra-putri kami:',['Akad Nikah','Resepsi'],'emas'],
 aqiqah:['Aqiqah','Tasyakuran Aqiqah','Aisyah Putri','Lahir: ...\nAnak dari Bapak ... & Ibu ...',salam+'Dengan penuh rasa syukur, kami mengundang Anda pada acara aqiqah anak kami:',['Aqiqah'],'biru'],
 ultah:['Ulang tahun','Undangan Ulang Tahun','Alya','Ulang tahun ke-5','Halo! Yuk datang dan rayakan hari bahagia ini bersama kami.',['Pesta Ulang Tahun'],'pink'],
 lain:['Acara lain','Undangan','Tasyakuran Keluarga','','Dengan hormat, kami mengundang Bapak/Ibu/Saudara/i untuk hadir pada acara kami.',['Acara'],'emas']
};
const KODE_JENIS = k => Object.hasOwn(JENIS, k) ? k : 'lain';
const hariKe = n => { const d = new Date(); d.setDate(d.getDate() + n); return d.toLocaleDateString('en-CA'); };
const sesiBaru = (nama, tanggal = hariKe(30)) => ({nama, tanggal, mulai:'09:00', selesai:'', tempat:'Kediaman Keluarga', alamat:'', maps:''});
function preset(k){
  const p = JENIS[k];
  return {jenis:k, tpl:'daun', tema:p[6], zona:'WIB', judul:p[1], nama:p[2], detail:p[3], pembuka:p[4],
    penutup:(k === 'ultah' || k === 'lain') ? 'Kehadiran Anda sangat kami nantikan. Terima kasih.' : tutup,
    pengundang:'Keluarga Besar ...', pesanWA:PESAN[k], acara:p[5].map(n => sesiBaru(n)), foto:'', galeri:[], musik:'', rekening:[], alamatKado:''};
}
const urlAman = u => /^(https?:\/\/|data:(image|audio)\/|blob:)/i.test(u || '') ? String(u) : '';
// Merapikan data dari database: nilai pilihan dibatasi ke daftar yang dikenal, undangan lama tanpa template memakai Gerbang Daun.
function rapi(d){
  const jenis = KODE_JENIS(d?.jenis), x = {...preset(jenis), ...d, jenis}, t = v => typeof v === 'string' ? v : v == null ? '' : String(v);
  x.tema = Object.hasOwn(TEMA, x.tema) ? x.tema : 'emas'; x.tpl = Object.hasOwn(TPL, x.tpl) ? x.tpl : 'daun'; x.zona = ['WIB','WITA','WIT'].includes(x.zona) ? x.zona : 'WIB';
  ['judul','nama','detail','pembuka','penutup','pengundang','pesanWA','alamatKado'].forEach(k => x[k] = t(x[k]));
  x.acara = (Array.isArray(x.acara) ? x.acara : []).filter(Boolean).map(a => Object.fromEntries(['nama','tanggal','mulai','selesai','tempat','alamat','maps'].map(k => [k, t(a[k])])));
  x.acara.forEach(a => { if (!/^\d{4}-\d\d-\d\d$/.test(a.tanggal)) a.tanggal = ''; if (!/^\d\d:\d\d/.test(a.mulai)) a.mulai = ''; });
  x.rekening = (Array.isArray(x.rekening) ? x.rekening : []).filter(Boolean).map(a => ({bank:t(a.bank), nomor:t(a.nomor), nama:t(a.nama)}));
  x.foto = urlAman(x.foto); x.musik = urlAman(x.musik); x.galeri = (Array.isArray(x.galeri) ? x.galeri : []).map(urlAman).filter(Boolean);
  return x;
}
const tglObj = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const tglP = (s, o = {weekday:'long', day:'numeric', month:'long', year:'numeric'}) => s ? tglObj(s).toLocaleDateString('id-ID', o) : 'Tanggal belum diisi';
const ZONA = {WIB:'+07:00', WITA:'+08:00', WIT:'+09:00'};
const waktuAcara = (x, a, jam) => new Date(`${a.tanggal}T${(jam || '00:00').slice(0, 5)}:00${ZONA[x.zona]}`);
