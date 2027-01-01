/* Halaman yang dibuka tamu: u.html?u=alamat&to=Nama */
(() => {
  const q = new URLSearchParams(location.search), slug = q.get('u'), tamu = (q.get('to') || '').slice(0, 80);
  const $ = s => document.querySelector(s), u = $('#u'), audio = $('#audio');
  const pesan = t => { $('#pesan').hidden = false; $('#pesan').textContent = t; u.hidden = true; };
  // Undangan dirancang selebar 300 satuan, lalu diperbesar mengikuti layar. Skala hanya dihitung ulang
  // saat lebar layar berubah, supaya papan ketik HP tidak menggeser tampilan.
  let lebar = 0, z = 1;
  function ukuran() {
    if (innerWidth !== lebar) { lebar = innerWidth; z = Math.max(.7, Math.min(Math.min(lebar, 480) / 300, innerHeight / 500)); u.style.zoom = z; u.style.width = Math.min(lebar / z, 300) + 'px'; u.style.setProperty('--layar', innerHeight / z + 'px'); }
    u.style.height = innerHeight / z + 'px';
  }
  const IKON = {tampilan:'M4 11 12 4l8 7v9h-5v-6H9v6H4z', isi:'M12 20s-8-5-8-11a4 4 0 0 1 8-2 4 4 0 0 1 8 2c0 6-8 11-8 11z', waktu:'M5 5h14v15H5zM5 10h14M9 3v4M15 3v4', foto:'M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4', amplop:'M4 10h16v10H4zM3 7h18v3H3zM12 7v13M12 7C8 7 7 3 10 3s2 4 2 4 1-4 3-4 1 4-3 4', ucapan:'M4 4h16v12H10l-6 5z'};
  const NAMA = {tampilan:'Pembuka', isi:'Keterangan acara', waktu:'Waktu dan tempat', foto:'Galeri', amplop:'Amplop digital', ucapan:'Ucapan'};
  function pasang(D, ucap) {
    $('#pesan').hidden = true; u.hidden = false;
    Undangan.gambar(u, D, {tamu, ucap}, false); lebar = 0; ukuran(); addEventListener('resize', ukuran);
    setInterval(() => Undangan.detik(u, D), 1000);
    u.insertAdjacentHTML('beforeend', `<button class="apung2" id="auto" aria-label="Gulir otomatis">↓</button><button class="apung2" id="mus" aria-label="Putar atau hentikan musik" ${D.musik ? '' : 'hidden'}>♫</button><nav class="menu">${Object.keys(IKON).filter(k => u.querySelector(`[data-s="${k}"]`)).map(k => `<button data-ke="${k}" aria-label="${NAMA[k]}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="${IKON[k]}"/></svg></button>`).join('')}</nav>`);
    const isi = u.querySelector('.isi'), mus = $('#mus'), auto = $('#auto'); let gulir;
    const henti = () => { cancelAnimationFrame(gulir); gulir = null; auto.classList.remove('on'); };
    ['wheel', 'touchstart'].forEach(e => isi.addEventListener(e, henti, {passive:true}));
    if (D.musik) audio.src = D.musik;
    audio.onplay = () => mus.classList.add('putar'); audio.onpause = () => mus.classList.remove('putar');
    u.addEventListener('click', e => {
      if (e.target.closest('[data-u=buka]')) { Undangan.buka(u, D); if (D.musik) audio.play().catch(() => {}); }
      const k = e.target.closest('[data-ke]'); if (k) { henti(); Undangan.gulir(u, k.dataset.ke); }
    });
    mus.onclick = () => audio.paused ? audio.play().catch(() => {}) : audio.pause();
    auto.onclick = () => { if (gulir) return henti(); auto.classList.add('on'); let y = isi.scrollTop, t0; const jalan = t => { if (t0) { y += (t - t0) * .04; isi.scrollTop = y; } t0 = t; if (y < isi.scrollHeight - isi.clientHeight) gulir = requestAnimationFrame(jalan); else henti(); }; gulir = requestAnimationFrame(jalan); };
    u.querySelector('.rsvp').onsubmit = async e => {
      e.preventDefault(); const f = e.target, st = f.querySelector('.st'), b = f.querySelector('.bk'), w = {nama:f.nama.value.trim(), hadir:f.hadir.value, ucapan:f.ucapan.value.trim()};
      if (!w.nama || !w.ucapan) return; b.disabled = true;
      try { await Store.kirim(slug, w); u.querySelector('.daftarUc').insertAdjacentHTML('afterbegin', Undangan.ucapan(w)); f.ucapan.value = ''; st.textContent = 'Terima kasih, ucapan terkirim.'; }
      catch (x) { st.textContent = 'Gagal mengirim. Coba lagi.'; }
      b.disabled = false;
    };
  }
  Store.publik(slug).then(async d => {
    if (!d) return pesan('Undangan tidak ditemukan');
    const D = rapi(d); document.title = (D.judul + ' ' + D.nama).trim();
    pasang(D, []);
    try { const l = await Store.ucapanPublik(slug); u.querySelector('.daftarUc').insertAdjacentHTML('beforeend', l.map(Undangan.ucapan).join('')); } catch (e) { u.querySelector('.st').textContent = 'Ucapan belum bisa dimuat.'; }
  }).catch(() => pesan('Undangan gagal dimuat. Coba muat ulang.'));
})();
