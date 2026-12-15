/*
  Dados da marca Wenas Quiropraxista.
  Este é o ÚNICO arquivo a editar para trocar contatos, redes, horários e a integração com o Google.
  Campos vazios ('') somem do site automaticamente.
*/
window.WENAS = {
  nome: 'Wenas Quiropraxista',
  profissional: 'Wenas Thayson Andrade',
  cidade: 'Vilhena, RO',

  // Prévia para o cliente: mostra a faixa "Proposta X de 3". Mude para false no lançamento.
  preview: true,

  contato: {
    // Link de WhatsApp Business atual (não aceita mensagem pronta).
    whatsappLink: 'https://wa.me/5569984691098',
    // Se preencher só os dígitos (ex.: '5569999999999'), os botões passam a abrir com mensagem pronta.
    whatsappNumero: '5569984691098',   // (69) 98469-1098
    email: 'andradewenas@gmail.com',
    telefone: '5569984691098'
  },

  endereco: {
    local: 'Espaço Terapêutico Saúde',
    rua: 'Av. Perimetral, 4417, sala 9',
    cidade: 'Vilhena',
    uf: 'RO',
    cep: '76982-244',
    // Link do Perfil da Empresa no Google (botão "Compartilhar" do Maps). Enquanto vazio, usa a busca.
    mapsLink: 'https://maps.google.com/?cid=11546435369470205294',
    busca: 'Av. Perimetral, 4417, Vilhena, RO, Brasil'
  },

  redes: {
    instagram: 'https://www.instagram.com/wenas_quiropraxista/',
    instagramUser: '@wenas_quiropraxista',
    facebook: '',
    tiktok: '',
    youtube: ''
  },

  // Fuso de Rondônia. Formato: [abre, fecha] em horas decimais. Intervalo das 12h às 14h.
  horario: {
    fuso: 'America/Porto_Velho',
    texto: 'Segunda a sexta, 8h às 12h e 14h às 18h',
    dias: {
      1: [[8, 12], [14, 18]],
      2: [[8, 12], [14, 18]],
      3: [[8, 12], [14, 18]],
      4: [[8, 12], [14, 18]],
      5: [[8, 12], [14, 18]]
    }
  },

  // Números enviados pelo cliente. Confirmar antes do lançamento.
  numeros: [
    { valor: 15000, prefixo: '+', sufixo: '', rotulo: 'atendimentos realizados' },
    { valor: 8, prefixo: '', sufixo: ' mil', rotulo: 'seguidores no TikTok' },
    { valor: 8, prefixo: '', sufixo: 'º', rotulo: 'período de Fisioterapia' }
  ],

  /*
    Avaliações do Google, atualizadas à mão (mensal ou quinzenal). Não precisa de API.
    1. Abra o perfil no Google Maps e leia as avaliações.
    2. Copie as melhores para a lista abaixo: nome como aparece no Google (de preferência só o
       primeiro nome e a inicial), a nota, o texto e há quanto tempo foi publicada.
    3. Atualize a nota geral, o total e a data. O site escolhe sozinho: só as de 5 estrelas, primeiro as que
       contam bem como foi o atendimento e, entre elas, as mais recentes. Pode colar quantas quiser.
    Com a lista preenchida, ela tem prioridade sobre a versão automática abaixo.
  */
  avaliacoes: {
    atualizadoEm: '2026-12-15', // AAAA-MM-DD, aparece como "atualizadas em ..."
    nota: 5.0,             // nota geral do perfil, ex.: 4.9
    total: 51,             // número de avaliações no perfil
    mostrar: 5,
    lista: [
      // Escolhidas em 15/12/2026 entre as 10 avaliações mais recentes com texto (todas 5 estrelas).
      { nome: 'Maria José V.', nota: 5, quando: 'há 1 ano', texto: 'Estivemos fim de ano com ele, meu marido saiu de lá sem dor 🙏🙏 ótimo profissional👏👏👏super hiper recomendo' },
      { nome: 'Rosmari L.', nota: 5, quando: 'há 2 anos', texto: 'Super recomendo! Otimo profissional, sentia muitas dores pela coluna e braços e dores de cabeça, apartir da primeira sessão de quiropraxia já melhorou não sinto mais! Super recomendo' },
      { nome: 'Kenneder S.', nota: 5, quando: 'há 2 anos', texto: 'Muito bom o trabalho do Quiropraxista Wenas, fui bem atendido e resolveu o problema em minha coluna. Super recomendo.' },
      { nome: 'Elisete Z.', nota: 5, quando: 'há 2 anos', texto: 'Sou grata pelo ótimo atendimento do profissional wenas_quiroprata recomendo a tds.' },
      { nome: 'Fábio K.', nota: 5, quando: 'há 2 anos', texto: 'Ótimo atendimento. Super recomendo.' },
      // { nome: 'Ana P.', nota: 5, quando: 'há 2 semanas', texto: 'Cheguei com a lombar travada e ...' },
      // "quando" é copiado do Google. Se souber o dia exato, use data: '2026-12-01' (fica mais preciso).
    ]
  },

  /*
    Avaliações do Google (ao vivo, pela API).
    1. Ative a "Maps JavaScript API" e a "Places API (New)" no Google Cloud.
    2. Crie uma chave e restrinja por site (o domínio do site) e por API.
    3. Pegue o Place ID do perfil em https://developers.google.com/maps/documentation/places/web-service/place-id
    Sem chave e Place ID, o site mostra os botões para ver e deixar avaliações no Google.
  */
  google: {
    placeId: '',
    apiKey: '',
    maxAvaliacoes: 5         // o Google entrega no máximo 5 avaliações por consulta
  },

  /*
    Agendamento online.
    - Vazio: o site mostra o pedido de horário (tipo, dia e faixa), que vai pronto para o WhatsApp.
    - Com a agenda online do ZenFisio (módulo ZenFisio Marketing / BuscaFisio): cole em "url" o endereço
      que aparece em src="..." no código de "Incorporar" (ZenFisio › Marketing › BuscaFisio ›
      Agendamentos online › Configurações). O pedido cai direto na agenda do ZenFisio para confirmar.
    - Com o agendamento de horários do Google Agenda: cole o link da página de agendamento.
  */
  agendamento: {
    minimoDias: 2,        // quantos dias o paciente precisa oferecer (cada um com manhã e/ou tarde)
    url: '',
    origem: '',            // 'ZenFisio' ou 'Google Agenda' (aparece no texto)
    tipos: ['Primeira avaliação', 'Retorno', 'Pilates'],
    // "O que te traz aqui?" (qualifica o contato). Os mesmos nomes ligam as frases da seção "Para quem é".
    motivos: ['Pescoço e ombros', 'Meio das costas', 'Lombar', 'Hérnia de disco', 'Movimento e treino', 'Avaliação geral'],
    // "Como conheceu o Wenas?" (mostra quais canais trazem pacientes).
    origens: ['Instagram', 'Google', 'Indicação de amigo ou familiar', 'TikTok', 'Passei em frente', 'Outro'],
    diasExibidos: 12,      // quantos dias de atendimento aparecem para escolha
    antecedenciaHoras: 2,  // não oferece hoje se faltar menos que isso para fechar
    // Dias sem atendimento (feriados, recesso), no formato AAAA-MM-DD. Confirmar com o cliente.
    feriados: ['2026-12-24', '2026-12-25', '2026-12-31', '2027-01-01', '2027-01-04']
  },

  /* Galeria de vídeos (seção "Veja o Wenas em ação").
    - Vídeo do Instagram: cole o link do post ou do Reel, como está no navegador.
      Ex.: { instagram: 'https://www.instagram.com/reel/ABC123xyz/', titulo: 'Dica: pescoço travado', tipo: 'Dica' }
      O vídeo aparece com o player oficial do Instagram e só carrega quando a pessoa toca para assistir.
    - Vídeo guardado no próprio site (para depoimentos gravados com autorização do paciente):
      { arquivo: '../assets/video/depoimento-ana.mp4', capa: '../assets/img/depoimento-ana.webp', titulo: '...', tipo: 'Depoimento' }
    Para mostrar um vídeo só em algumas propostas: paginas: ['essencia', 'atlas'].
    Sem nenhum vídeo na lista, a seção fica escondida. */
  videos: [
    // Coloque aqui os links dos Reels do @wenas_quiropraxista (dicas, bastidores e depoimentos autorizados).
    { arquivo: '../assets/video/tour-clinica.mp4', capa: '../assets/video/tour-poster.webp', titulo: 'Conheça o consultório', tipo: 'Bastidores', paginas: ['essencia', 'atlas'] }
  ],

  // Guia de escolha: WhatsApp de quem recebe a escolha do cliente (só dígitos, com 55 e DDD).
  // Vazio: o guia oferece copiar e compartilhar a escolha.
  agencia: {
    nome: '',
    whatsappNumero: ''
  }
};
