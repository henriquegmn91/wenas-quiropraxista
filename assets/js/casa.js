/* Casa: cenas do consultório, tour em vídeo e checklist da visita */
(() => {
  'use strict';
  const q = (s, r = document) => r.querySelector(s);
  const qa = (s, r = document) => Array.from(r.querySelectorAll(s));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');

  /* ---------- Cenas do hero ---------- */
  const hero = q('.c-hero');
  const scenes = qa('.c-scene'), dots = qa('.c-dots button'), label = q('.c-scene-label');
  const DUR = 7000;
  let i = 0, timer = null;
  hero.style.setProperty('--dur', DUR / 1000 + 's');
  function go(n, user) {
    i = (n + scenes.length) % scenes.length;
    scenes.forEach((s, j) => s.classList.toggle('on', j === i));
    dots.forEach((d, j) => {
      d.setAttribute('aria-pressed', String(j === i));
      const bar = q('i', d); bar.style.animation = 'none'; void bar.offsetWidth; bar.style.animation = '';
    });
    label.textContent = scenes[i].dataset.label;
    q('img', scenes[i]).loading = 'eager';
    if (user) restart();
  }
  function restart() {
    clearInterval(timer);
    if (reduce.matches || hero.classList.contains('paused')) return;
    timer = setInterval(() => go(i + 1), DUR);
  }
  dots.forEach((d, j) => d.addEventListener('click', () => go(j, true)));
  hero.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight') go(i + 1, true);
    if (e.key === 'ArrowLeft') go(i - 1, true);
  });
  let x0 = null;
  hero.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true });
  hero.addEventListener('touchend', e => {
    if (x0 === null) return;
    const dx = e.changedTouches[0].clientX - x0; x0 = null;
    if (Math.abs(dx) > 50) go(i + (dx < 0 ? 1 : -1), true);
  });
  // pausa quando o hero sai da tela ou a aba fica oculta
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([en]) => { hero.classList.toggle('paused', !en.isIntersecting); restart(); }, { threshold: 0.2 }).observe(hero);
  }
  document.addEventListener('visibilitychange', () => { hero.classList.toggle('paused', document.hidden); restart(); });
  if (reduce.matches) hero.classList.add('paused');
  go(0); restart();

  /* ---------- Vídeo do tour ---------- */
  const phoneVideo = q('.c-phone video');
  if (phoneVideo && 'IntersectionObserver' in window && !reduce.matches) {
    new IntersectionObserver(([en]) => {
      if (en.isIntersecting) { phoneVideo.preload = 'auto'; phoneVideo.play().catch(() => {}); }
      else phoneVideo.pause();
    }, { threshold: 0.35 }).observe(phoneVideo);
  }
  const dlg = q('#tour-dialog'), dlgVideo = q('video', dlg);
  qa('[data-open-tour]').forEach(b => b.addEventListener('click', () => {
    phoneVideo?.pause();
    dlg.showModal();
    dlgVideo.currentTime = 0;
    dlgVideo.play().catch(() => {});
  }));
  dlg.addEventListener('close', () => dlgVideo.pause());
  dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });

  /* ---------- Checklist da visita (fica só no aparelho) ---------- */
  const KEY = 'wenas-checklist';
  const boxes = qa('.c-check input');
  const status = q('.c-check-status'), ring = q('.c-ring');
  let saved = [];
  try { saved = JSON.parse(localStorage.getItem(KEY) || '[]'); } catch {}
  boxes.forEach((b, j) => { b.checked = !!saved[j]; b.addEventListener('change', update); });
  function update() {
    const n = boxes.filter(b => b.checked).length;
    ring.style.setProperty('--p', n / boxes.length);
    status.textContent = n === boxes.length ? 'Tudo pronto. Até já!' : `${n} de ${boxes.length} itens prontos.`;
    try { localStorage.setItem(KEY, JSON.stringify(boxes.map(b => b.checked))); } catch {}
  }
  update();
})();
