/* Hiasan dan animasi undangan. Semua gambar dibuat sendiri dengan canvas, mengikuti warna tema. */
(() => {
const PAL = {
  emas:  {bunga:['#f3d9b1','#e9b98c','#fff4e0','#d99a6c'], daun:['#8f9a6b','#b3b98d','#c9a96a'], garis:'#a08455'},
  hijau: {bunga:['#ffffff','#f7eec2','#dcecc8','#f2d98a'], daun:['#2f7a55','#5f9c74','#9dbf9a'], garis:'#3f7a5a'},
  biru:  {bunga:['#ffffff','#bcd4f2','#8fb2e3','#e6eefb'], daun:['#4f7f8c','#7ea6ad','#a9c2cf'], garis:'#4a6f9c'},
  pink:  {bunga:['#f6b8c9','#e9809f','#fbe0e7','#c95c7f'], daun:['#7d9c84','#a3bda6','#b0576f'], garis:'#b56a82'},
  malam: {bunga:['#f1d9a0','#d8b36a','#fff3d6','#b98f48'], daun:['#5d7390','#7e93ae','#a89060'], garis:'#c7a86a'}
};
let seed = 7;
const rnd = (a=1, b=0) => { seed = (seed*16807) % 2147483647; return b + (seed/2147483647)*a; };
const pick = a => a[Math.floor(rnd(a.length))];
function kanvas(w, h, gambar){
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const x = c.getContext('2d'); gambar(x); return c.toDataURL('image/png');
}
function daun(x, px, py, len, sudut, warna, alpha=1){
  x.save(); x.translate(px,py); x.rotate(sudut); x.globalAlpha = alpha; x.fillStyle = warna;
  x.beginPath(); x.moveTo(0,0); x.quadraticCurveTo(len*.5,-len*.36,len,0); x.quadraticCurveTo(len*.5,len*.36,0,0); x.fill();
  x.strokeStyle = 'rgba(255,255,255,.45)'; x.lineWidth = 1; x.beginPath(); x.moveTo(2,0); x.lineTo(len*.85,0); x.stroke(); x.restore();
}
function bunga(x, px, py, r, warna){
  x.save(); x.translate(px,py); x.rotate(rnd(6.28));
  for (let lapis = 0; lapis < 4; lapis++) {
    const n = 7 - lapis, R = r*(1-lapis*.21);
    for (let i = 0; i < n; i++) {
      x.save(); x.rotate(i*6.283/n + lapis*.5);
      const g = x.createRadialGradient(0,0,0,R*.4,0,R);
      g.addColorStop(0,warna); g.addColorStop(.75,warna); g.addColorStop(1,'#fffaf7');
      x.fillStyle = g; x.shadowColor = 'rgba(90,40,50,.22)'; x.shadowBlur = 6;
      x.beginPath(); x.moveTo(0,0); x.bezierCurveTo(R*.35,-R*.7,R*1.1,-R*.45,R,0); x.bezierCurveTo(R*1.1,R*.45,R*.35,R*.7,0,0); x.fill(); x.restore();
    }
  }
  x.fillStyle = '#e8bd55';
  for (let i = 0; i < 14; i++) { x.beginPath(); x.arc(rnd(r*.36,-r*.18), rnd(r*.36,-r*.18), r*.045, 0, 6.3); x.fill(); }
  x.restore();
}
const rumpun = p => kanvas(900, 380, x => {
  for (let i = 0; i < 260; i++) { const px = rnd(900), tepi = Math.abs(px-450)/450; daun(x, px, 385-rnd(110+tepi*150), rnd(75,35), -1.57+rnd(2.8,-1.4), pick(p.daun), rnd(.35,.65)); }
  for (let i = 0; i < 44; i++) { const px = rnd(940,-20), tepi = Math.abs(px-450)/450; bunga(x, px, 375-rnd(50+tepi*170), rnd(34,22)+tepi*14, pick(p.bunga)); }
  for (let i = 0; i < 90; i++) { x.fillStyle = pick(p.bunga); x.beginPath(); x.arc(rnd(900), 370-rnd(230), rnd(5,2), 0, 6.3); x.fill(); }
});
const kanopi = p => kanvas(560, 640, x => {
  const cabang = (px,py,sudut,len,tebal,n) => {
    const qx = px+Math.cos(sudut)*len, qy = py+Math.sin(sudut)*len;
    x.globalAlpha = .75; x.strokeStyle = p.garis; x.lineWidth = tebal; x.lineCap = 'round';
    x.beginPath(); x.moveTo(px,py); x.quadraticCurveTo((px+qx)/2+rnd(30,-15),(py+qy)/2+rnd(30,-15),qx,qy); x.stroke();
    if (n < 3) for (let i = 0; i < 17; i++) daun(x, qx+rnd(84,-42), qy+rnd(84,-42), rnd(14,9), rnd(6.3), p.garis, rnd(.5,.35));
    if (n > 0) for (let i = 0; i < 3; i++) cabang(qx,qy,sudut+rnd(1.7,-.85),len*rnd(.2,.68),tebal*.6,n-1);
  };
  cabang(-20,-10,.75,170,16,4); cabang(-20,120,.35,110,9,3); cabang(90,-20,1.15,100,8,3);
});
function lengkung(x, px, py, w, h){ x.beginPath(); x.moveTo(px,py+h); x.lineTo(px,py+w/2); x.arc(px+w/2,py+w/2,w/2,Math.PI,0); x.lineTo(px+w,py+h); }
function kubah(x, cx, by, r){ x.beginPath(); x.moveTo(cx-r,by); x.bezierCurveTo(cx-r*1.25,by-r*.9,cx-r*.2,by-r*1.1,cx,by-r*1.6); x.bezierCurveTo(cx+r*.2,by-r*1.1,cx+r*1.25,by-r*.9,cx+r,by); x.closePath(); x.fill(); x.stroke(); x.beginPath(); x.moveTo(cx,by-r*1.6); x.lineTo(cx,by-r*1.95); x.stroke(); x.beginPath(); x.arc(cx,by-r*2.05,r*.1,.6,5.2); x.stroke(); }
function menara(x, cx, by, w, h, runcing){
  x.fillRect(cx-w/2,by-h,w,h); x.strokeRect(cx-w/2,by-h,w,h);
  if (runcing) { x.beginPath(); x.moveTo(cx-w*.7,by-h); x.lineTo(cx,by-h-w*1.9); x.lineTo(cx+w*.7,by-h); x.closePath(); x.fill(); x.stroke(); x.beginPath(); x.moveTo(cx,by-h-w*1.9); x.lineTo(cx,by-h-w*2.3); x.lineTo(cx+w*.5,by-h-w*2.15); x.stroke(); }
  else kubah(x,cx,by-h,w*.62);
  for (let y = by-h+22; y < by-40; y += 48) { lengkung(x,cx-w*.17,y,w*.34,26); x.stroke(); }
  x.strokeRect(cx-w*.68,by-h*.72,w*1.36,9);
}
const gaya = (x, p, isi) => { x.strokeStyle = p.garis; x.fillStyle = isi; x.lineWidth = 2.5; x.lineJoin = 'round'; };
const samping = p => kanvas(360, 560, x => {
  gaya(x,p,'rgba(255,255,255,.55)');
  menara(x,70,560,62,330,true); menara(x,300,560,46,240,true);
  x.fillRect(100,330,180,230); x.strokeRect(100,330,180,230); kubah(x,190,330,70);
  for (let y of [350,440]) for (let i = 0; i < 4; i++) { lengkung(x,112+i*42,y,30,62); x.stroke(); }
  x.strokeRect(92,420,196,10);
});
const utama = (p, jenis) => kanvas(560, 520, x => {
  gaya(x,p,'#fdf8f4');
  if (jenis === 'ultah') {
    for (let i = 0; i < 11; i++) { const bx = 60+rnd(440), by = 70+rnd(250), r = rnd(22,38);
      x.strokeStyle = p.garis; x.beginPath(); x.moveTo(bx,by+r*1.2); x.quadraticCurveTo(bx+rnd(60,-30),420,280,515); x.stroke();
      const g = x.createRadialGradient(bx-r*.3,by-r*.4,2,bx,by,r*1.3); g.addColorStop(0,'#fff'); g.addColorStop(.35,pick(p.bunga)); g.addColorStop(1,p.garis);
      x.fillStyle = g; x.beginPath(); x.ellipse(bx,by,r,r*1.22,0,0,6.3); x.fill(); }
    return;
  }
  const istana = jenis === 'nikah';
  menara(x,70,520,48,300,istana); menara(x,490,520,48,300,istana);
  if (istana) { menara(x,160,520,58,270,true); menara(x,400,520,58,270,true); menara(x,280,400,70,210,true); }
  x.fillRect(110,360,340,160); x.strokeRect(110,360,340,160);
  if (!istana) { kubah(x,160,360,42); kubah(x,400,360,42); x.fillRect(190,310,180,50); x.strokeRect(190,310,180,50); kubah(x,280,310,100);
    for (let i = 0; i < 5; i++) { lengkung(x,200+i*34,320,22,36); x.stroke(); } }
  x.fillStyle = 'rgba(120,80,70,.16)'; lengkung(x,240,400,80,120); x.fill(); x.stroke();
  for (let i of [130,185,345,400]) { lengkung(x,i,410,32,80); x.fill(); x.stroke(); }
  x.strokeRect(100,510,360,10); x.strokeRect(110,372,340,8);
});

let cache = {};
function gambar(D){
  const p = PAL[D.tema] || PAL.emas, k = D.tema+'/'+D.jenis;
  if (!cache[k]) { seed = 7; cache = {[k]:{bunga:rumpun(p), kanopi:kanopi(p), samping:samping(p), utama:utama(p,D.jenis), warna:p}}; }
  return cache[k];
}
const img = (src, cls) => `<img class="${cls}" src="${src}" alt="" aria-hidden="true">`;
const kupu = (warna, i) => `<span class="kupu k${i}" aria-hidden="true"><svg viewBox="0 0 60 48">${['','transform="matrix(-1 0 0 1 60 0)"'].map(t=>`<g ${t}><g class="sayap"><path d="M30 24C22 2 2 0 3 12C4 24 18 27 30 25Z" fill="${warna}"/><path d="M30 25C16 26 8 34 13 42C20 50 29 38 30 28Z" fill="${warna}" opacity=".8"/><circle cx="12" cy="12" r="3" fill="#fff" opacity=".8"/></g></g>`).join('')}<path d="M30 15v22M30 16l-6-10M30 16l6-10" stroke="#4a2a33" stroke-width="2" fill="none" stroke-linecap="round"/></svg></span>`;
const IKON = {
  atas:'M4 11 12 4l8 7v9h-5v-6H9v6H4z', hati:'M12 20s-8-5-8-11a4 4 0 0 1 8-2 4 4 0 0 1 8 2c0 6-8 11-8 11z',
  acara:'M5 5h14v15H5zM5 10h14M9 3v4M15 3v4', galeri:'M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4', kado:'M4 10h16v10H4zM3 7h18v3H3zM12 7v13M12 7C8 7 7 3 10 3s2 4 2 4 1-4 3-4 1 4-3 4'
};
const ikon = k => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="${IKON[k]}"/></svg>`;

let io, gulir;
function stopGulir(){ cancelAnimationFrame(gulir); gulir = null; document.getElementById('auto')?.classList.remove('on'); }
['wheel','touchstart'].forEach(e => addEventListener(e, stopGulir, {passive:true}));

window.animasi = D => {
  const $ = s => document.querySelector(s);
  const app = $('#app'), cover = $('#cover'), mus = $('#mus'), audio = $('#audio');
  if (!cover) return;
  const a = gambar(D), terbuka = cover.classList.contains('open');
  stopGulir(); io?.disconnect();
  document.querySelectorAll('.latar,.menu,#auto').forEach(e => e.remove());
  document.body.classList.add('hias');
  document.body.classList.toggle('buka', terbuka);
  document.body.classList.toggle('diam', terbuka);

  // latar tetap di belakang isi
  app.insertAdjacentHTML('afterbegin', `<div class="latar" aria-hidden="true">${img(a.samping,'ls ki')}${img(a.samping,'ls ka')}${img(a.kanopi,'lk ki')}${img(a.kanopi,'lk ka')}${img(a.bunga,'lb')}</div>`);

  // sampul
  const bingkaiSampul = cover.querySelector('.frame');
  cover.insertAdjacentHTML('afterbegin', img(a.kanopi,'pohon ki')+img(a.kanopi,'pohon ka')+img(a.bunga,'kebun'));
  [...bingkaiSampul.children].forEach((el,i) => { el.classList.add('masuk'); el.style.animationDelay = .3+i*.16+'s'; });
  cover.insertAdjacentHTML('beforeend', kupu(a.warna.bunga[1],1)+kupu(a.warna.bunga[3],2));

  // adegan pembuka
  const sections = [...app.querySelectorAll(':scope > section')];
  const hero = sections.shift();
  const isi = [...hero.children];
  hero.className = 'panggung';
  hero.innerHTML = img(a.samping,'gedung ki')+img(a.samping,'gedung ka')+img(a.utama,'mark')+'<div class="lengkung"></div>'+img(a.bunga,'kebun')+img(a.kanopi,'pohon ki')+img(a.kanopi,'pohon ka')+kupu(a.warna.bunga[1],1)+kupu(a.warna.bunga[3],2)+kupu(a.warna.bunga[0],3);
  const lengkungan = hero.querySelector('.lengkung');
  lengkungan.append(...isi);
  isi.forEach((el,i) => { el.classList.add('muncul'); el.style.animationDelay = 3.9+i*.3+'s'; });
  const pita = isi.find(e => e.classList.contains('judul'));
  if (pita) { pita.classList.add('pita'); hero.append(pita); }

  // bagian lain: kartu lengkung berbunga atau bidang warna
  const menu = [['atas',hero]];
  sections.forEach((s, n) => {
    const gelap = s.querySelector('#count, [data-copy]');
    if (gelap) s.classList.add('warna');
    if (s.querySelector('#count')) s.classList.add('hitung');
    if (n === 0) menu.push(['hati',s]);
    if (s.querySelector('h2')?.textContent.startsWith('Waktu')) { s.classList.add('jadwal'); menu.push(['acara',s]); }
    if (s.querySelector('.gal')) menu.push(['galeri',s]);
    if (s.querySelector('[data-copy]')) menu.push(['kado',s]);
    const kartu = s.classList.contains('jadwal') ? [...s.querySelectorAll('.card')] : [];
    if (!gelap && !kartu.length && !s.querySelector('.gal')) {
      const k = document.createElement('div'); k.className = 'gerbang'; k.append(...s.childNodes);
      k.insertAdjacentHTML('beforeend', img(a.bunga,'alas')); s.append(k); kartu.push(k);
    } else kartu.forEach(k => { k.classList.add('gerbang'); k.insertAdjacentHTML('beforeend', img(a.bunga,'alas')); });
    kartu.forEach((k,i) => k.insertAdjacentHTML('afterbegin', kupu(a.warna.bunga[1],4+i%2)));
  });

  // muncul saat digulir, diulang setiap kali masuk layar
  const items = [];
  sections.forEach(s => s.querySelectorAll('h2,h3,p,.btn,.photo,.count>div,.gal img,.gerbang,input,select,textarea,.wishes').forEach(el => {
    if (el.closest('.count') && el.tagName !== 'DIV') return;
    const i = items.push(el);
    el.classList.add('reveal', el.matches('.gerbang') ? 'naik' : el.matches('.gal img,.photo,.count>div') ? 'zoom' : el.matches('h2,h3') ? 'turun' : el.matches('.btn') ? 'zoom' : i%2 ? 'kiri' : 'kanan');
    if (el.matches('.count>div')) el.style.transitionDelay = [...el.parentNode.children].indexOf(el)*.15+'s';
  }));
  const amati = () => {
    io = new IntersectionObserver(l => l.forEach(e => e.target.classList.toggle('tampil', e.isIntersecting)), {rootMargin:'0px 0px -60px 0px'});
    items.forEach(el => io.observe(el));
  };
  // angka hitung mundur ditulis ulang tiap detik, jadi animasinya pada wadahnya
  const hit = app.querySelector('#count');
  if (hit) { hit.querySelectorAll('.reveal').forEach(e => e.classList.remove('reveal','zoom')); items.splice(0, items.length, ...items.filter(e => e.parentNode !== hit)); hit.classList.add('reveal','zoom'); items.push(hit); }

  // menu bawah dan gulir otomatis
  const nav = document.createElement('nav'); nav.className = 'menu';
  menu.forEach(([k,el]) => { const b = document.createElement('button'); b.innerHTML = ikon(k); b.setAttribute('aria-label',k); b.onclick = () => { stopGulir(); el.scrollIntoView({behavior:'smooth'}); }; nav.append(b); });
  const auto = document.createElement('button'); auto.id = 'auto'; auto.textContent = '↓'; auto.setAttribute('aria-label','Gulir otomatis');
  auto.onclick = () => {
    if (gulir) return stopGulir();
    auto.classList.add('on'); let y = scrollY, t0;
    const jalan = t => { if (t0) { y += (t-t0)*.05; scrollTo({top:y,behavior:'instant'}); } t0 = t; gulir = (y < document.body.scrollHeight-innerHeight) ? requestAnimationFrame(jalan) : null; if (!gulir) auto.classList.remove('on'); };
    gulir = requestAnimationFrame(jalan);
  };
  document.body.append(nav, auto);

  audio.onplay = () => mus.classList.add('putar');
  audio.onpause = () => mus.classList.remove('putar');
  const mulai = () => { document.body.classList.add('buka'); scrollTo({top:0,behavior:'instant'}); amati(); };
  if (terbuka) amati(); else $('#buka').addEventListener('click', mulai, {once:true});
};
})();
