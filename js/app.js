/* Dashboard pengguna dan konsol admin. Semua data lewat Store (js/store.js). */
{
const $ = id => document.getElementById(id), app = $('app'), e = esc;
const rp = n => 'Rp' + Number(n || 0).toLocaleString('id-ID');
const acakId = () => Math.random().toString(36).slice(2, 9);
const ic = {
  surat:'<path d="M3 6h18v13H3zM3 7l9 7 9-7"/>', tamu:'<circle cx="9" cy="8" r="4"/><path d="M2 21c0-4 3-6 7-6s7 2 7 6M17 5a4 4 0 0 1 0 7M19 15c2 1 3 3 3 6"/>',
  ucap:'<path d="M4 4h16v12H10l-6 5z"/>', nota:'<path d="M5 3h14v18l-3-2-4 2-4-2-3 2zM9 8h6M9 12h6"/>', tgl:'<path d="M4 5h16v16H4zM4 10h16M8 2v5M16 2v5"/>',
  harga:'<path d="M3 12V3h9l9 9-9 9z"/><circle cx="8" cy="8" r="1.5"/>', cari:'<circle cx="11" cy="11" r="7"/><path d="m16 16 5 5"/>', bawah:'<path d="m6 9 6 6 6-6"/>'
};
const I = (k, c = '') => `<svg class="i ${c}" viewBox="0 0 24 24" aria-hidden="true">${ic[k]}</svg>`;
const logo = '<img class="mk" src="icons/logo-nanas.png" alt=""><img class="wd" src="icons/logo-tulisan.png" alt="PinaUndangan, undangan digital">';

// S: data yang dimuat dari server. x di S.inv = {id, slug, owner, d: isi undangan, tamu, ucapan, ringkas, draf}
const S = {me:null, set:{harga:0, saweria_url:'', petunjuk:''}, inv:[], users:[], antre:[], putusan:[], bayar:[], butuhSql:false, lihat:'undangan', pilih:null, tab:'template', beli:false};
let buka = false, namaTamu = 'Nama Tamu', cariU = '', fU = 'semua', bukaU = null, cariT = '', fT = 'semua', gTamu = null, fUc = 'semua', fTp = 'semua', authTab = 'masuk', authIsi = {}, alasan = '', pilihB = null, riwayat = [], terakhir = '', tt, tundaan = null, pasang;
const admin = () => S.me?.role === 'admin' && S.me.aktif;
const inv = () => S.inv.find(x => x.id === S.pilih);
const milik = id => S.inv.filter(x => x.owner === id);
const selisih = s => { const n = new Date(); n.setHours(0, 0, 0, 0); return Math.round((tglObj(s) - n) / 864e5); };
// Undangan dianggap kedaluwarsa 7 hari setelah tanggal sesi terakhir.
function status(x) {
  const t = x.d.acara.map(a => a.tanggal).filter(Boolean).sort();
  if (!t.length) return {k:'tanpa', n:null, t:'Tanpa tanggal', c:''};
  const a = selisih(t[0]), z = selisih(t.at(-1));
  if (a > 0) return {k:'akan', n:a, t:`${a} hari lagi`, c:''};
  if (z >= 0) return {k:'hari', n:0, t:a === 0 ? 'Hari ini' : 'Berlangsung', c:'y'};
  return z < -7 ? {k:'exp', n:z, t:`Lewat ${-z} hari`, c:'r'} : {k:'selesai', n:z, t:`Selesai, bisa dihapus ${8 + z} hari lagi`, c:'y'};
}
const hit = (x, h) => x.ucapan.filter(u => u.hadir === h).length;
const gaya = x => Undangan.gaya(x);
const nmU = u => u?.nama || u?.email || 'Pengguna';
const nmX = x => x.d.nama || 'Tanpa nama';
const alamat = (x, tamu) => { const u = new URL('u.html', location.href); u.search = ''; u.hash = ''; u.searchParams.set('u', x.slug); if (tamu) u.searchParams.set('to', tamu); return String(u); };

/* ---------- pesan, dialog, dan penghapusan yang bisa diurungkan ---------- */
function toast(teks, urung, buruk) {
  const t = $('toast'); t.innerHTML = `<span>${e(teks)}</span>` + (urung ? '<button data-a="urung">Urungkan</button>' : ''); t.style.background = buruk ? 'var(--r)' : '';
  t.hidden = false; clearTimeout(tt); tt = setTimeout(() => t.hidden = true, urung ? 8000 : buruk ? 7000 : 3500);
}
const salah = x => toast(x?.message || 'Terjadi kesalahan.', false, true);
const coba = async fn => { try { return await fn(); } catch (x) { console.error(x); salah(x); } };
// Hapus dulu dari layar; server baru dihapus setelah 8 detik, jadi masih bisa diurungkan.
async function tunda(teks, lakukan, kembalikan) {
  await jalankanTundaan(); gambar(); toast(teks, true);
  tundaan = {lakukan, kembalikan, jam:setTimeout(jalankanTundaan, 8000)};
}
async function jalankanTundaan() {
  const t = tundaan; if (!t) return; tundaan = null; clearTimeout(t.jam); $('toast').hidden = true;
  try { await t.lakukan(); } catch (x) { t.kembalikan(); gambar(); salah(x); }
}
function tanya(judul, isi, tombol) {
  return new Promise(ok => { const d = $('dlg'); d.innerHTML = `<h2 id="dlgT">${e(judul)}</h2><p>${isi}</p><div class="row">${tombol.map(([v, t, c]) => `<button class="b ${c || ''}" data-v="${v}">${e(t)}</button>`).join('')}</div>`; d.returnValue = '';
    d.onclick = ev => { const v = ev.target.closest('[data-v]')?.dataset.v; if (v) d.close(v); }; d.onclose = () => ok(d.returnValue || 'batal'); d.showModal(); });
}
const yakin = (b, label = 'Yakin? Klik lagi') => { if (b.dataset.ok) return true; b.dataset.ok = 1; const s = b.textContent; b.textContent = label; setTimeout(() => { delete b.dataset.ok; if (b.isConnected) b.textContent = s; }, 4000); return false; };

/* ---------- rating untuk situs ASKER ----------
   Hanya pembuat undangan yang diajak, tidak pernah tamu (u.html) atau admin: 3 hari setelah undangan pertamanya dibuat,
   lalu tiap 3 hari sampai akunnya menilai. Satu akun satu rating. Kodenya sidik dari id akun; id dan emailnya tidak dikirim. */
const NILAI = 'https://pinapdf-donasi.reksayp.workers.dev', HARI3 = 3 * 864e5, lsN = {g:k => { try { return localStorage.getItem(k); } catch (x) { return null; } }, s:(k, v) => { try { localStorage.setItem(k, v); } catch (x) {} }};
const kunciN = () => 'pinaundangan-nilai-' + S.me.id, bolehNilai = () => !!S.me?.aktif && S.me.role !== 'admin';
async function kodeN() { const h = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode('PinaUndangan nilai ' + S.me.id))), a = [...h].slice(0, 8).map(b => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[b & 31]).join(''); return `UNDG-${a.slice(0, 4)}-${a.slice(4)}`; }
const tundaN = () => lsN.s(kunciN(), Date.now() + HARI3);
async function ajakNilai() {
  if (!bolehNilai() || S.lihat !== 'undangan' || $('dlg').open) return; const s = lsN.g(kunciN()), awal = Math.min(...S.inv.filter(x => !x.draf && x.dibuat).map(x => +new Date(x.dibuat)));
  if (s === 'sudah' || Date.now() < (+s || awal + HARI3)) return;
  if (!Store.demo) try { const r = await fetch(`${NILAI}/sudah?kode=${await kodeN()}`, {cache:'no-store'}); if (!r.ok) return; if ((await r.json()).ok) return lsN.s(kunciN(), 'sudah'); } catch (x) { return; } // tanpa internet: lain kali saja
  if (bolehNilai() && S.lihat === 'undangan' && !$('dlg').open) nilaiApp();
}
function nilaiApp() {
  const d = $('dlg'), sudah = lsN.g(kunciN()) === 'sudah'; d.onclose = null; d.onclick = ev => { if (ev.target.closest('[data-v=batal]')) d.close(); };
  if (sudah) { d.innerHTML = '<h2 id="dlgT">Beri rating PinaUndangan</h2><p>Akun ini sudah memberi rating. Terima kasih!</p><div class="row"><button class="b y" data-v="batal">Tutup</button></div>'; return d.showModal(); }
  tundaN(); let bintang = 0;
  d.innerHTML = `<form id="fNilai" novalidate><h2 id="dlgT">Beri rating PinaUndangan</h2><p>Bagaimana PinaUndangan menurut Anda? Rating dan ulasan langsung tampil di situs ASKER.</p>
  <fieldset class="bintang" aria-label="Jumlah bintang">${[1, 2, 3, 4, 5].map(n => `<label><input type="radio" name="bintang" value="${n}" aria-label="${n} dari 5 bintang"><span></span></label>`).join('')}</fieldset>
  <div class="f"><label for="nNama">Nama</label><input id="nNama" maxlength="40" autocomplete="off"><label class="anon"><input type="checkbox" id="nAnon"> Kirim sebagai anonim</label></div>
  <div class="f"><label for="nUlas">Ulasan (boleh kosong)</label><textarea id="nUlas" rows="3" maxlength="600"></textarea></div><p class="st" id="nSt" role="status"></p>
  <div class="row"><button type="button" class="b" data-v="batal">Nanti saja</button><button class="b y">Kirim</button></div></form>`;
  const f = $('fNilai'), kata = t => { $('nSt').textContent = t; };
  f.onchange = ev => { if (ev.target.name === 'bintang') { bintang = +ev.target.value; f.querySelectorAll('.bintang label').forEach((l, i) => l.classList.toggle('on', i < bintang)); } if (ev.target.id === 'nAnon') $('nNama').disabled = ev.target.checked; kata(''); };
  f.onsubmit = async ev => {
    ev.preventDefault(); ev.stopPropagation(); const anonim = $('nAnon').checked, nama = $('nNama').value.trim(), b = f.querySelector('.b.y');
    if (!bintang) return kata('Pilih jumlah bintang dulu.'); if (!anonim && !nama) { $('nNama').focus(); return kata('Isi nama, atau pilih kirim sebagai anonim.'); }
    if (Store.demo) { d.close(); return toast('Mode demo: rating tidak dikirim.'); }
    b.disabled = true; kata('Mengirim…'); let r, j = {}; try { r = await fetch(NILAI + '/nilai', {method:'POST', body:JSON.stringify({perangkat:await kodeN(), bintang, anonim, nama:anonim ? '' : nama, ulasan:$('nUlas').value})}); j = await r.json(); } catch (x) {} b.disabled = false;
    if (r?.ok || j.error === 'sudah') { lsN.s(kunciN(), 'sudah'); d.close(); return toast(r.ok ? 'Terima kasih! Rating Anda sudah tampil di situs ASKER.' : 'Akun ini sudah memberi rating. Terima kasih!'); }
    kata({link:'Ulasan tidak boleh memuat link.', nama:'Nama ini tidak bisa dipakai. Ganti nama, atau pilih anonim.', 'terlalu sering':'Terlalu banyak rating dari jaringan ini. Coba lagi satu jam lagi.'}[j.error] || 'Belum terkirim. Cek koneksi internet, lalu coba lagi.');
  };
  d.showModal();
}

