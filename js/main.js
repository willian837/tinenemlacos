/* Tineném Laços: funcionamento da página (catálogo, filtros, pedido pelo WhatsApp).
   Os dados (WhatsApp e produtos) ficam em js/dados.js. */

function linkPedido(msg) {
  return WHATSAPP ? "https://wa.me/" + WHATSAPP + "?text=" + encodeURIComponent(msg) : INSTAGRAM;
}

function precoTexto(p) {
  return typeof p.preco === "number"
    ? p.preco.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })
    : "Consulte";
}
function rotulo(p) { return p.nome + " (" + p.tam + ")"; }

/* várias cores do mesmo modelo (p.fotos = [{ img, cor }]); sem fotos extras, usa só a foto principal */
function fotosDe(p) { return p.fotos && p.fotos.length ? p.fotos : [{ img: p.img, cor: "" }]; }
const fotoAtual = {}; // produto (índice) -> posição da cor que está aparecendo
let corPedido = null; // cor escolhida no "Quero esse", para entrar na mensagem
function midiaCartela(p, i) {
  const fotos = fotosDe(p);
  const slides = fotos.map((f, k) => `<img class="${k === 0 ? "ativa" : ""}" src="img/produtos/${f.img}" alt="${p.nome} ${p.tam}${f.cor ? " " + f.cor : ""}: ${p.desc}" loading="${i < 4 && k === 0 ? "eager" : "lazy"}">`).join("");
  const controles = fotos.length < 2 ? "" : `
      <button type="button" class="seta prev" aria-label="Cor anterior">‹</button>
      <button type="button" class="seta next" aria-label="Próxima cor">›</button>
      <span class="bolinhas">${fotos.map((f, k) => `<i data-k="${k}"${k === 0 ? ' class="ativa"' : ""}></i>`).join("")}</span>`;
  const corTag = fotos[0].cor ? `<span class="cor-tag">${fotos[0].cor}</span>` : "";
  return `<div class="slides">${slides}</div>${controles}${corTag}`;
}

/* Coleção de Natal: entra no formulário e no zoom igual ao catálogo (valor do select começa com "n") */
const natalItens = (typeof NATAL !== "undefined" && NATAL.ativo && Array.isArray(NATAL.produtos))
  ? NATAL.produtos.map(p => ({ ...p, cat: ["natal"], natal: true })) : [];
function itemDoModelo(valor) {
  if (valor === "" || valor == null) return null;
  const v = String(valor);
  return v.startsWith("n") ? natalItens[Number(v.slice(1))] : produtos[Number(v)];
}

const grade = document.getElementById("grade");
grade.innerHTML = produtos.map((p, i) => `
  <article class="cartela" data-index="${i}" data-cat="${p.cat.join(" ")}${p.nomeBordado ? " nome" : ""}">
    <div class="foto" role="button" tabindex="0" aria-label="Ver detalhes de ${p.nome}">
      ${midiaCartela(p, i)}
      <span class="tam">${p.tam}</span>
      <span class="lupa-dica" title="Toque para ver os detalhes do bordado" aria-hidden="true">
        <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="10.5" cy="10.5" r="7"/><path d="M21 21l-5.2-5.2"/><path d="M8 10.5h5M10.5 8v5"/></svg>
      </span>
      ${p.nomeBordado ? `<span class="nome-tag" title="Personalizável com nome">${p.nomeBordado}</span>` : ""}
    </div>
    <div class="info">
      <span class="tipo">${p.nomeBordado ? "Com nome bordado" : (p.cat.includes("kit") ? "Dupla / kit" : p.cat.includes("faixa") ? "Faixa / tiara" : "Laço")}</span>
      <h3>${p.nome}</h3>
      <p class="preco">${precoTexto(p)}</p>
      <p class="desc">${p.desc}</p>
    </div>
    <button type="button" class="btn btn-borda pedir" data-index="${i}">Quero esse</button>
  </article>`).join("");

