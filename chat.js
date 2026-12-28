/* Bate-papo do Kaleo no site. EM TESTE: o botão só aparece para quem abrir o site com ?chat=1 (some com ?chat=0).
   Para liberar a todos os visitantes, troque SOMENTE_TESTE para false. */
(function () {
  var SOMENTE_TESTE = true
  var URL_CHAT = 'https://crm.apartimoveisimob.com.br/kaleo-ia'
  var q = new URLSearchParams(location.search).get('chat'), ligado = false
  try {
    if (q === '1') localStorage.setItem('apart_chat', '1')
    if (q === '0') localStorage.removeItem('apart_chat')
    ligado = localStorage.getItem('apart_chat') === '1'
  } catch (e) { ligado = q === '1' }
  if (SOMENTE_TESTE && !ligado) return

  var css = document.createElement('style')
  css.textContent =
    '.kchat-b{position:fixed;right:max(16px,env(safe-area-inset-right,0px));bottom:calc(84px + env(safe-area-inset-bottom,0px));z-index:31;display:flex;align-items:center;gap:10px;min-height:56px;padding:6px 18px 6px 7px;border:1px solid #e2e3e8;border-radius:999px;background:#fff;color:#2b2b33;font:700 15px/1.2 system-ui,sans-serif;cursor:pointer;box-shadow:0 6px 20px rgba(0,0,0,.28)}' +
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
  function fechar() { if (j) { j.hidden = true; b.style.display = '' ; b.focus() } }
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
})()
