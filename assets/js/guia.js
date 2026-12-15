/* Guia: abas com prévia ao vivo e formulário "Monte sua escolha" */
(() => {
  'use strict';
  const q = (s, r = document) => r.querySelector(s);
  const qa = (s, r = document) => Array.from(r.querySelectorAll(s));
  const C = window.WENAS || {};

  const P = {
    essencia: {
      mood: 'Cartão profissional e central da marca. Claro, elegante, com Wenas em primeiro plano.',
      steps: [
        'Logo no início, toque em “Salvar contato”: o celular oferece gravar o Wenas na agenda.',
        'Use a fileira de botões abaixo da foto: Instagram, Como chegar, Avaliações e Compartilhar.',
        'Em “Carta de tratamentos”, abra cada item e veja a foto ao lado trocar.',
        'Repare no aviso de horário: ele diz se o consultório está aberto agora.',
        'No fim, toque em “Ver no mapa” para carregar o mapa do Google.'
      ]
    },
    casa: {
      mood: 'O consultório como protagonista. Acolhedora, com luz natural e o jardim no caminho.',
      steps: [
        'Espere alguns segundos no início: as fotos do espaço trocam sozinhas. Arraste para o lado no celular.',
        'Toque em “Ver o tour em vídeo” para assistir ao tour em tela cheia.',
        'Role até o celular desenhado: o vídeo começa sozinho, sem som.',
        'No “Checklist da visita”, marque os itens e veja o círculo completar. Ele fica salvo no aparelho.',
        'No celular, use a barra fixa embaixo: Agendar, Rota, Instagram e Enviar.'
      ]
    },
    atlas: {
      mood: 'Escura, bronze e interativa. A mais próxima da referência que você enviou.',
      steps: [
        'Veja os números subirem logo abaixo do título.',
        'No computador, role devagar pelo “Atlas da coluna”: a luz desce do pescoço até a lombar. No celular, toque nas regiões.',
        'Em “O que você quer perguntar?”, troque a região e marque perguntas.',
        'Toque em “Enviar pelo WhatsApp”: as perguntas vão junto para agendar a avaliação.',
        'Passe o mouse sobre os cards de tratamento para ver o brilho seguir o cursor.'
      ]
    }
  };

  /* ---------- Abas e prévia ---------- */
  const tabs = qa('.g-tabs [role="tab"]'), panel = q('#painel');
  const frame = q('.g-frame'), iframe = q('iframe', frame);
  let current = 'essencia', loaded = false;

  function select(p, focus) {
    current = p;
    tabs.forEach(t => { const on = t.dataset.p === p; t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1; if (on && focus) t.focus(); });
    panel.setAttribute('aria-labelledby', 'tab-' + p);
    q('[data-f="mood"]', panel).textContent = P[p].mood;
    const ol = q('[data-f="steps"]', panel); ol.innerHTML = '';
    P[p].steps.forEach(s => { const li = document.createElement('li'); li.textContent = s; ol.append(li); });
    q('[data-f="open"]', panel).href = `../${p}/`;
    panel.classList.remove('swap'); void panel.offsetWidth; panel.classList.add('swap');
    if (loaded) iframe.src = `../${p}/`;
  }
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => select(t.dataset.p));
    t.addEventListener('keydown', e => {
      if (!['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
      const n = (i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length;
      select(tabs[n].dataset.p, true);
    });
  });
  // carrega a prévia só quando o guia chega nela
  const io = new IntersectionObserver(([en]) => {
    if (!en.isIntersecting) return;
    io.disconnect(); loaded = true; iframe.src = `../${current}/`;
  }, { rootMargin: '200px' });
  io.observe(frame);
  qa('[data-size]').forEach(b => b.addEventListener('click', () => {
    qa('[data-size]').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    frame.classList.toggle('is-mobile', b.dataset.size === 'mobile');
    frame.classList.toggle('is-desktop', b.dataset.size === 'desktop');
  }));
  const fromHash = location.hash.slice(1);
  select(P[fromHash] ? fromHash : 'essencia');
  if (P[fromHash]) q('#testar').scrollIntoView();

  /* ---------- Monte sua escolha ---------- */
  const form = q('#form-escolha'), out = q('#resumo'), status = q('.g-status');
  const sendBtn = q('#g-send'), copyBtn = q('#g-copy'), shareBtn = q('#g-share');
  const ag = (C.agencia && C.agencia.whatsappNumero) || '';
  if (ag) sendBtn.hidden = false;

  function resumo() {
    const f = new FormData(form);
    const base = f.get('base');
    const extras = f.getAll('extra'), mais = f.getAll('mais');
    const linhas = ['Escolha do site · Wenas Quiropraxista', ''];
    linhas.push('Proposta base: ' + (base || 'ainda não escolhida'));
    if (extras.length) linhas.push('', 'Trazer das outras propostas:', ...extras.map(x => '• ' + x));
    if (mais.length) linhas.push('', 'Recursos a mais:', ...mais.map(x => '• ' + x));
    if (f.get('cor') || f.get('dominio').trim()) linhas.push('');
    if (f.get('cor')) linhas.push('Cor de destaque: ' + f.get('cor'));
    if (f.get('dominio').trim()) linhas.push('Endereço do site: ' + f.get('dominio').trim());
    if (f.get('obs').trim()) linhas.push('', 'Ajustes:', f.get('obs').trim());
    return { text: linhas.join('\n'), ok: !!base };
  }
  function update() { out.textContent = resumo().text; status.textContent = ''; }
  form.addEventListener('input', update);
  form.addEventListener('change', update);
  update();

  function guard() {
    const r = resumo();
    if (!r.ok) { status.textContent = 'Escolha primeiro a proposta base.'; q('input[name="base"]').focus(); return null; }
    return r.text;
  }
  async function copy(text) {
    try { await navigator.clipboard.writeText(text); return true; }
    catch {
      const t = document.createElement('textarea'); t.value = text; t.style.position = 'fixed'; t.style.opacity = '0';
      document.body.append(t); t.select(); let ok = false; try { ok = document.execCommand('copy'); } catch {} t.remove(); return ok;
    }
  }
  copyBtn.addEventListener('click', async () => {
    const t = guard(); if (!t) return;
    status.textContent = (await copy(t)) ? 'Resumo copiado. Cole no WhatsApp ou no e-mail.' : 'Não foi possível copiar. Selecione o resumo ao lado.';
  });
  shareBtn.addEventListener('click', async () => {
    const t = guard(); if (!t) return;
    if (navigator.share) { try { await navigator.share({ title: 'Escolha do site Wenas', text: t }); status.textContent = 'Resumo compartilhado.'; } catch {} }
    else status.textContent = (await copy(t)) ? 'Seu navegador não compartilha direto. O resumo foi copiado.' : 'Selecione o resumo ao lado para copiar.';
  });
  sendBtn.addEventListener('click', () => {
    const t = guard(); if (!t) return;
    window.open(`https://wa.me/${ag}?text=${encodeURIComponent(t)}`, '_blank', 'noopener');
  });
})();