document.querySelectorAll(".filtros button").forEach(b => b.addEventListener("click", () => {
  document.querySelectorAll(".filtros button").forEach(x => x.setAttribute("aria-pressed", x === b));
  const f = b.dataset.filtro;
  grade.querySelectorAll(".cartela").forEach(c => { c.hidden = f !== "todos" && !c.dataset.cat.split(" ").includes(f); });
}));

/* monte seu pedido */
const nomeEl = document.getElementById("nome"), modeloEl = document.getElementById("modelo");
const acabamentoEl = document.getElementById("acabamento"), corEl = document.getElementById("cor");
const ocasiaoEl = document.getElementById("ocasiao"), obsEl = document.getElementById("obs");
const btnPedir = document.getElementById("pedir-personalizado");
/* lista de modelos: cada produto com tamanho e valor, em ordem alfabética */
const ordem = produtos.map((p, i) => i).sort((a, b) => rotulo(produtos[a]).localeCompare(rotulo(produtos[b]), "pt-BR"));
modeloEl.innerHTML = '<option value="">Ainda não sei, quero ajuda</option>' +
  ordem.map(i => `<option value="${i}">${rotulo(produtos[i])} · ${precoTexto(produtos[i])}</option>`).join("") +
  (natalItens.length ? `<optgroup label="Coleção de Natal">${natalItens.map((p, i) => `<option value="n${i}">${rotulo(p)} · ${precoTexto(p)}</option>`).join("")}</optgroup>` : "");

function montarPedido() {
  const p = itemDoModelo(modeloEl.value);
  const linhas = [
    "Olá, Irlem! Quero encomendar um laço:",
    "• Modelo: " + (p ? rotulo(p) + " · " + precoTexto(p) : "Ainda não sei, quero ajuda"),
    "• Acabamento: " + acabamentoEl.value,
    "• Cor: " + corEl.value
  ];
  if (p && corPedido && corPedido.valor === modeloEl.value) linhas.push("• Cor escolhida: " + corPedido.cor);
  if (ocasiaoEl && ocasiaoEl.value && ocasiaoEl.value !== "Uso no dia a dia") {
    linhas.push("• Ocasião: " + ocasiaoEl.value);
  }
  if (nomeEl.value.trim()) linhas.push("• Nome bordado: " + nomeEl.value.trim());
  if (obsEl.value.trim()) linhas.push("• Detalhes: " + obsEl.value.trim());
  linhas.push(p && typeof p.preco === "number" ? "Pode confirmar o pedido e o prazo?" : "Pode me passar o valor?");
  const msg = linhas.join("\n");
  btnPedir.dataset.msg = msg;
  btnPedir.href = linkPedido(msg);
}
[nomeEl, modeloEl, acabamentoEl, corEl, ocasiaoEl, obsEl].forEach(el => el && el.addEventListener("input", () => {
  montarPedido();
  atualizarChips();
}));

function atualizarChips() {
  document.querySelectorAll(".chips-ocasiao button").forEach(btn => {
    btn.classList.toggle("ativo", ocasiaoEl && ocasiaoEl.value === btn.dataset.val);
  });
}

document.querySelectorAll(".chips-ocasiao button").forEach(btn => {
  btn.addEventListener("click", () => {
    if (ocasiaoEl.value === btn.dataset.val) {
      ocasiaoEl.value = "Uso no dia a dia";
    } else {
      ocasiaoEl.value = btn.dataset.val;
    }
    montarPedido();
    atualizarChips();
  });
});

document.getElementById("form-laco").addEventListener("submit", e => e.preventDefault());

