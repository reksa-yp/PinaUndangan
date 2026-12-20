/* Dashboard, editor, dan panel admin. */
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
const P = {
 khitan:['Khitan','Walimatul Khitan','Muhammad Fulan','Putra pertama dari\nBapak ... & Ibu ...',salam+'Dengan memohon rahmat Allah SWT, kami bermaksud menyelenggarakan syukuran khitanan putra kami:',['Syukuran Khitan'],'hijau'],
 nikah:['Pernikahan','The Wedding of','Andi & Sari','Andi, putra Bapak ... & Ibu ...\n\ndengan\n\nSari, putri Bapak ... & Ibu ...',salam+'Dengan memohon rahmat dan ridho Allah SWT, kami bermaksud menyelenggarakan pernikahan putra-putri kami:',['Akad Nikah','Resepsi'],'emas'],
 aqiqah:['Aqiqah','Tasyakuran Aqiqah','Aisyah Putri','Lahir: ...\nAnak dari Bapak ... & Ibu ...',salam+'Dengan penuh rasa syukur, kami mengundang Anda pada acara aqiqah anak kami:',['Aqiqah'],'biru'],
 ultah:['Ulang tahun','Undangan Ulang Tahun','Alya','Ulang tahun ke-5','Halo! Yuk datang dan rayakan hari bahagia ini bersama kami.',['Pesta Ulang Tahun'],'pink'],
 lain:['Acara lain','Undangan','Tasyakuran Keluarga','','Dengan hormat, kami mengundang Bapak/Ibu/Saudara/i untuk hadir pada acara kami.',['Acara'],'emas']
};
const F = ['pesanWA','jenis','tema','zona','judul','nama','detail','pembuka','penutup','pengundang','alamatKado'];
const $ = id => document.getElementById(id);
const future = n => new Date(Date.now()+n*864e5).toLocaleDateString('en-CA');
const sesi = n => ({nama:n,tanggal:future(30),mulai:'09:00',selesai:'',tempat:'Kediaman Keluarga',alamat:'',maps:''});
function preset(k, old={}){
  const p = P[k];
  return {jenis:k,tema:p[6],zona:old.zona||'WIB',judul:p[1],nama:p[2],detail:p[3],pembuka:p[4],
    penutup: (k==='ultah'||k==='lain') ? 'Kehadiran Anda sangat kami nantikan. Terima kasih.' : tutup,
    pengundang:old.pengundang||'Keluarga Besar ...',pesanWA:PESAN[k],acara:p[5].map(sesi),foto:old.foto||'',galeri:old.galeri||[],musik:old.musik||'',
    rekening:old.rekening||[],alamatKado:old.alamatKado||''};
}
let D, cur, me, dirty = false, t;
$('jenis').innerHTML = Object.entries(P).map(([k,v])=>`<option value="${k}">${v[0]}</option>`).join('');
function lists(){
  const fld = (l,i,k,label,type='text') => `<div><label for="${l}${i}${k}">${label}</label><input id="${l}${i}${k}" type="${type}" data-l="${l}" data-i="${i}" data-k="${k}" value="${esc(D[l][i][k])}"></div>`;
  $('acara').innerHTML = D.acara.map((e,i)=>`<div class="item"><div class="g">${fld('acara',i,'nama','Nama sesi')}${fld('acara',i,'tanggal','Tanggal','date')}${fld('acara',i,'mulai','Mulai','time')}${fld('acara',i,'selesai','Selesai (kosong = selesai)','time')}${fld('acara',i,'tempat','Tempat')}${fld('acara',i,'alamat','Alamat')}${fld('acara',i,'maps','Link Google Maps')}</div><div class="bar"><button class="line" data-del="acara" data-i="${i}">Hapus sesi</button></div></div>`).join('');
  $('rek').innerHTML = D.rekening.map((e,i)=>`<div class="item"><div class="g">${fld('rekening',i,'bank','Bank / e-wallet')}${fld('rekening',i,'nomor','Nomor')}${fld('rekening',i,'nama','Atas nama')}</div><div class="bar"><button class="line" data-del="rekening" data-i="${i}">Hapus</button></div></div>`).join('');
}
function fill(){ F.forEach(k=>$(k).value = D[k]); $('slug').value = cur.slug; lists(); media(); }
function media(){ $('media').textContent = `Foto utama: ${D.foto?'ada':'belum'} · Galeri: ${D.galeri.length} foto · Musik: ${D.musik?'ada':'belum'}`; }
const info = text => { $('msg').textContent = text; $('msg').hidden = !text; if (text) scrollTo(0,0); };
const coba = fn => async (...a) => { try { info(''); await fn(...a); } catch(e) { info(e.message || 'Terjadi kesalahan.'); } };
const show = id => ['auth','dash','admin','editor'].forEach(x => $(x).hidden = x !== id);
const kirimPratinjau = () => $('pv').contentWindow?.postMessage(D, location.origin);
function update(){ dirty = true; $('status').textContent = 'Belum disimpan'; clearTimeout(t); t = setTimeout(kirimPratinjau, 400); links(); }
addEventListener('message', e => { if (e.data === 'siap' && e.origin === location.origin) kirimPratinjau(); });
addEventListener('beforeunload', e => { if (dirty) e.preventDefault(); });
// klik kedua sebagai konfirmasi
function yakin(btn){ if (btn.dataset.ok) return true; btn.dataset.ok = 1; const s = btn.textContent; btn.textContent = 'Yakin? Klik lagi'; setTimeout(()=>{ delete btn.dataset.ok; btn.textContent = s; }, 3000); return false; }
function tombol(text, fn, cls='line'){ const b = document.createElement('button'); b.textContent = text; b.className = cls; b.onclick = coba(()=>fn(b)); return b; }
function kartu(box, html, buttons){ const d = document.createElement('div'); d.className = 'kartu'; d.innerHTML = `<div>${html}</div>`; const bar = document.createElement('div'); bar.className = 'bar'; bar.append(...buttons); d.append(bar); box.append(d); }
const link = slug => new URL('u.html?u='+slug, location.href);

