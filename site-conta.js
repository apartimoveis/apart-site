/* Contagem anônima (visitas, imóveis abertos, cliques no WhatsApp) e o telefone/WhatsApp escolhidos no CRM.
   Não guarda nem envia nada sobre quem visita. Se o CRM não responder, o site segue igual. */
(function () {
  "use strict";
  var CRM = window.APART_CRM || "https://crm.apartimoveisimob.com.br";
  var ANTIGO = "75991154780";
  function ja(k) { try { if (sessionStorage.getItem(k)) return true; sessionStorage.setItem(k, "1"); } catch (e) {} return false; }
  function contar(tipo, slug) {
    try { fetch(CRM + "/public/site/evento", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ tipo: tipo, slug: slug || "" }), keepalive: true, mode: "cors" }).catch(function () {}); } catch (e) {}
  }
  function slugAtual(a) {
    var d = a && a.getAttribute && a.getAttribute("data-imovel"); if (d) return d;
    var m = /^#imovel-([a-z0-9-]+)/.exec(location.hash); if (m) return m[1];
    var p = (location.pathname.split("/").pop() || "").replace(/\.html$/, "");
    return window.DET && window.DET[p] ? p : "";
  }
  function imovel() { var s = slugAtual(); if (s && !ja("apart_v_" + s)) contar("imovel", s); }
  if (!ja("apart_v")) contar("visita", "");
  imovel();
  window.addEventListener("hashchange", imovel);
  document.addEventListener("click", function (ev) {
    var a = ev.target.closest ? ev.target.closest('a[href*="wa.me/"]') : null;
    if (a && /wa\.me\/55/.test(a.getAttribute("href"))) contar("whatsapp", slugAtual(a));
  }, true);

  /* telefone e WhatsApp */
  var cfg = null;
  function fmt(d) { return "(" + d.slice(0, 2) + ") " + d.slice(2, d.length - 4) + "-" + d.slice(-4); }
  function trocar() {
    if (!cfg) return;
    /* no site de um corretor, o número da imobiliária só continua no rodapé */
    var raizes = window.APART_CORRETOR ? document.querySelectorAll("footer, #pg-contato") : [document];
    Array.prototype.forEach.call(raizes, function (raiz) {
    var zap = cfg.whatsapp, tel = cfg.telefone;
    if (zap) Array.prototype.forEach.call(raiz.querySelectorAll('a[href*="wa.me/55"]'), function (a) {
      var h = a.getAttribute("href"), n = h.replace(/wa\.me\/55\d+/, "wa.me/55" + zap); if (n !== h) a.setAttribute("href", n);
    });
    if (tel) Array.prototype.forEach.call(raiz.querySelectorAll('a[href^="tel:"]'), function (a) {
      if (a.getAttribute("href") !== "tel:+55" + tel) a.setAttribute("href", "tel:+55" + tel);
      var l = a.getAttribute("aria-label"); if (l && l.indexOf(fmt(ANTIGO)) > -1) a.setAttribute("aria-label", l.replace(fmt(ANTIGO), fmt(tel)));
    });
    if (tel && tel !== ANTIGO) {
      var w = document.createTreeWalker(raiz === document ? document.body : raiz, NodeFilter.SHOW_TEXT), t;
      while ((t = w.nextNode())) if (t.nodeValue.indexOf(fmt(ANTIGO)) > -1) t.nodeValue = t.nodeValue.split(fmt(ANTIGO)).join(fmt(tel));
    }
    });
  }
  fetch(CRM + "/public/site/config", { cache: "no-store" })
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (j) {
      if (j && j.banners) { if (window.apartBanner) window.apartBanner(j.banners, CRM); else window.APART_BAN = [j.banners, CRM]; }
      if (!j || !/^\d{10,11}$/.test(j.whatsapp || "") || !/^\d{10,11}$/.test(j.telefone || "")) return;
      cfg = j; window.APART_EMPRESA = "55" + j.whatsapp; if (!window.APART_CORRETOR) window.APART_NUM = "55" + j.whatsapp; trocar();
      if (window.MutationObserver) new MutationObserver(trocar).observe(document.body, { childList: true, subtree: true });
    })
    .catch(function () {});
})();

/* "Início" e a logo levam para o alto sem deixar "#topo" no endereço. */
(function () {
  "use strict";
  function limpar() { if (location.hash === "#topo" && history.replaceState) history.replaceState(history.state, "", location.pathname + location.search); }
  window.addEventListener("hashchange", function () { setTimeout(limpar, 0); });
  window.addEventListener("load", function () { setTimeout(limpar, 60); });
  document.addEventListener("click", function (ev) { if (ev.target.closest && ev.target.closest('a[href$="#topo"]')) setTimeout(limpar, 60); });
})();

/* Aba que já estava aberta: se algo foi publicado no CRM, o site se atualiza ao voltar para ele ou ao abrir o link de novo. */
(function () {
  "use strict";
  var CRM = window.APART_CRM || "https://crm.apartimoveisimob.com.br";
  var rotas = ["/public/site/imoveis", "/public/site/config", "/public/vendidos", "/public/catalogo/atlanta-ii", "/public/catalogo/life-residence", "/public/catalogo/acqua-venture-america"];
  var base = null, ultima = 0, olhando = false;
  function retrato() {
    return Promise.all(rotas.map(function (r) {
      return fetch(CRM + r, { cache: "no-store" }).then(function (x) { if (x.status === 404) return ""; if (!x.ok) throw new Error(); return x.text(); });
    })).then(function (l) { return l.join("\n"); });
  }
  function preenchendo() {
    return Array.prototype.some.call(document.querySelectorAll("form input:not([type=hidden]), form textarea"), function (c) {
      return c.type !== "checkbox" && c.type !== "radio" && c.value !== c.defaultValue;
    });
  }
  function conferir() {
    if (base === null || olhando || document.visibilityState === "hidden" || Date.now() - ultima < 3000 || preenchendo()) return;
    olhando = true; ultima = Date.now();
    retrato().then(function (novo) { olhando = false; if (novo !== base) location.reload(); }).catch(function () { olhando = false; });
  }
  retrato().then(function (r) { base = r; }).catch(function () {});
  ["focus", "popstate", "hashchange", "pageshow"].forEach(function (e) { window.addEventListener(e, conferir); });
  document.addEventListener("visibilitychange", conferir);
})();