/* ---------- memuat data ---------- */
const jadi = r => ({id:r.id, slug:r.slug, owner:r.owner, dibuat:r.created_at, d:rapi(r.data), ringkas:!!r.ringkas, tamu:muatTamu(r.id), ucapan:[]});
const muatTamu = id => Tamu.muat(id).map(t => ({...t, id:t.id || acakId()}));
const simpanTamu = x => Tamu.simpan(x.id, x.tamu);
async function lengkapi(x) { // admin: isi lengkap diambil saat dibuka
  if (x.ringkas) { const r = await Store.get(x.id); x.slug = r.slug; x.d = rapi(r.data); x.ringkas = false; }
  x.ucapan = await Store.ucapanList(x.id);
}
async function muat() {
  const lembut = (p, v) => p.catch(() => { S.butuhSql = true; return v; }); S.butuhSql = false;
  S.me = (await Store.session()) || null;
  if (!S.me) { S.set = await Store.pengaturan().catch(() => S.set); return; }
  if (admin()) {
    const [u, l, a, set, h] = await Promise.all([Store.users(), Store.list(), lembut(Store.antrePembayaran(), []), lembut(Store.pengaturan(), S.set), lembut(Store.riwayatPembayaran(), [])]);
    S.users = u; S.antre = a; S.set = set; S.putusan = h; S.inv = l.map(jadi); S.bayar = [];
  } else {
    const [set, b, l] = await Promise.all([lembut(Store.pengaturan(), S.set), lembut(Store.pembayaranSaya(), []), S.me.aktif ? Store.list(true) : []]);
    S.set = set; S.bayar = b; S.inv = l.map(jadi);
    await Promise.all(S.inv.map(async x => { x.ucapan = await Store.ucapanList(x.id).catch(() => []); }));
  }
  if (!S.inv.some(x => x.id === S.pilih)) S.pilih = S.inv[0]?.id || null;
}

/* ---------- menyimpan undangan otomatis ---------- */
let jamSimpan, sedang = null, kotor = null;
const tulisStatus = (t, buruk) => { const s = $('stSimpan'); if (s) { s.textContent = t; s.style.color = buruk ? 'var(--r)' : ''; } };
function jadwal() { const x = inv(); if (x.draf) return; kotor = x; tulisStatus('Menyimpan…'); clearTimeout(jamSimpan); jamSimpan = setTimeout(simpanKini, 900); }
async function simpanKini() {
  clearTimeout(jamSimpan); if (sedang) await sedang; const x = kotor; if (!x) return true; kotor = null;
  sedang = Store.save({id:x.id, slug:x.slug, data:x.d}).then(() => { if (!kotor) tulisStatus('Tersimpan otomatis'); return true; }, err => { kotor = kotor || x; tulisStatus('Belum tersimpan: ' + (err.message || 'periksa koneksi'), true); return false; });
  const ok = await sedang; sedang = null; return ok;
}
// Dipanggil sebelum meninggalkan editor. Mengembalikan false bila pengguna memilih tetap di editor.
async function tinggalkan() {
  const x = inv();
  if (x?.draf) {
    const v = await tanya('Undangan belum disimpan', 'Simpan dulu supaya isinya tidak hilang. Menyimpan undangan baru memakai 1 jatah.', [['simpan', 'Simpan undangan', 'y'], ['buang', 'Buang', 'r'], ['batal', 'Lanjut mengubah']]);
    if (v === 'simpan') return !!(await coba(simpanBaru)); if (v === 'buang') { S.inv = S.inv.filter(y => y !== x); S.pilih = S.inv[0]?.id || null; return true; } return false;
  }
  if (kotor || sedang) { if (!(await simpanKini())) { const v = await tanya('Perubahan belum tersimpan', 'Koneksi bermasalah atau alamat undangan sudah dipakai.', [['batal', 'Lanjut mengubah', 'y'], ['buang', 'Tinggalkan', 'r']]); if (v !== 'buang') return false; kotor = null; await coba(muat); } }
  return true;
}
async function simpanBaru() {
  const x = inv(); if (sedang) return false;
  const p = Store.save({slug:x.slug, data:x.d}); sedang = p.then(() => true, () => false);
  let id; try { id = await p; } finally { sedang = null; }
  x.id = id; x.draf = false; S.pilih = id; S.me = (await Store.session().catch(() => null)) || S.me; if (!S.inv.includes(x)) S.inv.unshift(x);
  toast('Undangan disimpan. Perubahan berikutnya tersimpan otomatis.'); return true;
}
addEventListener('beforeunload', ev => { if (kotor || sedang || tundaan || inv()?.draf) ev.preventDefault(); });

/* ---------- HP pratinjau ---------- */
const panggung = () => `<aside class="stage" aria-label="Pratinjau undangan"><div class="ganti"><label for="nmTamu">Nama tamu</label><input id="nmTamu" value="${e(namaTamu)}" maxlength="80"></div><div class="ph"><div id="hp" class="scr"></div></div><button class="b" data-a="tutupHP" id="tutupHP" ${buka ? '' : 'hidden'}>Kembali ke sampul</button></aside>`;
function segarHP() { const h = $('hp'), x = inv(); if (!h || !x) return; Undangan.gambar(h, x.d, {tamu:namaTamu, ucap:x.ucapan.filter(u => u.tampil !== false)}, buka); $('tutupHP').hidden = !buka; }
setInterval(() => { const x = inv(); if (x && $('hp')) Undangan.detik($('hp'), x.d); }, 1000);