async function dashboard(){
  show('dash'); $('ucapan').innerHTML = '';
  $('baru').disabled = !me.aktif;
  if (!me.aktif) info('Akun Anda belum aktif. Hubungi admin untuk mengaktifkannya.');
  const rows = await Store.list(); const box = $('daftar'); box.innerHTML = '';
  if (!rows.length) box.innerHTML = '<p>Belum ada undangan. Klik "Buat undangan" untuk mulai.</p>';
  rows.forEach(r => {
    const lihat = document.createElement('a'); lihat.href = link(r.slug); lihat.target = '_blank'; lihat.textContent = 'Lihat';
    kartu(box, `<b>${esc(r.judul)} ${esc(r.nama)}</b><br><small>u=${esc(r.slug)}${me.role==='admin'?' · '+esc(r.pemilik):''}</small>`, [
      lihat,
      tombol('Edit', async ()=>{ const x = await Store.get(r.id); edit(x); }, ''),
      tombol('Ucapan', ()=>ucapan(r)),
      tombol('Hapus', async b=>{ if(!yakin(b)) return; await Store.remove(r.id); await dashboard(); }, 'bahaya')
    ]);
  });
}
async function ucapan(r){
  const rows = await Store.ucapanList(r.id); const box = $('ucapan');
  box.innerHTML = `<h2>Ucapan untuk ${esc(r.nama)}</h2><p>${['Hadir','Tidak hadir','Masih ragu'].map(h=>h+': '+rows.filter(x=>x.hadir===h).length).join(' · ')}</p>`;
  rows.forEach(x => kartu(box, `<b>${esc(x.nama)}</b> · ${esc(x.hadir)}<br>${esc(x.ucapan)}`, [tombol('Hapus', async b=>{ if(!yakin(b)) return; await Store.hapusUcapan(x.id); await ucapan(r); }, 'bahaya')]));
  box.scrollIntoView();
}
async function admin(){
  show('admin'); const box = $('users'); box.innerHTML = '';
  (await Store.users()).forEach(u => kartu(box, `<b>${esc(u.nama||'-')}</b><br>${esc(u.email)}<br><small>${u.role} · ${u.aktif?'aktif':'belum aktif'}</small>`, u.id === me.id ? [] : [
    tombol(u.aktif?'Nonaktifkan':'Aktifkan', async ()=>{ await Store.setUser(u.id,{aktif:!u.aktif}); await admin(); }, u.aktif?'bahaya':''),
    tombol(u.role==='admin'?'Jadikan pengguna':'Jadikan admin', async b=>{ if(!yakin(b)) return; await Store.setUser(u.id,{role:u.role==='admin'?'pengguna':'admin'}); await admin(); })
  ]));
}
function edit(row){
  cur = {id:row?.id, slug:row?.slug || 'acara-'+Math.random().toString(36).slice(2,8)};
  D = row ? {...preset(row.data.jenis), ...row.data} : preset('khitan');
  show('editor'); fill(); $('tamu').value = ''; dirty = !row; $('status').textContent = row ? '' : 'Belum disimpan';
  links(); $('pv').src = 'u.html?preview=1';
}
document.addEventListener('input', e => {
  const el = e.target;
  if ($('editor').hidden) return;
  if (el.id==='jenis') { D = preset(el.value,D); fill(); }
  else if (F.includes(el.id)) D[el.id] = el.value;
  else if (el.dataset.l) D[el.dataset.l][el.dataset.i][el.dataset.k] = el.value;
  else if (el.id==='slug') cur.slug = el.value = el.value.toLowerCase().replace(/[^a-z0-9-]/g,'-');
  else if (el.id==='tamu') return links();
  else return;
  update();
});
document.addEventListener('click',e=>{ const d = e.target.dataset.del; if(d){ D[d].splice(+e.target.dataset.i,1); lists(); update(); } });
$('addA').onclick = ()=>{ D.acara.push(sesi('Sesi baru')); lists(); update(); };
$('addR').onclick = ()=>{ D.rekening.push({bank:'',nomor:'',nama:''}); lists(); update(); };
const read = f => new Promise((ok,no)=>{ const r = new FileReader(); r.onload=()=>ok(r.result); r.onerror=no; r.readAsDataURL(f); });
async function shrink(f,max){
  const img = new Image(); img.src = await read(f); await img.decode();
  const s = Math.min(1,max/Math.max(img.width,img.height)), c = document.createElement('canvas');
  c.width = img.width*s; c.height = img.height*s;
  const x = c.getContext('2d'); x.fillStyle='#fff'; x.fillRect(0,0,c.width,c.height); x.drawImage(img,0,0,c.width,c.height);
  const blob = await new Promise(ok => c.toBlob(ok,'image/jpeg',.82));
  return new File([blob], 'foto.jpg', {type:'image/jpeg'});
}
const sibuk = t => $('media').textContent = t;
const gagal = e => { $('media').textContent = e?.message || 'File tidak bisa dibaca. Coba format JPG, PNG, atau MP3.'; };
$('foto').onchange = async e=>{ const f = e.target.files[0]; if(!f) return; try{ sibuk('Mengunggah foto…'); D.foto = await Store.upload(await shrink(f,900),'foto'); media(); update(); }catch(x){gagal(x)} };
$('galeri').onchange = async e=>{ const fs = [...e.target.files].slice(0,12); if(!fs.length) return; try{ sibuk('Mengunggah '+fs.length+' foto…'); D.galeri = await Promise.all(fs.map(async f=>Store.upload(await shrink(f,1200),'foto'))); media(); update(); }catch(x){gagal(x)} };
$('musik').onchange = async e=>{ const f = e.target.files[0]; if(!f) return;
  if (f.size > 15*1048576) return gagal({message:'Musik lebih dari 15 MB. Kecilkan dulu agar undangan cepat dibuka.'});
  try{ sibuk('Mengunggah musik…'); D.musik = await Store.upload(f,'musik'); media(); update(); }catch(x){gagal(x)} };
