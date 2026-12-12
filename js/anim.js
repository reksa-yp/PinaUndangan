/* Animasi undangan: sampul, daun jatuh, ornamen bergoyang, muncul saat digulir. */
window.animasi = () => {
  const $ = s => document.querySelector(s);
  const app = $('#app'), cover = $('#cover'), mus = $('#mus'), audio = $('#audio');
  if (!cover || matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  // ornamen daun di sudut sampul
  const daun = Array.from({length:7}, (_, i) =>
    `<ellipse cx="${18+i*15}" cy="${16+i*i*1.9}" rx="17" ry="7" transform="rotate(${i%2?78:8} ${18+i*15} ${16+i*i*1.9})" opacity="${1-i*.09}"/>`).join('');
  ['ki','ka'].forEach(k => cover.insertAdjacentHTML('beforeend',
    `<svg class="orn ${k}" viewBox="0 0 130 110" aria-hidden="true"><path d="M0 8Q70 20 115 90" fill="none" stroke="currentColor" stroke-width="1.5"/><g fill="currentColor">${daun}</g></svg>`));
  [...cover.querySelector('.frame').children].forEach((el, i) => { el.classList.add('masuk'); el.style.animationDelay = .25+i*.18+'s'; });

  // kelopak berjatuhan
  $('.petals')?.remove();
  const p = document.createElement('div'); p.className = 'petals'; p.setAttribute('aria-hidden','true');
  for (let i = 0; i < 16; i++) {
    const s = 7 + Math.random()*9;
    p.insertAdjacentHTML('beforeend', `<i style="left:${Math.random()*100}%;width:${s}px;height:${s}px;animation-duration:${8+Math.random()*9}s;animation-delay:${-Math.random()*15}s"></i>`);
  }
  document.body.append(p);

  // bagian muncul saat digulir, mulai setelah sampul dibuka
  const items = app.querySelectorAll('section > *:not(.gal):not(.wishes), .gal img');
  items.forEach((el, i) => { el.classList.add('reveal', ['naik','zoom','kiri','kanan'][el.matches('.card') ? 2+i%2 : el.matches('img,.photo,.names') ? 1 : 0]); });
  const mulai = () => {
    const io = new IntersectionObserver(list => list.forEach(e => { if (e.isIntersecting) { e.target.classList.add('tampil'); io.unobserve(e.target); } }), {threshold:.12});
    items.forEach(el => io.observe(el));
  };
  if (cover.classList.contains('open')) mulai();
  else $('#buka').addEventListener('click', () => setTimeout(mulai, 450), {once:true});

  audio.onplay = () => mus.classList.add('putar');
  audio.onpause = () => mus.classList.remove('putar');
};