/* "Quero esse": leva ao formulário com o modelo já escolhido */
const formEl = document.getElementById("form-laco");
const OPC_ACABAMENTO = { faixa: 0, tiara: 2, ajuda: 3 }; // posições na lista "Acabamento"
const semAnimacao = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function escolherModelo(valor) {
  const p = itemDoModelo(valor);
  if (!p) return;
  modeloEl.value = String(valor);
  acabamentoEl.selectedIndex = p.nome.startsWith("Tiara") ? OPC_ACABAMENTO.tiara
    : p.cat.includes("faixa") ? OPC_ACABAMENTO.faixa
    : OPC_ACABAMENTO.ajuda;
  montarPedido();
  document.getElementById("personalize").scrollIntoView({ behavior: semAnimacao ? "auto" : "smooth", block: "start" });
  nomeEl.focus({ preventScroll: true });
  formEl.classList.remove("destaque");
  void formEl.offsetWidth; // reinicia a animação se tocar em outro produto
  formEl.classList.add("destaque");
}
grade.querySelectorAll(".pedir").forEach(btn => btn.addEventListener("click", () => {
  const i = Number(btn.dataset.index);
  const cor = fotosDe(produtos[i])[fotoAtual[i] || 0].cor;
  corPedido = cor ? { valor: String(i), cor } : null;
  escolherModelo(i);
}));

/* carrossel de cores: setas, bolinhas e arrastar no celular */
function mostrarCor(cartela, i, k) {
  const fotos = fotosDe(produtos[i]), n = fotos.length;
  k = (k + n) % n;
  fotoAtual[i] = k;
  cartela.querySelectorAll(".slides img").forEach((im, j) => im.classList.toggle("ativa", j === k));
  cartela.querySelectorAll(".bolinhas i").forEach((b, j) => b.classList.toggle("ativa", j === k));
  const tag = cartela.querySelector(".cor-tag");
  if (tag) tag.textContent = fotos[k].cor;
}
grade.addEventListener("click", e => {
  const seta = e.target.closest(".seta"), bola = e.target.closest(".bolinhas i");
  if (!seta && !bola) return;
  e.preventDefault();
  const cartela = e.target.closest(".cartela"), i = Number(cartela.dataset.index);
  mostrarCor(cartela, i, bola ? Number(bola.dataset.k) : (fotoAtual[i] || 0) + (seta.classList.contains("next") ? 1 : -1));
});
let toqueX = null;
grade.addEventListener("touchstart", e => { toqueX = e.target.closest(".foto") ? e.touches[0].clientX : null; }, { passive: true });
grade.addEventListener("touchend", e => {
  if (toqueX === null) return;
  const dx = e.changedTouches[0].clientX - toqueX;
  toqueX = null;
  const cartela = e.target.closest(".cartela");
  if (!cartela || Math.abs(dx) < 40 || cartela.querySelectorAll(".slides img").length < 2) return;
  const i = Number(cartela.dataset.index);
  mostrarCor(cartela, i, (fotoAtual[i] || 0) + (dx < 0 ? 1 : -1));
}, { passive: true });

/* links de pedido */
document.querySelectorAll(".js-whats").forEach(a => {
  a.href = linkPedido(a.dataset.msg || "");
  a.target = "_blank"; a.rel = "noopener";
});
document.getElementById("whats-texto").textContent = WHATSAPP
  ? "WhatsApp: +" + WHATSAPP.replace(/^(\d{2})(\d{2})(\d{5})(\d{4})$/, "$1 ($2) $3-$4")
  : "Pedidos pelo direct do Instagram";

/* menor preço do catálogo, na etiqueta "Valores" */
const comPreco = produtos.filter(p => typeof p.preco === "number");
if (comPreco.length) {
  const menor = Math.min(...comPreco.map(p => p.preco));
  document.getElementById("preco-minimo").textContent = "A partir de " + precoTexto({ preco: menor }).replace(",00", "");
}

/* ano do rodapé: atualiza sozinho a cada ano */
document.getElementById("ano").textContent = new Date().getFullYear();

montarPedido();

/* zoom / lightbox */
const lightbox = document.getElementById("lightbox");
const lbImg = document.getElementById("lb-img");
const lbTitulo = document.getElementById("lb-titulo");
const lbDesc = document.getElementById("lb-desc");
const lbBtn = document.getElementById("lb-btn");
const lbFechar = document.getElementById("lb-fechar");
const lbPrev = document.getElementById("lb-prev"), lbNext = document.getElementById("lb-next");
const lbBolinhas = document.getElementById("lb-bolinhas");
let lbIdx = null, lbK = 0; // produto aberto na ampliação e a cor que aparece

