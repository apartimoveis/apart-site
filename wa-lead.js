/* Captura de contato nos botões de WhatsApp do site.
   Qualquer clique em WhatsApp abre a janela "Fale com a gente" (nome, telefone, e-mail) e envia o contato ao CRM
   com origem "site" e o imóvel da página.
   Computador: só envia ao CRM, e um corretor chama a pessoa (o WhatsApp Web pediria QR Code).
   Celular: envia ao CRM e em seguida abre o WhatsApp. */
(function () {
  var CRM = "https://crm.apartimoveisimob.com.br/public/leads";
  var NUM = "5575991154780";
  var NOMES = { "atlanta-ii": "Atlanta II", "life-residence": "Life Residence", "acqua-venture-america": "Acqua Venture América" };
  var KEY = "apart_lead";

  function ls(k, v) { try { if (v === undefined) return sessionStorage.getItem(k); sessionStorage.setItem(k, v); } catch (e) {} return null; }
  function desktop() { return window.innerWidth >= 900 && window.matchMedia && matchMedia("(hover:hover) and (pointer:fine)").matches; }
  function slugAtual(a) {
    var d = a && a.getAttribute && a.getAttribute("data-imovel"); if (d) return d;
    var m = /^#imovel-([a-z0-9-]+)/.exec(location.hash); if (m) return m[1];
    var p = (location.pathname.split("/").pop() || "").replace(/\.html$/, "");
    return NOMES[p] ? p : "";
  }
  function ref() {
    try { var q = new URLSearchParams(location.search), r = q.get("c") || q.get("ref"); if (r) ls("apart_ref", r); } catch (e) {}
    return ls("apart_ref") || "";
  }
  function soDigitos(s) { return String(s || "").replace(/\D/g, ""); }
  function mascara(v) {
    v = soDigitos(v).slice(0, 11);
    if (v.length > 6) return "(" + v.slice(0, 2) + ") " + v.slice(2, v.length > 10 ? 7 : 6) + "-" + v.slice(v.length > 10 ? 7 : 6);
    if (v.length > 2) return "(" + v.slice(0, 2) + ") " + v.slice(2);
    return v;
  }

  /* envia o contato ao CRM sem atrasar o WhatsApp */
  function enviar(d) {
    try {
      var corpo = JSON.stringify({
        name: d.name, phone: d.phone, email: d.email || undefined, message: d.message || undefined,
        source: "site", imovel: d.imovel || undefined, ref: d.ref || ref() || undefined, website: d.website || ""
      });
      fetch(CRM, { method: "POST", headers: { "content-type": "application/json" }, body: corpo, keepalive: true, mode: "cors" }).catch(function () {});
    } catch (e) {}
  }
  window.apartLead = function (d) {
    if (!d || !d.name || soDigitos(d.phone).length < 10) return;
    enviar({ name: d.name, phone: soDigitos(d.phone), email: d.email, message: d.message, imovel: d.imovel || slugAtual(), ref: d.ref });
  };

  function urlWA(href, nome, slug) {
    var t = "";
    try { t = new URL(href).searchParams.get("text") || ""; } catch (e) {}
    if (!t) t = "Olá! Vim pelo site da Apart Imóveis." + (slug && NOMES[slug] ? " Tenho interesse no " + NOMES[slug] + "." : "");
    if (nome) t += " Meu nome é " + nome + ".";
    return "https://wa.me/" + NUM + "?text=" + encodeURIComponent(t);
  }

  var css = "" +
    ".wal-ov{position:fixed;inset:0;z-index:2147483000;background:rgba(15,15,20,.55);display:flex;align-items:center;justify-content:center;padding:24px;font-family:var(--f-b,system-ui,sans-serif)}" +
    ".wal-box{background:#fff;color:#1c1d22;width:min(460px,100%);border-radius:14px;padding:28px 28px 24px;box-shadow:0 24px 70px rgba(0,0,0,.35);position:relative}" +
    ".wal-x{position:absolute;top:14px;right:14px;width:34px;height:34px;border:0;border-radius:8px;background:#f1f1f5;color:#444;font-size:20px;line-height:1;cursor:pointer}" +
    ".wal-box h2{margin:0 36px 8px 0;font-family:var(--f-d,inherit);font-size:22px;line-height:1.2;font-weight:800}" +
    ".wal-box p.s{margin:0 0 18px;font-size:15px;line-height:1.45;color:#5b5e68}" +
    ".wal-box label{display:block;font-size:13px;font-weight:600;margin:12px 0 5px}" +
    ".wal-box input{display:block;width:100%;box-sizing:border-box;height:46px;border:1px solid #d3d5dc;border-radius:8px;padding:0 12px;font-size:16px;font-family:inherit;color:#1c1d22;background:#fff}" +
    ".wal-box input:focus{outline:2px solid #d3202a33;border-color:#d3202a}" +
    ".wal-box input.bad{border-color:#d3202a;background:#fff6f6}" +
    ".wal-box .hp{position:absolute;left:-9999px;width:1px;height:1px;opacity:0}" +
    ".wal-act{display:flex;flex-direction:column;gap:10px;margin-top:20px}" +
    ".wal-go,.wal-alt{display:flex;align-items:center;justify-content:center;gap:10px;height:50px;border-radius:8px;border:0;font-size:16px;font-weight:700;font-family:inherit;cursor:pointer}" +
    ".wal-go{background:#1FA855;color:#fff}.wal-go:hover{background:#198c47}" +
    ".wal-go.wal-red{background:#d3202a}.wal-go.wal-red:hover{background:#b81b24}" +
    ".wal-err{margin-top:10px;font-size:13px;color:#d3202a}.wal-err:empty{display:none}" +
    ".wal-ok{text-align:center;padding:10px 0 4px}.wal-ok b{display:block;font-family:var(--f-d,inherit);font-size:22px;margin-bottom:8px}.wal-ok span{font-size:15px;color:#5b5e68;line-height:1.5}";

  function injetaCss() {
    if (document.getElementById("wal-css")) return;
    var s = document.createElement("style"); s.id = "wal-css"; s.textContent = css; document.head.appendChild(s);
  }

  function abrir(href, slug) {
    injetaCss();
    var antes = document.activeElement;
    var ov = document.createElement("div"); ov.className = "wal-ov";
    var dk = desktop(), tit = "Fale com a gente";
    ov.innerHTML =
      '<div class="wal-box" role="dialog" aria-modal="true" aria-labelledby="wal-t">' +
      '<button type="button" class="wal-x" aria-label="Fechar">×</button>' +
      '<h2 id="wal-t">' + tit + '</h2>' +
      '<form novalidate>' +
      '<label for="wal-n">Nome</label><input id="wal-n" name="name" autocomplete="name" maxlength="120">' +
      '<label for="wal-t2">Telefone com DDD</label><input id="wal-t2" name="phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="(75) 99999-9999">' +
      '<label for="wal-e">E-mail <span style="font-weight:400;color:#8a8d96">(opcional)</span></label><input id="wal-e" name="email" type="email" autocomplete="email" maxlength="200">' +
      '<input class="hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">' +
      '<div class="wal-err" id="wal-err" role="alert"></div>' +
      '<div class="wal-act">' + (dk ? '<button type="submit" class="wal-go wal-red">Enviar</button>' : '<button type="submit" class="wal-go">Enviar</button>') + '</div>' +
      '</form></div>';
    document.body.appendChild(ov);
    var box = ov.querySelector(".wal-box"), f = ov.querySelector("form"), n = ov.querySelector("#wal-n"), t = ov.querySelector("#wal-t2"), e = ov.querySelector("#wal-e"), er = ov.querySelector("#wal-err");
    var salvo = {}; try { salvo = JSON.parse(ls(KEY) || "{}"); } catch (x) {}
    if (salvo.name) n.value = salvo.name; if (salvo.phone) t.value = mascara(salvo.phone); if (salvo.email) e.value = salvo.email;
    t.addEventListener("input", function () { t.value = mascara(t.value); });
    function fechar() { document.removeEventListener("keydown", tecla, true); ov.remove(); if (antes && antes.focus) antes.focus(); }
    function tecla(ev) {
      if (ev.key === "Escape") { ev.stopPropagation(); fechar(); }
      if (ev.key === "Tab") {
        var el = box.querySelectorAll("button,input:not(.hp)"), a = el[0], z = el[el.length - 1];
        if (ev.shiftKey && document.activeElement === a) { ev.preventDefault(); z.focus(); }
        else if (!ev.shiftKey && document.activeElement === z) { ev.preventDefault(); a.focus(); }
      }
    }
    document.addEventListener("keydown", tecla, true);
    ov.addEventListener("mousedown", function (ev) { if (ev.target === ov) fechar(); });
    box.querySelector(".wal-x").onclick = fechar;
    function validar() {
      n.classList.remove("bad"); t.classList.remove("bad"); er.textContent = "";
      var nm = n.value.trim(), ph = soDigitos(t.value);
      if (nm.length < 2) { n.classList.add("bad"); er.textContent = "Informe seu nome."; n.focus(); return null; }
      if (ph.length < 10 || ph.length > 11) { t.classList.add("bad"); er.textContent = "Informe um telefone com DDD."; t.focus(); return null; }
      return { name: nm, phone: ph, email: e.value.trim() };
    }
    function concluir(modo) {
      var d = validar(); if (!d) return;
      d.imovel = slug; d.website = f.querySelector(".hp").value;
      var im = slug && NOMES[slug] ? " Imóvel: " + NOMES[slug] + "." : "";
      d.message = (modo === "call" ? "Pediu para um corretor chamar (formulário do site)." : "Pediu atendimento pelo WhatsApp do site.") + im;
      ls(KEY, JSON.stringify({ name: d.name, phone: d.phone, email: d.email }));
      ls("apart_last", slug); enviar(d);
      if (modo === "wa") { window.open(urlWA(href, d.name, slug), "_blank", "noopener"); fechar(); return; }
      box.innerHTML = '<button type="button" class="wal-x" aria-label="Fechar">×</button><div class="wal-ok"><b>Recebemos seus dados</b><span>Em breve um corretor entra em contato.</span></div>';
      box.querySelector(".wal-x").onclick = fechar; setTimeout(fechar, 4500);
    }
    f.addEventListener("submit", function (ev) { ev.preventDefault(); concluir(dk ? "call" : "wa"); });
    setTimeout(function () { (n.value ? (t.value ? e : t) : n).focus(); }, 30);
  }

  document.addEventListener("click", function (ev) {
    if (ev.defaultPrevented || ev.button || ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey) return;
    var a = ev.target.closest ? ev.target.closest('a[href*="wa.me/' + NUM + '"]') : null;
    if (!a) return;
    ev.preventDefault(); ev.stopPropagation();
    var slug = slugAtual(a), salvo = null;
    try { salvo = JSON.parse(ls(KEY) || "null"); } catch (x) {}
    if (salvo && salvo.name && salvo.phone && !desktop()) {   /* celular, dados já deixados nesta visita: vai direto ao WhatsApp */
      if ((ls("apart_last") || "") !== slug) { ls("apart_last", slug); enviar({ name: salvo.name, phone: salvo.phone, email: salvo.email, imovel: slug, message: "Pediu atendimento pelo WhatsApp do site." + (NOMES[slug] ? " Imóvel: " + NOMES[slug] + "." : "") }); }
      window.open(urlWA(a.href, salvo.name, slug), "_blank", "noopener");
      return;
    }
    abrir(a.href, slug);
  }, true);

  /* No computador o botão não abre conversa, abre o formulário: o texto diz isso */
  var ROTULO = "Fale com a gente";
  function renomear() {
    if (!desktop()) return;
    var ls2 = document.querySelectorAll('a[href*="wa.me/' + NUM + '"]');
    for (var i = 0; i < ls2.length; i++) {
      var a = ls2[i], w = document.createTreeWalker(a, NodeFilter.SHOW_TEXT, null), n;
      while ((n = w.nextNode())) { if (n.nodeValue.trim().toLowerCase() === "whatsapp") n.nodeValue = n.nodeValue.replace(/whatsapp/i, ROTULO); }
      var al = a.getAttribute("aria-label");
      if (al && /^(falar no )?whatsapp$/i.test(al.trim()) && a.textContent.trim()) a.setAttribute("aria-label", ROTULO);
    }
  }
  var agenda = 0;
  function quando() { clearTimeout(agenda); agenda = setTimeout(renomear, 60); }
  document.addEventListener("DOMContentLoaded", function () { renomear(); try { new MutationObserver(quando).observe(document.body, { childList: true, subtree: true, characterData: false }); } catch (e) {} });
  if (document.readyState !== "loading") { renomear(); try { new MutationObserver(quando).observe(document.body, { childList: true, subtree: true }); } catch (e) {} }
})();
