/* Site do corretor. Quem entra por um link (?c=codigo) fica 30 dias com aquele corretor neste aparelho.
   Se o corretor ativou o site dele no CRM: os telefones e WhatsApps viram o dele (menos o Contato e o rodapé, que seguem da imobiliária) e o menu fica com Início, Imóveis e Contato. */
(function () {
  "use strict";
  var EMPRESA = "footer, #pg-contato"; /* partes que continuam da imobiliária */
  var CRM = window.APART_CRM || "https://crm.apartimoveisimob.com.br", K = "apart_corretor", DIAS = 30, d = null;
  function ler() { try { return JSON.parse(localStorage.getItem(K) || "null"); } catch (e) { return null; } }
  function grava(v) { try { v ? localStorage.setItem(K, JSON.stringify(v)) : localStorage.removeItem(K); } catch (e) {} }
  var q = "";
  try { var p = new URLSearchParams(location.search); q = String(p.get("c") || p.get("ref") || "").toLowerCase(); } catch (e) {}
  d = ler();
  if (d && !(Date.now() - d.t < DIAS * 864e5)) { d = null; grava(null); try { sessionStorage.removeItem("apart_ref"); } catch (e) {} }
  if (/^[a-z0-9]{3,20}$/.test(q)) { d = { c: q, t: Date.now(), zap: d && d.c === q ? d.zap : "" }; grava(d); }
  if (!d) return;
  try { sessionStorage.setItem("apart_ref", d.c); } catch (e) {}
  window.APART_REF = d.c;

  function fmt(n) { return "(" + n.slice(0, 2) + ") " + n.slice(2, n.length - 4) + "-" + n.slice(-4); }
  var obs = null, NUMERO = /\(75\) ?9\d{4}-(?!9999)\d{4}/g;
  function trocar() {
    var n = window.APART_CORRETOR; if (!n || !document.body) return;
    Array.prototype.forEach.call(document.querySelectorAll('a[href*="wa.me/"]'), function (a) {
      if (a.closest(EMPRESA)) return;
      var h = a.getAttribute("href"), v = h.replace(/wa\.me\/\d+/, "wa.me/55" + n); if (v !== h) a.setAttribute("href", v);
    });
    Array.prototype.forEach.call(document.querySelectorAll('a[href^="tel:"]'), function (a) {
      if (a.closest(EMPRESA)) return;
      if (a.getAttribute("href") !== "tel:+55" + n) a.setAttribute("href", "tel:+55" + n);
      var l = a.getAttribute("aria-label"); if (l) { var v = l.replace(NUMERO, fmt(n)); if (v !== l) a.setAttribute("aria-label", v); }
    });
    var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), t;
    while ((t = w.nextNode())) { var pai = t.parentNode; if (pai && (/^(SCRIPT|STYLE|TEXTAREA)$/.test(pai.nodeName) || (pai.closest && pai.closest(EMPRESA)))) continue; var v = t.nodeValue.replace(NUMERO, fmt(n)); if (v !== t.nodeValue) t.nodeValue = v; }
  }
  function ligar(n) {
    window.APART_CORRETOR = n; window.APART_NUM = "55" + n;
    if (!document.getElementById("corretor-css")) {
      var s = document.createElement("style"); s.id = "corretor-css";
      s.textContent = 'header.nav nav a[href$="#simular"],header.nav nav a[href$="#sobre"]{display:none!important}header.nav nav li:has(a[href$="#simular"]),header.nav nav li:has(a[href$="#sobre"]){display:none}';
      document.head.appendChild(s);
    }
    var vai = function () { trocar(); if (!obs && window.MutationObserver) { obs = new MutationObserver(trocar); obs.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["href"] }); } };
    if (document.body && document.readyState !== "loading") vai(); else document.addEventListener("DOMContentLoaded", vai);
  }
  if (/^\d{10,11}$/.test(d.zap || "")) ligar(d.zap);
  fetch(CRM + "/public/ref/" + d.c, { cache: "no-store" })
    .then(function (r) { return r.ok ? r.json() : r.status === 404 ? {} : null; })
    .then(function (j) {
      if (!j) return;
      var n = /^\d{10,11}$/.test(j.whatsapp || "") ? j.whatsapp : "";
      var antes = d.zap || ""; d.zap = n; grava(d);
      if (n) ligar(n); else if (antes) location.reload();
    })
    .catch(function () {});
})();