/* mostra uma cor na ampliação; se for produto do catálogo, mantém a cartela na mesma cor */
function lbMostrar(p, k) {
  const fotos = fotosDe(p), n = fotos.length;
  k = (k + n) % n;
  lbK = k;
  const f = fotos[k];
  lbImg.src = "img/produtos/" + f.img;
  lbImg.alt = p.nome + " " + p.tam + (f.cor ? " " + f.cor : "") + ": " + p.desc;
  lbTitulo.textContent = rotulo(p) + (f.cor ? " · " + f.cor : "") + " · " + precoTexto(p);
  lbBtn.dataset.cor = f.cor || "";
  const multi = n > 1 && lbIdx !== null;
  lbPrev.hidden = lbNext.hidden = lbBolinhas.hidden = !multi;
  lbBolinhas.innerHTML = multi ? fotos.map((_, j) => `<i class="${j === k ? "ativa" : ""}"></i>`).join("") : "";
  if (multi) mostrarCor(grade.querySelector(`.cartela[data-index="${lbIdx}"]`), lbIdx, k);
}
lbPrev.addEventListener("click", e => { e.stopPropagation(); if (lbIdx !== null) lbMostrar(produtos[lbIdx], lbK - 1); });
lbNext.addEventListener("click", e => { e.stopPropagation(); if (lbIdx !== null) lbMostrar(produtos[lbIdx], lbK + 1); });
lbBolinhas.addEventListener("click", e => {
  const b = e.target.closest("i");
  if (b && lbIdx !== null) lbMostrar(produtos[lbIdx], [...lbBolinhas.children].indexOf(b));
});

function abrirZoom(idx) {
  const p = typeof idx === "object" ? idx : produtos[idx];
  if (!p || !lightbox) return;
  lbIdx = typeof idx === "object" ? null : idx;
  lbDesc.textContent = p.desc;
  lbBtn.dataset.valor = typeof idx === "object" ? "n" + natalItens.indexOf(idx) : String(idx);
  lbMostrar(p, typeof idx === "object" ? 0 : (fotoAtual[idx] || 0));
  if (typeof lightbox.showModal === "function") {
    lightbox.showModal();
  } else {
    lightbox.setAttribute("open", "");
  }
}

/* "Quero esse laço" no zoom: fecha o zoom e leva ao formulário com o modelo escolhido */
lbBtn.addEventListener("click", e => {
  e.preventDefault();
  fecharZoom();
  corPedido = lbBtn.dataset.cor ? { valor: lbBtn.dataset.valor, cor: lbBtn.dataset.cor } : null;
  escolherModelo(lbBtn.dataset.valor);
});

function fecharZoom() {
  if (!lightbox) return;
  if (typeof lightbox.close === "function") {
    lightbox.close();
  } else {
    lightbox.removeAttribute("open");
  }
}

grade.querySelectorAll(".foto").forEach(el => {
  const acao = () => {
    const cartela = el.closest(".cartela");
    if (cartela) abrirZoom(Number(cartela.dataset.index));
  };
  el.addEventListener("click", e => { if (!e.target.closest(".seta, .bolinhas")) acao(); });
  el.addEventListener("keydown", e => {
    if (e.target !== el) return; // setas e bolinhas têm o próprio teclado
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      acao();
    }
  });
});

if (lbFechar) lbFechar.addEventListener("click", fecharZoom);
if (lightbox) {
  lightbox.addEventListener("click", e => {
    if (e.target === lightbox) fecharZoom();
  });
}

/* Recesso de fim de ano (liga/desliga em js/dados.js → RECESSO.ativo) */
(function recesso() {
  const aviso = document.getElementById("aviso-recesso");
  if (!aviso || typeof RECESSO === "undefined" || !RECESSO.ativo) return;
  aviso.querySelectorAll(".js-recesso-volta").forEach(el => { el.textContent = RECESSO.volta; });
  aviso.hidden = false;
})();

