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
  function txt(v) { return typeof v === "string" && v.trim() ? v.trim() : ""; }
  function lista(v) { return Array.isArray(v) ? v.filter(Boolean) : []; }
  function foto(id) { return Number(id) > 0 ? CRM + "/public/catalogo/foto/" + Number(id) : ""; }

  function aplicar(slug, c) {
    var d = DET[slug]; if (!d || !c) return;
    if (Array.isArray(c.selos)) d.selos = c.selos.filter(function (x) { return x && x[1]; }).slice(0, 6);
    if (Array.isArray(c.linhas)) d.linhasCrm = c.linhas.filter(function (x) { return x && txt(x[1]); });
    if (lista(c.lazer).length) { d.lazer = lista(c.lazer); d.lzCols = false; }
    if (txt(c.preco)) {
      d.valor = ["A partir de", txt(c.preco)];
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
    d.fotos = d.fotosSite.concat(lista(c.galeria).filter(foto).map(function (id) { return [foto(id), d.nome]; }));
  }

  /* lateral: desenha as linhas na ordem em que foram escritas no CRM, mantendo o quadro do preço */
  function lateral(slug) {
    var d = DET[slug], box = document.getElementById("d-tec");
    if (!d || !d.linhasCrm || !box) return;
    var preco = box.querySelector(".val"), html = "", grupo = "";
    d.linhasCrm.forEach(function (l) {
      var tipo = ICONES[l[0]] ? "med" : "chk";
      if (tipo !== grupo) { html += (grupo ? "</ul>" : "") + '<ul class="' + tipo + '">'; grupo = tipo; }
      html += "<li>" + (tipo === "med" ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICONES[l[0]] + "</svg>" : "") + esc(l[1]) + "</li>";
    });
    box.innerHTML = html + (grupo ? "</ul>" : "");
    if (preco) box.appendChild(preco);
    document.getElementById("d-tecw").style.display = "";
  }

  /* Quadradinhos: sempre na mesma ordem. Três em cima; os que passarem descem da direita para a esquerda. */
  var ORDEM = ["Subsídio de", "Escritura gratuita", "Entrada parcelada no boleto", "Entrada parcelada", "Lazer", "Localização", "Use seu FGTS", "Minha Casa Minha Vida", "ITBI e registro grátis", "Pronto para morar", "Lançamento"];
  function posto(x) { var i = ORDEM.indexOf(x[1]); return i < 0 ? ORDEM.length : i; }
  function ordenar() { Object.keys(DET).forEach(function (k) { if (DET[k].selos) DET[k].selos.sort(function (a, b) { return posto(a) - posto(b); }); }); }
  var estilo = document.createElement("style");
  estilo.textContent = "@media(min-width:561px){body.det .dhero .selos.s3 .selo:nth-child(4){grid-column:3;grid-row:2}body.det .dhero .selos.s3 .selo:nth-child(5){grid-column:2;grid-row:2}body.det .dhero .selos.s3 .selo:nth-child(6){grid-column:1;grid-row:2}}" +
    "@media(max-width:560px){body.det .dhero .selos .selo:last-child:nth-child(odd){grid-column:2}}";
  document.head.appendChild(estilo);
  function arrumar(slug) {
    var d = DET[slug], box = document.getElementById("d-selos");
    if (d && box) box.classList.toggle("s3", (d.selos || []).length >= 3);
    var arte = document.getElementById("d-lzimg");
    if (d && arte) arte.style.display = d.semArte ? "none" : "";
    lateral(slug);
  }
  ordenar();
  var abrir = window.openDet;
  window.openDet = function (slug) { var ok = abrir(slug); if (ok) arrumar(slug); return ok; };
  function redesenhar(slug) { if (location.hash === "#imovel-" + slug) { var y = window.scrollY; window.openDet(slug); window.scrollTo(0, y); } }
  redesenhar(location.hash.replace("#imovel-", ""));

  Object.keys(TIPOS).forEach(function (slug) {
    fetch(CRM + "/public/catalogo/" + slug, { cache: "no-store" })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (j) {
        if (!j || !j.conteudo) return;
        aplicar(slug, j.conteudo);
        ordenar();
        if (typeof render === "function") render();
        redesenhar(slug);
      })
      .catch(function () {});
  });
})();
