/* Atlas: coluna fixa na rolagem, queixas por região e relato livre para o WhatsApp */
(() => {
  'use strict';
  const q = (s, r = document) => r.querySelector(s);
  const qa = (s, r = document) => Array.from(r.querySelectorAll(s));
  const clamp = (n, a, b) => Math.min(b, Math.max(a, n));
  const calmo = matchMedia('(prefers-reduced-motion: reduce)');

  // queixas: as mais comuns em cada região, mostradas sobre a coluna
  const regions = [
    { nome: 'Cervical', motivo: 'Pescoço e ombros', x: 50, y: 15, copy: 'O pescoço sustenta a cabeça o dia inteiro. Horas no celular ou no computador, um travesseiro ruim e a tensão do dia costumam pesar aqui.', queixas: ['Pescoço travado ao acordar', 'Ombros pesados e tensos', 'Dor ao virar a cabeça', 'Dor de cabeça por tensão'] },
    { nome: 'Torácica', motivo: 'Meio das costas', x: 52, y: 42, copy: 'O meio das costas, junto às costelas. Quem passa o dia sentado ou carrega a tensão do trabalho nos ombros costuma sentir por aqui.', queixas: ['Peso entre as escápulas', 'Cansaço de ficar sentado', 'Rigidez ao girar o tronco', 'Postura curvada'] },
    { nome: 'Lombar', motivo: 'Lombar', x: 50, y: 70, copy: 'A base das costas trabalha cada vez que você senta, levanta, carrega peso ou treina. É uma das queixas mais comuns no consultório.', queixas: ['Dor ao levantar da cadeira', 'Hérnia de disco', 'Dor que desce para a perna', 'Travou ao pegar peso'] }
  ];
  // posição de cada queixa em relação ao ponto da região: lado e deslocamento vertical (%)
  const lugares = [['e', -7], ['d', -3], ['e', 4], ['d', 8]];

  /* ---------- Atlas ---------- */
  const track = q('.atlas-track'), stage = q('.atlas-stage');
  const btns = qa('[data-region]'), card = q('.region-card'), lista = q('.complaints');
  if (!track || !stage) return;
  const pinned = matchMedia('(min-width:900px) and (min-height:650px) and (prefers-reduced-motion:no-preference)');
  let active = -1;

  function queixas(r) {
    if (!lista) return;
    lista.innerHTML = '';
    r.queixas.forEach((t, i) => {
      const [lado, dy] = lugares[i % lugares.length];
      const li = document.createElement('li');
      li.className = 'cq cq-' + lado;
      li.style.top = (r.y + dy) + '%';
      li.style.animationDelay = (calmo.matches ? 0 : 120 + i * 110) + 'ms';
      li.textContent = t;
      lista.append(li);
    });
  }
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
    card.classList.remove('enter'); void card.offsetWidth; card.classList.add('enter');
    queixas(r);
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

  /* ---------- Conte o que você está sentindo ---------- */
  const form = q('#sinto');
  if (!form) return;
  const relato = q('textarea[name="relato"]', form), conta = q('.note-count', form), status = q('#note-status');
  const dados = () => {
    const f = new FormData(form);
    return { regioes: f.getAll('regiao'), relato: (f.get('relato') || '').trim(), tempo: f.get('tempo') || '', nome: (f.get('nome') || '').trim() };
  };
  const ondeTexto = rs => rs.map(r => { const g = regions.find(x => x.nome === r); return g ? g.motivo.toLowerCase() : r.toLowerCase(); }).join(', ');
  const corpo = d => [
    d.regioes.length ? `Onde incomoda: ${ondeTexto(d.regioes)}.` : '',
    d.tempo ? `Há quanto tempo: ${d.tempo}.` : '',
    d.relato ? `O que estou sentindo: ${d.relato}` : ''
  ].filter(Boolean).join('\n');

  relato.addEventListener('input', () => { conta.textContent = `${relato.value.length} / 700`; form.classList.remove('is-warn'); });

  // "Contar o que estou sentindo" no Atlas marca a região em destaque
  q('#take-region')?.addEventListener('click', () => {
    const r = regions[Math.max(0, active)];
    const c = qa('input[name="regiao"]', form).find(x => x.value === r.nome);
    if (c) c.checked = true;
    setTimeout(() => relato.focus({ preventScroll: true }), calmo.matches ? 0 : 700);
  });

  form.addEventListener('input', e => {
    const fld = e.target.closest('.note-field');
    if (fld && (e.target.value || '').trim().length >= (e.target === relato ? 5 : 2)) fld.classList.remove('is-warn');
  });
  form.addEventListener('submit', e => {
    e.preventDefault();
    const d = dados();
    if (d.relato.length < 5) {
      form.classList.add('is-warn');
      relato.closest('.note-field')?.classList.add('is-warn');
      status.textContent = 'Escreva em poucas palavras o que você está sentindo.';
      relato.focus();
      return;
    }
    if (d.nome.length < 2) {
      status.textContent = 'Escreva o seu nome para continuar.';
      const nm = q('input[name="nome"]', form);
      nm.closest('.note-field').classList.add('is-warn');
      nm.focus();
      return;
    }
    form.classList.remove('is-warn');
    const msg = ['Olá, Wenas! Vim pelo site e quero contar o que estou sentindo.', corpo(d), d.nome ? `Nome: ${d.nome}` : ''].filter(Boolean).join('\n');
    const href = window.WENAS_WA ? window.WENAS_WA(msg) : '';
    const hasText = /[?&]text=/.test(href || '');
    // link de mensagem não aceita texto pronto: copia antes de abrir, no mesmo clique
    if (!hasText && window.WENAS_COPY) window.WENAS_COPY(msg);
    status.textContent = hasText ? 'Abrindo o WhatsApp…' : 'Mensagem copiada. No WhatsApp, é só colar e enviar.';
    if (href) window.open(href, '_blank', 'noopener');
  });

  // Levar o relato para o pedido de horário
  let levado = false;
  window.WENAS_BOOKING_EXTRA = () => { const d = dados(); return levado && (d.relato || d.tempo) ? corpo({ ...d, regioes: [] }) : ''; };
  q('#note-to-booking').addEventListener('click', () => {
    levado = true;
    const d = dados();
    const motivos = d.regioes.map(r => regions.find(x => x.nome === r)?.motivo).filter(Boolean);
    document.dispatchEvent(new CustomEvent('wenas:extra', { detail: { motivos, nome: d.nome, label: d.relato ? 'Inclui o que você contou sobre o que está sentindo.' : '' } }));
    status.textContent = 'Agora escolha o dia e o período.';
    q('#agendar')?.scrollIntoView({ behavior: calmo.matches ? 'auto' : 'smooth', block: 'start' });
  });

  /* ---------- Brilho que segue o cursor nos cards ---------- */
  if (matchMedia('(pointer:fine)').matches) {
    qa('.a-card').forEach(c => c.addEventListener('pointermove', e => {
      const r = c.getBoundingClientRect();
      c.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      c.style.setProperty('--my', (e.clientY - r.top) + 'px');
    }));
  }
})();