/* Contagem até o prazo de Natal ("dd/mm"). Devolve quantos dias faltam
   (0 = é hoje) ou encerrado = true depois do prazo. Conta dias de calendário. */
function contagemNatal(prazo, hoje = new Date()) {
  const [dia, mes] = String(prazo).split("/").map(Number);
  if (!dia || !mes) return null;
  const inicioHoje = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate());
  const limite = new Date(hoje.getFullYear(), mes - 1, dia);
  const dias = Math.round((limite - inicioHoje) / 86400000);
  return { dias, encerrado: dias < 0 };
}

/* ============================================================
   Coleção de Natal (liga/desliga em js/dados.js → NATAL.ativo)
   ============================================================ */
(function natal() {
  const secao = document.getElementById("natal");
  const faixa = document.getElementById("faixa-natal");
  if (!secao) return;
  /* a faixa e a seção começam escondidas no HTML: só aparecem com o Natal ligado */
  if (typeof NATAL === "undefined" || !NATAL.ativo) return;
  secao.hidden = false;
  if (faixa) faixa.hidden = false;

  document.querySelectorAll(".js-natal-prazo").forEach(el => { el.textContent = NATAL.prazo; });

  /* sem prazo/contagem: a Irlem não quer mais exibir (encerrado fica sempre falso) */
  const encerrado = false;

  /* vagas limitadas: número real, atualizado à mão em js/dados.js */
  const vagas = typeof NATAL.vagas === "number" ? Math.max(0, Math.floor(NATAL.vagas)) : null;
  const esgotado = vagas === 0 && !encerrado;
  if (vagas !== null && !encerrado) {
    const textoVagas = esgotado ? "Vagas de Natal esgotadas"
      : vagas <= 5 ? (vagas === 1 ? "Última vaga de Natal!" : `Últimas ${vagas} vagas de Natal!`)
      : `Restam ${vagas} vagas de Natal`;
    const caixa = document.getElementById("vagas-natal");
    caixa.textContent = textoVagas + (esgotado ? ". Entre na lista de espera: se abrir vaga, a Irlem chama você." : "");
    caixa.classList.toggle("poucas", vagas <= 5);
    caixa.classList.toggle("esgotado", esgotado);
    caixa.hidden = false;
    const naFaixa = document.querySelector(".js-vagas-faixa");
    if (naFaixa) { naFaixa.textContent = " · " + textoVagas.replace("!", "").replace(" de Natal", ""); naFaixa.hidden = false; }
  }

  const grade = document.getElementById("natal-grade");
  grade.innerHTML = natalItens.map((p, i) => `
    <article class="cartela" data-index="${i}">
      <div class="foto" role="button" tabindex="0" aria-label="Ver detalhes de ${p.nome}">
        <img src="img/produtos/${p.img}" alt="${p.nome} ${p.tam}: ${p.desc}" loading="lazy">
        <span class="tam">${p.tam}</span>
        <span class="lupa-dica" title="Toque para ver os detalhes do bordado" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="10.5" cy="10.5" r="7"/><path d="M21 21l-5.2-5.2"/><path d="M8 10.5h5M10.5 8v5"/></svg>
        </span>
      </div>
      <div class="info">
        <span class="tipo">Coleção de Natal</span>
        <h3>${p.nome}</h3>
        <p class="preco">${typeof p.preco === "number" ? precoTexto(p) : "Valor em breve"}</p>
        <p class="desc">${p.desc}</p>
      </div>
      <button type="button" class="btn btn-natal pedir" data-index="${i}">${esgotado ? "Entrar na lista de espera" : "Quero para o Natal"}</button>
    </article>`).join("");

  grade.querySelectorAll(".foto").forEach((el, i) => {
    const acao = () => abrirZoom(natalItens[i]);
    el.addEventListener("click", acao);
    el.addEventListener("keydown", e => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); acao(); }
    });
  });
  grade.querySelectorAll(".pedir").forEach(btn => btn.addEventListener("click", () => escolherModelo("n" + btn.dataset.index)));

  /* vale-presente */
  const valeAtivo = !!(NATAL.vale && NATAL.vale.ativo);
  const valeBox = document.getElementById("vale-presente");
  if (!valeAtivo) {
    if (valeBox) valeBox.hidden = true;
  } else {
    document.querySelectorAll(".js-vale-validade").forEach(el => { el.textContent = NATAL.vale.validade; });
    const valoresEl = document.getElementById("vale-valores");
    const outroEl = document.getElementById("vale-outro");
    const paraEl = document.getElementById("vale-para"), deEl = document.getElementById("vale-de");
    const msgEl = document.getElementById("vale-msg"), btnVale = document.getElementById("pedir-vale");
    const reais = v => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
    valoresEl.innerHTML = NATAL.vale.valores.map((v, i) =>
      `<button type="button" data-valor="${v.valor}" aria-pressed="${i === 0}">${reais(v.valor).replace(",00", "")}` +
      (v.dica ? `<small>${v.dica}</small>` : "") + `</button>`).join("") +
      `<button type="button" data-valor="outro" aria-pressed="false">Outro valor</button>`;

    function montarVale() {
      const sel = valoresEl.querySelector('[aria-pressed="true"]');
      const outro = sel && sel.dataset.valor === "outro";
      outroEl.hidden = !outro;
      const num = outro ? Number(outroEl.value.replace(/[^\d,]/g, "").replace(",", ".")) : Number(sel.dataset.valor);
      const linhas = ["Olá, Irlem! Quero um Vale-Presente Tineném (cartão digital):",
        "• Valor: " + (num > 0 ? reais(num) : "(quero combinar)")];
      if (paraEl.value.trim()) linhas.push("• Para: " + paraEl.value.trim());
      if (deEl.value.trim()) linhas.push("• De: " + deEl.value.trim());
      if (msgEl.value.trim()) linhas.push("• Mensagem do cartão: " + msgEl.value.trim());
      linhas.push("Como faço o pagamento?");
      btnVale.href = linkPedido(linhas.join("\n"));
    }
    valoresEl.addEventListener("click", e => {
      const b = e.target.closest("button"); if (!b) return;
      valoresEl.querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", x === b));
      montarVale();
      if (b.dataset.valor === "outro") outroEl.focus();
    });
    [outroEl, paraEl, deEl, msgEl].forEach(el => el.addEventListener("input", montarVale));
    document.getElementById("form-vale").addEventListener("submit", e => e.preventDefault());
    montarVale();

    /* depois do prazo, o vale vira o destaque da faixa */
    if (encerrado) {
      if (faixa) faixa.href = "#vale-presente";
    }
  }

  /* vídeo do guarda-roupa: toca uma vez quando aparece na tela e para no quadro do poste */
  const video = document.getElementById("natal-video");
  const replay = document.getElementById("natal-replay");
  if (video) {
    const semMovimento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (semMovimento) {
      video.poster = "img/natal/guarda-roupa-fim.webp";   // só o quadro final, parado (o vídeo não é baixado)
    } else {
      video.preload = "metadata";                          // só começa a baixar com o Natal ligado
      let tocou = false;
      const tocar = () => { video.currentTime = 0; video.play().catch(() => {}); };
      if ("IntersectionObserver" in window) {
        new IntersectionObserver(([e], obs) => {
          if (e.isIntersecting && !tocou) { tocou = true; tocar(); obs.disconnect(); }
        }, { threshold: 0.5 }).observe(video);
      }
      video.addEventListener("ended", () => { replay.hidden = false; });
      replay.addEventListener("click", () => { replay.hidden = true; tocar(); if (comSom) tocarMusica(); });

      /* música (10 s, do tamanho do vídeo): só com toque no botão; recomeça o vídeo junto com ela */
      const som = document.getElementById("natal-som");
      const musica = document.getElementById("natal-musica");
      let comSom = false;
      const tocarMusica = () => { musica.volume = 1; musica.currentTime = 0; musica.play().catch(() => {}); };
      const marcarSom = (ligado) => {
        comSom = ligado;
        som.setAttribute("aria-pressed", String(ligado));
        som.textContent = ligado ? "🔇 Sem música" : "🔊 Ouvir com música";
      };
      if (som && musica) {
        som.hidden = false;
        som.addEventListener("click", () => {
          if (comSom) { musica.pause(); marcarSom(false); return; }
          marcarSom(true); replay.hidden = true; tocar(); tocarMusica();
        });
        musica.addEventListener("timeupdate", () => { // abaixa o volume no último segundo e meio
          const resta = musica.duration - musica.currentTime;
          if (resta < 1.5) musica.volume = Math.max(0, resta / 1.5);
        });
      }
    }
  }

  /* modo Natal leve no resto da página (passarinho, linha dourada, azevinho, floquinho) */
  document.documentElement.classList.add("modo-natal");

  /* texto do Natal: surge devagar quando aparece na tela (sem JS ou sem observer, fica visível) */
  const textoNatal = document.querySelector(".natal-texto");
  if (textoNatal && "IntersectionObserver" in window) {
    textoNatal.classList.add("magia");
    new IntersectionObserver(([e], obs) => {
      if (e.isIntersecting) { textoNatal.classList.add("visivel"); obs.disconnect(); }
    }, { threshold: 0.35 }).observe(textoNatal);
  }

  /* neve: densa e branca na seção de Natal; rala e azulada no topo claro */
  nevar(secao, secao.querySelector(".neve"), { cor: "rgba(244,241,236,.85)", max: 90, espaco: 14 });
  const hero = document.querySelector(".hero");
  if (hero) {
    const c = document.createElement("canvas");
    c.className = "neve-topo"; c.setAttribute("aria-hidden", "true");
    hero.prepend(c);
    nevar(hero, c, { cor: "rgba(140,165,190,.35)", max: 28, espaco: 45 });
  }
})();

