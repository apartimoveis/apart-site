/* Conteúdo das páginas dos imóveis publicado pelo CRM (Catálogo > Site).
   Se o CRM não responder ou não houver publicação, o site fica como está no código. */
(function () {
  "use strict";
  var CRM = window.APART_CRM || "https://crm.apartimoveisimob.com.br";
  var TIPOS = { "atlanta-ii": 1, "life-residence": 1, "acqua-venture-america": 1 };
  var ICONES = {
    ruler: '<path d="M3 16.5 16.5 3 21 7.5 7.5 21z"/><path d="M7 13l2 2M10 10l2 2M13 7l2 2"/>',
    bld: '<path d="M5 21V4h9v17M14 9h5v12M8 8h3M8 12h3M8 16h3M3 21h18"/>',
    pin: '<path d="M12 22s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12z"/><circle cx="12" cy="10" r="2.6"/>'
  };
  /* abas da página inicial em que o imóvel aparece: o que foi marcado no CRM; sem marcação, a do tipo */
  var ABAS = ["Via pública", "Condomínio", "Alto padrão"];
  function abas(card, padrao) { var m = lista(card && card.abas).filter(function (x) { return ABAS.indexOf(x) >= 0; }); return m.length ? m : [padrao]; }
  function txt(v) { return typeof v === "string" && v.trim() ? v.trim() : ""; }
  function lista(v) { return Array.isArray(v) ? v.filter(Boolean) : []; }
  function foto(id) { return Number(id) > 0 ? CRM + "/public/catalogo/foto/" + Number(id) : ""; }

  function aplicar(slug, c) {
    var d = DET[slug]; if (!d || !c) return;
    if (Array.isArray(c.selos)) d.selos = c.selos.filter(function (x) { return x && x[1]; }).slice(0, 6);
    if (Array.isArray(c.linhas)) d.linhasCrm = c.linhas.filter(function (x) { return x && txt(x[1]); });
    if (lista(c.lazer).length) { d.lazer = lista(c.lazer); d.lzCols = false; d.lzEsq = typeof c.lazerCol === "number" ? c.lazerCol : null; }
    if (txt(c.preco)) {
      d.valor = [d.aluguel ? "Valor do aluguel" : "A partir de", txt(c.preco)];
      IMOVEIS.forEach(function (i) { if (i.slug === slug) i.preco = txt(c.preco); });
    }
    if (lista(c.texto).length) { d.texto = lista(c.texto); d.seoD = d.seoD || d.texto[0]; }
    if (lista(c.end).length === 3 && c.end[1].indexOf(" - ") > 0) d.end = c.end;
    if (/^https:\/\//.test(txt(c.mapaUrl))) d.mapaUrl = txt(c.mapaUrl);
    if (lista(c.local_t).length) d.local = { img: d.local.img, t: lista(c.local_t) };
    if (foto(c.capa)) d.capa = foto(c.capa);
    d.semArte = Number(c.arte) < 0; /* foto do lazer é opcional */
    if (foto(c.arte)) { d.lzimg = foto(c.arte); d.lzalt = "Lazer do " + d.nome; }
    if (!d.fotosSite) d.fotosSite = d.fotos.slice();
    /* ordem escolhida no CRM: a primeira é a principal */
    if (lista(c.ordem).length) {
      d.fotos = c.ordem.map(function (k) {
        if (typeof k === "number") return foto(k) ? [foto(k), d.nome] : null;
        return d.fotosSite.filter(function (f) { return f[0] === k; })[0] || null;
      }).filter(Boolean);
    } else d.fotos = d.fotosSite.concat(lista(c.galeria).filter(foto).map(function (id) { return [foto(id), d.nome]; }));
  }

  /* lateral: desenha as linhas na ordem em que foram escritas no CRM, mantendo o quadro do preço */
  /* lazer nas duas colunas escolhidas no CRM (no celular, uma embaixo da outra) */
  function colunas(slug) {
    var d = DET[slug], ul = document.getElementById("d-lazer");
    if (!ul) return;
    var n = d && typeof d.lzEsq === "number" ? d.lzEsq : null;
    ul.classList.toggle("lzduas", n !== null);
    if (n === null) return;
    Array.prototype.forEach.call(ul.children, function (li, i) { li.style.gridColumn = i < n ? "1" : "2"; li.style.gridRow = String(i < n ? i + 1 : i - n + 1); });
  }
  function lateral(slug) {
    var d = DET[slug], box = document.getElementById("d-tec");
    if (!d || !d.linhasCrm || !box) return;
    var preco = box.querySelector(".val"), html = "", grupo = "";
    d.linhasCrm.forEach(function (l) {
      /* mesmo espaçamento das páginas originais: itens juntos, medidas juntas, unidades sozinha, bairro sozinho */
      var tipo = !ICONES[l[0]] ? "chk" : l[0] === "ruler" ? "med" : "med und";
      if (tipo !== grupo || tipo === "med und") { html += (grupo ? "</ul>" : "") + '<ul class="' + tipo + '">'; grupo = tipo; }
      html += "<li>" + (tipo !== "chk" ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICONES[l[0]] + "</svg>" : "") + esc(l[1]) + "</li>";
    });
    box.innerHTML = html + (grupo ? "</ul>" : "");
    if (preco) box.appendChild(preco);
    document.getElementById("d-tecw").style.display = "";
  }

  /* Quadradinhos: sempre na mesma ordem. Três em cima; os que passarem descem da direita para a esquerda. */
  var ORDEM = ["Subsídio de", "Escritura gratuita", "Entrada parcelada no boleto", "Entrada parcelada", "Entrada parcelada em até 48x", "Lazer", "Localização", "Use seu FGTS", "Minha Casa Minha Vida", "ITBI e registro grátis", "Pronto para morar", "Lançamento", "Mini market", "Academia", "Lavanderia", "Lavanderia express", "Car wash", "Torres com elevadores", "Torre com elevador", "Estrutura de luxo", "Espaço pet", "Alto padrão", "Entrega agora", "Parcelamento direto com a construtora"];
  function posto(x) { var i = ORDEM.indexOf(x[1]); return i < 0 ? ORDEM.length : i; }
  function ordenar() { Object.keys(DET).forEach(function (k) { if (DET[k].selos) DET[k].selos.sort(function (a, b) { return posto(a) - posto(b); }); }); }
  var estilo = document.createElement("style");
  estilo.textContent = "@media(min-width:561px){body.det .dhero .selos.s3 .selo:nth-child(4){grid-column:3;grid-row:2}body.det .dhero .selos.s3 .selo:nth-child(5){grid-column:2;grid-row:2}body.det .dhero .selos.s3 .selo:nth-child(6){grid-column:1;grid-row:2}}" +
    "@media(max-width:560px){body.det .dhero .selos .selo:last-child:nth-child(odd){grid-column:2}}";
  estilo.textContent += "@media(max-width:900px){#s-sobre.only .lzimg.lzcel{aspect-ratio:4/3;width:100%}}";
  document.head.appendChild(estilo);
  /* mesma quebra de linha e mesma letra em todos; o ícone fica sempre na mesma altura */
  var QUEBRA = {'Escritura gratuita':['Escritura','gratuita'],'Entrada parcelada no boleto':['Entrada','parcelada','no boleto'],'Entrada parcelada':['Entrada','parcelada'],'Entrada parcelada em até 48x':['Entrada','parcelada','em até 48x'],'Use seu FGTS':['Use seu','FGTS'],'Minha Casa Minha Vida':['Minha Casa','Minha Vida'],'ITBI e registro grátis':['ITBI e','registro grátis'],'Pronto para morar':['Pronto','para morar'],'Mini market':['Mini','market'],'Lavanderia express':['Lavanderia','express'],'Car wash':['Car','wash'],'Torres com elevadores':['Torres com','elevadores'],'Torre com elevador':['Torre com','elevador'],'Estrutura de luxo':['Estrutura','de luxo'],'Espaço pet':['Espaço','pet'],'Alto padrão':['Alto','padrão'],'Parcelamento direto com a construtora':['Parcelamento','direto com a','construtora']};
  estilo.textContent += "body.det .dhero .selo .stx b,body.det .dhero .selo .stx em{display:block;font-style:normal;font-weight:800!important;font-size:inherit!important;margin:0}";
  function frases(d) {
    var el = document.querySelectorAll("#d-selos .stx");
    (d.selos || []).forEach(function (x, i) {
      if (!el[i]) return;
      var l = x[2] ? [x[1], x[2]] : QUEBRA[x[1]] || [x[1]];
      el[i].innerHTML = l.map(function (t) { return "<b>" + esc(t) + "</b>"; }).join("");
    });
  }
  /* detalhes técnicos sempre na altura da foto: com muitas linhas, aperta o espaçamento */
  var R = "body.det #d-tec.ap";
  estilo.textContent += [[1, 6, 14, 30], [2, 4, 13, 26], [3, 1, 12, 22]].map(function (n) {
    var c = R + n[0];
    return c + " li," + c + " .chk li," + c + " .med li{padding-top:" + n[1] + "px!important;padding-bottom:" + n[1] + "px!important;font-size:" + n[2] + "px!important}" +
      c + " .med{margin-top:4px!important;padding-top:2px!important}" + c + " .val{margin-top:auto!important;padding:8px 14px!important}" + c + " .val b{font-size:" + n[3] + "px!important}";
  }).join("");
  function caber() {
    var t = document.getElementById("d-tec"), c = document.getElementById("d-car");
    if (!t || !c) return;
    t.classList.remove("ap1", "ap2", "ap3");
    var a = c.getBoundingClientRect(), b = t.getBoundingClientRect();
    if (!a.height || b.left < a.right) return; /* no celular um fica embaixo do outro */
    for (var n = 1; n <= 3 && t.getBoundingClientRect().height > c.getBoundingClientRect().height + 1; n++) {
      t.classList.remove("ap1", "ap2", "ap3"); t.classList.add("ap" + n);
    }
  }
  window.addEventListener("resize", caber);
  window.addEventListener("load", caber);
  function arrumar(slug) {
    var d = DET[slug], box = document.getElementById("d-selos");
    if (d && box) box.classList.toggle("s3", (d.selos || []).length >= 3);
    var arte = document.getElementById("d-lzimg");
    if (d && arte) arte.style.display = d.semArte ? "none" : "";
    if (arte) arte.classList.toggle("lzcel", !!d && String(d.lzimg || "").indexOf(CRM) === 0);
    if (d) frases(d);
    lateral(slug);
    colunas(slug);
    caber();
    pagina(slug);
  }
  /* Vendido no CRM: tarja no card e na foto; o preço some, o quadro continua do mesmo tamanho. */
  var VENDIDOS = {};
  estilo.textContent += ".tarja-vendido{position:absolute;left:0;right:0;top:44%;z-index:3;background:rgba(15,15,18,.82);color:#fff;text-align:center;padding:12px 0 12px .42em;font-weight:700;letter-spacing:.42em;font-size:15px;pointer-events:none}#d-car{position:relative}body.det #d-car .tarja-vendido{font-size:20px;padding-top:16px;padding-bottom:16px}.vendido .price>*,body.det #d-tec .val.vendido em,body.det #d-tec .val.vendido b{visibility:hidden}";
  function vendido(i) { return !!(i && (VENDIDOS[i.slug] || VENDIDOS["c" + i.cod])); }
  function tarja(box, sim) {
    var t = box.querySelector(":scope > .tarja-vendido");
    if (!sim) { if (t) t.remove(); return; }
    if (!t) { t = document.createElement("div"); t.className = "tarja-vendido"; t.textContent = "VENDIDO"; box.appendChild(t); }
  }
  function cards() {
    Array.prototype.forEach.call(document.querySelectorAll("#grid article.card"), function (el) {
      var a = el.querySelector('a[href^="#imovel-"]'), nome = el.querySelector(".fav"), pic = el.querySelector(".pic");
      var i = IMOVEIS.filter(function (x) { return a ? "#imovel-" + x.slug === a.getAttribute("href") : nome && x.nome === nome.getAttribute("data-n"); })[0];
      var sim = vendido(i);
      el.classList.toggle("vendido", sim);
      if (pic) tarja(pic, sim);
    });
  }
  function pagina(slug) {
    var d = DET[slug], car = document.getElementById("d-car");
    if (!d) return;
    var sim = vendido(IMOVEIS.filter(function (x) { return x.slug === slug; })[0] || { slug: slug });
    if (car) tarja(car, sim);
    var v = document.querySelector("#d-tec .val");
    if (v) v.classList.toggle("vendido", sim);
    if (sim) Array.prototype.forEach.call(document.querySelectorAll("#d-texto p"), function (p) { if (p.textContent.indexOf("R$") > -1) p.style.display = "none"; });
  }
  var grade = document.getElementById("grid");
  if (grade && window.MutationObserver) new MutationObserver(cards).observe(grade, { childList: true });

  /* ícones dos quadradinhos novos */
  Object.assign(window.ICO, {
    balcony: '<path d="M6 12V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v7M12 3v9M3 12h18M4 12v9M20 12v9M3 21h18M8 12v9M12 12v9M16 12v9"/>',
    cart: '<path d="M3 4h2l2.4 11h10.200L20 7H6.200"/><circle cx="9" cy="19.500" r="1.500"/><circle cx="17" cy="19.500" r="1.500"/>',
    gym: '<path d="M7 7v10M17 7v10M4 9.500v5M20 9.500v5M7 12h10"/>',
    washer: '<rect x="5" y="3" width="14" height="18" rx="2"/><circle cx="12" cy="14" r="4"/><path d="M8 6.500h.01M11 6.500h.01"/>',
    carwash: '<path d="M5 18v2M19 18v2M4 18v-4.500L6 10h12l2 3.500V18zM7 14.500h.01M17 14.500h.01M8 3v3M12 2v4M16 3v3"/>',
    lift: '<rect x="5" y="3" width="14" height="18" rx="1"/><path d="M12 3v18M7.200 9.500l1.400-2 1.400 2M14 14.500l1.500 2 1.500-2"/>',
    shield: '<path d="M12 3l8 3v6c0 4.5-3.2 7.8-8 9-4.8-1.2-8-4.5-8-9V6z"/><path d="M9 12l2 2 4-4"/>',
    gem: '<path d="M6 4h12l3 5-9 11L3 9zM3 9h18M9 4l-1.500 5L12 20l4.500-11L15 4"/>',
    paw: '<circle cx="6" cy="10" r="1.800"/><circle cx="10" cy="6" r="1.800"/><circle cx="14" cy="6" r="1.800"/><circle cx="18" cy="10" r="1.800"/><path d="M12 11c3 0 5.500 3.500 5.500 6 0 1.500-1 2.500-2.500 2.500-1.200 0-1.900-.6-3-.6s-1.800.6-3 .6c-1.500 0-2.500-1-2.500-2.500 0-2.500 2.500-6 5.500-6z"/>',
    crown: '<path d="M3 8l4.500 4L12 5l4.500 7L21 8l-2 11H5z"/>',
    cal: '<rect x="4" y="5" width="16" height="16" rx="2"/><path d="M4 10h16M8 3v4M16 3v4M9 15.500l2 2 4-4"/>',
    hand: '<path d="M3 11l4-4 5 2 5-2 4 4-4 5M3 11l6 7c1 1 2.500.5 2.800-.5 1 1 2.500.8 3-.2 1 .5 2-.2 2.200-1.300M12 9l-3 3c1 1.500 3 1.200 4.500-.5l3.500 3.500"/>',
    bolt: '<rect x="4" y="5" width="12" height="16" rx="2"/><circle cx="10" cy="15" r="3.500"/><path d="M7 8h.01M19 2l-3 5h4l-3 5"/>' });
  ordenar();
  var abrir = window.openDet;
  window.openDet = function (slug) { var ok = abrir(slug); if (ok) arrumar(slug); return ok; };
  function redesenhar(slug) { if (location.hash === "#imovel-" + slug) { var y = window.scrollY; window.openDet(slug); window.scrollTo(0, y); } }
  redesenhar(location.hash.replace("#imovel-", ""));

  fetch(CRM + "/public/vendidos", { cache: "no-store" })
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (j) {
      if (!j || !j.items) return;
      j.items.forEach(function (v) { if (v.slug) VENDIDOS[v.slug] = 1; if (/^\d+$/.test(v.codigo || "")) VENDIDOS["c" + Number(v.codigo)] = 1; });
      cards();
      redesenhar(location.hash.replace("#imovel-", ""));
    })
    .catch(function () {});

  /* Imóveis adicionados pelo CRM: entram o card e a página, só o que foi publicado. */
  /* título e descrição para a busca dos imóveis que têm página própria */
  var SEO = {"vertex-getulio": ["Apartamento de 2 quartos no Centro, Feira de Santana/BA | Vertex Getúlio", "Apartamento de 2 quartos, com vaga e opção com varanda, no Vertex Getúlio, Centro de Feira de Santana/BA. A partir de 39,13 m², com piscina e academia. Fale com a Apart Imóveis."], "mon-jardin": ["Lotes em condomínio de alto padrão no Papagaio, Feira de Santana/BA | Mon Jardin", "Lotes a partir de 210 m² no Mon Jardin, condomínio fechado de alto padrão próximo à Av. Fraga Maia, Feira de Santana/BA. Financiamento direto com a construtora. Fale com a Apart Imóveis."], "smart-artemia": ["Apartamento de 2 quartos com varanda no SIM, Feira de Santana/BA | Smart Artêmia", "Apartamento de 2 quartos com varanda e vaga no Smart Artêmia, bairro SIM, a cerca de 100 m da Av. Artêmia Pires, Feira de Santana/BA. Piscina, academia e coworking. Fale com a Apart Imóveis."]};
  function novo(it) {
    var c = it.conteudo || {}, slug = it.slug;
    if (!slug || DET[slug] || !lista(c.ordem).map(foto).filter(Boolean).length) return;
    var card = c.card || {}, selo = txt(card.selo) || "Apartamento em condomínio", nome = txt(it.nome) || txt(c.titulo);
    var bairro = txt(card.bairro) || txt(it.bairro), principal = foto(c.ordem.filter(foto)[0]), capa = foto(c.capa) || principal, end = lista(c.end), rua = Array.isArray(c.end) ? c.end : [];
    var quartos = 0; lista(c.linhas).forEach(function (l) { var m = /^(\d+) quartos?/i.exec(l[1] || ""); if (m) quartos = +m[1]; });
    DET[slug] = { nome: nome, bairro: bairro, constr: txt(it.construtora), capa: capa, fatos: [], fotos: [], opcoes: [{ it: [] }], texto: [""], lazer: [], selos: [], local: { img: "", t: [] },
      end: [txt(rua[0]) || nome, txt(rua[1]).indexOf(" - ") > 0 ? rua[1] : (txt(rua[1]) || bairro || "Centro") + " - Bahia", txt(rua[2]) || "Feira de Santana/BA"],
      mapaUrl: "https://maps.google.com/?q=" + encodeURIComponent(nome + ", " + (bairro || "") + ", Feira de Santana - BA") };
    var cod = parseInt(it.codigo, 10) || 0;
    /* aluguel: etiqueta de outra cor; sem nome de condomínio, o card mostra só o código e o bairro */
    var aluguel = selo === "Aluguel", semNome = card.nome === "";
    if (aluguel) DET[slug].aluguel = true;
    var cat = selo === "Alto padrão" ? "Alto padrão" : /via pública|loteamento/i.test(selo) ? (/via/i.test(selo) ? "Via pública" : "Lotes") : "Condomínio";
    IMOVEIS.push({ nome: nome, tag: nome, slug: slug, foto: principal, bairro: bairro, constr: txt(it.construtora), cat: cat, cats: abas(card, cat),
      tipo: /^lote/i.test(selo) ? "Lote" : /^casa/i.test(selo) ? "Casa" : "Apartamento", q: quartos, preco: txt(c.preco), badge: selo, linha: "", cod: cod, semNome: semNome, neg: aluguel ? "ALUGUEL" : "COMPRA" });
    IMOVEIS[IMOVEIS.length - 1].postado = Number(it.postado_em) || 0;
    if (it.vendido) { VENDIDOS[slug] = 1; }
    if (SEO[slug]) { DET[slug].seoT = SEO[slug][0]; DET[slug].seoD = SEO[slug][1]; }
    var fim = {}; for (var k in c) fim[k] = c[k];
    delete fim.end; delete fim.capa; /* já tratados acima */
    aplicar(slug, fim);
  }
  fetch(CRM + "/public/site/imoveis", { cache: "no-store" })
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (j) {
      if (!j || !j.items) return;
      if (typeof VITRINE !== "undefined") VITRINE = lista(j.vitrine);
      if (!j.items.length && !VITRINE.length) return;
      j.items.forEach(novo);
      /* o card também usa o nome curto, o tipo e o bairro escolhidos no CRM */
      ordenar();
      if (typeof render === "function") render();
      redesenhar(location.hash.replace("#imovel-", ""));
    })
    .catch(function () {});

  Object.keys(TIPOS).forEach(function (slug) {
    fetch(CRM + "/public/catalogo/" + slug, { cache: "no-store" })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (j) {
        if (!j || !j.conteudo) return;
        aplicar(slug, j.conteudo);
        var card = j.conteudo.card;
        if (card) IMOVEIS.forEach(function (i) { if (i.slug !== slug) return; if (txt(card.selo)) { i.badge = txt(card.selo); if (i.badge === "Alto padrão") i.cat = "Alto padrão"; if (i.badge === "Aluguel") i.neg = "ALUGUEL"; } i.cats = abas(card, i.cat); if (card.nome === "") i.semNome = true; if (txt(card.nome) && txt(card.nome) !== i.nome) i.tag = txt(card.nome); if (txt(card.bairro)) i.bairro = txt(card.bairro); if (foto((j.conteudo.ordem || [])[0])) i.foto = foto(j.conteudo.ordem[0]); });
        ordenar();
        if (typeof render === "function") render();
        redesenhar(slug);
      })
      .catch(function () {});
  });
})();
