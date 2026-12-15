/* Atlas: coluna fixa na rolagem, regiões e montador de perguntas */
(() => {
  'use strict';
  const q = (s, r = document) => r.querySelector(s);
  const qa = (s, r = document) => Array.from(r.querySelectorAll(s));
  const clamp = (n, a, b) => Math.min(b, Math.max(a, n));

  const regions = [
    { nome: 'Cervical', motivo: 'Pescoço e ombros', x: 50, y: 15, copy: 'O pescoço sustenta a cabeça o dia inteiro. Horas no celular ou no computador, um travesseiro ruim e a tensão do dia costumam pesar aqui.', tags: ['Pescoço duro ao acordar', 'Ombros tensos', 'Horas no celular', 'Dificuldade para virar a cabeça'] },
    { nome: 'Torácica', motivo: 'Meio das costas', x: 52, y: 42, copy: 'O meio das costas, junto às costelas. Quem passa o dia sentado ou carrega a tensão do trabalho nos ombros costuma sentir por aqui.', tags: ['Peso entre as escápulas', 'Trabalho sentado', 'Tensão no fim do dia', 'Girar o tronco'] },
    { nome: 'Lombar', motivo: 'Lombar', x: 50, y: 70, copy: 'A base das costas trabalha cada vez que você senta, levanta, carrega peso ou treina. É uma das queixas mais comuns no consultório.', tags: ['Ao levantar da cadeira', 'Hérnia de disco', 'Carregar peso', 'Treino e corrida'] }
  ];
  const prompts = [
    ['O que pode estar deixando o meu pescoço travado?', 'A minha postura no celular e no computador influencia?', 'Vale levar exames antigos da cervical?', 'O que posso fazer em casa entre as sessões?'],
    ['Por que sinto peso entre as escápulas no fim do dia?', 'Passar o dia sentado influencia nas minhas costas?', 'A respiração tem relação com essa região?', 'Como vamos acompanhar a evolução?'],
    ['O que pode estar causando a dor na minha lombar?', 'Posso levar o meu laudo de hérnia de disco?', 'Quando posso voltar a treinar ou a carregar peso?', 'O Pilates pode entrar no meu plano?']
  ];

  /* ---------- Atlas ---------- */
  const track = q('.atlas-track'), stage = q('.atlas-stage');
  const btns = qa('[data-region]'), card = q('.region-card');
  if (!track || !stage) return;
  const pinned = matchMedia('(min-width:900px) and (min-height:650px) and (prefers-reduced-motion:no-preference)');
  let active = -1;

  function show(i) {
    if (active === i) return;
    active = i;
    const r = regions[i];
    btns.forEach((b, j) => b.setAttribute('aria-pressed', String(j === i)));
    stage.style.setProperty('--pin-x', r.x + '%');
    stage.style.setProperty('--pin-y', r.y + '%');
    stage.style.setProperty('--meter', (i + 1) / 3);
    q('.region-title', card).textContent = r.nome;
    q('.region-copy', card).textContent = r.copy;
    const ul = q('.region-tags', card); ul.innerHTML = '';
    r.tags.forEach(t => { const li = document.createElement('li'); li.textContent = t; ul.append(li); });
    card.classList.remove('enter'); void card.offsetWidth; card.classList.add('enter');
    q('.atlas-count').textContent = '0' + (i + 1) + ' / 03';
  }
  const geo = () => ({ start: track.getBoundingClientRect().top + scrollY, span: Math.max(1, track.offsetHeight - stage.offsetHeight) });
  function choose(i) {
    if (pinned.matches) { const g = geo(); scrollTo({ top: g.start + g.span * (i / 2) + 2, behavior: 'smooth' }); }
    show(i);
  }
  btns.forEach((b, i) => b.addEventListener('click', () => choose(i)));
  q('.region-list').addEventListener('keydown', e => {
    if (!['ArrowDown', 'ArrowUp', 'ArrowLeft', 'ArrowRight'].includes(e.key)) return;
    e.preventDefault();
    const i = (active + (['ArrowRight', 'ArrowDown'].includes(e.key) ? 1 : 2)) % 3;
    choose(i); btns[i].focus({ preventScroll: true });
  });
  show(0);
  let raf = false;
  function onScroll() {
    raf = false;
    if (!pinned.matches) return;
    const g = geo();
    const p = clamp((scrollY - g.start) / g.span, 0, 1);
    show(clamp(Math.floor(p * 3), 0, 2));
  }
  addEventListener('scroll', () => { if (!raf) { raf = true; requestAnimationFrame(onScroll); } }, { passive: true });

  /* ---------- Minhas perguntas ---------- */
  const tabs = qa('[data-tab]'), box = q('#note-options');
  const copyBtn = q('#copy-notes'), sendBtn = q('#send-notes'), status = q('#note-status'), manual = q('#manual-copy');
  const sel = prompts.map(() => new Set());
  let tab = 0;

  function total() { return sel.reduce((s, x) => s + x.size, 0); }
  function lista() {
    return sel.flatMap((set, i) => set.size ? [regions[i].nome + ':\n' + [...set].sort().map(j => '• ' + prompts[i][j]).join('\n')] : []).join('\n\n');
  }
  function message() { return 'Perguntas para a minha avaliação:\n\n' + lista(); }
  let levado = false;
  // O pedido de horário (core.js) inclui as perguntas depois que a pessoa leva a lista.
  window.WENAS_BOOKING_EXTRA = () => (levado && total() ? message() : '');
  function refresh() {
    const t = total();
    copyBtn.disabled = sendBtn.disabled = t === 0;
    copyBtn.textContent = 'Copiar perguntas' + (t ? ` (${t})` : '');
    status.textContent = t ? `${t} pergunta${t > 1 ? 's' : ''} marcada${t > 1 ? 's' : ''}.` : 'Marque pelo menos uma pergunta.';
    if (levado) document.dispatchEvent(new CustomEvent('wenas:extra', { detail: { motivos: [] } }));
    tabs.forEach((b, i) => {
      const n = sel[i].size;
      b.innerHTML = regions[i].nome + (n ? `<b>${n}</b>` : '');
    });
    manual.hidden = true;
  }
  function render() {
    qa('label', box).forEach(l => l.remove());
    prompts[tab].forEach((text, i) => {
      const label = document.createElement('label'), check = document.createElement('input'), span = document.createElement('span');
      check.type = 'checkbox'; check.checked = sel[tab].has(i); span.textContent = text;
      check.addEventListener('change', () => { check.checked ? sel[tab].add(i) : sel[tab].delete(i); refresh(); });
      label.append(check, span); box.append(label);
    });
    tabs.forEach((b, i) => b.setAttribute('aria-selected', String(i === tab)));
    refresh();
  }
  tabs.forEach((b, i) => b.addEventListener('click', () => { tab = i; render(); }));
  q('#take-region')?.addEventListener('click', () => { tab = Math.max(0, active); render(); });

  async function copy(text) {
    try { await navigator.clipboard.writeText(text); return true; }
    catch {
      manual.hidden = false; manual.value = text; manual.focus(); manual.select();
      try { return document.execCommand('copy'); } catch { return false; }
    }
  }
  copyBtn.addEventListener('click', async () => {
    status.textContent = (await copy(message())) ? 'Perguntas copiadas. Cole no WhatsApp ou nas notas do celular.' : 'Texto selecionado. Use a opção Copiar do seu aparelho.';
  });
  sendBtn.addEventListener('click', () => {
    levado = true;
    const motivos = sel.flatMap((set, i) => set.size ? [regions[i].motivo] : []);
    document.dispatchEvent(new CustomEvent('wenas:extra', { detail: { motivos } }));
    status.textContent = 'Perguntas incluídas no seu pedido. Agora escolha o dia e o período.';
    q('#agendar')?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
  });
  render();

  /* ---------- Brilho que segue o cursor nos cards ---------- */
  if (matchMedia('(pointer:fine)').matches) {
    qa('.a-card').forEach(c => c.addEventListener('pointermove', e => {
      const r = c.getBoundingClientRect();
      c.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      c.style.setProperty('--my', (e.clientY - r.top) + 'px');
    }));
  }
})();
