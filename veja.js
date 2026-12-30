/* "Mais vistos": na página de um imóvel, três outros no lugar da faixa de simulação.
   Primeiro os mais vistos; o que faltar, completa com o mesmo tipo e depois com qualquer outro. Sem o atual e sem vendidos. */
(function () {
  if (typeof IMOVEIS === "undefined") return;
  var CRM = window.APART_CRM || "https://crm.apartimoveisimob.com.br", vistos = [], feito = "";
  var sim = document.getElementById("simulacao");
  if (!sim) return;
  var css = document.createElement("style");
  css.textContent = "#veja{display:none;margin-top:76px;padding-top:0;padding-bottom:64px;scroll-margin-top:110px}body.det.comveja #veja{display:block}body.det.comveja #simulacao{display:none}" +
    "#veja .eyb{margin:0 0 14px!important}#veja .vg{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:22px}" +
    "@media (max-width:900px){#veja .vg{grid-template-columns:1fr}}";
  document.head.appendChild(css);
  var sec = document.createElement("section");
  sec.id = "veja";
  sec.innerHTML = '<div class="wrap"><div class="eyb" role="heading" aria-level="2">Mais vistos</div><div class="vg"></div></div>';
  sim.parentNode.insertBefore(sec, sim);

  function e(v) { return String(v == null ? "" : v).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); }
  function atual() { return location.hash.indexOf("#imovel-") === 0 ? location.hash.slice(8) : ""; }
  function escolher(slug) {
    var vendidos = typeof VENDIDOS === "undefined" ? {} : VENDIDOS;
    var base = IMOVEIS.filter(function (i) { return i.slug && i.slug !== slug && !vendidos[i.slug] && i.neg !== "ALUGUEL"; });
    var eu = IMOVEIS.filter(function (i) { return i.slug === slug; })[0] || {};
    function peso(i) { var v = vistos.indexOf(i.slug); return v >= 0 ? v : vistos.length + (i.tipo === eu.tipo ? 0 : 100); }
    return base.map(function (i, n) { return [peso(i), n, i]; }).sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; }).slice(0, 3).map(function (x) { return x[2]; });
  }
  function cartao(i) {
    var cod = i.cod ? ("00" + i.cod).slice(-3) : "";
    return '<article class="card"><div class="pic"><span class="badge b' + (CATS.indexOf(i.cat) % 3 + 1) + (i.neg === "ALUGUEL" ? " alug" : "") + ((i.badge || i.cat) === "Alto padrão" ? " ap" : "") + '" style="z-index:1">' + e(i.badge || i.cat) + "</span>" +
      (i.foto ? '<img src="' + e(i.foto) + '" alt="' + e(i.nome) + '" loading="lazy" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover">' : "") +
      '<div class="pbot">' + (cod ? '<span class="stt2">' + cod + "</span>" : "") + (i.semNome ? "" : '<span class="stt2">' + e(i.tag || i.nome) + "</span>") +
      (i.bairro ? '<span class="stt2">Bairro ' + e(i.bairro) + "</span>" : "") + '</div></div><div class="cb cb1"><a class="btn red" href="#imovel-' + e(i.slug) + '">Ver mais detalhes</a></div></article>';
  }
  function mostrar() {
    var slug = atual(), lista = slug ? escolher(slug) : [];
    document.body.classList.toggle("comveja", !!lista.length);
    var html = lista.map(cartao).join("");
    if (html !== feito) { feito = html; sec.querySelector(".vg").innerHTML = html; }
  }
  window.addEventListener("hashchange", mostrar);
  /* os imóveis do CRM chegam depois: sempre que a vitrine redesenha, refaz */
  var grade = document.getElementById("grid");
  if (grade && window.MutationObserver) new MutationObserver(mostrar).observe(grade, { childList: true });
  mostrar();
  fetch(CRM + "/public/site/mais-vistos", { cache: "no-store" })
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (j) { if (j && j.slugs) { vistos = j.slugs; mostrar(); } })
    .catch(function () {});
})();