$('clr').onclick = ()=>{ D.foto=''; D.galeri=[]; D.musik=''; ['foto','galeri','musik'].forEach(i=>$(i).value=''); media(); update(); };
$('save').onclick = coba(async ()=>{
  if (!/^[a-z0-9-]{3,60}$/.test(cur.slug)) throw new Error('Alamat undangan minimal 3 karakter.');
  $('save').disabled = true;
  try { cur.id = await Store.save({id:cur.id, slug:cur.slug, data:D}); dirty = false; $('status').textContent = 'Tersimpan'; links(); }
  finally { $('save').disabled = false; }
});
$('back').onclick = coba(async ()=>{ if (dirty && !yakin($('back'))) return; dirty = false; await dashboard(); });
const hariTgl = d => d ? new Date(d+'T12:00:00Z').toLocaleDateString('id-ID',{weekday:'long',day:'numeric',month:'long',year:'numeric',timeZone:'UTC'}) : '';
const jam = e => e.mulai ? 'Pukul '+e.mulai.replace(':','.')+' '+D.zona+(e.selesai ? ' - '+e.selesai.replace(':','.')+' '+D.zona : ' - selesai') : '';
const tempat = e => [e.tempat, e.alamat].filter(Boolean).join(', ');
const detailAcara = (e, judul) => [judul && e.nama, hariTgl(e.tanggal), jam(e), tempat(e), e.maps && 'Peta: '+e.maps].filter(Boolean).join('\n');
const isiPesan = (tpl, nama, u) => {
  const a = D.acara.filter(e => e.tanggal), e0 = a[0] || {};
  const nilai = {tamu:nama, nama:D.nama, judul:D.judul, pengundang:D.pengundang, link:String(u),
    tanggal:hariTgl(e0.tanggal), waktu:jam(e0), lokasi:tempat(e0), peta:e0.maps||'',
    acara:a.map(e => detailAcara(e, a.length > 1)).join('\n\n')};
  return tpl.replace(/\{(tamu|nama|judul|pengundang|link|tanggal|waktu|lokasi|peta|acara)\}/g, (_, k) => nilai[k])
    .replace(/ +([,.:])/g,'$1').replace(/\n{3,}/g,'\n\n');
};
function links(){
  const box = $('links'), siap = !!cur?.id && !dirty;
  $('tamuKerja').hidden = !siap; $('tamuNote').hidden = siap; box.innerHTML = '';
  if (!siap) return;
  const daftar = Tamu.muat(cur.id), menunggu = daftar.filter(t => t.wa && !t.terkirim);
  $('ringkas').textContent = `${daftar.length} tamu · ${daftar.filter(t=>t.terkirim).length} terkirim · ${menunggu.length} menunggu · ${daftar.filter(t=>!t.wa).length} tanpa nomor`;
  $('berikut').disabled = !menunggu.length;
  $('berikut').textContent = menunggu.length ? 'Kirim berikutnya: ' + menunggu[0].nama : (daftar.length ? 'Semua sudah terkirim' : 'Kirim berikutnya');
  const pesan = nama => { const u = link(cur.slug); if (nama) u.searchParams.set('to', nama); return {u, msg:isiPesan(D.pesanWA || PESAN[D.jenis], nama, u)}; };
  const salin = (b, teks) => navigator.clipboard.writeText(teks).then(()=>b.textContent='Tersalin').catch(()=>b.textContent='Gagal salin');
  const baris = (judul, sub, kanan) => { const r = document.createElement('div'); r.className = 'link'; r.innerHTML = `<span>${judul}<br><small>${sub}</small></span>`; r.append(...kanan); box.append(r); return r; };
  const btn = (txt, fn, cls='line') => { const b = document.createElement('button'); b.type = 'button'; b.className = cls; b.textContent = txt; b.onclick = () => fn(b); return b; };
  const ubah = (i, f) => { const l = Tamu.muat(cur.id); f(l); Tamu.simpan(cur.id, l); links(); };
  const kirim = i => { const t = Tamu.muat(cur.id)[i]; window.open('https://wa.me/' + t.wa + '?text=' + encodeURIComponent(pesan(t.nama).msg), '_blank', 'noopener'); ubah(i, l => l[i].terkirim = true); };
  window.kirimBerikut = () => { const i = Tamu.muat(cur.id).findIndex(t => t.wa && !t.terkirim); if (i >= 0) kirim(i); };

  const um = pesan('');
  baris('<b>Link umum</b>', esc(um.u), [btn('Salin pesan', b => salin(b, um.msg))]);
  daftar.forEach((t, i) => {
    const p = pesan(t.nama);
    baris(`<b>${esc(t.nama)}</b> <span class="badge ${t.terkirim?'ok':t.wa?'':'no'}">${t.terkirim?'Terkirim':t.wa?'Menunggu':'Tanpa nomor'}</span>`, esc(t.wa ? '+' + t.wa : 'isi nomor untuk bisa kirim WA'), [
      ...(t.wa ? [btn(t.terkirim ? 'Kirim lagi' : 'Kirim WA', () => kirim(i), t.terkirim ? 'line' : '')] : []),
      btn('Salin pesan', b => salin(b, p.msg)),
      ...(t.wa ? [btn(t.terkirim ? 'Batalkan tanda' : 'Tandai terkirim', () => ubah(i, l => l[i].terkirim = !l[i].terkirim))] : []),
      btn('Hapus', () => ubah(i, l => l.splice(i, 1)), 'line bahaya')
    ]);
  });
}