/* ---------- layar pengguna ---------- */
const kepala = (j, p, kanan = '') => `<div class="top"><div><h1>${j}</h1>${p ? `<p>${p}</p>` : ''}</div>${kanan ? `<div class="row">${kanan}</div>` : ''}</div>`;
const pilihInv = () => `<select id="pilihInv" aria-label="Pilih undangan" style="width:auto;max-width:100%">${S.inv.filter(x => !x.draf).map(x => `<option value="${e(x.id)}" ${x.id === S.pilih ? 'selected' : ''}>${e(JENIS[x.d.jenis][0] + ' ' + nmX(x))}</option>`).join('')}</select>`;
const jatahHabis = () => S.me.role !== 'admin' && (S.me.terpakai ?? 0) >= (S.me.kuota ?? 1);
const menunggu = () => S.bayar.some(b => b.status === 'menunggu');
const tombolBaru = () => jatahHabis() ? `<button class="b y" data-a="ke" data-v="bayar">${menunggu() ? 'Lihat status pembayaran' : 'Tambah undangan'}</button>` : '<button class="b y" data-a="baru">Buat undangan</button>';
const urlGambar = u => urlAman(u).replace(/['"()\\\s<>]/g, c => '%' + c.charCodeAt(0).toString(16).padStart(2, '0'));
const V = {};
V.undangan = () => {
  const l = S.inv, u = S.me;
  return kepala('Undangan saya', `${u.terpakai ?? l.length} dari ${u.kuota ?? 1} jatah undangan terpakai`, tombolBaru()) +
  (jatahHabis() && l.length ? `<p class="kunci">${menunggu() ? '<b>Pembayaran Anda sedang diperiksa admin.</b> Jatah bertambah setelah disetujui.' : `<b>Jatah undangan Anda sudah terpakai.</b> Undangan berikutnya ${rp(S.set.harga)}, dibayar sekali.`}</p>` : '') +
  (l.length ? `<div class="two"><div class="list">${l.map(x => {
    const v = x.d, s = status(x), on = x.id === S.pilih, k = x.tamu.filter(t => t.terkirim).length, r = x.ucapan.length, pc = n => r ? n / r * 100 : 0;
    return `<article class="inv ${on ? 'on' : ''}"><button class="hd" id="h-${e(x.id)}" data-a="pilih" data-i="${e(x.id)}" aria-expanded="${on}"><span class="thumb" style="${gaya(v)}${v.foto ? `;background-image:url('${urlGambar(v.foto)}')` : ''}">${v.foto ? '' : e(nmX(x)[0])}</span><span><b>${e(nmX(x))}</b><span class="k">${e(JENIS[v.jenis][0])}, ${e(tglP(v.acara[0]?.tanggal, {day:'numeric', month:'long'}))}</span></span><span class="hari">${s.k === 'akan' ? `<b class="num">${s.n}</b><small>hari lagi</small>` : `<span class="tag ${s.c}">${e(s.t.split(',')[0])}</span>`}</span></button>
    <div class="open"><div><div class="in"><div class="meter"><div><b>${k} dari ${x.tamu.length} tamu sudah dikirimi</b><div class="bars"><i style="width:${x.tamu.length ? k / x.tamu.length * 100 : 0}%;background:var(--y)"></i></div><small>${x.tamu.length ? (x.tamu.length - k ? `${x.tamu.length - k} belum dikirim` : 'Semua sudah dikirim') : 'Belum ada daftar tamu'}</small></div>
    <div><b>${hit(x, 'Hadir')} akan hadir</b><div class="bars"><i style="width:${pc(hit(x, 'Hadir'))}%;background:#23804a"></i><i style="width:${pc(hit(x, 'Masih ragu'))}%;background:var(--y)"></i><i style="width:${pc(hit(x, 'Tidak hadir'))}%;background:#8a9a8e"></i></div><small>${hit(x, 'Masih ragu')} masih ragu, ${hit(x, 'Tidak hadir')} tidak hadir</small></div></div>
    <div class="row"><button class="b y" data-a="ubah" data-i="${e(x.id)}">Ubah isi dan template</button><button class="b" data-a="ke" data-v="tamu">Kirim ke tamu</button><button class="b" data-a="ke" data-v="ucapan">Baca ucapan</button><a class="b" href="${e(alamat(x))}" target="_blank" rel="noopener">Buka</a><button class="b r" data-a="hapusInv" data-i="${e(x.id)}">Hapus</button></div></div></div></div></article>`; }).join('')}</div>${panggung()}</div>`
  : `<div class="pn kos"><h2>Belum ada undangan</h2><p style="margin:10px 0 18px">${jatahHabis() ? 'Jatah undangan Anda sudah terpakai. Menghapus undangan tidak mengembalikan jatah.' : 'Pilih template, lalu isi nama dan tanggalnya.'}</p>${tombolBaru()}</div>`);
};
const fld = (id, l, v, x = '') => `<div class="f"><label for="${id}">${l}</label><input id="${id}" data-k="${id}" value="${e(v)}" ${x}></div>`;
const area = (id, l, v, r = 3) => `<div class="f"><label for="${id}">${l}</label><textarea id="${id}" data-k="${id}" rows="${r}">${e(v)}</textarea></div>`;
const TAB = [['template', 'Template'], ['tampilan', 'Jenis dan alamat'], ['isi', 'Nama dan kalimat'], ['waktu', 'Waktu dan tempat'], ['foto', 'Foto dan musik'], ['amplop', 'Amplop digital']];
const fl = (g, i, k, l, v, t = 'text') => `<div class="f"><label for="${g}${i}${k}">${l}</label><input id="${g}${i}${k}" type="${t}" data-g="${g}" data-i="${i}" data-f="${k}" value="${e(v)}"></div>`;
const TABS = {
  template:x => { const l = Object.entries(TPL).filter(([, t]) => fTp === 'semua' || t.u.includes(fTp)); return `<div class="f"><label>Warna</label><div class="warna">${Object.entries(TEMA).map(([k, t]) => `<button id="t-${k}" data-a="tema" data-i="${k}" aria-pressed="${x.tema === k}"><i style="${gaya({tema:k})}"></i>${t.n}</button>`).join('')}</div></div>
    <label>Template cocok untuk</label><div class="chips" style="margin-bottom:16px">${[['semua', ['Semua']], ...Object.entries(JENIS)].map(([k, v]) => `<button id="ftp-${k}" data-a="fTp" data-i="${k}" aria-pressed="${fTp === k}">${v[0]} ${k === 'semua' ? Object.keys(TPL).length : Object.values(TPL).filter(t => t.u.includes(k)).length}</button>`).join('')}</div>
    <div class="gal12">${l.map(([k, t]) => { const y = {...x, tpl:k, tema:x.tpl === k ? x.tema : t.t}; return `<button id="tp-${k}" data-a="tpl" data-i="${k}" aria-pressed="${x.tpl === k}" aria-label="Template ${t.n}"><span class="mini" aria-hidden="true"><span class="${Undangan.kelas(y)}" style="${gaya(y)}">${Undangan.sampul(y, namaTamu, true)}</span></span>${t.n}</button>`; }).join('')}</div>`; },
  tampilan:(x, r) => `<div class="f"><label>Jenis acara</label><div class="chips">${Object.entries(JENIS).map(([k, v]) => `<button id="j-${k}" data-a="jenis" data-i="${k}" aria-pressed="${x.jenis === k}">${v[0]}</button>`).join('')}</div><small>Mengganti jenis hanya mengisi bagian yang belum Anda ubah.</small></div>
    <div><label for="slug">Alamat undangan</label><input id="slug" maxlength="60" value="${e(r.slug)}" autocapitalize="none" spellcheck="false"></div><small id="slugInfo" style="overflow-wrap:anywhere">${e(alamat(r))}</small><p class="k" style="margin-top:8px">Huruf kecil, angka, dan tanda hubung. Jika diganti setelah undangan dikirim, link lama tidak bisa dibuka lagi.</p>`,
  isi:x => fld('nama', 'Nama utama (pengantin, anak, atau acara)', x.nama) + fld('judul', 'Judul', x.judul) + area('detail', 'Keterangan, misalnya nama orang tua', x.detail) + area('pembuka', 'Kalimat pembuka', x.pembuka, 4) + area('penutup', 'Kalimat penutup', x.penutup) + fld('pengundang', 'Yang mengundang', x.pengundang),
  waktu:x => `<div class="f"><label>Zona waktu</label><div class="chips">${['WIB', 'WITA', 'WIT'].map(z => `<button id="z-${z}" data-a="zona" data-i="${z}" aria-pressed="${x.zona === z}">${z}</button>`).join('')}</div></div>` + x.acara.map((a, i) => `<div class="sesi">${fl('acara', i, 'nama', 'Nama sesi', a.nama)}<div class="g2">${fl('acara', i, 'tanggal', 'Tanggal', a.tanggal, 'date')}${fl('acara', i, 'mulai', 'Mulai', a.mulai, 'time')}${fl('acara', i, 'selesai', 'Selesai (boleh kosong)', a.selesai, 'time')}</div>${fl('acara', i, 'tempat', 'Tempat', a.tempat)}${fl('acara', i, 'alamat', 'Alamat', a.alamat)}${fl('acara', i, 'maps', 'Link Google Maps', a.maps, 'url')}${x.acara.length > 1 ? `<button class="b r" data-a="buang" data-g="acara" data-i="${i}">Hapus sesi</button>` : ''}</div>`).join('') + '<button class="b" data-a="tambah" data-g="acara">Tambah sesi</button>',
  foto:x => `<label class="drop">Foto utama <span class="k">${x.foto ? 'Sudah ada, pilih lagi untuk mengganti' : 'JPG atau PNG'}</span><input type="file" id="upFoto" accept="image/*"></label><label class="drop">Galeri <span class="k">${x.galeri.length} dari 12 foto${x.galeri.length ? ', memilih lagi mengganti semuanya' : ''}</span><input type="file" id="upGaleri" accept="image/*" multiple></label><label class="drop">Musik MP3 <span class="k">${x.musik ? 'Sudah ada, pilih lagi untuk mengganti' : 'Maksimal 15 MB'}. Musik diputar setelah tamu membuka undangan.</span><input type="file" id="upMusik" accept="audio/*"></label><p id="media" role="status" class="k"></p>${x.foto || x.galeri.length || x.musik ? '<button class="b r" data-a="kosongFoto">Hapus foto dan musik</button>' : ''}`,
  amplop:x => (x.rekening.length || x.alamatKado ? '' : '<p class="f k">Bagian ini boleh dilewati. Jika kosong, amplop digital tidak tampil di undangan.</p>') + x.rekening.map((a, i) => `<div class="sesi"><div class="g2">${fl('rekening', i, 'bank', 'Bank atau e-wallet', a.bank)}${fl('rekening', i, 'nomor', 'Nomor', a.nomor)}</div>${fl('rekening', i, 'nama', 'Atas nama', a.nama)}<button class="b r" data-a="buang" data-g="rekening" data-i="${i}">Hapus</button></div>`).join('') + `<div class="f"><button class="b" data-a="tambah" data-g="rekening">Tambah rekening</button></div>` + area('alamatKado', 'Alamat kirim kado', x.alamatKado, 2)
};
V.ubah = () => {
  const x = inv(), dr = x.draf;
  return kepala(`Ubah ${e(nmX(x))}`, `<span id="stSimpan" role="status">${dr ? 'Belum disimpan. Undangan baru memakai 1 jatah setelah disimpan.' : 'Tersimpan otomatis'}</span>`, `<button class="b" id="mundur" data-a="mundur" ${riwayat.length ? '' : 'disabled'}>Urungkan perubahan</button>${dr ? '<button class="b y" data-a="simpanBaru">Simpan undangan</button>' : `${admin() ? '<button class="b" data-a="ke" data-v="tamu">Kirim ke tamu</button><button class="b" data-a="ke" data-v="ucapan">Ucapan</button>' : ''}<button class="b y" data-a="ke" data-v="${admin() ? 'semua' : 'undangan'}">Selesai</button>`}`) +
  `<div class="two edit" id="edit"><div><div class="tabs">${TAB.map(([k, l]) => `<button id="tb-${k}" data-a="tab" data-i="${k}" aria-pressed="${S.tab === k}">${l}</button>`).join('')}</div><div class="pn">${TABS[S.tab](x.d, x)}</div></div>${panggung()}<button class="b y intip" id="intip" data-a="intip">Lihat hasil</button></div>`;
};
/* pesan WhatsApp */
const jamP = (a, z) => a.mulai ? `Pukul ${a.mulai.slice(0, 5).replace(':', '.')} ${z}${a.selesai ? ` - ${a.selesai.slice(0, 5).replace(':', '.')} ${z}` : ' - selesai'}` : '';
const tempatP = a => [a.tempat, a.alamat].filter(Boolean).join(', ');
const nilai = (x, tamu) => {
  const d = x.d, a = d.acara.filter(a => a.tanggal), a0 = a[0], T = s => tglP(s);
  const n = {tamu, nama:d.nama, judul:d.judul, pengundang:d.pengundang, link:alamat(x, tamu), tanggal:a0 ? T(a0.tanggal) : '', waktu:a0 ? jamP(a0, d.zona) : '', lokasi:a0 ? tempatP(a0) : '', peta:a0?.maps || '',
    acara:a.map(s => [a.length > 1 && s.nama, T(s.tanggal), jamP(s, d.zona), tempatP(s), s.maps && 'Peta: ' + s.maps].filter(Boolean).join('\n')).join('\n\n')};
  return (d.pesanWA || PESAN[d.jenis]).replace(/\{(tamu|nama|judul|pengundang|link|tanggal|waktu|lokasi|peta|acara)\}/g, (_, k) => n[k]).replace(/ +([,.:])/g, '$1').replace(/\n{3,}/g, '\n\n');
};
const antreT = x => x.tamu.filter(t => t.wa && !t.terkirim);
const tamuAktif = x => x.tamu.find(t => t.id === gTamu) || antreT(x)[0] || x.tamu[0];
V.tamu = () => {
  const x = inv(), antre = antreT(x), g = tamuAktif(x), k = x.tamu.filter(t => t.terkirim).length;
  const F = [['semua', 'Semua', x.tamu.length], ['belum', 'Belum dikirim', antre.length], ['sudah', 'Sudah', k], ['tanpa', 'Tanpa nomor', x.tamu.filter(t => !t.wa).length]];
  const l = x.tamu.filter(t => (fT === 'semua' || (fT === 'belum' ? !t.terkirim && t.wa : fT === 'sudah' ? t.terkirim : !t.wa)) && t.nama.toLowerCase().includes(cariT.toLowerCase())), tuju = g && g.wa && !g.terkirim ? g : antre[0];
  return kepala('Kirim ke tamu', x.tamu.length ? `${k} dari ${x.tamu.length} tamu sudah dikirimi` : 'Masukkan daftar tamu dulu', pilihInv()) + `<div class="two"><div>${x.tamu.length ? `<div class="pn" style="margin-bottom:14px"><div class="row" style="margin-bottom:12px"><div class="cari">${I('cari')}<input id="cariT" type="search" placeholder="Cari nama tamu" aria-label="Cari tamu" value="${e(cariT)}"></div></div><div class="chips" style="margin-bottom:12px">${F.map(([a, b, n]) => `<button id="ft-${a}" data-a="fT" data-i="${a}" aria-pressed="${fT === a}">${b} ${n}</button>`).join('')}</div>
  ${l.map(t => `<div class="gs" id="gs-${e(t.id)}"><button class="pick" id="pk-${e(t.id)}" data-a="gTamu" data-i="${e(t.id)}" aria-pressed="${g?.id === t.id}"><b>${e(t.nama)}</b><small class="num">${t.wa ? '+' + e(t.wa) : 'Nomor WA belum ada, salin pesannya'}</small></button><div class="row"><button class="tag ${t.terkirim ? '' : t.wa ? 'y' : 'r'}" style="border:0;min-height:44px" id="st-${e(t.id)}" data-a="tanda" data-i="${e(t.id)}" aria-label="${t.terkirim ? 'Tandai belum dikirim' : 'Tandai sudah dikirim'}: ${e(t.nama)}">${t.terkirim ? 'Terkirim' : t.wa ? 'Belum' : 'Tanpa nomor'}</button><button class="teks" data-a="hapusTamu" data-i="${e(t.id)}" aria-label="Hapus ${e(t.nama)}">Hapus</button></div></div>`).join('') || '<p class="kos">Tidak ada tamu di daftar ini.</p>'}
  <div class="row" style="margin-top:12px"><button class="b" data-a="resetTamu">Tandai semua belum dikirim</button><button class="b r" data-a="kosongTamu">Hapus daftar</button></div></div>` : ''}
  <div class="pn"><label for="tambahT">Tambah tamu, satu per baris</label><textarea id="tambahT" rows="3" placeholder="Nama tamu, 0812xxxx"></textarea><div class="row" style="margin:10px 0 18px"><button class="b" data-a="tambahTamu">Tambahkan ke daftar</button></div><label class="drop" style="margin:0">Atau unggah Excel (.xlsx) atau CSV <span class="k">Kolom pertama nama, kolom kedua nomor WA</span><input type="file" id="upTamu" accept=".xlsx,.csv,.txt"></label><p class="k" style="margin-top:10px"><a href="${contohCsv}" download="contoh-daftar-tamu.csv">Unduh contoh berkas</a>. Daftar tamu dan status kirim tersimpan di browser ini saja.</p></div></div>
  <div class="side2"><div class="wa"><p style="margin-bottom:10px"><b>${g ? 'Pesan untuk ' + e(g.nama) : 'Contoh pesan WhatsApp'}</b></p><div class="bub" id="bub">${e(nilai(x, g?.nama || 'Nama Tamu'))}</div></div>${x.tamu.length ? `<button class="b y" data-a="kirim" ${tuju ? '' : 'disabled'}>${tuju ? 'Kirim ke ' + e(tuju.nama) : 'Semua sudah dikirim'}</button>` : ''}<div class="ikat">${g ? '<button class="b" data-a="salin" data-i="pesan">Salin pesan</button><button class="b" data-a="salin" data-i="link">Salin link tamu</button>' : ''}<button class="b" data-a="salin" data-i="umum">Salin link umum</button></div><small>WhatsApp terbuka dengan pesan ini. Anda tinggal menekan kirim di sana.</small><details class="pn"><summary style="cursor:pointer;font-weight:600;min-height:28px">Ubah isi pesan</summary><textarea id="pesanWA" data-k="pesanWA" rows="10" aria-label="Isi pesan" style="margin:10px 0">${e(x.d.pesanWA || PESAN[x.d.jenis])}</textarea><small>Kode {tamu}, {nama}, {judul}, {acara}, {link}, {pengundang}, {tanggal}, {waktu}, {lokasi}, dan {peta} terisi sendiri.</small><br><button class="teks" style="padding:0" data-a="resetWA">Pakai pesan bawaan</button> <span id="stSimpan" class="k" role="status"></span></details></div></div>`;
};
const contohCsv = URL.createObjectURL(new Blob(['\uFEFFNama,Nomor WA\nJoko,081234567890\nSari,6281298765432\nKeluarga Budi,\n'], {type:'text/csv'}));
V.ucapan = () => {
  const x = inv(), W = [['Hadir', 'var(--m)'], ['Masih ragu', 'var(--y)'], ['Tidak hadir', '#cdd8cf']], l = x.ucapan.filter(u => fUc === 'semua' || u.hadir === fUc);
  return kepala('Ucapan dan kehadiran', x.ucapan.length ? `${x.ucapan.length} tamu sudah menjawab` : 'Belum ada tamu yang menjawab', pilihInv() + '<button class="b" data-a="muatUcapan">Muat ulang</button>') +
  (x.ucapan.length ? `<div><div class="prop">${W.map(([h, c]) => `<button id="uc-${h[0]}" style="background:${c};flex-grow:${hit(x, h) || .35}" data-a="fUc" data-i="${h}" aria-pressed="${fUc === h}"><b class="num">${hit(x, h)}</b>${h}</button>`).join('')}</div>${fUc !== 'semua' ? '<p style="margin-bottom:12px"><button class="b" data-a="fUc" data-i="semua">Tampilkan semua jawaban</button></p>' : ''}<div class="ws">${l.map(u => `<article class="${u.tampil === false ? 'off' : ''}"><div class="row sb"><b>${e(u.nama)}</b><span class="tag ${u.hadir === 'Masih ragu' ? 'y' : ''}">${e(u.hadir)}</span></div><p>${e(u.ucapan)}</p><div class="row sb">${'tampil' in u ? `<label class="sw" style="font-weight:500"><input type="checkbox" id="tp-${e(u.id)}" data-tampil="${e(u.id)}" ${u.tampil ? 'checked' : ''}>Tampil di undangan</label>` : '<span></span>'}<button class="teks" data-a="hapusUc" data-i="${e(u.id)}">Hapus</button></div></article>`).join('') || '<p>Tidak ada jawaban di pilihan ini.</p>'}</div></div>`
  : '<div class="pn kos">Ucapan akan muncul di sini setelah tamu mengisinya di undangan.</div>');
};
const saweria = () => /^https:\/\//i.test(S.set.saweria_url || '') ? S.set.saweria_url : '';
const kartuBayar = (judul, isi) => `<div class="bayar"><h2>${judul}</h2><p class="rpx num">${rp(S.set.harga)}</p><p class="k">Sekali bayar untuk 1 undangan, lengkap dengan link tamu dan ucapan.</p>${isi}</div>`;
V.bayar = () => {
  const r = S.bayar[0], u = S.me, url = saweria(), tunggu = menunggu(), judul = u.aktif ? 'Tambah 1 undangan' : 'Aktifkan akun Anda';
  return kepala(`Halo, ${e(nmU(u).split(' ')[0])}`, u.aktif ? 'Jatah undangan Anda sudah terpakai semua.' : 'Satu langkah lagi sebelum membuat undangan.', u.aktif ? '<button class="b" data-a="ke" data-v="undangan">Kembali</button>' : '') + `<div style="max-width:620px">` +
  (tunggu ? kartuBayar(judul, `<p style="margin:22px 0"><span class="tag y">Menunggu konfirmasi admin</span></p><p>Bukti bayar sudah terkirim. Setelah admin menyetujuinya, ${u.aktif ? 'jatah Anda bertambah 1 undangan' : 'akun Anda aktif'}.</p><p style="margin-top:16px"><button class="b y" data-a="cekStatus">Periksa status</button></p>`)
  : kartuBayar(judul, `${r?.status === 'ditolak' ? `<p style="background:var(--rp);border-radius:14px;padding:12px 16px;margin-top:16px"><b>Bukti bayar ditolak.</b> ${e(r.catatan || 'Unggah bukti yang jelas dan sesuai jumlah.')}</p>` : ''}<ol class="lk"><li><div><b>Bayar lewat Saweria</b>${S.set.petunjuk ? `<p class="k">${e(S.set.petunjuk)}</p>` : ''}${url ? `<a class="b" style="margin-top:8px" href="${e(url)}" target="_blank" rel="noopener">Buka Saweria</a>` : '<p class="k">Admin belum mengisi link pembayaran.</p>'}</div></li><li><div><b>Kirim bukti bayar</b><p class="k">Screenshot dari Saweria atau e-wallet sudah cukup.</p><input type="file" id="upBukti" accept="image/*" aria-label="Pilih bukti bayar" style="margin:10px 0;max-width:100%"><img id="pvBukti" class="pvB" alt="Bukti yang dipilih" hidden><button class="b y" id="kirimBukti" data-a="kirimBukti" disabled>Kirim bukti bayar</button></div></li></ol>`)) + '</div>';
};

/* ---------- layar admin ---------- */
const ALASAN = ['Jumlah kurang', 'Foto tidak jelas', 'Dana belum masuk'];
const waktuP = s => s ? new Date(s).toLocaleString('id-ID', {dateStyle:'medium', timeStyle:'short'}) : '';
const catatanSql = () => S.butuhSql ? '<p class="kunci">Fitur pembayaran belum aktif di database. Jalankan <b>supabase/bayar.sql</b> di SQL Editor Supabase.</p>' : '';
V.cek = () => {
  const q = S.antre, b = q.find(x => String(x.id) === pilihB) || q[0], us = b && (S.users.find(u => u.id === b.user_id) || b.pemilik);
  return kepala('Periksa pembayaran', q.length ? `${q.length} bukti menunggu keputusan` : 'Semua bukti sudah diperiksa', '<button class="b" data-a="segar">Muat ulang</button>') + '<div>' + catatanSql() +
  (b ? `<div class="${q.length > 1 ? 'cek' : ''}">${q.length > 1 ? `<div class="q">${q.map(x => `<button id="q-${e(x.id)}" data-a="pilihB" data-i="${e(x.id)}" aria-pressed="${x === b}">${e(nmU(x.pemilik))}<small>${e(waktuP(x.created_at))}</small></button>`).join('')}</div>` : ''}
  <div class="putus" id="putus"><div class="nota">${b.url ? `<a href="${e(b.url)}" target="_blank" rel="noopener"><img src="${e(b.url)}" alt="Bukti bayar ${e(nmU(us))}"></a><small style="color:#4d6455">Klik foto untuk memperbesar</small>` : 'Foto bukti tidak terbaca'}</div><div><h2>${e(nmU(us))}</h2><p class="k">${e(us?.email || '')}</p><dl><div><dt>Harus dibayar</dt><dd class="num">${rp(b.jumlah)}</dd></div><div><dt>Bukti dikirim</dt><dd>${e(waktuP(b.created_at))}</dd></div><div><dt>Jika disetujui</dt><dd>${us?.aktif ? `Jatah naik dari ${us.kuota ?? 1} menjadi ${(us.kuota ?? 1) + 1} undangan` : 'Akun aktif dan bisa membuat undangan'}</dd></div></dl>
  <p class="k" style="margin-bottom:14px">Cocokkan jumlahnya dengan dana yang masuk di Saweria.</p><div class="row"><button class="b y" data-a="setuju" data-i="${e(b.id)}">Setujui</button><button class="b r" data-a="tolak" data-i="${e(b.id)}">Tolak</button></div><label for="alasan" class="k" style="margin:16px 0 8px;font-weight:400">Alasan jika ditolak (boleh kosong)</label><input id="alasan" maxlength="200" value="${e(alasan)}"><div class="chips">${ALASAN.map((a, i) => `<button id="al-${i}" data-a="alasan" data-i="${a}" aria-pressed="${alasan === a}">${a}</button>`).join('')}</div></div></div></div>`
  : '<div class="pn kos"><h2>Tidak ada antrean</h2><p style="margin-top:10px">Bukti bayar dari pengguna akan muncul di sini.</p></div>') +
  (S.putusan.length ? `<div class="pn sudah"><h3 style="margin-bottom:8px">Terakhir diperiksa</h3>${S.putusan.map(x => `<div class="ln"><b>${e(nmU(x.pemilik))}</b><span class="num">${rp(x.jumlah)}</span><span class="tag ${x.status === 'ditolak' ? 'r' : ''}">${x.status === 'ditolak' ? 'Ditolak' + (x.catatan ? ': ' + e(x.catatan) : '') : 'Disetujui'}</span></div>`).join('')}</div>` : '') + '</div>';
};
const FU = [['semua', 'Semua', () => true], ['tunggu', 'Belum aktif', u => !u.aktif], ['aktif', 'Aktif', u => u.aktif && u.role !== 'admin'], ['admin', 'Admin', u => u.role === 'admin'], ['exp', 'Punya undangan kedaluwarsa', u => milik(u.id).some(x => status(x).k === 'exp')]];
V.pengguna = () => {
  const c = u => ((u.nama || '') + ' ' + (u.email || '')).toLowerCase().includes(cariU.toLowerCase()), l = S.users.filter(u => c(u) && FU.find(f => f[0] === fU)[2](u)).sort((a, b) => a.aktif - b.aktif || nmU(a).localeCompare(nmU(b)));
  return kepala('Pengguna', `${S.users.filter(u => u.aktif).length} aktif, ${S.users.filter(u => !u.aktif).length} belum aktif`) + `<div><div class="row"><div class="cari">${I('cari')}<input id="cariU" type="search" placeholder="Cari nama atau email" aria-label="Cari pengguna" value="${e(cariU)}"></div></div><div class="chips" style="margin:12px 0 16px">${FU.map(([k, t, f]) => `<button id="fu-${k}" data-a="fU" data-i="${k}" aria-pressed="${fU === k}">${t} ${S.users.filter(u => c(u) && f(u)).length}</button>`).join('')}</div>${l.map(u => {
    const on = bukaU === u.id, m = milik(u.id), i = e(u.id);
    return `<article class="us inv ${on ? 'on' : ''}" style="border-radius:18px"><button class="hd" id="us-${i}" data-a="bukaU" data-i="${i}" aria-expanded="${on}"><span class="av">${e(nmU(u)[0].toUpperCase())}</span><span><b style="font:600 17px Figtree,sans-serif;overflow-wrap:anywhere">${e(nmU(u))}</b><small>${e(u.email || '')}</small></span><span class="st"><span class="tag ${u.aktif ? '' : 'y'}">${!u.aktif ? 'Belum aktif' : u.role === 'admin' ? 'Admin' : `${u.terpakai ?? m.length} dari ${u.kuota ?? 1} terpakai`}</span></span>${I('bawah', 'panah')}</button><div class="open"><div><div class="in">
    ${u.id === S.me.id ? '<p class="k">Ini akun Anda.</p>' : `<div class="ctl"><label class="sw"><input type="checkbox" id="ak-${i}" data-aktif="${i}" ${u.aktif ? 'checked' : ''}>Akun aktif</label>${u.role === 'admin' ? '' : `<div class="step"><span>Jatah undangan</span><button class="b" id="km-${i}" data-a="kuota" data-i="${i}" data-n="-1" aria-label="Kurangi jatah" ${(u.kuota ?? 1) <= (u.terpakai ?? 0) ? 'disabled' : ''}>−</button><b class="num">${u.kuota ?? 1}</b><button class="b" id="kp-${i}" data-a="kuota" data-i="${i}" data-n="1" aria-label="Tambah jatah">+</button></div>`}</div>`}
    ${m.map(x => { const s = status(x); return `<div class="ln"><span><b>${e(nmX(x))}</b> <span class="k">${e(JENIS[x.d.jenis][0])}</span></span><span class="tag ${s.c}">${e(s.t)}</span><a class="teks" style="line-height:44px;color:inherit" href="${e(alamat(x))}" target="_blank" rel="noopener">Lihat</a><button class="teks" data-a="ubah" data-i="${e(x.id)}">Ubah</button></div>`; }).join('') || '<p class="k">Belum punya undangan.</p>'}
    ${u.id === S.me.id ? '' : `<div class="row" style="margin-top:14px"><button class="b" data-a="jadiAdmin" data-i="${i}">${u.role === 'admin' ? 'Jadikan pengguna biasa' : 'Jadikan admin'}</button><button class="b r" data-a="hapusU" data-i="${i}">Hapus pengguna</button></div>`}</div></div></div></article>`; }).join('') || '<p class="kos">Tidak ada pengguna yang cocok.</p>'}</div>`;
};
V.semua = () => {
  const l = S.inv.map(x => ({x, s:status(x)})).sort((a, b) => (a.s.n ?? 9e9) - (b.s.n ?? 9e9)), ex = l.filter(r => r.s.k === 'exp'), ps = n => Math.max(3, Math.min(97, 50 + n / 45 * 50));
  return kepala('Semua undangan', l.length ? `${l.length} undangan, diurutkan dari acara paling lama` : 'Belum ada undangan', '<button class="b y" data-a="baru">Buat undangan</button>') + `<div>${ex.length ? `<div class="bersih row sb"><div><h3>${ex.length} undangan sudah lewat lebih dari 7 hari</h3><p style="margin-top:4px">Jika dibersihkan, foto, musik, dan ucapannya ikut terhapus.</p></div><button class="b r" style="background:var(--r);color:#fff" data-a="bersih">Bersihkan ${ex.length} undangan</button></div>` : ''}
  ${l.length ? `<div class="pn tl"><div class="axis"><span></span><div><span style="left:20%">Boleh dihapus</span><span style="left:50%">Hari ini</span><span style="left:80%">Akan datang</span></div><span></span></div>${l.map(({x, s}) => `<div class="tr"><div><b>${e(nmX(x))}</b><br><small>${e(nmU(S.users.find(u => u.id === x.owner)))}. ${e(s.t)}</small></div><div class="rel" aria-hidden="true">${s.n === null ? '' : `<i class="${s.k === 'exp' ? 'x' : ''}" style="left:${ps(s.n)}%"></i>`}</div><div class="row"><button class="b" data-a="ubah" data-i="${e(x.id)}">Ubah</button><button class="b r" data-a="hapusInv" data-i="${e(x.id)}">Hapus</button></div></div>`).join('')}</div>` : '<div class="pn kos">Undangan dari semua pengguna akan muncul di sini.</div>'}</div>`;
};
const pvBayar = () => kartuBayar('Aktifkan akun Anda', `<ol class="lk" style="margin-bottom:0"><li><div><b>Bayar lewat Saweria</b><p class="k">${e(S.set.petunjuk)}</p><p style="overflow-wrap:anywhere">${e(String(S.set.saweria_url || '').replace(/^https:\/\//, ''))}</p></div></li><li><div><b>Kirim bukti bayar</b><p class="k">Screenshot dari Saweria atau e-wallet sudah cukup.</p></div></li></ol>`);
V.harga = () => kepala('Harga dan pembayaran', 'Contoh di sebelahnya adalah layar yang dilihat pengguna', '<button class="b y" data-a="simpanHarga">Simpan pengaturan</button>') + `<div>${catatanSql()}<div class="two" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,340px),1fr))"><div class="pn"><div class="f"><label for="sHarga">Harga per undangan (Rupiah)</label><input id="sHarga" type="number" min="0" step="1000" value="${Number(S.set.harga) || 0}"><input id="sGeser" type="range" min="0" max="100000" step="5000" value="${Number(S.set.harga) || 0}" aria-label="Geser harga"></div><div class="f"><label for="sUrl">Link Saweria</label><input id="sUrl" type="url" maxlength="299" value="${e(S.set.saweria_url)}"><small id="sUrlE" style="color:var(--r)" ${saweria() || !S.set.saweria_url ? 'hidden' : ''}>Link harus diawali https://</small></div><div><label for="sPet">Petunjuk untuk pengguna</label><textarea id="sPet" rows="3" maxlength="999">${e(S.set.petunjuk)}</textarea></div></div><div id="pvBayar">${pvBayar()}</div></div></div>`;

/* ---------- masuk dan daftar ---------- */
const auth = () => `<div class="auth"><div class="kiri">${logo}</div><div class="kanan">${Store.demo ? '<div><h1 style="margin-bottom:20px">Mode demo</h1><div class="row"><button class="b y" data-a="demo" data-i="admin">Coba sebagai Admin</button><button class="b" data-a="demo" data-i="siti">Coba sebagai Pengguna</button><button class="b" data-a="demo" data-i="budi">Coba sebagai Pengguna baru</button></div></div>' : `<form id="fAuth"><div class="seg"><button type="button" data-a="auth" data-i="masuk" aria-pressed="${authTab === 'masuk'}">Masuk</button><button type="button" data-a="auth" data-i="daftar" aria-pressed="${authTab === 'daftar'}">Daftar</button></div><h1 style="margin-bottom:20px">${authTab === 'masuk' ? 'Selamat datang kembali' : 'Buat akun baru'}</h1>
  ${authTab === 'daftar' ? `<div class="f"><label for="aNama">Nama</label><input id="aNama" maxlength="80" required autocomplete="name" value="${e(authIsi.aNama)}"></div>` : ''}
  <div class="f"><label for="aEmail">Email</label><input id="aEmail" type="email" required autocomplete="email" value="${e(authIsi.aEmail)}"></div>
  <div class="f"><label for="aPass">Kata sandi${authTab === 'daftar' ? ' (minimal 8 karakter)' : ''}</label><input id="aPass" type="password" required ${authTab === 'daftar' ? 'minlength="8" autocomplete="new-password"' : 'autocomplete="current-password"'}></div>
  ${authTab === 'daftar' ? `<div class="f"><label for="aPass2">Ulangi kata sandi</label><input id="aPass2" type="password" required minlength="8" autocomplete="new-password"></div><p class="f k">Biaya aktivasi ${S.set.harga ? rp(S.set.harga) : ''} untuk 1 undangan, dibayar lewat Saweria setelah mendaftar.</p>` : ''}
  <button class="b y">${authTab === 'masuk' ? 'Masuk' : 'Daftar'}</button></form>`}</div></div>`;

/* ---------- menggambar layar ---------- */
function nav() {
  const x = S.inv.filter(x => status(x).k === 'exp').length;
  return admin() ? [['cek', 'nota', 'Pembayaran', S.antre.length], ['pengguna', 'tamu', 'Pengguna'], ['semua', 'tgl', 'Undangan', x], ['harga', 'harga', 'Harga']] : !S.me.aktif ? [['bayar', 'nota', 'Aktivasi']] : [['undangan', 'surat', 'Undangan'], ...(S.inv.some(x => !x.draf) ? [['tamu', 'tamu', 'Tamu'], ['ucapan', 'ucap', 'Ucapan']] : [])];
}
function gambar(baru) {
  const f = document.activeElement, id = f?.id, a = f?.selectionStart, det = app.querySelector('details')?.open, y = $('hp')?.querySelector('.isi')?.scrollTop || 0;
  $('demo').hidden = !Store.demo;
  if (!S.me) { app.innerHTML = auth(); return; }
  const ad = admin(), punya = ad ? ['cek', 'pengguna', 'semua', 'harga', 'ubah', 'tamu', 'ucapan'] : S.me.aktif ? ['undangan', 'tamu', 'ucapan', 'ubah', 'bayar'] : ['bayar'];
  if (!punya.includes(S.lihat)) S.lihat = punya[0];
  if (!inv()) S.pilih = S.inv[0]?.id || null;
  if (['ubah', 'tamu', 'ucapan'].includes(S.lihat) && !inv()) S.lihat = punya[ad ? 2 : 0];
  const akt = ad && ['ubah', 'tamu', 'ucapan'].includes(S.lihat) ? 'semua' : ['ubah', 'bayar'].includes(S.lihat) && S.me.aktif ? 'undangan' : S.lihat;
  app.innerHTML = `<div class="shell"><aside class="side"><div class="brand">${logo}</div><nav aria-label="Menu">${nav().map(([k, i, l, n]) => `<button class="nv" id="nv-${k}" data-a="ke" data-v="${k}" ${akt === k ? 'aria-current="page"' : ''}>${I(i)}${l}${n ? `<b>${n}</b>` : ''}</button>`).join('')}</nav><div class="me"><span><b>${e(nmU(S.me))}</b><small>${e(S.me.email || '')}</small></span><button class="teks" data-a="keluar">Keluar</button></div>${bolehNilai() ? '<button class="teks nilai" data-a="nilaiApp">Beri rating</button>' : ''}${pasang && ad ? '<button class="teks pasang" data-a="pasang">Pasang aplikasi admin</button>' : ''}</aside><main id="view" class="${baru ? 'masuk' : ''}">${V[S.lihat]()}</main></div>`;
  segarHP(); if (y && $('hp')) $('hp').querySelector('.isi').scrollTop = y;
  if (id && $(id)) { $(id).focus({preventScroll:true}); if (a != null) try { $(id).setSelectionRange(a, a); } catch (x) {} }
  if (det) app.querySelector('details')?.setAttribute('open', '');
}
async function ke(v) { if (S.lihat === 'ubah' && v !== 'ubah' && !(await tinggalkan())) return; if (kotor) await simpanKini(); if (v !== 'ubah') buka = false; S.lihat = v; scrollTo(0, 0); gambar(true); }
async function mulaiUbah(id) { const x = S.inv.find(x => x.id === id); await lengkapi(x).catch(err => { if (x.ringkas) throw err; }); S.pilih = id; S.tab = 'template'; fTp = 'semua'; riwayat = []; terakhir = JSON.stringify(x.d); buka = false; ke('ubah'); }
function catat() { const n = JSON.stringify(inv().d); if (n !== terakhir) { riwayat.push(terakhir); if (riwayat.length > 40) riwayat.shift(); terakhir = n; if ($('mundur')) $('mundur').disabled = false; } }
function setelahUbah(penuh) { catat(); if (penuh) gambar(); else segarHP(); jadwal(); }
async function putus(id, ok, b) {
  if (!ok && !yakin(b)) return; const q = S.antre.find(x => String(x.id) === id), box = $('putus'); if (!q || box.classList.contains('pergi')) return;
  box.classList.add('pergi'); if (!ok) box.classList.add('tolak');
  try { await Promise.all([ok ? Store.setujui(q.id) : Store.tolak(q.id, alasan.trim()), new Promise(r => setTimeout(r, 300))]); } catch (x) { box.classList.remove('pergi', 'tolak'); return salah(x); }
  S.antre = S.antre.filter(x => x !== q); S.putusan = [{...q, status:ok ? 'disetujui' : 'ditolak', catatan:ok ? null : alasan.trim() || null}, ...S.putusan].slice(0, 15);
  alasan = ''; pilihB = null; S.users = await Store.users().catch(() => S.users); gambar(); toast(ok ? `${nmU(q.pemilik)} disetujui` : `Bukti ${nmU(q.pemilik)} ditolak`);
}
async function ubahUser(id, p, teks) { const u = S.users.find(u => u.id === id); try { await Store.setUser(id, p); Object.assign(u, p); if (teks) toast(teks); } catch (x) { salah(x); } gambar(); }
function tambahTamu(baru) {
  const x = inv(); if (!baru.length) return toast('Tidak ada nama tamu yang terbaca'); simpanTamu(x);
  const r = Tamu.tambah(x.id, baru); x.tamu = muatTamu(x.id); simpanTamu(x); fT = 'semua'; cariT = ''; if ($('tambahT')) $('tambahT').value = ''; gambar();
  toast(`${r.masuk} tamu ditambahkan` + (r.dobel ? `, ${r.dobel} dobel dilewati` : '') + (r.tanpaNomor ? `, ${r.tanpaNomor} tanpa nomor WA yang valid` : ''));
}
const A = {
  demo:async d => { await Store.masukDemo(d.i); await mulai(); }, ke:d => ke(d.v), auth:d => { simpanAuth(); authTab = d.i; gambar(); },
  keluar:async () => { if (S.lihat === 'ubah' && !(await tinggalkan())) return; await jalankanTundaan(); await Store.logout(); S.me = null; S.inv = []; S.users = []; S.antre = []; S.putusan = []; S.bayar = []; S.pilih = null; authTab = 'masuk'; authIsi = {}; gambar(); scrollTo(0, 0); },
  nilaiApp, urung:() => { const t = tundaan; if (!t) return; tundaan = null; clearTimeout(t.jam); $('toast').hidden = true; t.kembalikan(); gambar(); },
  pasang:async () => { if (!pasang) return; pasang.prompt(); await pasang.userChoice.catch(() => {}); pasang = null; gambar(); },
  segar:async () => { await jalankanTundaan(); await muat(); gambar(); toast('Data terbaru sudah dimuat'); },
  cekStatus:async () => { const l = S.me.aktif, k = S.me.kuota; await muat(); if (S.me.aktif && (!l || S.me.kuota > k)) { S.lihat = 'undangan'; toast('Pembayaran disetujui. Silakan buat undangan.'); } else toast(menunggu() ? 'Masih menunggu konfirmasi admin' : 'Status diperbarui'); gambar(true); },
  bukaHP:() => { buka = true; $('tutupHP').hidden = false; Undangan.buka($('hp'), inv().d); },
  tutupHP:() => { buka = false; Undangan.tutup($('hp')); $('tutupHP').hidden = true; },
  pilih:d => { if (S.pilih === d.i) return; S.pilih = d.i; buka = false; gTamu = null; app.querySelectorAll('.inv').forEach(a => { const h = a.querySelector('.hd'), on = h.dataset.i === d.i; a.classList.toggle('on', on); h.setAttribute('aria-expanded', on); }); segarHP(); },
  baru:async () => { if (jatahHabis()) return ke('bayar'); const x = {id:'draf', slug:'acara-' + acakId().slice(0, 6), owner:S.me.id, d:preset('nikah'), draf:true, tamu:[], ucapan:[]}; S.inv = [x, ...S.inv.filter(y => !y.draf)]; S.pilih = 'draf'; S.tab = 'template'; fTp = 'semua'; riwayat = []; terakhir = JSON.stringify(x.d); buka = false; S.lihat = 'ubah'; scrollTo(0, 0); gambar(true); },
  simpanBaru:async (d, b) => { b.disabled = true; try { await simpanBaru(); } finally { gambar(); } },
  ubah:d => mulaiUbah(d.i),
  hapusInv:d => { const x = S.inv.find(x => x.id === d.i), l = S.inv, p = S.pilih; S.inv = l.filter(y => y !== x); if (S.pilih === x.id) S.pilih = S.inv[0]?.id || null; return tunda(`Undangan ${nmX(x)} dihapus`, async () => { const r = await Store.remove(x.id); if (r?.gagal) toast('Undangan dihapus, tetapi file fotonya gagal dihapus.', false, true); }, () => { S.inv = l; S.pilih = p; }); },
  bersih:() => { const l = S.inv, ex = l.filter(x => status(x).k === 'exp'); S.inv = l.filter(x => !ex.includes(x)); return tunda(`${ex.length} undangan dibersihkan`, async () => { let g = 0; for (const x of ex) if ((await Store.remove(x.id))?.gagal) g++; if (g) toast(`File ${g} undangan gagal dihapus.`, false, true); }, () => { S.inv = l; }); },
  tab:d => { S.tab = d.i; gambar(); if (d.i === 'tampilan' || d.i === 'template') A.tutupHP(); else { buka = true; segarHP(); Undangan.gulir($('hp'), d.i); } $('tb-' + d.i).scrollIntoView({inline:'center', block:'nearest'}); },
  tpl:d => { const x = inv().d; if (x.tpl !== d.i) { x.tpl = d.i; x.tema = TPL[d.i].t; } buka = false; setelahUbah(true); }, fTp:d => { fTp = d.i; gambar(); },
  tema:d => { inv().d.tema = d.i; setelahUbah(true); }, zona:d => { inv().d.zona = d.i; setelahUbah(true); },
  jenis:d => { const x = inv().d, l = preset(x.jenis), b = preset(d.i); if (x.jenis === d.i) return; ['judul', 'nama', 'detail', 'pembuka', 'penutup', 'pesanWA'].forEach(k => { if (!x[k].trim() || x[k] === l[k]) x[k] = b[k]; }); if (x.acara.map(a => a.nama).join() === l.acara.map(a => a.nama).join()) { const a0 = x.acara[0]; x.acara = b.acara.map((a, i) => ({...(x.acara[i] || a0 || a), nama:a.nama})); } x.jenis = d.i; setelahUbah(true); toast('Jenis acara diganti menjadi ' + JENIS[d.i][0].toLowerCase()); },
  tambah:d => { const x = inv().d; x[d.g].push(d.g === 'acara' ? {...sesiBaru('Sesi baru', x.acara.at(-1)?.tanggal || hariKe(30)), mulai:'13:00', tempat:''} : {bank:'', nomor:'', nama:''}); setelahUbah(true); Undangan.gulir($('hp'), S.tab); },
  buang:d => { inv().d[d.g].splice(+d.i, 1); setelahUbah(true); }, kosongFoto:() => { Object.assign(inv().d, {foto:'', galeri:[], musik:''}); setelahUbah(true); },
  mundur:() => { if (!riwayat.length) return; terakhir = riwayat.pop(); inv().d = JSON.parse(terakhir); gambar(); jadwal(); },
  intip:() => { const on = $('edit').classList.toggle('lihat'); $('intip').textContent = on ? 'Kembali mengubah' : 'Lihat hasil'; },
  fT:d => { fT = d.i; gambar(); }, gTamu:d => { gTamu = d.i; gambar(); },
  tanda:d => { const x = inv(), t = x.tamu.find(t => t.id === d.i); t.terkirim = !t.terkirim; simpanTamu(x); gambar(); },
  hapusTamu:d => { const x = inv(); x.tamu = x.tamu.filter(t => t.id !== d.i); simpanTamu(x); gambar(); },
  resetTamu:() => { const x = inv(); x.tamu.forEach(t => t.terkirim = false); simpanTamu(x); gambar(); }, kosongTamu:(d, b) => { if (!yakin(b)) return; const x = inv(); x.tamu = []; simpanTamu(x); gambar(); },
  tambahTamu:() => tambahTamu(Tamu.rapikan(Tamu.csv($('tambahT').value))),
  kirim:() => { const x = inv(), q = antreT(x), t = q.find(t => t.id === tamuAktif(x)?.id) || q[0]; if (!t) return; window.open('https://wa.me/' + t.wa + '?text=' + encodeURIComponent(nilai(x, t.nama)), '_blank', 'noopener'); t.terkirim = true; simpanTamu(x); gTamu = antreT(x)[0]?.id || null; gambar(); $('gs-' + t.id)?.classList.add('kirim'); },
  salin:async d => { const x = inv(), g = tamuAktif(x); await navigator.clipboard.writeText(d.i === 'pesan' ? nilai(x, g.nama) : alamat(x, d.i === 'link' ? g.nama : '')); toast(d.i === 'pesan' ? 'Pesan tersalin' : 'Link tersalin'); },
  resetWA:() => { const x = inv(); x.d.pesanWA = PESAN[x.d.jenis]; gambar(); jadwal(); },
  fUc:d => { fUc = fUc === d.i ? 'semua' : d.i; gambar(); }, muatUcapan:async () => { await jalankanTundaan(); const x = inv(); x.ucapan = await Store.ucapanList(x.id); gambar(); toast('Ucapan terbaru sudah dimuat'); },
  hapusUc:d => { const x = inv(), l = x.ucapan, u = l.find(u => String(u.id) === d.i); x.ucapan = l.filter(y => y !== u); return tunda('Ucapan dihapus', () => Store.hapusUcapan(u.id), () => { x.ucapan = l; }); },
  kirimBukti:async (d, b) => { const f = $('upBukti').files[0]; if (!f) return; b.disabled = true; b.textContent = 'Mengirim…'; try { await Store.kirimBukti(await kecil(f, 1400)); S.bayar = await Store.pembayaranSaya(); toast('Bukti terkirim, menunggu konfirmasi admin'); gambar(); } catch (x) { b.disabled = false; b.textContent = 'Kirim bukti bayar'; throw x; } },
  pilihB:d => { pilihB = d.i; alasan = ''; gambar(); }, alasan:d => { alasan = alasan === d.i ? '' : d.i; $('alasan').value = alasan; $('putus').querySelectorAll('.chips button').forEach(b => b.setAttribute('aria-pressed', b.dataset.i === alasan)); },
  setuju:(d, b) => putus(d.i, true, b), tolak:(d, b) => putus(d.i, false, b),
  fU:d => { fU = d.i; gambar(); },
  bukaU:d => { bukaU = bukaU === d.i ? null : d.i; app.querySelectorAll('.us').forEach(a => { const h = a.querySelector('.hd'), on = h.dataset.i === bukaU; a.classList.toggle('on', on); h.setAttribute('aria-expanded', on); }); },
  kuota:d => ubahUser(d.i, {kuota:(S.users.find(u => u.id === d.i).kuota ?? 1) + +d.n}),
  jadiAdmin:async d => { const u = S.users.find(u => u.id === d.i), jadi = u.role !== 'admin'; const v = await tanya(jadi ? `Jadikan ${nmU(u)} admin?` : `Jadikan ${nmU(u)} pengguna biasa?`, jadi ? 'Admin bisa menyetujui pembayaran, mengubah semua undangan, dan menghapus pengguna.' : 'Ia tidak bisa lagi membuka konsol admin.', [['ya', jadi ? 'Jadikan admin' : 'Jadikan pengguna', 'y'], ['batal', 'Batal']]); if (v === 'ya') await ubahUser(d.i, {role:jadi ? 'admin' : 'pengguna'}, 'Peran diubah'); },
  hapusU:async d => { const u = S.users.find(u => u.id === d.i), m = milik(d.i);
    if (await tanya(`Hapus ${nmU(u)}?`, (m.length ? `${m.length} undangan miliknya ikut terhapus beserta foto, musik, dan ucapan: ${m.map(x => e(nmX(x))).join(', ')}. ` : 'Pengguna ini belum punya undangan. ') + 'Penghapusan ini permanen.', [['ya', 'Hapus pengguna', 'r'], ['batal', 'Batal']]) !== 'ya') return;
    let r; try { r = await Store.hapusPengguna(u.id); } catch (x) { throw new Error(/hapus_pengguna|function/i.test(x.message) ? 'Fungsi hapus belum dipasang. Jalankan supabase/admin.sql di SQL Editor Supabase.' : x.message); }
    S.users = S.users.filter(x => x !== u); S.inv = S.inv.filter(x => x.owner !== u.id); S.antre = S.antre.filter(b => b.user_id !== u.id); S.putusan = S.putusan.filter(b => b.user_id !== u.id); gambar(); toast(r?.gagal ? 'Pengguna dihapus, tetapi filenya gagal dihapus.' : `${nmU(u)} dihapus`, false, r?.gagal); },
  simpanHarga:async () => { const s = S.set; s.saweria_url = String(s.saweria_url || '').trim(); if (s.saweria_url && !saweria()) throw new Error('Link Saweria harus diawali https://'); await Store.simpanPengaturan({harga:Math.max(0, Math.round(Number(s.harga) || 0)), saweria_url:s.saweria_url, petunjuk:String(s.petunjuk || '').trim()}); toast('Pengaturan pembayaran disimpan'); }
};
document.addEventListener('click', ev => {
  if (ev.target.closest('#hp [data-u=buka]')) return A.bukaHP();
  const b = ev.target.closest('[data-a]'); if (b && !b.disabled) coba(() => A[b.dataset.a](b.dataset, b));
});
const simpanAuth = () => ['aNama', 'aEmail'].forEach(k => { if ($(k)) authIsi[k] = $(k).value; });
const segarBub = () => { const x = inv(); if ($('bub')) $('bub').textContent = nilai(x, tamuAktif(x)?.nama || 'Nama Tamu'); };
document.addEventListener('input', ev => {
  const t = ev.target, v = t.value, x = inv();
  if (t.id === 'nmTamu') { namaTamu = v; app.querySelectorAll('.tm').forEach(c => c.textContent = v || 'Tamu Undangan'); }
  else if (t.id === 'cariT') { cariT = v; gambar(); } else if (t.id === 'cariU') { cariU = v; gambar(); } else if (t.id === 'alasan') alasan = v;
  else if (t.id === 'slug') t.value = v.toLowerCase().replace(/[^a-z0-9-]/g, '-');
  else if (t.dataset.k) { x.d[t.dataset.k] = v; if (t.id === 'pesanWA') segarBub(); else segarHP(); jadwal(); }
  else if (t.dataset.g) { x.d[t.dataset.g][+t.dataset.i][t.dataset.f] = v; segarHP(); jadwal(); }
  else if (/^s(Harga|Geser|Url|Pet)$/.test(t.id)) { if (t.id === 'sUrl') { S.set.saweria_url = v; $('sUrlE').hidden = !v.trim() || /^https:\/\//i.test(v.trim()); } else if (t.id === 'sPet') S.set.petunjuk = v; else { S.set.harga = Math.max(0, Math.round(+v || 0)); $(t.id === 'sHarga' ? 'sGeser' : 'sHarga').value = S.set.harga; } $('pvBayar').innerHTML = pvBayar(); }
});
async function kecil(f, max) {
  if (!/^image\//.test(f.type)) throw new Error('Pilih file gambar (foto atau screenshot).');
  let i; try { i = await createImageBitmap(f); } catch (x) { throw new Error('Gambar tidak bisa dibaca. Pakai JPG atau PNG.'); }
  const s = Math.min(1, max / Math.max(i.width, i.height)), c = document.createElement('canvas'); c.width = Math.round(i.width * s); c.height = Math.round(i.height * s);
  const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(i, 0, 0, c.width, c.height);
  const b = await new Promise(ok => c.toBlob(ok, 'image/jpeg', .82)); if (!b) throw new Error('Gambar tidak bisa dibaca.'); return new File([b], 'foto.jpg', {type:'image/jpeg'});
}
async function unggah(t) {
  const x = inv(), f = [...t.files], info = s => { if ($('media')) $('media').textContent = s; };
  try {
    if (t.id === 'upMusik') { if (f[0].size > 15 * 1048576) throw new Error('Musik lebih dari 15 MB. Kecilkan dulu agar undangan cepat dibuka.'); info('Mengunggah musik…'); x.d.musik = await Store.upload(f[0], 'musik'); }
    else if (t.id === 'upFoto') { info('Mengunggah foto…'); x.d.foto = await Store.upload(await kecil(f[0], 900), 'foto'); }
    else { const l = f.slice(0, 12); info(`Mengunggah ${l.length} foto…`); x.d.galeri = await Promise.all(l.map(async g => Store.upload(await kecil(g, 1200), 'foto'))); }
  } catch (err) { info(''); t.value = ''; throw err; }
  if (inv() === x && S.lihat === 'ubah') { setelahUbah(true); if (t.id === 'upGaleri') Undangan.gulir($('hp'), 'foto'); }
  else if (!x.draf) await Store.save({id:x.id, slug:x.slug, data:x.d}); // pengguna sudah pindah layar saat unggahan selesai
}
document.addEventListener('change', ev => coba(async () => {
  const t = ev.target, x = inv(), d = t.dataset;
  if (t.id === 'pilihInv') { if (kotor) await simpanKini(); const y = S.inv.find(y => y.id === t.value); if (admin()) await lengkapi(y); S.pilih = y.id; gTamu = null; fUc = 'semua'; gambar(); }
  else if (t.id === 'slug') {
    const s = t.value.replace(/^-+|-+$/g, ''); if (s === x.slug) return; if (!/^[a-z0-9-]{3,60}$/.test(s)) { t.value = x.slug; throw new Error('Alamat undangan minimal 3 karakter.'); }
    if (!x.draf) { if (kotor || sedang) await simpanKini(); try { await Store.save({id:x.id, slug:s, data:x.d}); } catch (err) { t.value = x.slug; throw err; } toast('Alamat undangan diganti'); }
    x.slug = s; if ($('slug')) { $('slug').value = s; $('slugInfo').textContent = alamat(x); }
  }
  else if (d.tampil) { const u = x.ucapan.find(u => String(u.id) === d.tampil); try { await Store.tampilUcapan(u.id, t.checked); u.tampil = t.checked; } finally { gambar(); } }
  else if (d.aktif) { const u = S.users.find(u => u.id === d.aktif); await ubahUser(u.id, {aktif:t.checked}, `${nmU(u)} ${t.checked ? 'diaktifkan' : 'dinonaktifkan'}`); }
  else if (t.id === 'upTamu' && t.files[0]) { const r = Tamu.rapikan(await Tamu.bacaBerkas(t.files[0])); tambahTamu(r); }
  else if (t.id === 'upBukti') { const f = t.files[0], p = $('pvBukti'); $('kirimBukti').disabled = !f; p.hidden = !f; if (f) p.src = URL.createObjectURL(f); }
  else if (/^up(Foto|Galeri|Musik)$/.test(t.id) && t.files.length) await unggah(t);
  else if (S.lihat === 'ubah' && (d.k || d.g)) catat();
}));
document.addEventListener('submit', ev => {
  ev.preventDefault(); const f = ev.target;
  if (f.classList.contains('rsvp')) { f.querySelector('.st').textContent = 'Ini pratinjau, ucapan tidak dikirim.'; return; }
  if (f.id !== 'fAuth') return; simpanAuth(); const b = f.querySelector('.b.y'); b.disabled = true;
  coba(async () => {
    if (authTab === 'masuk') { await Store.login($('aEmail').value.trim(), $('aPass').value); await mulai(); return; }
    if ($('aPass').value !== $('aPass2').value) throw new Error('Kata sandi dan ulangannya tidak sama.');
    const r = await Store.daftar($('aNama').value.trim(), $('aEmail').value.trim(), $('aPass').value);
    if (r.session) { await mulai(); toast('Pendaftaran berhasil. Lanjutkan dengan aktivasi.'); } else { authTab = 'masuk'; gambar(); toast('Pendaftaran berhasil. Cek email untuk konfirmasi, lalu masuk.'); }
  }).finally(() => b.disabled = false);
});
addEventListener('beforeinstallprompt', ev => { ev.preventDefault(); pasang = ev; if (S.me && admin() && S.lihat !== 'ubah') gambar(); });
async function mulai() {
  try { await muat(); } catch (x) { app.innerHTML = '<div class="muat"><p>Data gagal dimuat. Periksa koneksi, lalu muat ulang halaman.</p></div>'; throw x; }
  S.lihat = admin() ? 'cek' : 'undangan'; gambar(true); setTimeout(ajakNilai, 1500);
}
coba(mulai);
}
