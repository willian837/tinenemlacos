/* ============================================================
   DADOS DO SITE: é aqui que você edita no dia a dia.
   - WhatsApp e Instagram da loja
   - Lista de produtos do catálogo (a ordem aqui é a ordem no site)
   Fotos ficam em img/produtos/ (formato .webp, 560 px de largura).
   ============================================================ */

/* ⚙️ Coloque aqui o WhatsApp da loja: 55 + DDD + número, só dígitos. Ex.: "5591987654321".
   Enquanto estiver vazio, os botões levam ao Instagram. */
const WHATSAPP = "5591985663741";
const INSTAGRAM = "https://www.instagram.com/tinenemlacos/";

/* 🎄 Recesso de fim de ano: ativo: true mostra o aviso "agenda fechada" no topo do site;
   false esconde. volta: data do retorno, no formato "dd/mm/aaaa". */
const RECESSO = {
  ativo: true,
  volta: "01/01/2027",
};

/* Cada produto:
   nome         nome do modelo (também aparece na lista "Modelo" do formulário)
   tam          tamanho mostrado na etiqueta da foto
   cat          "laco", "kit" (duplas e kits) ou "faixa" (faixas e tiaras); pode ter mais de um
   nomeBordado  (opcional) nome bordado que aparece no selinho rosa
   img          nome do arquivo dentro de img/produtos/
   preco        valor em reais, só o número (ex.: 32 ou 32.5). Sem preco, o cartão mostra "Consulte"
   desc         descrição curta */
const produtos = [
  { nome: "Laço Aurora", tam: "TM GG", cat: ["faixa"], nomeBordado: "Helena", img: "aurora-gg.webp", preco: 45,
    desc: "Laço vermelho grande na faixa, com dois nomes bordados e rosinhas brancas." },
  { nome: "Laço Celina", tam: "Tam. único", cat: ["laco"], img: "celina.webp", preco: 38,
    desc: "Laço amplo em tecido claro com jardim de flores lilás e rosa bordado na ponta." },
  { nome: "Trio Agatha", tam: "TM P", cat: ["kit"], img: "agatha-trio.webp", preco: 68,
    desc: "Três laços em amarelo, coral e lilás, cada um com flores e detalhes diferentes." },
  { nome: "Laço Aurora", tam: "TM M", cat: ["laco"], nomeBordado: "Lívia", img: "aurora.webp", preco: 35,
    desc: "Azul serenata com borboletas e um coração em ponto corrido." },
  { nome: "Dupla Agatha", tam: "TM P", cat: ["kit"], nomeBordado: "Luiz", img: "agatha-dupla.webp", preco: 35,
    desc: "Par de laços nude com margaridas e o nome bordado em cada um." },
  { nome: "Tiara Lisa", tam: "Tiara", cat: ["faixa"], img: "tiara-lisa.webp", preco: 38,
    desc: "Tiara pink com laço bordado: florzinha, cogumelo, borboleta e trilha pontilhada." },
  { nome: "Dupla Bela", tam: "TM P e G", cat: ["kit"], img: "bela-dupla-pg.webp", preco: 38,
    desc: "Laços rosa bebê com flores, cogumelinhos e borboletas bordados." },
  { nome: "Kit Sophia", tam: "TM M", cat: ["kit", "faixa"], img: "sophia-kit.webp", preco: 68,
    desc: "Quatro faixinhas em lilás, rosé, azul e areia. Para combinar com tudo." },
  { nome: "Dupla Laço Sophia", tam: "TM P", cat: ["kit"], img: "sophia-p.webp", preco: 38,
    desc: "Par de laços rosé clássicos, cada um com um pequeno coração bordado em branco." },
  { nome: "Dupla Bela", tam: "TM P", cat: ["kit"], img: "bela-dupla-p.webp", preco: 28,
    desc: "Par de laços off-white com rosinha laranja e folhas bordadas." },
  { nome: "Laço Agatha", tam: "TM M", cat: ["laco"], nomeBordado: "Zoe", img: "laco-agatha-azul.webp", preco: 35,
    desc: "Laço azul acinzentado em linho, com flores e folhinhas bordadas e o nome bordado." },
  { nome: "Laço Bela", tam: "TM M", cat: ["laco"], img: "laco-bela-rosa.webp", preco: 28.5,
    desc: "Laço rosa com cogumelinho, florzinha e borboleta bordados." },
  { nome: "Dupla Agatha", tam: "TM M", cat: ["kit"], img: "dupla-agatha-marinho.webp", preco: 42,
    desc: "Par de laços azul-marinho com flores bordadas em rosa, creme e vinho." },
  { nome: "Laço Laura", tam: "TM G", cat: ["laco"], img: "laco-laura-rosa.webp", preco: 45,
    desc: "Laço grande rosa pink com margaridas bordadas em branco." },
  { nome: "Tiara em Tecido de Linho", tam: "Tiara", cat: ["faixa"], img: "tiara-linha-flores.webp", preco: 38,
    desc: "Tiara rosa pink com flores, folhinhas, cogumelo e borboleta bordados." },
  { nome: "Laço Bela", tam: "RN", cat: ["faixa"], img: "bela-rn-rose-girassol.webp", preco: 32,
    desc: "Faixinha RN com laço bordado em sete cores diferentes.",
    fotos: [
      { img: "bela-rn-rose-girassol.webp", cor: "Rosê com girassol" },
      { img: "bela-rn-rosa.webp", cor: "Rosa" },
      { img: "bela-rn-azul.webp", cor: "Azul" },
      { img: "bela-rn-lilas-claro.webp", cor: "Lilás claro" },
      { img: "bela-rn-nude.webp", cor: "Nude" },
      { img: "bela-rn-pink.webp", cor: "Pink" },
      { img: "bela-rn-lilas.webp", cor: "Lilás" },
    ] },
];

