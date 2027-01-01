/* Tampilan undangan: satu sumber untuk pratinjau di dashboard dan halaman tamu (u.html). */
const Undangan = (() => {
  const gaya = x => { const t = TEMA[x.tema]; return `--c:${t.c};--k:${t.k};--i:${t.i};--a:${t.a};--d:${t.d};--o:${t.o}`; };
  const ukur = x => { const k = Math.max(...x.nama.split(/\s+/).map(w => w.length)); return x.nama.length > 22 || k > 10 ? ' pjg' : k > 7 ? ' sdg' : ''; };
  const kelas = x => `scr t-${x.tpl}${ukur(x)}`;
  const diamSaja = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
  const foto = x => x.foto ? `<img class="foto" src="${esc(x.foto)}" alt="">` : '';
  const tanggal = x => { const a = x.acara.find(a => a.tanggal); return a ? `<p>${esc(tglP(a.tanggal))}</p>` : ''; };
  const sampul = (x, tamu, mini) => `<div class="cov">${TPL[x.tpl].d(x)}<div class="ark"><p class="pita">${esc(x.judul)}</p>${foto(x)}<p class="nmx">${esc(x.nama)}</p>${tanggal(x)}<div class="kpd"><p>Kepada Yth.</p><p class="tm">${esc(tamu || 'Tamu Undangan')}</p>${mini ? '<span class="bk">Buka undangan</span>' : '<button type="button" class="bk" data-u="buka">Buka undangan</button>'}</div></div></div>`;
  function kalender(x, a) {
    const z = d => d.toISOString().replace(/[-:]|\.\d{3}/g, ''), s = waktuAcara(x, a, a.mulai); let f = a.selesai ? waktuAcara(x, a, a.selesai) : new Date(+s + 72e5);
    if (isNaN(s)) return ''; if (isNaN(f) || f <= s) f = new Date(+s + 72e5);
    return 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent(a.nama + ' - ' + x.nama) + '&dates=' + z(s) + '/' + z(f) + '&location=' + encodeURIComponent(a.tempat + ' ' + a.alamat);
  }
  const ucapan = u => `<div class="uc"><b>${esc(u.nama)}</b>, ${esc(String(u.hadir).toLowerCase())}<br>${esc(u.ucapan)}</div>`;
  function isi(x, {tamu = '', ucap = []} = {}) {
    const ev = x.acara.filter(a => a.tanggal), T = TPL[x.tpl], tautan = (u, t, c = '') => u ? `<a class="bk ${c}" target="_blank" rel="noopener" href="${esc(u)}">${t}</a>` : '', o = () => orn(x.tpl, x);
    return `<div class="isi" tabindex="0" aria-label="Isi undangan">
    <section data-s="tampilan" class="hero">${(T.h || T.d)(x)}<div class="tg"><p class="pita">${esc(x.judul)}</p>${x.foto ? `<p style="margin-top:14px">${foto(x)}</p>` : ''}<p class="nmx" style="margin:10px 0">${esc(x.nama)}</p>${tanggal(x)}</div></section>
    <section data-s="isi"><p class="pre">${esc(x.pembuka)}</p>${x.detail ? `<div class="kt pre">${esc(x.detail)}</div>` : ''}</section>
    ${ev.length ? `<section data-s="waktu" class="pekat">${o()}<h4>Menuju hari bahagia</h4><div class="cd"></div>${ev.map(a => `<div class="kt"><b>${esc(a.nama)}</b><br>${esc(tglP(a.tanggal))}<br>${a.mulai ? `${esc(a.mulai)} ${x.zona} sampai ${a.selesai ? esc(a.selesai) + ' ' + x.zona : 'selesai'}<br>` : ''}<b>${esc(a.tempat)}</b><br>${esc(a.alamat)}<div class="tb">${tautan(/^https?:\/\//i.test(a.maps) ? a.maps : '', 'Buka Maps')}${tautan(kalender(x, a), 'Simpan ke kalender', 'ln2')}</div></div>`).join('')}</section>` : ''}
    ${x.galeri.length ? `<section data-s="foto">${o()}<h4>Galeri</h4><div class="gl">${x.galeri.map(g => `<img src="${esc(g)}" alt="Foto galeri" loading="lazy">`).join('')}</div></section>` : ''}
    ${x.rekening.length || x.alamatKado ? `<section data-s="amplop">${o()}<h4>Amplop digital</h4><p>Doa restu Anda sudah sangat berarti. Bila ingin memberi tanda kasih:</p>${x.rekening.map(r => `<div class="kt"><b>${esc(r.bank)}</b><br><span class="rek">${esc(r.nomor)}</span><br>a.n. ${esc(r.nama)}<div class="tb"><button type="button" class="bk ln2" data-u="salin" data-t="${esc(r.nomor)}">Salin nomor</button></div></div>`).join('')}${x.alamatKado ? `<div class="kt pre"><b>Kirim kado</b>\n${esc(x.alamatKado)}</div>` : ''}</section>` : ''}
    <section data-s="ucapan">${o()}<h4>Ucapan dan kehadiran</h4><form class="rsvp"><input name="nama" required maxlength="80" placeholder="Nama" aria-label="Nama" value="${esc(tamu)}"><select name="hadir" aria-label="Kehadiran"><option>Hadir</option><option>Tidak hadir</option><option>Masih ragu</option></select><textarea name="ucapan" rows="3" required maxlength="500" placeholder="Tulis ucapan dan doa" aria-label="Ucapan"></textarea><button class="bk">Kirim ucapan</button><p class="st" role="status"></p></form><div class="daftarUc">${ucap.map(ucapan).join('')}</div></section>
    <section data-s="penutup" class="hero akhir">${(T.z || T.d)(x)}<div class="tg"><p class="pre">${esc(x.penutup)}</p><p class="nmx" style="margin-top:14px;font-size:26px">${esc(x.pengundang)}</p></div></section></div>
    ${sampul(x, tamu)}<div class="gerak" aria-hidden="true">${GERAK[x.tpl](x)}</div>`;
  }
  function gambar(h, x, o, buka) { const y = h.querySelector('.isi')?.scrollTop || 0; batal(h); h.style.cssText = gaya(x); h.className = kelas(x) + (buka ? ' buka' : ''); h.innerHTML = isi(x, o); h.querySelector('.isi').scrollTop = y; detik(h, x); }
  function detik(h, x) {
    const c = h?.querySelector('.cd'); if (!c) return;
    const d = x.acara.filter(a => a.tanggal).map(a => waktuAcara(x, a, a.mulai)).filter(d => d > new Date()).sort((a, b) => a - b)[0];
    let s = d ? Math.floor((d - Date.now()) / 1000) : 0;
    c.innerHTML = [['Hari', 86400], ['Jam', 3600], ['Menit', 60], ['Detik', 1]].map(([n, u]) => { const v = Math.floor(s / u); s %= u; return `<div><b>${v}</b>${n}</div>`; }).join('');
  }
  let mata, no = 0;
  function amati(h) { // bagian undangan muncul saat digulir
    mata?.disconnect(); const c = h.querySelector('.isi');
    mata = new IntersectionObserver(l => l.forEach(q => { if (q.isIntersecting) { q.target.classList.add('tampil'); mata.unobserve(q.target); } }), {root:c, threshold:.1});
    c.querySelectorAll('section:not(:first-child)>*:not(svg.at,svg.bw,svg.pn2,img,.daun,.huruf,.gl,.daftarUc),.gl img').forEach((q, i) => { q.classList.add('rv', ['rvn', 'rvz', 'rvk'][i % 3]); mata.observe(q); });
  }
  function batal(h) { no++; h.querySelector('.tirai')?.remove(); h.classList.remove('adegan', 'gulung'); }
  function buka(h, x, diam) { // adegan pembuka
    batal(h); const ini = no, c = h.querySelector('.isi'); c.scrollTop = 0;
    if (diam || diamSaja()) { h.classList.add('buka'); return; }
    const t = document.createElement('div'); t.className = 'tirai'; t.setAttribute('aria-hidden', 'true'); t.innerHTML = ADEGAN[x.tpl](x);
    if (x.tpl === 'tiket') { const s = h.querySelector('.cov'), a = s.querySelector('.ark'), y = a.offsetTop + a.offsetHeight * .66; ['sobekA', 'sobekB'].forEach((n, i) => { const q = s.cloneNode(true); q.classList.add(n); q.style.clipPath = i ? `inset(${y}px 0 0 0)` : `inset(0 0 calc(100% - ${y}px) 0)`; t.append(q); }); }
    h.append(t); h.classList.add('adegan');
    setTimeout(() => { if (ini !== no || !h.isConnected) return; h.classList.add('buka', 'gulung'); c.focus({preventScroll:true}); amati(h); }, x.tpl === 'tiket' ? 30 : 950);
    setTimeout(() => { if (ini === no) { t.remove(); h.classList.remove('adegan'); } }, 4300);
  }
  function tutup(h) { batal(h); h.classList.remove('buka'); h.querySelector('.isi').scrollTop = 0; }
  function gulir(h, s) { const c = h.querySelector('.isi'), t = c?.querySelector(`[data-s="${s}"]`); if (t) c.scrollTo({top:t.offsetTop, behavior:diamSaja() ? 'auto' : 'smooth'}); }
  document.addEventListener('click', e => { const b = e.target.closest('[data-u=salin]'); if (b) navigator.clipboard.writeText(b.dataset.t).then(() => b.textContent = 'Tersalin').catch(() => b.textContent = 'Salin manual'); });
  return {gaya, kelas, sampul, isi, gambar, detik, buka, tutup, gulir, ucapan};
})();
