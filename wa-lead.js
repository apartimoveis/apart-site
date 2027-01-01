/* Captura de contato nos botões de WhatsApp do site.
   No computador, o clique em WhatsApp abre a janela "Fale com a gente" (nome, telefone, e-mail) e envia o contato ao CRM
   com origem "site" e o imóvel da página.
   Computador: só envia ao CRM, e um corretor chama a pessoa (o WhatsApp Web pediria QR Code).
   Celular: os botões abrem o WhatsApp direto, com a mensagem pronta; o contato entra no CRM quando a pessoa envia. */
(function () {
  var CRM = "https://crm.apartimoveisimob.com.br/public/leads";
  var NUM = "5575991154780";
  var CODIGOS = { "atlanta-ii": "001", "life-residence": "002", "acqua-venture-america": "003" };
  var NOMES = { "atlanta-ii": "Atlanta II", "life-residence": "Life Residence", "acqua-venture-america": "Acqua Venture América" };
  var KEY = "apart_lead";

  function ls(k, v) { try { if (v === undefined) return sessionStorage.getItem(k); sessionStorage.setItem(k, v); } catch (e) {} return null; }
  function desktop() { return window.innerWidth >= 900 && window.matchMedia && matchMedia("(hover:hover) and (pointer:fine)").matches; }
  /* texto que vai para o CRM: só o nome do empreendimento; imóvel de via pública quando a página avisa (data-tipo="via-publica") */
  /* nome do imóvel: os três fixos ou o que veio publicado pelo CRM */
  function nomeDe(slug) {
    if (NOMES[slug]) return NOMES[slug];
    try { if (slug && typeof DET !== "undefined" && DET[slug]) return DET[slug].nome || ""; } catch (e) {}
    return "";
  }
  /* guarda o último imóvel aberto: quem vai até o Contato e preenche continua ligado a ele */
  function lembrar() { var m = /^#imovel-([a-z0-9-]+)/.exec(location.hash); if (m) ls("apart_imovel", m[1]); }
  window.addEventListener("hashchange", lembrar); lembrar();
  function nomeCrm(slug) {
    if (nomeDe(slug)) return nomeDe(slug);
    var t = (document.body && document.body.getAttribute("data-tipo")) || "";
    return t === "via-publica" ? "imóvel de via pública" : "";
  }
  function rot(slug) { return nomeDe(slug) ? nomeDe(slug) + (CODIGOS[slug] ? " (código " + CODIGOS[slug] + ")" : "") : ""; }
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
    v = soDigitos(v);
    if (v.length > 11 && v.slice(0, 2) === "55") v = v.slice(2);
    v = v.slice(0, 11);
    if (v.length > 6) return "(" + v.slice(0, 2) + ") " + v.slice(2, v.length > 10 ? 7 : 6) + "-" + v.slice(v.length > 10 ? 7 : 6);
    if (v.length > 2) return "(" + v.slice(0, 2) + ") " + v.slice(2);
    return v;
  }

  /* envia o contato ao CRM sem atrasar o WhatsApp */
  function enviar(d) {
    try {
      var slug = d.imovel || ls("apart_imovel") || "", nome = nomeDe(slug), msg = d.message || "";
      if (nome && msg.indexOf("Imóvel: ") < 0) msg = /^Fez a simulação/.test(msg) ? msg.slice(0, 420) + "; Imóvel: " + nome + "." : (msg.slice(0, 420) + " Imóvel: " + nome + ".").trim();
      var corpo = JSON.stringify({
        name: d.name, phone: d.phone, email: d.email || undefined, message: msg || undefined,
        source: "site", imovel: slug || undefined, ref: d.empresa ? undefined : d.ref || ref() || undefined, website: d.website || ""
      });
      fetch(CRM, { method: "POST", headers: { "content-type": "application/json" }, body: corpo, keepalive: true, mode: "cors" }).catch(function () {});
    } catch (e) {}
  }
  window.apartDesktop = desktop;
  window.apartLead = function (d) {
    if (!d || !d.name || soDigitos(d.phone).length < 10) return;
    enviar({ name: d.name, phone: soDigitos(d.phone), email: d.email, message: d.message, imovel: d.imovel || slugAtual(), ref: d.ref, empresa: d.empresa });
  };

  window.apartThanks = function (tipo) {
    if (document.getElementById("apart-thanks")) return;
    var st = document.createElement("style"); st.id = "apart-thanks-css";
    st.textContent = "#apart-thanks{position:fixed;inset:0;z-index:100000;background:rgba(20,17,17,.68);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:22px;padding:24px 16px;font-family:'DM Sans',system-ui,sans-serif;animation:apt-f .2s ease}" +
      "#apart-thanks .at-c{width:100%;max-width:460px;background:#fff;color:#141111;border-radius:16px;position:relative;padding:66px 32px 44px;text-align:center;box-shadow:0 24px 60px rgba(0,0,0,.35);animation:apt-u .25s ease}" +
      "#apart-thanks .at-ok{position:absolute;left:50%;top:-58px;transform:translateX(-50%);width:104px;height:104px;z-index:0;pointer-events:none}" +
      "#apart-thanks .at-ok svg{width:104px;height:104px;display:block;overflow:visible;fill:none;stroke-linecap:round;stroke-linejoin:round;filter:drop-shadow(0 6px 10px rgba(0,0,0,.28))}#apart-thanks .at-ok .w{stroke:#fff;stroke-width:9}#apart-thanks .at-ok .r{stroke:#C1272D;stroke-width:5}" +
      "#apart-thanks h2{position:relative;z-index:1;font-family:'Archivo',system-ui,sans-serif;font-weight:900;font-size:46px;line-height:.98;letter-spacing:-.045em;margin:0 0 18px;color:#141111}" +
      "#apart-thanks p{margin:0;font-size:17px;line-height:1.3;color:#5E5757}" +
      "#apart-thanks .at-v{color:#fff;font-weight:700;font-size:16px;text-decoration:underline;text-underline-offset:4px;padding:10px 14px;border-radius:8px}" +
      "#apart-thanks .at-c:focus{outline:0}#apart-thanks .at-v:focus-visible{outline:3px solid #fff;outline-offset:2px}" +
      "@keyframes apt-f{from{opacity:0}to{opacity:1}}@keyframes apt-u{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}" +
      "@media (prefers-color-scheme:dark){#apart-thanks .at-c{background:#1E1A1A;color:#F6F2F2}#apart-thanks .at-ok .w{stroke:#1E1A1A}#apart-thanks h2{color:#F6F2F2}#apart-thanks p{color:#B5ACAC}}" +
      "@media (max-width:480px){#apart-thanks h2{font-size:38px}#apart-thanks p{font-size:16px}}" +
      "@media (prefers-reduced-motion:reduce){#apart-thanks,#apart-thanks .at-c{animation:none}}";
    document.head.appendChild(st);
    var o = document.createElement("div"); o.id = "apart-thanks"; o.setAttribute("role", "dialog"); o.setAttribute("aria-modal", "true"); o.setAttribute("aria-labelledby", "at-t");
    var msg = tipo === "simulacao" ? "Em breve um corretor entra em contato<br>com o resultado da sua simulação." : "Em breve um corretor da nossa equipe<br>entra em contato com você.";
    o.innerHTML = '<div class="at-c" tabindex="-1"><div class="at-ok" aria-hidden="true"><svg viewBox="0 0 24 24"><path class="w" d="M4 12.5l5.5 5.5L20 6.5"/><path class="r" d="M4 12.5l5.5 5.5L20 6.5"/></svg></div><h2 id="at-t">Recebemos<br>seus dados!</h2><p></p></div><a class="at-v" href="/">\u2190 Voltar para o site</a>';
    o.querySelector("p").innerHTML = msg;
    document.body.appendChild(o);
    o.querySelector(".at-c").focus();
    o.addEventListener("click", function (ev) { if (ev.target === o) window.location.href = "/"; });
    document.addEventListener("keydown", function (ev) { if (ev.key === "Escape") window.location.href = "/"; });
  };

  /* mensagem de quem clica num imóvel; avulso, aluguel e de corretor vão pelo código */
  function msgImovel(slug) {
    var cod = slug && (window.APART_COD || {})[slug], nm = slug && nomeDe(slug);
    if (!cod && !nm) return "";
    return "🟢 Olá, vi seu anúncio do " + (cod ? "imóvel cód. " + cod : nm) + " no site! Gostaria de saber mais informações.";
  }

  function urlWA(href, nome, slug) {
    var t = "";
    try { t = new URL(href).searchParams.get("text") || ""; } catch (e) {}
    var mi = /simula/i.test(t) ? "" : msgImovel(slug);
    if (mi) t = mi;
    if (!t) t = "Olá! Vim pelo site da Apart Imóveis.";
    if (nome) t += " Meu nome é " + nome + ".";
    return "https://wa.me/" + (window.APART_NUM || NUM) + "?text=" + encodeURIComponent(t);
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
    ".wal-ov{flex-direction:column;gap:10px;background:rgba(20,17,17,.68)}" +
    ".wal-tt{width:min(410px,100%);margin:0;color:#fff;font-family:var(--f-b,'DM Sans',system-ui,sans-serif);font-weight:800;font-size:14px;line-height:1.2;letter-spacing:.16em;text-transform:uppercase;text-align:left}" +
    ".wal-box{width:min(410px,100%);padding:22px 22px 20px;border-radius:20px;border:1px solid #e4dfdf;background:linear-gradient(135deg,#fff 0%,#f7f5f5 100%)}" +
    ".wal-ct{display:flex;align-items:center;gap:10px;font-size:16px;line-height:1.3;margin:0 0 7px;padding-right:36px;color:#141111}.wal-ct svg{width:22px;height:22px;flex:none}.wal-ct.w{color:#C1272D}" +
    ".wal-box label{font-size:14px;font-weight:700;margin:11px 0 4px}.wal-box input{height:42px;border-color:#e4dfdf}" +
    ".wal-act{margin-top:16px}.wal-go,.wal-go.wal-red{background:#1FA855}.wal-go:hover,.wal-go.wal-red:hover{background:#198c47}" +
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
      '<h2 class="wal-tt" id="wal-t">' + tit + '</h2>' +
      '<div class="wal-box" role="dialog" aria-modal="true" aria-labelledby="wal-t">' +
      '<button type="button" class="wal-x" aria-label="Fechar">×</button>' +
      '<div class="wal-ct w"><svg viewBox="0 0 24 24" fill="#1FA855" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2c-1.5 0-3-.4-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.200zm4.5-6.1c-.2-.1-1.500-.7-1.700-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.200-.3.200-.5.100a6.700 6.700 0 0 1-3.300-2.900c-.2-.4.200-.4.700-1.300.1-.2 0-.3 0-.5l-.8-1.800c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.300 3 3 0 0 0-.9 2.200c0 1.300.9 2.500 1 2.700.1.200 1.800 2.800 4.400 3.900 1.600.7 2.200.7 3 .6.500-.1 1.500-.6 1.700-1.200.2-.6.200-1.100.2-1.200-.1-.1-.3-.2-.5-.3z"/></svg><span>(75) 99115-4780</span></div>' +
      '<div class="wal-ct"><svg viewBox="0 0 24 24" fill="none" stroke="#6b6666" stroke-width="1.8" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h8"/></svg><span>apartimoveisimob@gmail.com</span></div>' +
      '<form novalidate>' +
      '<label for="wal-n">Nome</label><input id="wal-n" name="name" autocomplete="name" maxlength="120" placeholder="Seu nome">' +
      '<label for="wal-t2">Telefone</label><input id="wal-t2" name="phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="(75) 99999-9999">' +
      '<label for="wal-e">E-mail (opcional)</label><input id="wal-e" name="email" type="email" autocomplete="email" maxlength="200" placeholder="Seu e-mail">' +
      '<input class="hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">' +
      '<div class="wal-err" id="wal-err" role="alert"></div>' +
      '<div class="wal-act">' + '<button type="submit" class="wal-go">Enviar</button>' + '</div>' +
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
      n.classList.remove("bad"); t.classList.remove("bad"); e.classList.remove("bad"); er.textContent = "";
      var nm = n.value.trim(), ph = soDigitos(t.value);
      if (nm.length < 2) { n.classList.add("bad"); er.textContent = "Informe seu nome."; n.focus(); return null; }
      if (ph.length < 10 || ph.length > 11) { t.classList.add("bad"); er.textContent = "Informe um telefone com DDD."; t.focus(); return null; }
      if (e.value.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e.value.trim())) { e.classList.add("bad"); er.textContent = "Informe um e-mail válido."; e.focus(); return null; }
      return { name: nm, phone: ph, email: e.value.trim() || undefined };
    }
    function concluir(modo) {
      var d = validar(); if (!d) return;
      d.imovel = slug; d.website = f.querySelector(".hp").value;
      var im = nomeCrm(slug) ? " Imóvel: " + nomeCrm(slug) + "." : "";
      d.message = (modo === "call" ? "Pediu para um corretor chamar (formulário do site)." : "Pediu atendimento pelo WhatsApp do site.") + im;
      ls(KEY, JSON.stringify({ name: d.name, phone: d.phone, email: d.email }));
      ls("apart_last", slug); enviar(d);
      if (modo === "wa") { window.open(urlWA(href, d.name, slug), "_blank", "noopener"); fechar(); return; }
      fechar(); window.apartThanks("contato");
    }
    f.addEventListener("submit", function (ev) { ev.preventDefault(); concluir(dk ? "call" : "wa"); });
    setTimeout(function () { (n.value ? (t.value ? e : t) : n).focus(); }, 30);
  }

  document.addEventListener("click", function (ev) {
    if (ev.defaultPrevented || ev.button || ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey) return;
    var a = ev.target.closest ? ev.target.closest('a[href*="wa.me/55"], a[href^="tel:"]') : null;
    if (!a) return;
    if (window.APART_CORRETOR && a.closest("footer, #pg-contato")) return;   /* contato da imobiliária: abre direto */
    if (/^tel:/i.test(a.getAttribute("href") || "") && !desktop()) return;   /* no celular o número continua ligando */
    var slug = slugAtual(a);
    if (!desktop()) {   /* celular: o próprio link abre o WhatsApp, com a mensagem pronta e sem formulário */
      var u = new URL(a.href), txt = u.searchParams.get("text") || "Olá! Vim pelo site da Apart Imóveis.";
      if (!/simula/i.test(txt)) txt = msgImovel(slug) || txt;
      a.href = u.origin + u.pathname + "?text=" + encodeURIComponent(txt);
      ev.stopPropagation();
      return;
    }
    ev.preventDefault(); ev.stopPropagation();
    if (window.apartKaleoContato) window.apartKaleoContato(nomeCrm(slug));   /* Kaleo ligado */
    else abrir(a.href, slug);
  }, true);
})();