/* Neve caindo devagar dentro de um elemento. Só anima quando ele está na tela;
   fica parada para quem pediu menos animação no aparelho. */
function nevar(area, canvas, { cor, max, espaco }) {
  if (!area || !canvas) return;
  const ctx = canvas.getContext("2d");
  const parada = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let flocos = [], w = 0, h = 0, visivel = false;

  function medir() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = area.clientWidth; h = area.clientHeight;
    canvas.width = w * dpr; canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    flocos = Array.from({ length: Math.round(Math.min(max, w / espaco)) }, () => ({
      x: Math.random() * w, y: Math.random() * h,
      r: 0.8 + Math.random() * 2.2, v: 0.25 + Math.random() * 0.6, d: Math.random() * Math.PI * 2,
    }));
  }
  function desenhar() {
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = cor;
    for (const f of flocos) { ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2); ctx.fill(); }
  }
  function passo() {
    if (!visivel) return;
    for (const f of flocos) {
      f.y += f.v; f.d += 0.01; f.x += Math.sin(f.d) * 0.3;
      if (f.y > h + 4) { f.y = -4; f.x = Math.random() * w; }
    }
    desenhar();
    requestAnimationFrame(passo);
  }

  medir(); desenhar();
  window.addEventListener("resize", () => { medir(); desenhar(); });
  if (!parada && "IntersectionObserver" in window) {
    new IntersectionObserver(([e]) => {
      const antes = visivel; visivel = e.isIntersecting;
      if (visivel && !antes) requestAnimationFrame(passo);
    }).observe(area);
  }
}