/* ============================================================
   COLEÇÃO DE NATAL: "Do outro lado do guarda-roupa"
   ativo: true mostra a faixa no topo e a seção de Natal; false esconde tudo.
   prazo: último dia para pedir e receber antes do Natal (10 dias úteis de produção).
   Produtos com fotos e valores reais da Irlem (05/12/2026).
   ============================================================ */
const NATAL = {
  ativo: true,
  prazo: "08/12",
  /* vagas: quantos pedidos de Natal a Irlem ainda consegue fazer até o dia 24.
     Atualize sempre que ela fechar um pedido. 5 ou menos = "Últimas vagas!";
     0 = "esgotadas" (botões viram lista de espera); null = não mostra vagas.
     ⚠️ 15 é provisório: confirmar com a Irlem. */
  vagas: null,
  /* vale-presente (cartão digital, enviado pelo WhatsApp): aparece na seção de Natal;
     depois do prazo vira o destaque da faixa. Confirmado com a Irlem em 18/10/2026.
     valores: em reais, com uma dica do que dá para escolher (alinhados aos preços do catálogo).
     validade: até quando a criança pode escolher o laço. */
  vale: {
    ativo: true,
    validade: "31/03",
    valores: [
      { valor: 28, dica: "um laço" },
      { valor: 38, dica: "laço especial ou dupla" },
      { valor: 68, dica: "um kit" },
    ],
  },
  produtos: [
    { nome: "Dupla Bela", tam: "TM M", img: "natal-bela-vermelha.webp", preco: 32,
      desc: "Dupla de laços vermelhos com rosinhas bordadas." },
    { nome: "Dupla Bela", tam: "TM P e M", img: "natal-bela-verde.webp", preco: 32,
      desc: "Dupla de laços verdes com bordado vermelho." },
    { nome: "Dupla Agatha", tam: "TM M", img: "natal-agatha-verde.webp", preco: 42,
      desc: "Dupla de laços verdes com florzinhas rosa bordadas." },
    { nome: "Dupla Agatha Cogumelo", tam: "TM M", img: "natal-agatha-cogumelo.webp", preco: 42,
      desc: "Dupla de laços em linho cru com cogumelinho bordado." },
    { nome: "Dupla Manu Veludo", tam: "TM M", img: "natal-manu-veludo.webp", preco: 38,
      desc: "Dupla de laços em veludo vermelho." },
    { nome: "Laço Manu Dourado", tam: "TM M", img: "natal-manu-dourado.webp", preco: 28,
      desc: "Laço dourado em renda delicada." },
    { nome: "Laço Aurora", tam: "TM G", img: "natal-aurora.webp", preco: 42,
      desc: "Laço grande em linho rosado com flor e folhinhas bordadas." },
    { nome: "Faixa Laço Branco", tam: "TM M", img: "natal-faixa-branca.webp", preco: 30,
      desc: "Faixa com laço de linho claro e florzinha bordada." },
    { nome: "Grampos Bordados de Natal", tam: "Tam. único", img: "natal-grampos-bordados.webp", preco: 28,
      desc: "Par de grampos em linho com cereja e bandeirinhas bordadas." },
    { nome: "Laço Celina", tam: "Tam. único", img: "natal-celina.webp", preco: 39.9,
      desc: "Laço vermelho grande com flores bordadas." },
    { nome: "Hair clips Borboleta Dourada", tam: "Tam. único", img: "natal-borboleta.webp", preco: 19,
      desc: "Par de borboletas douradas para prender o cabelo." },
    { nome: "Tic tac É Natal", tam: "Tam. único", img: "natal-tictac.webp", preco: 28,
      desc: "Tic tac bordado com motivos de Natal." },
    { nome: "Trio Viva o Natal", tam: "Tam. único", img: "natal-trio-viva.webp", preco: 45,
      desc: "Trio de laços de Natal: branco bordado, verde e renda." },
    { nome: "Trio Encantado", tam: "Tam. único", img: "natal-trio-encantado.webp", preco: 28,
      desc: "Trio de fitinhas: vermelha, branca e dourada." },
    { nome: "Tiara Camurça Vermelha", tam: "Tiara", img: "tiara-camurca-vermelha.webp", preco: 33,
      desc: "Tiara de camurça vermelha, macia e confortável para o dia a dia." },
    { nome: "Faixinha Camurça Vermelha", tam: "TM MM", img: "faixinha-camurca-vermelha.webp", preco: 30,
      desc: "Faixinha de camurça vermelha com laço, para tamanhos TM e MM." },
  ],
};
