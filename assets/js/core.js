/* Wenas Quiropraxista · comportamentos compartilhados pelas três propostas */
(() => {
  'use strict';
  const C = window.WENAS || {};
  const q = (s, r = document) => r.querySelector(s);
  const qa = (s, r = document) => Array.from(r.querySelectorAll(s));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const enc = encodeURIComponent;

  /* ---------- Links da marca ---------- */
  const busca = enc(`${C.nome} ${C.endereco?.cidade || ''}`.trim());
  const links = {
    whatsapp: C.contato?.whatsappNumero ? `https://wa.me/${C.contato.whatsappNumero}` : C.contato?.whatsappLink,
    instagram: C.redes?.instagram,
    facebook: C.redes?.facebook,
    tiktok: C.redes?.tiktok,
    youtube: C.redes?.youtube,
    email: C.contato?.email ? `mailto:${C.contato.email}` : '',
    telefone: C.contato?.telefone ? `tel:+${C.contato.telefone}` : '',
    maps: C.endereco?.mapsLink || `https://www.google.com/maps/search/?api=1&query=${busca}`,
    rota: `https://www.google.com/maps/dir/?api=1&destination=${enc(C.endereco?.busca || '')}`,
    avaliacoes: C.google?.placeId
      ? `https://search.google.com/local/reviews?placeid=${C.google.placeId}`
      : (C.endereco?.mapsLink || `https://www.google.com/maps/search/?api=1&query=${busca}`),
    avaliar: C.google?.placeId
      ? `https://search.google.com/local/writereview?placeid=${C.google.placeId}`
      : (C.endereco?.mapsLink || `https://www.google.com/maps/search/?api=1&query=${busca}`)
  };
  window.WENAS_LINKS = links;

  function waHref(msg) {
    if (C.contato?.whatsappNumero && msg) return `https://wa.me/${C.contato.whatsappNumero}?text=${enc(msg)}`;
    return links.whatsapp;
  }
  window.WENAS_WA = waHref;

  qa('[data-link]').forEach(el => {
    const key = el.dataset.link;
    const href = key === 'whatsapp' ? waHref(el.dataset.msg) : links[key];
    if (!href) { el.closest('[data-optional]')?.remove(); if (el.isConnected) el.remove(); return; }
    el.href = href;
    if (!/^(mailto|tel):/.test(href)) { el.target = '_blank'; el.rel = 'noopener noreferrer'; }
  });

  qa('[data-text]').forEach(el => {
    const map = {
      endereco: `${C.endereco.rua} · ${C.endereco.cidade}, ${C.endereco.uf}`,
      local: C.endereco.local,
      horario: C.horario.texto,
      instagram: C.redes.instagramUser,
      email: C.contato.email,
      profissional: C.profissional,
      ano: String(new Date().getFullYear())
    };
    if (map[el.dataset.text]) el.textContent = map[el.dataset.text];
  });

  /* ---------- Menu e cabeçalho ---------- */
  const menuBtn = q('.menu-btn');
  const nav = q('#navigation');
  function setMenu(open) {
    if (!menuBtn || !nav) return;
    nav.classList.toggle('open', open);
    document.body.classList.toggle('menu-open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
  }
  menuBtn?.addEventListener('click', () => setMenu(menuBtn.getAttribute('aria-expanded') !== 'true'));
  qa('#navigation a').forEach(a => a.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && menuBtn?.getAttribute('aria-expanded') === 'true') { setMenu(false); menuBtn.focus(); }
  });

  const top = q('.top');
  const bar = q('.progress');
  let last = 0, ticking = false;
  function onScroll() {
    const y = scrollY;
    top?.classList.toggle('scrolled', y > 24);
    if (top && !document.body.classList.contains('menu-open')) top.classList.toggle('hide', y > last && y > 420);
    last = y;
    if (bar) {
      const h = document.documentElement.scrollHeight - innerHeight;
      bar.style.transform = `scaleX(${h > 0 ? y / h : 0})`;
    }
    ticking = false;
  }
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  // Link ativo do menu conforme a seção visível
  const sections = qa('#navigation a[href^="#"]').map(a => [a, q(a.getAttribute('href'))]).filter(([, s]) => s);
  if ('IntersectionObserver' in window && sections.length) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (en.isIntersecting) sections.forEach(([a, s]) => a.classList.toggle('active', s === en.target));
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(([, s]) => io.observe(s));
  }

  /* ---------- Revelação ao rolar ---------- */
  const reveals = qa('.reveal, .stagger');
  if ('IntersectionObserver' in window && !reduce.matches) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add('shown'); io.unobserve(en.target); } });
    }, { threshold: 0.14, rootMargin: '0px 0px -6% 0px' });
    reveals.forEach(el => { el.classList.add('watching'); io.observe(el); });
  }

  /* ---------- Contadores ---------- */
  function fmt(n) { return Math.round(n).toLocaleString('pt-BR'); }
  // Números da marca gerados a partir da configuração (antes dos contadores, para animarem)
  qa('[data-numbers]').forEach(box => {
    const tpl = q('template', box);
    (C.numeros || []).forEach(n => {
      const node = tpl.content.cloneNode(true);
      const v = q('[data-n-valor]', node);
      v.dataset.count = n.valor; v.dataset.prefix = n.prefixo || ''; v.dataset.suffix = n.sufixo || '';
      v.textContent = (n.prefixo || '') + fmt(n.valor) + (n.sufixo || '');
      q('[data-n-rotulo]', node).textContent = n.rotulo;
      box.append(node);
    });
  });
  qa('[data-count]').forEach(el => {
    const to = Number(el.dataset.count);
    const pre = el.dataset.prefix || '', suf = el.dataset.suffix || '';
    const set = v => { el.textContent = pre + fmt(v) + suf; };
    if (reduce.matches || !('IntersectionObserver' in window)) { set(to); return; }
    set(0);
    const io = new IntersectionObserver(([en]) => {
      if (!en.isIntersecting) return;
      io.disconnect();
      const t0 = performance.now(), dur = 1600;
      const step = t => {
        const p = Math.min(1, (t - t0) / dur);
        set(to * (1 - Math.pow(1 - p, 4)));
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    }, { threshold: 0.3 });
    io.observe(el);
  });

  /* ---------- Horário ao vivo (fuso de Rondônia) ---------- */
  function agoraLocal() {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: C.horario?.fuso || 'America/Porto_Velho', weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23'
    }).formatToParts(new Date());
    const get = t => parts.find(p => p.type === t)?.value;
    const dias = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
    return { dia: dias[get('weekday')], hora: Number(get('hour')) + Number(get('minute')) / 60 };
  }
  const hh = h => { const H = Math.floor(h), M = Math.round((h - H) * 60); return M ? `${H}h${String(M).padStart(2, '0')}` : `${H}h`; };
  const nomes = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
  function statusHorario() {
    const { dia, hora } = agoraLocal();
    const hoje = C.horario?.dias?.[dia] || [];
    const atual = hoje.find(([a, f]) => hora >= a && hora < f);
    if (atual) return { aberto: true, texto: `Aberto agora · até ${hh(atual[1])}` };
    const proximoHoje = hoje.find(([a]) => hora < a);
    if (proximoHoje) return { aberto: false, texto: `Fechado agora · abre às ${hh(proximoHoje[0])}` };
    for (let i = 1; i <= 7; i++) {
      const d = (dia + i) % 7, f = C.horario?.dias?.[d];
      if (f && f.length) return { aberto: false, texto: `Fechado agora · abre ${i === 1 ? 'amanhã' : nomes[d]} às ${hh(f[0][0])}` };
    }
    return { aberto: false, texto: 'Atendimento com hora marcada' };
  }
  function pintaHorario() {
    const s = statusHorario();
    qa('[data-hours-status]').forEach(el => { el.textContent = s.texto; el.classList.toggle('is-open', s.aberto); el.classList.toggle('is-closed', !s.aberto); });
  }
  pintaHorario(); setInterval(pintaHorario, 60000);

  qa('[data-hours-table]').forEach(tb => {
    const { dia } = agoraLocal();
    [1, 2, 3, 4, 5, 6, 0].forEach(d => {
      const tr = document.createElement('tr');
      const f = C.horario?.dias?.[d];
      tr.innerHTML = `<th scope="row">${nomes[d][0].toUpperCase() + nomes[d].slice(1)}</th><td>${f && f.length ? f.map(([a, b]) => `${hh(a)} – ${hh(b)}`).join(' · ') : 'Fechado'}</td>`;
      if (d === dia) tr.classList.add('today');
      tb.append(tr);
    });
  });

  /* ---------- Agendamento: agenda online (ZenFisio/Google) ou pedido de horário pelo WhatsApp ---------- */
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  // Cópia síncrona: mantém o clique válido para abrir o WhatsApp logo em seguida.
  function copiar(txt) {
    const t = document.createElement('textarea'); t.value = txt; t.setAttribute('readonly', ''); t.style.cssText = 'position:fixed;opacity:0';
    document.body.append(t); t.select(); let ok = false; try { ok = document.execCommand('copy'); } catch {} t.remove();
    if (!ok && navigator.clipboard) { navigator.clipboard.writeText(txt).catch(() => {}); ok = true; }
    return ok;
  }
  window.WENAS_COPY = copiar;
  function diasDeAtendimento() {
    const A = C.agendamento || {};
    const p = new Intl.DateTimeFormat('en-CA', { timeZone: C.horario?.fuso || 'America/Porto_Velho', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date()).split('-').map(Number);
    const { hora } = agoraLocal();
    const out = [];
    for (let i = 0; out.length < (A.diasExibidos || 12) && i < 60; i++) {
      const dt = new Date(Date.UTC(p[0], p[1] - 1, p[2] + i));
      let faixas = C.horario?.dias?.[dt.getUTCDay()] || [];
      if (i === 0) faixas = faixas.filter(([, f]) => f - hora >= (A.antecedenciaHoras ?? 2));
      if (faixas.length && !(A.feriados || []).includes(dt.toISOString().slice(0, 10))) out.push({ dt, faixas, hoje: i === 0, amanha: i === 1 });
    }
    return out;
  }
  const fmtDia = new Intl.DateTimeFormat('pt-BR', { timeZone: 'UTC', weekday: 'short' });
  const fmtMes = new Intl.DateTimeFormat('pt-BR', { timeZone: 'UTC', month: 'short' });
  const fmtLongo = new Intl.DateTimeFormat('pt-BR', { timeZone: 'UTC', weekday: 'long', day: '2-digit', month: '2-digit' });
  const limpa = s => s.replace('.', '');

  const MOTIVOS = C.agendamento?.motivos || [];
  const extra = () => (typeof window.WENAS_BOOKING_EXTRA === 'function' ? window.WENAS_BOOKING_EXTRA() : '') || '';

  qa('[data-booking]').forEach(box => {
    const A = C.agendamento || {};
    const icon = id => `<svg class="ico" aria-hidden="true"><use href="../assets/img/icons.svg#${id}"/></svg>`;

    if (A.url) {
      box.classList.add('bk-has-embed');
      box.innerHTML = `
        <div class="bk-embed">
          <div class="bk-embed-head"><span class="bk-live" aria-hidden="true"></span><div><b>Horários disponíveis</b><small>Agenda online${A.origem ? ' · ' + esc(A.origem) : ''}. O consultório confirma o seu pedido.</small></div></div>
          <div class="bk-frame"><button type="button" class="btn btn-solid" data-bk-load>${icon('i-clock')}Ver horários disponíveis</button></div>
          <p class="bk-alt"><a class="textlink" href="${esc(A.url)}" target="_blank" rel="noopener">Abrir a agenda em outra aba ↗</a><a class="textlink" data-bk-wa>Prefiro falar pelo WhatsApp</a></p>
        </div>`;
      q('[data-bk-load]', box).addEventListener('click', e => {
        const f = document.createElement('iframe');
        f.src = A.url; f.title = 'Agenda online de Wenas Quiropraxista'; f.loading = 'lazy';
        f.setAttribute('allow', 'clipboard-write');
        e.currentTarget.replaceWith(f);
      });
      const wa = q('[data-bk-wa]', box); wa.href = waHref('Olá, Wenas! Vim pelo site e quero agendar uma avaliação.'); wa.target = '_blank'; wa.rel = 'noopener';
      return;
    }

    const dias = diasDeAtendimento();
    const MIN_DIAS = Math.max(1, A.minimoDias ?? 2);
    const tipos = A.tipos?.length ? A.tipos : ['Primeira avaliação'];
    const origens = A.origens || [];
    let n = 0; const step = () => `<i>${++n}</i>`;
    box.innerHTML = `
      <form class="bk" novalidate>
        <fieldset class="bk-group"><legend>${step()}Que tipo de visita?</legend>
          <div class="bk-chips">${tipos.map((t, i) => `<label class="bk-chip"><input type="radio" name="tipo" value="${esc(t)}"${i ? '' : ' checked'}><span>${esc(t)}</span></label>`).join('')}</div>
        </fieldset>
        ${MOTIVOS.length ? `<fieldset class="bk-group"><legend>${step()}O que te traz aqui? <small>marque quantos quiser</small></legend>
          <div class="bk-chips">${MOTIVOS.map(m => `<label class="bk-chip bk-check"><input type="checkbox" name="motivo" value="${esc(m)}"><span>${esc(m)}</span></label>`).join('')}</div>
        </fieldset>` : ''}
        <fieldset class="bk-group" data-bk-diasgrp><legend>${step()}Quais dias você pode vir? <small>escolha pelo menos ${MIN_DIAS}</small></legend>
          <div class="bk-days">${dias.map((d, i) => `<label class="bk-day"><input type="checkbox" name="dia" value="${i}"><span><small>${d.hoje ? 'hoje' : d.amanha ? 'amanhã' : limpa(fmtDia.format(d.dt))}</small><b>${d.dt.getUTCDate()}</b><small>${limpa(fmtMes.format(d.dt))}</small></span></label>`).join('')}</div>
        </fieldset>
        <fieldset class="bk-group" data-bk-pergrp><legend>${step()}Em qual período, em cada dia? <small>pode marcar os dois</small></legend>
          <div class="bk-periods" data-bk-faixas><p class="bk-hint">Escolha os dias para ver os períodos.</p></div>
        </fieldset>
        <div class="bk-row">
          <label class="bk-field"><span>Seu nome</span><input name="nome" autocomplete="name" maxlength="60" required aria-required="true" placeholder="Como você gosta de ser chamado?"></label>
          ${origens.length ? `<label class="bk-field" data-bk-origem><span>Como conheceu o Wenas?</span><select name="origem" required aria-required="true"><option value="">Escolher</option>${origens.map(o => `<option>${esc(o)}</option>`).join('')}</select></label>` : ''}
        </div>
        <p class="bk-extra" data-bk-extra hidden></p>
        <div class="bk-foot">
          <p class="bk-summary" role="status" aria-live="polite">Escolha pelo menos ${MIN_DIAS} dias e os períodos.</p>
          <button class="btn btn-solid" type="submit">${icon('i-wa')}Enviar meu pedido</button>
        </div>
        <p class="fine bk-fine">Seu pedido abre no WhatsApp do consultório. A secretária vê a agenda e confirma com você o dia e o horário exatos. Os detalhes sobre a sua saúde ficam para a avaliação, com calma.</p>
      </form>`;
    const form = q('form', box), fx = q('[data-bk-faixas]', box), sum = q('.bk-summary', box), ex = q('[data-bk-extra]', box);
    const nomeFaixa = (a, b) => a < 12 ? (b > 13 ? 'Manhã e início da tarde' : 'Manhã') : a < 18 ? 'Tarde' : 'Noite';
    const sel = () => {
      const f = new FormData(form);
      const escolhas = f.getAll('dia').map(Number).sort((a, b) => a - b).map(i => ({ i, d: dias[i], faixas: f.getAll('faixa-' + i) }));
      return { tipo: f.get('tipo'), motivos: f.getAll('motivo'), escolhas, nome: (f.get('nome') || '').trim(), origem: f.get('origem') || '' };
    };
    const completos = s => s.escolhas.filter(c => c.faixas.length);
    const resumo = () => {
      const s = sel(), ok = completos(s).length;
      sum.classList.remove('is-warn');
      sum.textContent = s.escolhas.length < MIN_DIAS ? `Escolha pelo menos ${MIN_DIAS} dias (${s.escolhas.length} de ${MIN_DIAS}).`
        : ok < s.escolhas.length ? 'Agora marque o período de cada dia.'
        : `${s.tipo} · ${ok} dias escolhidos. Tudo pronto para enviar.`;
    };
    const desenhaPeriodos = () => {
      const s = sel();
      if (!s.escolhas.length) { fx.innerHTML = '<p class="bk-hint">Escolha os dias para ver os períodos.</p>'; return; }
      fx.innerHTML = s.escolhas.map(({ i, d, faixas }) => `<div class="bk-period-row" data-dia="${i}"><b>${fmtLongo.format(d.dt)}</b><div class="bk-chips">${d.faixas.map(([a, b]) => { const v = `${nomeFaixa(a, b)} (${hh(a)} às ${hh(b)})`; return `<label class="bk-chip bk-check"><input type="checkbox" name="faixa-${i}" value="${esc(v)}"${faixas.includes(v) || d.faixas.length === 1 ? ' checked' : ''}><span>${nomeFaixa(a, b)} · ${hh(a)} às ${hh(b)}</span></label>`; }).join('')}</div></div>`).join('');
    };
    const sincroniza = () => {
      const marcados = new Set(sel().motivos);
      qa('.fit-item[data-bk-motivo]').forEach(b => b.setAttribute('aria-pressed', String(marcados.has(b.dataset.bkMotivo))));
      const st = q('[data-fit-status]');
      if (st) st.textContent = marcados.size ? `${marcados.size === 1 ? 'Uma situação marcada' : marcados.size + ' situações marcadas'}. Elas já estão no seu pedido de horário.` : 'Se você se viu em alguma frase, a avaliação é o primeiro passo.';
    };
    form.addEventListener('change', e => {
      if (e.target.name === 'dia') desenhaPeriodos();
      if (e.target.name === 'dia' && sel().escolhas.length >= MIN_DIAS) q('[data-bk-diasgrp]', form).classList.remove('is-warn');
      if (e.target.name.startsWith('faixa-')) { e.target.closest('.bk-period-row')?.classList.remove('is-warn'); if (completos(sel()).length === sel().escolhas.length) q('[data-bk-pergrp]', form).classList.remove('is-warn'); }
      if (e.target.name === 'motivo') sincroniza();
      if (e.target.name === 'origem') e.target.closest('.bk-field').classList.remove('is-warn');
      resumo();
    });
    // Frases "Para quem é", links dos tratamentos e o Atlas preenchem o pedido.
    const marca = (nome, valor, on = true) => { const i = qa(`input[name="${nome}"]`, form).find(x => x.value === valor); if (i) { i.checked = on; i.dispatchEvent(new Event('change', { bubbles: true })); } };
    document.addEventListener('click', e => {
      const fit = e.target.closest('.fit-item[data-bk-motivo]');
      if (fit) { marca('motivo', fit.dataset.bkMotivo, fit.getAttribute('aria-pressed') !== 'true'); return; }
      const lk = e.target.closest('a[data-bk-tipo], a[data-bk-motivo]');
      if (lk) { if (lk.dataset.bkTipo) marca('tipo', lk.dataset.bkTipo); if (lk.dataset.bkMotivo) marca('motivo', lk.dataset.bkMotivo); }
    });
    document.addEventListener('wenas:extra', e => {
      (e.detail?.motivos || []).forEach(m => marca('motivo', m));
      const t = extra();
      ex.hidden = !t;
      if (t) { const k = (t.match(/^•/gm) || []).length; ex.textContent = e.detail?.label || `Inclui ${k} pergunta${k > 1 ? 's' : ''} que você separou para a avaliação.`; }
      const nm = q('input[name="nome"]', form);
      if (e.detail?.nome && nm && !nm.value) nm.value = e.detail.nome;
    });
    form.addEventListener('input', e => { if (e.target.name === 'nome') e.target.closest('.bk-field').classList.remove('is-warn'); });
    form.addEventListener('submit', e => {
      e.preventDefault();
      const s = sel();
      const aviso = (txt, alvo) => { sum.textContent = txt; sum.classList.add('is-warn'); alvo.classList.add('is-warn'); alvo.scrollIntoView({ block: 'center', behavior: 'smooth' }); };
      if (s.escolhas.length < MIN_DIAS) { aviso(`Escolha pelo menos ${MIN_DIAS} dias em que você pode vir.`, q('[data-bk-diasgrp]', form)); return; }
      const semPeriodo = s.escolhas.filter(c => !c.faixas.length);
      if (semPeriodo.length) { semPeriodo.forEach(c => q(`.bk-period-row[data-dia="${c.i}"]`, fx)?.classList.add('is-warn')); aviso('Marque o período de cada dia escolhido.', q('[data-bk-pergrp]', form)); return; }
      const nmI = q('input[name="nome"]', form);
      if (nmI && s.nome.length < 2) { sum.textContent = 'Escreva o seu nome para continuar.'; sum.classList.add('is-warn'); nmI.closest('.bk-field').classList.add('is-warn'); nmI.scrollIntoView({ block: 'center', behavior: 'smooth' }); nmI.focus({ preventScroll: true }); return; }
      const og = q('select[name="origem"]', form);
      if (og && !s.origem) { sum.textContent = 'Conte como conheceu o Wenas para continuar.'; sum.classList.add('is-warn'); og.closest('.bk-field').classList.add('is-warn'); og.scrollIntoView({ block: 'center', behavior: 'smooth' }); og.focus({ preventScroll: true }); return; }
      const msg = [
        `Olá, Wenas! Vim pelo site e quero agendar: ${s.tipo}.`,
        s.motivos.length ? `O que me traz: ${s.motivos.join(', ')}.` : '',
        'Dias e períodos em que posso ir:',
        ...s.escolhas.map(c => `• ${fmtLongo.format(c.d.dt)}: ${c.faixas.join(' ou ').toLowerCase()}`),
        s.nome ? `Nome: ${s.nome}` : '',
        s.origem ? `Conheci por: ${s.origem}` : '',
        extra() ? '\n' + extra() : ''
      ].filter(Boolean).join('\n');
      const href = waHref(msg);
      if (!/[?&]text=/.test(href)) {
        const ok = copiar(msg);
        sum.textContent = ok ? 'Pedido copiado. No WhatsApp, é só colar e enviar.' : 'Abrindo o WhatsApp. Conte os dias e períodos escolhidos.';
      } else sum.textContent = 'Abrindo o WhatsApp com o seu pedido…';
      window.open(href, '_blank', 'noopener');
    });
    sincroniza();
  });

  /* ---------- Galeria de vídeos (Instagram sob demanda + vídeos próprios) ---------- */
  qa('[data-videos]').forEach(box => {
    const lista = (C.videos || []).filter(v => v && (v.instagram || v.arquivo) && (!v.paginas || v.paginas.includes(document.body.dataset.proposta)));
    const sec = box.closest('section');
    if (!lista.length) { if (sec) sec.hidden = true; return; }
    const limpaUrl = u => { try { const x = new URL(u); return x.origin + x.pathname.replace(/\/?$/, '/'); } catch { return ''; } };
    box.innerHTML = `
      <div class="vg-row" tabindex="0" aria-label="Vídeos">${lista.map((v, i) => `
        <article class="vg-card${v.arquivo ? ' vg-own' : ''}" data-i="${i}">
          ${v.arquivo
            ? `<video controls playsinline preload="none"${v.capa ? ` poster="${esc(v.capa)}"` : ''} src="${esc(v.arquivo)}"></video>`
            : `<button type="button" class="vg-cover" data-vg-load><span class="vg-ig" aria-hidden="true"><svg class="ico"><use href="../assets/img/icons.svg#i-ig"/></svg></span><span class="vg-play" aria-hidden="true"></span><b>Assistir aqui</b><small>vídeo do Instagram</small></button>`}
          <p class="vg-meta">${v.tipo ? `<small>${esc(v.tipo)}</small>` : ''}${v.titulo ? `<span>${esc(v.titulo)}</span>` : ''}</p>
        </article>`).join('')}${links.instagram ? `
        <a class="vg-card vg-more" href="${esc(links.instagram)}" target="_blank" rel="noopener"><span class="vg-more-in"><svg class="ico" aria-hidden="true"><use href="../assets/img/icons.svg#i-ig"/></svg><b>Mais vídeos no Instagram</b><small>${esc(C.redes?.instagramUser || 'Instagram')}</small><span class="vg-more-go" aria-hidden="true">↗</span></span></a>` : ''}
      </div>
      <div class="vg-foot">
        ${lista.length + (links.instagram ? 1 : 0) > 2 ? `<div class="vg-nav"><button type="button" class="vg-btn" data-vg-dir="-1" aria-label="Vídeos anteriores">←</button><button type="button" class="vg-btn" data-vg-dir="1" aria-label="Próximos vídeos">→</button></div>` : ''}
        ${lista.some(v => v.instagram) ? '<p class="vg-note">Os vídeos do Instagram só carregam quando você toca para assistir.</p>' : ''}
      </div>`;
    const row = q('.vg-row', box);
    qa('[data-vg-dir]', box).forEach(b => b.addEventListener('click', () => {
      const card = q('.vg-card', row);
      row.scrollBy({ left: Number(b.dataset.vgDir) * ((card?.offsetWidth || 320) + 16), behavior: 'smooth' });
    }));
    // Um toque libera todos os vídeos do Instagram da galeria (o script do Instagram só entra depois disso).
    let liberado = false;
    const liberar = foco => {
      if (liberado) return; liberado = true;
      qa('.vg-card:not(.vg-own)', row).forEach(card => {
        const v = lista[card.dataset.i], url = limpaUrl(v.instagram);
        const bq = document.createElement('blockquote');
        bq.className = 'instagram-media';
        bq.setAttribute('data-instgrm-permalink', url + '?utm_source=ig_embed&utm_campaign=loading');
        bq.setAttribute('data-instgrm-version', '14');
        bq.innerHTML = `<a href="${esc(url)}" target="_blank" rel="noopener">Ver este vídeo no Instagram</a>`;
        q('.vg-cover', card).replaceWith(bq);
        card.classList.add('vg-live');
      });
      const run = () => window.instgrm?.Embeds?.process();
      if (window.instgrm) run();
      else { const s = document.createElement('script'); s.src = 'https://www.instagram.com/embed.js'; s.async = true; s.onload = run; document.body.append(s); }
      foco?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    };
    row.addEventListener('click', e => { const b = e.target.closest('[data-vg-load]'); if (b) liberar(b.closest('.vg-card')); });
  });

  /* ---------- Mapa sob demanda (privacidade e velocidade) ---------- */
  qa('[data-map]').forEach(box => {
    const btn = q('button', box);
    btn?.addEventListener('click', () => {
      const f = document.createElement('iframe');
      f.title = `Mapa: ${C.endereco.local}, ${C.endereco.rua}, ${C.endereco.cidade}`;
      f.loading = 'lazy';
      f.referrerPolicy = 'no-referrer-when-downgrade';
      f.src = `https://www.google.com/maps?q=${enc(C.endereco.busca)}&z=16&output=embed`;
      box.replaceChildren(f);
      box.classList.add('loaded');
    }, { once: true });
  });

  /* ---------- Avaliações do Google ---------- */
  const stars = n => '★★★★★'.slice(0, Math.round(n)) + '☆☆☆☆☆'.slice(0, 5 - Math.round(n));
  const GLOGO = (w = 40) => `<svg viewBox="0 0 48 48" width="${w}" height="${w}" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>`;
  const CORES = ['#1a73e8', '#d93025', '#188038', '#e37400', '#a142f4', '#12b5cb', '#c5221f', '#5f6368'];
  function reviewsFallback(box) {
    box.classList.add('fallback');
    box.innerHTML = `
      <div class="rv-cta">
        <div class="rv-g" aria-hidden="true">${GLOGO(40)}</div>
        <div>
          <p class="rv-title">Avaliações no Google</p>
          <p class="rv-sub">Leia o que os pacientes contam sobre o atendimento e deixe a sua opinião depois da consulta.</p>
        </div>
        <div class="rv-actions">
          <a class="btn btn-solid" href="${links.avaliacoes}" target="_blank" rel="noopener noreferrer">Ver avaliações <span aria-hidden="true">↗</span></a>
          <a class="btn btn-line" href="${links.avaliar}" target="_blank" rel="noopener noreferrer">Avaliar no Google</a>
        </div>
      </div>`;
  }
  // Desenha a nota, os cartões e os botões (mesmo visual para a lista manual e para a API).
  function reviewsRender(box, d) {
    const nota = Number(d.nota) || 0;
    const head = nota ? `
      <div class="rv-summary rv-gstyle">
        <span class="rv-gbrand">${GLOGO(28)}<b>Google</b><small>Avaliações</small></span>
        <div><span class="rv-score">${nota.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })}</span>
        <span class="rv-stars" aria-label="Nota ${nota} de 5">${stars(nota)}</span></div>
        ${d.total ? `<p>Com base em ${d.total} avaliações</p>` : ''}
      </div>` : '';
    const track = document.createElement('div');
    track.className = 'rv-track';
    d.lista.forEach(r => {
      const card = document.createElement('figure');
      card.className = 'rv-card';
      const txt = document.createElement('blockquote');
      txt.textContent = r.texto.length > 320 ? r.texto.slice(0, 317).trimEnd() + '…' : r.texto;
      const nomeR = r.nome || 'Paciente';
      const cor = CORES[[...nomeR].reduce((s, c) => s + c.charCodeAt(0), 0) % CORES.length];
      const cap = document.createElement('figcaption');
      const img = r.foto ? `<img src="${esc(r.foto)}" alt="" width="40" height="40" loading="lazy" referrerpolicy="no-referrer">` : `<span class="rv-initial" style="background:${cor};color:#fff">${esc(nomeR[0].toUpperCase())}</span>`;
      cap.innerHTML = `${img}<span><b></b><small>Avaliação no Google</small></span><i class="rv-gmark">${GLOGO(18)}</i>`;
      q('b', cap).textContent = nomeR;
      const meta = document.createElement('p');
      meta.className = 'rv-meta';
      meta.innerHTML = `<span class="rv-stars" aria-label="Nota ${r.nota || 5} de 5">${stars(r.nota || 5)}</span><small></small>`;
      q('small', meta).textContent = r.quando || '';
      card.append(cap, meta, txt);
      track.append(card);
    });
    const actions = document.createElement('div');
    actions.className = 'rv-actions rv-after';
    actions.innerHTML = `<a class="btn btn-solid" href="${esc(d.url || links.avaliacoes)}" target="_blank" rel="noopener noreferrer">Ver todas as avaliações <span aria-hidden="true">↗</span></a>
      <a class="btn btn-line" href="${links.avaliar}" target="_blank" rel="noopener noreferrer">Avaliar no Google</a>`;
    const note = document.createElement('p');
    note.className = 'rv-note';
    note.textContent = d.nota_rodape;
    box.innerHTML = head;
    box.append(track, actions, note);
  }
  // Escolha: só 5 estrelas; primeiro as que descrevem bem o atendimento (texto completo), e entre elas as mais recentes.
  const UNID = { dia: 1, semana: 7, mes: 30, ano: 365 };
  const idadeDias = r => {
    if (r.data) { const d = new Date(r.data); if (!isNaN(d)) return (Date.now() - d) / 864e5; }
    const m = String(r.quando || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').match(/(\d+|um|uma)\s+(dia|semana|mes|ano)/);
    return m ? (/\d/.test(m[1]) ? +m[1] : 1) * UNID[m[2]] : 1e6;
  };
  const haQuanto = data => {
    const d = (Date.now() - new Date(data)) / 864e5;
    if (isNaN(d)) return '';
    const p = (n, s, pl) => `há ${n} ${n > 1 ? pl : s}`;
    return d < 1 ? 'hoje' : d < 7 ? p(Math.floor(d), 'dia', 'dias') : d < 30 ? p(Math.floor(d / 7), 'semana', 'semanas') : d < 365 ? p(Math.floor(d / 30), 'mês', 'meses') : p(Math.floor(d / 365), 'ano', 'anos');
  };
  const DESCRITIVA = 80; // caracteres a partir dos quais a avaliação conta a experiência
  const melhores = (lista, n) => {
    const cinco = lista.filter(r => r.texto && Number(r.nota) === 5);
    return cinco.sort((a, b) => (b.texto.length >= DESCRITIVA) - (a.texto.length >= DESCRITIVA) || idadeDias(a) - idadeDias(b) || b.texto.length - a.texto.length).slice(0, n);
  };

  // Lista atualizada à mão (config.js > avaliacoes): não depende da API do Google.
  function reviewsManual(box) {
    const A = C.avaliacoes;
    const lista = melhores(A.lista.map(r => ({ nota: r.nota, texto: (r.texto || '').trim(), nome: r.nome, quando: r.quando || (r.data ? haQuanto(r.data) : ''), data: r.data })), A.mostrar || 5);
    if (!lista.length) return false;
    const dt = A.atualizadoEm ? new Date(A.atualizadoEm + 'T12:00:00') : null;
    reviewsRender(box, { nota: A.nota, total: A.total, lista,
      nota_rodape: 'Avaliações públicas do Google' + (dt && !isNaN(dt) ? `, atualizadas em ${dt.toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' })}.` : '.') });
    return true;
  }
  async function reviewsLive(box) {
    const { placeId, apiKey, maxAvaliacoes = 5 } = C.google;
    /* Carregador oficial do Maps JavaScript API */
    ((g) => { var h, a, k, p = 'The Google Maps JavaScript API', c = 'google', l = 'importLibrary', qq = '__ib__', m = document, b = window; b = b[c] || (b[c] = {}); var d = b.maps || (b.maps = {}), r = new Set, e = new URLSearchParams, u = () => h || (h = new Promise(async (f, n) => { await (a = m.createElement('script')); e.set('libraries', [...r] + ''); for (k in g) e.set(k.replace(/[A-Z]/g, t => '_' + t[0].toLowerCase()), g[k]); e.set('callback', c + '.maps.' + qq); a.src = `https://maps.${c}apis.com/maps/api/js?` + e; d[qq] = f; a.onerror = () => h = n(Error(p + ' could not load.')); m.head.append(a); })); d[l] ? 0 : d[l] = (f, ...n) => r.add(f) && u().then(() => d[l](f, ...n)); })({ key: apiKey, v: 'weekly', language: 'pt-BR', region: 'BR' });
    const { Place } = await google.maps.importLibrary('places');
    const place = new Place({ id: placeId, requestedLanguage: 'pt-BR' });
    await place.fetchFields({ fields: ['displayName', 'rating', 'userRatingCount', 'reviews', 'googleMapsURI'] });
    // O Google entrega até 5 avaliações (as mais relevantes).
    const lista = melhores((place.reviews || []).map(r => ({ nota: r.rating, texto: r.text || '', nome: r.authorAttribution?.displayName, foto: r.authorAttribution?.photoURI, quando: r.relativePublishTimeDescription, data: r.publishTime })), maxAvaliacoes);
    if (!lista.length) throw new Error('sem avaliações');
    reviewsRender(box, { nota: place.rating, total: place.userRatingCount, url: place.googleMapsURI, lista, nota_rodape: 'Avaliações públicas carregadas do Google.' });
  }
  qa('[data-reviews]').forEach(box => {
    if (C.avaliacoes?.lista?.length && reviewsManual(box)) return;
    if (C.google?.placeId && C.google?.apiKey) {
      const io = new IntersectionObserver(([en]) => {
        if (!en.isIntersecting) return;
        io.disconnect();
        reviewsLive(box).catch(() => reviewsFallback(box));
      }, { rootMargin: '400px' });
      io.observe(box);
    } else reviewsFallback(box);
  });

  /* ---------- Salvar contato (vCard) ---------- */
  qa('[data-vcard]').forEach(a => {
    const e = C.endereco, ct = C.contato;
    const lines = [
      'BEGIN:VCARD', 'VERSION:3.0',
      `N:Andrade;Wenas Thayson;;;`, `FN:${C.profissional}`, `ORG:${C.nome}`, 'TITLE:Quiropraxista',
      ct.telefone ? `TEL;TYPE=CELL:+${ct.telefone}` : '',
      ct.email ? `EMAIL;TYPE=WORK:${ct.email}` : '',
      `URL:${location.origin + location.pathname.replace(/[^/]*$/, '')}`,
      `ADR;TYPE=WORK:;${e.local};${e.rua.replace(/,/g, '\\,')};${e.cidade};${e.uf};${e.cep};Brasil`,
      `NOTE:Agendamento pelo WhatsApp: ${links.whatsapp}. Instagram ${C.redes.instagramUser}.`,
      'END:VCARD'
    ].filter(Boolean).join('\r\n');
    const href = 'data:text/vcard;charset=utf-8,' + enc(lines);
    if (a.tagName === 'A') { a.href = href; a.download = 'Wenas-Quiropraxista.vcf'; return; }
    a.addEventListener('click', () => {
      const l = document.createElement('a');
      l.href = href; l.download = 'Wenas-Quiropraxista.vcf';
      document.body.append(l); l.click(); l.remove();
    });
  });

  /* ---------- Compartilhar ---------- */
  qa('[data-share]').forEach(btn => btn.addEventListener('click', async () => {
    const data = { title: document.title, text: `${C.nome} · ${C.cidade}`, url: location.href };
    try {
      if (navigator.share) await navigator.share(data);
      else { await navigator.clipboard.writeText(location.href); btn.dataset.done = 'Link copiado'; setTimeout(() => delete btn.dataset.done, 2200); }
    } catch { /* cancelado */ }
  }));

  /* ---------- Privacidade (LGPD) ---------- */
  const priv = q('#privacidade');
  qa('[data-privacy]').forEach(b => b.addEventListener('click', e => { e.preventDefault(); priv?.showModal(); }));
  priv?.addEventListener('click', e => { if (e.target === priv) priv.close(); });
  qa('[data-close]').forEach(b => b.addEventListener('click', () => b.closest('dialog')?.close()));

  /* ---------- Botão flutuante do WhatsApp ---------- */
  if (links.whatsapp && !q('.wa-float') && !('noFloat' in document.body.dataset)) {
    const a = document.createElement('a');
    a.className = 'wa-float';
    a.href = waHref('Olá, Wenas! Vim pelo site e gostaria de agendar uma avaliação.');
    a.target = '_blank'; a.rel = 'noopener noreferrer';
    a.setAttribute('aria-label', 'Agendar pelo WhatsApp');
    a.innerHTML = '<svg viewBox="0 0 32 32" width="28" height="28" aria-hidden="true"><path fill="currentColor" d="M16 3C8.8 3 3 8.7 3 15.8c0 2.5.7 4.9 2 7L3 29l6.4-2c2 1.1 4.3 1.7 6.6 1.7 7.2 0 13-5.7 13-12.8S23.2 3 16 3zm0 23.4c-2.1 0-4.1-.6-5.9-1.7l-.4-.2-3.8 1.2 1.2-3.7-.3-.4c-1.2-1.8-1.8-3.8-1.8-5.9C5 9.9 9.9 5.2 16 5.2s11 4.7 11 10.6-4.9 10.6-11 10.6zm6-7.9c-.3-.2-2-1-2.3-1.1-.3-.1-.5-.2-.8.2-.2.3-.9 1.1-1.1 1.3-.2.2-.4.2-.7.1-.3-.2-1.4-.5-2.7-1.7-1-.9-1.7-2-1.9-2.3-.2-.3 0-.5.1-.7l.5-.6c.2-.2.2-.4.3-.6.1-.2 0-.4 0-.6l-1-2.5c-.3-.7-.6-.6-.8-.6h-.7c-.2 0-.6.1-.9.4-.3.3-1.2 1.1-1.2 2.8s1.2 3.2 1.4 3.4c.2.2 2.4 3.6 5.8 5 .8.3 1.4.5 1.9.7.8.2 1.5.2 2.1.1.6-.1 2-.8 2.2-1.6.3-.8.3-1.4.2-1.6-.1-.1-.3-.2-.6-.3z"/></svg><span>Agendar</span>';
    document.body.append(a);
  }

  /* ---------- Faixa de prévia ---------- */
  if (C.preview && document.body.dataset.proposta) {
    const nomesP = { essencia: ['Essência', 1], casa: ['Casa Wenas', 2], atlas: ['Atlas', 3] };
    const [nome, n] = nomesP[document.body.dataset.proposta] || ['', 0];
    const ribbon = document.createElement('div');
    ribbon.className = 'preview-ribbon';
    ribbon.innerHTML = `<span>Proposta ${n} de 3 · <b>${nome}</b></span><nav aria-label="Outras propostas"><a href="../">Ver as 3 propostas</a><a href="../guia/#${document.body.dataset.proposta}">Guia e comparação</a></nav><button type="button" aria-label="Esconder aviso de prévia">×</button>`;
    q('button', ribbon).addEventListener('click', () => ribbon.remove());
    document.body.append(ribbon);
  }

  /* ---------- Parallax suave ---------- */
  const para = qa('[data-parallax]');
  if (para.length && !reduce.matches) {
    let pend = false;
    const run = () => {
      pend = false;
      para.forEach(el => {
        const r = el.getBoundingClientRect();
        if (r.bottom < 0 || r.top > innerHeight) return;
        const k = Number(el.dataset.parallax) || 0.08;
        el.style.setProperty('--py', `${((r.top + r.height / 2) - innerHeight / 2) * -k}px`);
      });
    };
    addEventListener('scroll', () => { if (!pend) { pend = true; requestAnimationFrame(run); } }, { passive: true });
    run();
  }

  /* ---------- Botões magnéticos (só com mouse) ---------- */
  if (matchMedia('(hover: hover) and (pointer: fine)').matches && !reduce.matches) {
    qa('.magnetic').forEach(el => {
      el.addEventListener('pointermove', e => {
        const r = el.getBoundingClientRect();
        el.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.18}px, ${(e.clientY - r.top - r.height / 2) * 0.28}px)`;
      });
      el.addEventListener('pointerleave', () => { el.style.transform = ''; });
    });
  }
})();
