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
    whatsappLink: 'https://wa.me/message/7PMKEKLNFT2NI1',
    // Se preencher só os dígitos (ex.: '5569999999999'), os botões passam a abrir com mensagem pronta.
    whatsappNumero: '',
    email: 'andradewenas@gmail.com',
    telefone: ''
  },

  endereco: {
    local: 'Espaço Terapêutico Saúde',
    rua: 'Av. Perimetral, 4417, sala 9',
    cidade: 'Vilhena',
    uf: 'RO',
    cep: '76982-244',
    // Link do Perfil da Empresa no Google (botão "Compartilhar" do Maps). Enquanto vazio, usa a busca.
    mapsLink: '',
    busca: 'Av. Perimetral, 4417, Vilhena, RO, Brasil'
  },

  redes: {
    instagram: 'https://www.instagram.com/wenas_quiropraxista/',
    instagramUser: '@wenas_quiropraxista',
    facebook: '',
    tiktok: '',
    youtube: ''
  },

  // Fuso de Rondônia. Formato: [abre, fecha] em horas decimais. Intervalo das 14h às 16h.
  horario: {
    fuso: 'America/Porto_Velho',
    texto: 'Segunda a sexta, 8h às 18h (intervalo das 14h às 16h)',
    dias: {
      1: [[8, 14], [16, 18]],
      2: [[8, 14], [16, 18]],
      3: [[8, 14], [16, 18]],
      4: [[8, 14], [16, 18]],
      5: [[8, 14], [16, 18]]
    }
  },

  // Números enviados pelo cliente. Confirmar antes do lançamento.
  numeros: [
    { valor: 15000, prefixo: '+', sufixo: '', rotulo: 'atendimentos realizados' },
    { valor: 8, prefixo: '', sufixo: ' mil', rotulo: 'seguidores no TikTok' },
    { valor: 8, prefixo: '', sufixo: 'º', rotulo: 'período de Fisioterapia' }
  ],

  /*
    Avaliações do Google (ao vivo).
    1. Ative a "Maps JavaScript API" e a "Places API (New)" no Google Cloud.
    2. Crie uma chave e restrinja por site (o domínio do site) e por API.
    3. Pegue o Place ID do perfil em https://developers.google.com/maps/documentation/places/web-service/place-id
    Sem chave e Place ID, o site mostra os botões para ver e deixar avaliações no Google.
  */
  google: {
    placeId: '',
    apiKey: '',
    maxAvaliacoes: 6
  },

  // Guia de escolha: WhatsApp de quem recebe a escolha do cliente (só dígitos, com 55 e DDD).
  // Vazio: o guia oferece copiar e compartilhar a escolha.
  agencia: {
    nome: '',
    whatsappNumero: ''
  }
};