async function mulai(){
  me = await Store.session();
  $('nav').hidden = !me; $('demo').hidden = !Store.demo;
  if (!me) { show('auth'); $('demoBox').hidden = !Store.demo; $('login').hidden = Store.demo; $('who').textContent = 'Undangan digital untuk semua acara'; return; }
  $('who').textContent = `${me.nama || me.email} (${me.role})`;
  $('navA').hidden = !(me.role === 'admin' && me.aktif);
  await dashboard();
}
$('baru').onclick = ()=>{ info(''); edit(); };
const pindah = fn => coba(async ()=>{ if (dirty) { info('Simpan dulu, atau klik Kembali di editor.'); return; } await fn(); });
$('navU').onclick = pindah(dashboard); $('navA').onclick = pindah(admin);
$('out').onclick = pindah(async ()=>{ await Store.logout(); await mulai(); });
$('dA').onclick = coba(async ()=>{ await Store.masukDemo('admin'); await mulai(); });
$('dU').onclick = coba(async ()=>{ await Store.masukDemo('user'); await mulai(); });
$('login').onsubmit = e => { e.preventDefault(); coba(async ()=>{ await Store.login($('email').value, $('pass').value); $('pass').value=''; await mulai(); })(); };
$('reg').onclick = coba(async ()=>{
  if (!$('login').reportValidity()) return;
  const r = await Store.daftar($('lnama').value, $('email').value, $('pass').value);
  if (r.session) await mulai(); else info('Pendaftaran diterima. Cek email untuk konfirmasi, lalu masuk.');
});
coba(mulai)();