/* fio de costura: o fio faz ondas e laçadas, cresce com a rolagem e a agulha segue na ponta;
   chegando ao fim da página o fio vira um laço */
{
  const fio = document.getElementById("fio");
  const caminho = document.getElementById("fio-caminho");
  const agulha = document.getElementById("fio-agulha");
  const laco = document.getElementById("fio-laco");
  if (fio && caminho && agulha && laco) {
    const reduzido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let pts = [], textos = [], larguraBase = 0, alturaBase = 0, ultimo = -1;

    /* monta o fio: ondas suaves e, de tempos em tempos, uma laçada (curva trocoide) */
    const montar = () => {
      const grande = window.innerWidth >= 1200;
      const H = window.innerHeight, fim = H - (grande ? 56 : 42);
      const cfg = grande ? { cx: 22, A: 18, r: 19, c: 12, lam: 120 } : { cx: 11, A: 6, r: 9, c: 6.5, lam: 90 };
      const bruto = [[cfg.cx, -20]];
      let y = -20, sinal = 1;
      const onda = (lam) => {
        for (let s = 2; s <= lam; s += 2) bruto.push([cfg.cx + sinal * cfg.A * (1 - Math.cos(2 * Math.PI * s / lam)) / 2, y + s]);
        y += lam; sinal = -sinal;
      };
      const lacada = () => {
        for (let t = 0.08; t <= 2 * Math.PI + 0.001; t += 0.08)
          bruto.push([cfg.cx + cfg.r * (1 - Math.cos(t)), y + cfg.c * t + cfg.r * Math.sin(t)]);
        y += 2 * Math.PI * cfg.c;
      };
      const alturaLaco = 2 * Math.PI * cfg.c;
      while (y + 2 * cfg.lam + alturaLaco < fim) { onda(cfg.lam); onda(cfg.lam); lacada(); }
      if (fim - y > 10) onda(fim - y);          // fecha com uma onda do tamanho que sobrou
      /* reamostra a cada 3 px de comprimento, para a agulha andar em velocidade constante */
      pts = [bruto[0]];
      let resto = 0;
      for (let i = 1; i < bruto.length; i++) {
        const [x0, y0] = bruto[i - 1], [x1, y1] = bruto[i];
        const d = Math.hypot(x1 - x0, y1 - y0);
        let pos = 3 - resto;
        while (pos <= d) { const f = pos / d; pts.push([x0 + (x1 - x0) * f, y0 + (y1 - y0) * f]); pos += 3; }
        resto = d - (pos - 3);
      }
      textos = pts.map(([x, y]) => x.toFixed(1) + "," + y.toFixed(1));
      const [ex, ey] = pts[pts.length - 1];       // o laço fica na ponta final do fio
      laco_pos(ex, ey, grande);
      larguraBase = window.innerWidth; alturaBase = H; ultimo = -1;
    };
    const laco_pos = (ex, ey, grande) => {
      const w = grande ? 46 : 32;
      laco.style.left = (ex - w / 2) + "px"; laco.style.top = (ey - 3) + "px";
    };

    const desenhar = (p) => {
      const k = Math.round(p * (pts.length - 1));
      if (k === ultimo) return;
      ultimo = k;
      caminho.setAttribute("d", "M" + textos.slice(0, k + 1).join("L"));
      const [x, y] = pts[k];
      const [xa, ya] = pts[Math.max(0, k - 2)], [xb, yb] = pts[Math.min(pts.length - 1, k + 2)];
      const graus = Math.atan2(-(xb - xa), yb - ya) * 180 / Math.PI;   // a agulha aponta para onde o fio vai
      agulha.style.transform = "translate(" + x.toFixed(1) + "px," + y.toFixed(1) + "px) rotate(" + graus.toFixed(1) + "deg) translateX(-50%)";
      fio.classList.toggle("pronto", p > 0.985);
    };

    const progresso = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      return max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    };

    montar();
    if (reduzido) {
      desenhar(1);
    } else {
      let pendente = false;
      const atualizar = () => { pendente = false; desenhar(progresso()); };
      window.addEventListener("scroll", () => { if (!pendente) { pendente = true; requestAnimationFrame(atualizar); } }, { passive: true });
      window.addEventListener("resize", () => {   // a barra do navegador do celular muda pouco a altura: só refaz se mudou de verdade
        if (window.innerWidth !== larguraBase || Math.abs(window.innerHeight - alturaBase) > 100) { montar(); desenhar(progresso()); }
      });
      atualizar();
    }
  }
}
