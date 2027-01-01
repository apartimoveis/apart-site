/* Bate-papo do Kaleo no site. O botão flutuante de baixo abre a conversa com o Kaleo.
   O CRM diz se o canal está ligado (aba Kaleo IA). Desligado ou sem resposta, fica o botão do WhatsApp de sempre. */
(function () {
  var CRM = 'https://crm.apartimoveisimob.com.br'
  var URL_CHAT = CRM + '/kaleo-ia?origem=site'
    if (window.APART_REF) URL_CHAT += (URL_CHAT.indexOf('?') < 0 ? '?' : '&') + 'c=' + window.APART_REF

  function montar() {
    var css = document.createElement('style')
    css.textContent =
      '.wa-fab{display:none!important}' +
      '.kchat-b{position:fixed;right:max(16px,env(safe-area-inset-right,0px));bottom:calc(16px + env(safe-area-inset-bottom,0px));z-index:31;display:flex;align-items:center;gap:10px;min-height:56px;padding:6px 18px 6px 7px;border:1px solid #e2e3e8;border-radius:999px;background:#fff;color:#2b2b33;font:700 15px/1.2 system-ui,sans-serif;cursor:pointer;box-shadow:0 6px 20px rgba(0,0,0,.28)}' +
      '.kchat-b img{width:42px;height:42px;border-radius:50%;object-fit:cover}' +
      '.kchat-j{position:fixed;right:20px;bottom:20px;z-index:1000;width:380px;height:min(640px,calc(100vh - 40px));background:#fff;border-radius:16px;overflow:hidden;box-shadow:0 16px 50px rgba(0,0,0,.35)}' +
      '.kchat-j iframe{width:100%;height:100%;border:0;display:block}' +
      '.kchat-x{position:absolute;top:14px;right:12px;width:36px;height:36px;border:0;border-radius:50%;background:#f0f0f4;color:#2b2b33;font-size:22px;line-height:1;cursor:pointer}'
    document.head.appendChild(css)

    var b = document.createElement('button')
    b.type = 'button'; b.className = 'kchat-b'
    b.innerHTML = '<img src="img/kaleo-rosto.jpg" alt=""><span>Conversar com o Kaleo</span>'
    document.body.appendChild(b)

    var j = null
    // Computador: "Simulação" abre o Kaleo com a mensagem já escrita, no lugar do formulário
    function abrirCom(titulo, extra) {
      if (j) j.remove()
      j = document.createElement('div'); j.className = 'kchat-j'
      j.innerHTML = '<iframe title="' + titulo + '" src="' + URL_CHAT + extra + '"></iframe><button type="button" class="kchat-x" aria-label="Fechar">×</button>'
      document.body.appendChild(j)
      j.querySelector('.kchat-x').onclick = fechar
      b.style.display = 'none'
    }
    document.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a[href$="#simular"]')
      if (!a || !(window.apartDesktop && window.apartDesktop())) return
      e.preventDefault(); e.stopPropagation()
      abrirCom('Simulação com o Kaleo', '&sim=1&imovel=' + encodeURIComponent(imovel()))
    }, true)
    // Computador: o WhatsApp do anúncio abre o Kaleo no lugar do formulário (wa-lead.js chama aqui)
    window.apartKaleoContato = function (nome) { abrirCom('Conversa com o Kaleo', '&contato=1&imovel=' + encodeURIComponent(nome || imovel())) }
    function fechar() { if (j && !j.hidden) { j.hidden = true; b.style.display = ''; b.focus() } }
    b.onclick = function () {
      // No celular abre a tela cheia, igual ao link do Kaleo IA (o teclado funciona melhor assim).
      if (matchMedia('(max-width:700px), (pointer:coarse) and (max-height:500px)').matches) { location.href = URL_CHAT; return }
      if (!j) {
        j = document.createElement('div'); j.className = 'kchat-j'
        j.innerHTML = '<iframe title="Conversa com o Kaleo" src="' + URL_CHAT + '"></iframe><button type="button" class="kchat-x" aria-label="Fechar">×</button>'
        document.body.appendChild(j)
        j.querySelector('.kchat-x').onclick = fechar
      }
      j.hidden = false; b.style.display = 'none'
    }
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') fechar() })
  }

  function imovel() {
    var h = document.body.classList.contains('det') && document.querySelector('.dhero h1')
    return h ? h.textContent.trim().slice(0, 80) : ''
  }

  // Celular: "Simulação" vai direto para o WhatsApp com a mensagem pronta (entra no rodízio)
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href$="#simular"]')
    if (!a || !window.apartDesktop || window.apartDesktop()) return
    e.preventDefault(); e.stopPropagation()
    var t = 'Olá! Vi o imóvel no site e gostaria de fazer uma simulação. Pode me ajudar?' + (imovel() ? ' Tenho interesse no ' + imovel() + '.' : '')
    location.href = 'https://wa.me/' + (window.APART_NUM || '5575991154780') + '?text=' + encodeURIComponent(t)
  }, true)

  fetch(CRM + '/public/kaleo/canais')
    .then(function (r) { return r.ok ? r.json() : null })
    .then(function (c) { if (c && c.site === true) montar() })
    .catch(function () {})
})()
