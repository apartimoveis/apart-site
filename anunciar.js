/* "Anunciar meu imóvel": cartão da página inicial e formulário de captação (venda ou aluguel).
   O cadastro entra no CRM pela mesma porta do site e avisa por e-mail. */
(function () {
  var CRM = 'https://crm.apartimoveisimob.com.br/public/leads'
  var css = document.createElement('style')
  css.textContent =
    '.ax{display:grid;grid-template-columns:1fr 1fr;gap:70px}.ax-i{display:flex;flex-direction:column;align-items:flex-start}' +
    '.ax h2{font-family:Rubik,var(--f-d);font-weight:700;font-size:clamp(27px,3vw,36px);line-height:1.18;color:#3d3d3d;margin:0 0 26px}' +
    '.ax h2 em{font-style:normal;color:var(--red)}' +
    '.ax-l{display:flex;gap:20px;align-items:flex-start;margin-bottom:26px}' +
    '.ax-ic{flex:none;width:60px;height:60px;border-radius:6px;background:linear-gradient(135deg,#a81d23,#d83a40);display:grid;place-items:center}' +
    '.ax-ic svg{width:30px;height:30px;fill:none;stroke:#fff;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}' +
    '.ax-ic img{width:40px;height:40px;object-fit:contain}' +
    '.ax h3{font-family:Rubik,var(--f-d);font-weight:700;font-size:21px;line-height:1.3;color:var(--red);margin:0 0 6px}' +
    '.ax p{font:400 16px/1.65 Rubik,var(--f-b);color:#4a4a4a;margin:0}' +
    '.ax-b{margin-top:auto;min-width:230px;height:52px;padding:0 22px;border-radius:10px;border:1.5px solid var(--red);background:#fff;color:var(--red);font:600 15px Rubik,var(--f-b);display:inline-flex;align-items:center;justify-content:center;cursor:pointer;text-decoration:none}' +
    '.ax-b.cheio{background:var(--red);color:#fff}' +
    '@media (max-width:760px){.ax{grid-template-columns:1fr;gap:48px}.ax-b{width:100%;min-width:0}}' +
    '.anf{position:fixed;inset:0;z-index:1200;background:rgba(20,17,17,.55);display:flex;align-items:center;justify-content:center;padding:14px}' +
    '.anf form{position:relative;background:#fff;border-radius:18px;width:640px;max-width:100%;max-height:calc(100vh - 28px);overflow:auto;padding:56px 28px 24px;font-family:Rubik,var(--f-b)}' +
    '.anf .x{position:absolute;top:12px;right:12px;width:36px;height:36px;border:0;border-radius:50%;background:#f0f0f4;font-size:22px;line-height:1;cursor:pointer}' +
    '.anf h3{font:800 24px Rubik,var(--f-d);color:var(--ink);margin:0 0 4px}.anf .s{color:var(--mute);margin:0 0 16px;font-size:15px}' +
    '.anf .g{display:grid;grid-template-columns:1fr 1fr;gap:12px}.anf .c{grid-column:1/-1}' +
    '.anf input,.anf select,.anf textarea{width:100%;box-sizing:border-box;height:46px;border:1px solid var(--line);border-radius:10px;padding:0 12px;font:400 16px Rubik,var(--f-b);background:#fff;color:var(--ink)}' +
    '.anf textarea{height:84px;padding:10px 12px;resize:vertical}' +
    '.anf .er{color:var(--red);font-size:14px;min-height:20px;margin:8px 0;text-align:center}' +
    '.anf .f{border-top:1px solid var(--line);padding-top:14px;display:flex;justify-content:center}.anf .f button{min-width:200px;height:48px;border:0;border-radius:10px;background:var(--red);color:#fff;font:700 15px Rubik,var(--f-b);cursor:pointer}' +
    '.anf .ok{text-align:center;padding:10px 0 6px;font-size:16px;color:var(--ink)}' +
    '@media (max-width:560px){.anf form{padding:54px 16px 18px}.anf .g{grid-template-columns:1fr}}'
  document.head.appendChild(css)
  var fn = document.createElement('link'); fn.rel = 'stylesheet'; fn.href = 'https://fonts.googleapis.com/css2?family=Rubik:wght@400;600;700&display=swap'; document.head.appendChild(fn)

  var TIPOS = ['Casa', 'Apartamento', 'Terreno', 'Sala ou ponto comercial', 'Chácara ou sítio', 'Outro']
  function op(l, t) { return '<option value="">' + t + '</option>' + l.map(function (x) { return '<option>' + x + '</option>' }).join('') }

  function abrir() {
    var o = document.createElement('div'); o.className = 'anf'
    o.innerHTML = '<form novalidate role="dialog" aria-modal="true" aria-label="Anunciar meu imóvel"><button type="button" class="x" aria-label="Fechar">×</button>' +
      '<h3>Anunciar meu imóvel</h3><p class="s">Conte um pouco sobre ele. Nossa equipe entra em contato.</p><div class="g">' +
      '<input class="c" name="nome" placeholder="Seu nome" autocomplete="name" maxlength="80">' +
      '<input name="fone" placeholder="WhatsApp com DDD" inputmode="tel" autocomplete="tel" maxlength="20">' +
      '<input name="email" type="email" placeholder="E-mail (opcional)" autocomplete="email" maxlength="120">' +
      '<select name="quer" aria-label="Vender ou alugar">' + op(['Vender', 'Alugar'], 'Quer vender ou alugar?') + '</select>' +
      '<select name="tipo" aria-label="Tipo do imóvel">' + op(TIPOS, 'Tipo do imóvel') + '</select>' +
      '<input name="cidade" placeholder="Cidade" maxlength="40" value="Feira de Santana">' +
      '<input name="bairro" placeholder="Bairro" maxlength="40">' +
      '<select name="quartos" aria-label="Quartos">' + op(['1', '2', '3', '4 ou mais'], 'Quartos (opcional)') + '</select>' +
      '<input name="valor" placeholder="Valor que você pensa (opcional)" maxlength="30">' +
      '<textarea class="c" name="obs" placeholder="Observações (opcional)" maxlength="160"></textarea>' +
      '<input name="website" tabindex="-1" autocomplete="off" style="position:absolute;left:-9999px" aria-hidden="true">' +
      '</div><div class="er" aria-live="polite"></div><div class="f"><button type="submit">Enviar</button></div></form>'
    document.body.appendChild(o)
    var f = o.querySelector('form'), er = o.querySelector('.er')
    function fechar() { o.remove(); document.removeEventListener('keydown', esc) }
    function esc(e) { if (e.key === 'Escape') fechar() }
    o.querySelector('.x').onclick = fechar
    document.addEventListener('keydown', esc)
    f.onsubmit = function (e) {
      e.preventDefault()
      var v = function (n) { return f.elements[n].value.trim() }
      if (v('nome').length < 2 || v('fone').replace(/\D/g, '').length < 10) { er.textContent = 'Informe seu nome e o WhatsApp com DDD.'; return }
      if (!v('quer') || !v('tipo')) { er.textContent = 'Escolha se quer vender ou alugar e o tipo do imóvel.'; return }
      var d = [['Quer', v('quer')], ['Tipo', v('tipo')], ['Cidade', v('cidade')], ['Bairro', v('bairro')], ['Quartos', v('quartos')], ['Valor', v('valor')], ['Obs', v('obs')]]
        .filter(function (x) { return x[1] }).map(function (x) { return x[0] + ': ' + x[1].replace(/;/g, ',') }).join('; ')
      var bt = f.querySelector('.f button'); bt.disabled = true; er.textContent = ''
      fetch(CRM, { method: 'POST', headers: { 'content-type': 'application/json' }, mode: 'cors', body: JSON.stringify({ name: v('nome'), phone: v('fone'), email: v('email') || undefined, message: 'Quer anunciar um imóvel no site. ' + d, source: 'site', website: v('website') }) })
        .then(function (r) { return r.json().catch(function () { return {} }).then(function (j) { if (!r.ok) throw new Error(j.error || '') }) })
        .then(function () { f.querySelector('.g').remove(); f.querySelector('.s').remove(); er.remove(); f.querySelector('.f').previousElementSibling.insertAdjacentHTML('afterend', '<p class="ok">Sua solicitação foi enviada! ✅ Nossa equipe vai falar com você pelo WhatsApp.</p>'); bt.textContent = 'Fechar'; bt.disabled = false; bt.type = 'button'; bt.onclick = fechar })
        .catch(function (x) { bt.disabled = false; er.textContent = x.message || 'Não consegui enviar. Tente de novo ou chame no WhatsApp.' })
    }
    setTimeout(function () { f.elements.nome.focus() }, 30)
  }
  document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('[data-anunciar]')) { e.preventDefault(); abrir() } })
})()