$('resetWA').onclick = () => { D.pesanWA = PESAN[D.jenis]; $('pesanWA').value = D.pesanWA; update(); };

const infoTamu = txt => { $('infoTamu').textContent = txt; };
const hasilTambah = r => infoTamu(`${r.masuk} tamu ditambahkan` + (r.dobel ? `, ${r.dobel} dobel dilewati` : '') + (r.tanpaNomor ? `. ${r.tanpaNomor} tanpa nomor WA yang valid` : '') + '.');
$('berkas').onchange = async e => {
  const f = e.target.files[0]; if (!f) return;
  try { const baru = Tamu.rapikan(await Tamu.bacaBerkas(f)); if (!baru.length) throw new Error('Tidak ada nama tamu di berkas itu.'); hasilTambah(Tamu.tambah(cur.id, baru)); links(); }
  catch (x) { infoTamu(x.message || 'Berkas tidak bisa dibaca.'); }
  e.target.value = '';
};
$('tambah').onclick = () => {
  try { const baru = Tamu.rapikan(Tamu.csv($('tamu').value)); if (!baru.length) return infoTamu('Ketik nama tamu dulu.'); hasilTambah(Tamu.tambah(cur.id, baru)); $('tamu').value = ''; links(); }
  catch (x) { infoTamu(x.message); }
};
$('berikut').onclick = () => window.kirimBerikut?.();
$('resetS').onclick = () => { Tamu.simpan(cur.id, Tamu.muat(cur.id).map(t => ({...t, terkirim:false}))); links(); };
$('hapusSemua').onclick = e => { if (!yakin(e.target)) return; Tamu.simpan(cur.id, []); links(); };
$('contoh').href = URL.createObjectURL(new Blob(['\uFEFFNama,Nomor WA\nJoko,081234567890\nSari,6281298765432\nKeluarga Budi,\n'], {type:'text/csv'}));
