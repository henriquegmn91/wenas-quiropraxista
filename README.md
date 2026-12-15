# Wenas Quiropraxista · página oficial (3 propostas)

Site estático, sem framework e sem etapa de build. Publicado pelo GitHub Pages a partir da branch `main`.

| Página | Caminho |
| --- | --- |
| Seletor das propostas | `/` |
| Proposta 1 · Essência (claro, foco no profissional) | `/essencia/` |
| Proposta 2 · Casa (acolhedora, foco no consultório) | `/casa/` |
| Proposta 3 · Atlas (escuro e bronze, coluna interativa) | `/atlas/` |
| Guia de interação, comparação e "Monte sua escolha" | `/guia/` |

## Onde editar

Todos os contatos, redes, horários, números e a integração com o Google ficam em **`assets/js/config.js`**. Campo vazio some do site sozinho.

- `contato.whatsappNumero`: só dígitos com 55 e DDD. Com ele, cada botão abre o WhatsApp com a mensagem pronta.
- `redes.facebook` e `redes.tiktok`: os links aparecem assim que forem preenchidos.
- `numeros`: valores informados pelo cliente. Confirmar antes do lançamento.
- `agencia.whatsappNumero`: quem recebe a escolha feita no guia.
- `preview`: `true` mostra a faixa "Proposta X de 3". Mude para `false` no lançamento.

## Avaliações do Google (ao vivo)

1. No Google Cloud, ative a **Maps JavaScript API** e a **Places API (New)**.
2. Crie uma chave de API e restrinja por site (o domínio final) e por essas duas APIs.
3. Pegue o **Place ID** do Perfil da Empresa no localizador do Google.
4. Preencha `google.apiKey` e `google.placeId` no `config.js`.

Sem chave e Place ID, o site mostra os botões "Ver avaliações" e "Avaliar no Google". Nenhuma avaliação é inventada.

## Agendamento online (seção "Agende sua avaliação")

As três propostas têm a seção `#agendar`, e o botão do topo leva até ela. O comportamento depende de `agendamento` no `config.js`:

1. **Sem agenda online (padrão):** a pessoa escolhe tipo de visita, dia e faixa de horário (só dias de atendimento, sem feriados) e o pedido vai pronto para o WhatsApp. Com `contato.whatsappNumero` preenchido, a mensagem já abre escrita; sem ele, o texto é copiado para colar.
2. **ZenFisio (recomendado se o cliente já usa):** exige o módulo ZenFisio Marketing (ou BuscaFisio PRO). Em ZenFisio › Marketing › BuscaFisio › Agendamentos online: ative, escolha quem recebe as notificações, configure os horários e copie o código de "Incorporar". Cole em `agendamento.url` o endereço que está em `src="..."` e use `origem: 'ZenFisio'`. Cada pedido aparece listrado na agenda do ZenFisio para confirmar ou recusar, e o paciente recebe e-mail.
3. **Google Agenda (sem custo extra):** crie um "agendamento de horários" na conta Google que está vinculada ao ZenFisio, marcando para checar a disponibilidade da agenda. Assim, horários já ocupados no ZenFisio não aparecem. Cole o link em `agendamento.url` e use `origem: 'Google Agenda'`.

O mesmo link de agenda vai no Perfil da Empresa no Google (link de agendamento) e no Instagram (botão de ação ou link da bio).

## Domínio próprio (ex.: wenasquiropraxista.com.br)

1. Registre o domínio no Registro.br.
2. No DNS, crie os registros `A` do apex para `185.199.108.153`, `185.199.109.153`, `185.199.110.153` e `185.199.111.153`, e um `CNAME` de `www` para `rhenrique9126.github.io`.
3. Em *Settings › Pages* do repositório, informe o domínio e ative **Enforce HTTPS**.
4. Escolha a proposta final, mova-a para a raiz (ou ajuste os links) e, no lançamento:
   - remova `<meta name="robots" content="noindex, nofollow">` das páginas;
   - troque o `robots.txt` pela versão comentada nele e crie o `sitemap.xml`;
   - troque as URLs de `og:image` para o domínio final;
   - mude `preview` para `false`.

## Antes de publicar como página oficial

- Vídeos e fotos com pacientes só com autorização por escrito.
- Fisioterapia aparece como formação em andamento, não como serviço.
- Biorressonância e detox ficam "sob consulta", sem promessa de resultado.
- Sem antes e depois e sem promessa de cura.
- O Wenas Spine Method é citado só pelo nome.

## Créditos

Fontes Cinzel, Cormorant Garamond e Manrope sob a SIL Open Font License 1.1 (`assets/fonts/OFL.txt`). Fotos e vídeo do consultório cedidos pelo cliente.
