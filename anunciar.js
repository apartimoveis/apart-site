/* "Anunciar meu imóvel": cartão da página inicial e formulário de captação (venda ou aluguel).
   O cadastro entra no CRM pela mesma porta do site e avisa por e-mail. */
(function () {
  var CRM = 'https://crm.apartimoveisimob.com.br/public/leads'
  var css = document.createElement('style')
  css.textContent =
    '.ax{display:grid;grid-template-columns:1fr 1fr;gap:70px}.ax-i{display:flex;flex-direction:column;align-items:flex-start}' +
    '.ax h2{font-family:Rubik,var(--f-d);font-weight:600;font-size:clamp(28px,3.2vw,40px);line-height:1.2;letter-spacing:-.005em;color:#333;margin:0 0 32px;-webkit-font-smoothing:antialiased;text-rendering:optimizeLegibility}' +
    '.ax h2 em{font-style:normal;color:var(--red)}' +
    '.ax-l{display:flex;gap:24px;align-items:stretch;margin-bottom:32px}' +
    '.ax-ic{flex:none;width:88px;border-radius:6px;background:linear-gradient(135deg,#a81d23,#d83a40);display:grid;place-items:center}' +
    '.ax-ic svg{width:40px;height:40px;fill:none;stroke:#fff;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}' +
    '.ax-ic img{width:52px;height:52px;object-fit:contain}' +
    '.ax h3{font-family:Rubik,var(--f-d);font-weight:600;font-size:23px;line-height:1.3;color:var(--red);margin:0 0 8px;-webkit-font-smoothing:antialiased}' +
    '.ax p{font:400 17px/1.6 Rubik,var(--f-b);-webkit-font-smoothing:antialiased;color:#4f4f4f;margin:0;max-width:19em}' +
    '.ax-b{margin-top:auto;margin-left:112px;width:260px;height:56px;border-radius:8px;border:1.5px solid var(--red);background:#fff;color:var(--red);font:600 16px Rubik,var(--f-b);-webkit-font-smoothing:antialiased;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;text-decoration:none;white-space:nowrap}' +
    '.ax-b.cheio{background:var(--red);color:#fff}' +
    '@media (max-width:960px){.ax{grid-template-columns:1fr;gap:56px}}' +
    '@media (max-width:760px){.ax-l{gap:16px}.ax-ic{width:64px}.ax-ic svg{width:30px;height:30px}.ax-ic img{width:40px;height:40px}.ax h3{font-size:19px}.ax-b{margin-left:0;width:100%}}' +
    '.ax-ic img{transform:rotate(45deg)}' +
    'body.pa #pg-anunciar{display:block}body.pa main,body.pa #simulacao,body.pa #sobre-strip,body.pa #contato-strip,body.pa #detalhe{display:none!important}' +
    '#pg-anunciar{position:relative;overflow:hidden;padding-top:84px}@media(max-width:980px){#pg-anunciar{padding-top:112px!important}}' +
    '#pg-anunciar>.abg2{position:absolute;z-index:0;left:50%;top:50%;transform:translate(-50%,-50%);width:230vw;height:auto;color:#7a7a7a;opacity:.055;pointer-events:none}' +
    '#pg-anunciar>.wrap{position:relative;z-index:1}#pg-anunciar .an-w{max-width:820px}#pg-anunciar .eyebrow{margin:0 0 10px}' +
    '#pg-anunciar .cform{margin-top:0}#pg-anunciar .an-g{display:grid;grid-template-columns:1fr 1fr;gap:0 16px}#pg-anunciar .an-g>div{display:flex;flex-direction:column;gap:6px;min-width:0}#pg-anunciar .an-g>.c{grid-column:1/-1}' +
    '#pg-anunciar select{width:100%;border:1px solid var(--line);border-radius:8px;height:50px;padding:0 44px 0 14px;font:inherit;font-size:16px;color:var(--ink);-webkit-appearance:none;appearance:none;' +
    'background:var(--bg) url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 width=%2712%27 height=%278%27%3E%3Cpath d=%27M1 1l5 5 5-5%27 fill=%27none%27 stroke=%27%235E5757%27 stroke-width=%272%27/%3E%3C/svg%3E") no-repeat right 16px center;margin-bottom:2px}' +
    '#pg-anunciar input{height:50px}#pg-anunciar textarea{min-height:96px}' +
    '#pg-anunciar .er{color:var(--red);font-weight:700;font-size:14px;min-height:20px;margin-top:12px;text-align:center}' +
    '#pg-anunciar .cform .btn{margin:6px auto 0;min-width:230px;justify-content:center;background:var(--red);color:#fff}' +
    '#pg-anunciar .ok{font-size:18px;text-align:center;padding:24px 0}' +
    '@media(max-width:640px){#pg-anunciar .an-g{grid-template-columns:1fr}#pg-anunciar .cform .btn{width:100%}}'
  document.head.appendChild(css)
  var fn = document.createElement('link'); fn.rel = 'stylesheet'; fn.href = 'https://fonts.googleapis.com/css2?family=Rubik:wght@400;600;700&display=swap'; document.head.appendChild(fn)

  var TIPOS = ['Casa', 'Apartamento', 'Terreno', 'Sala ou ponto comercial', 'Chácara ou sítio', 'Outro']
  var BAIRROS = ['Asa Branca', 'Aviário', 'Baraúna', 'Brasília', 'Calumbi', 'Campo do Gado Novo', 'Campo Limpo', 'Capuchinhos', 'Caseb', 'Centro', 'Cidade Nova', 'Conceição', 'Eucalipto', 'Feira VI', 'Feira VII', 'Feira IX', 'Feira X', 'Gabriela', 'George Américo', 'Jardim Acácia', 'Jardim Cruzeiro', 'Kalilândia', 'Lagoa Salgada', 'Limoeiro', 'Mangabeira', 'Muchila', 'Nova Esperança', 'Novo Horizonte', 'Olhos d’Água', 'Papagaio', 'Parque Getúlio Vargas', 'Parque Ipê', 'Pedra do Descanso', 'Ponto Central', 'Queimadinha', 'Rua Nova', 'Santa Mônica', 'Santo Antônio dos Prazeres', 'São João', 'Serraria Brasil', 'SIM', 'Sobradinho', 'Subaé', 'Tomba', 'Humildes (distrito)', 'Maria Quitéria (distrito)']
  function op(l, t) { return '<option value="">' + t + '</option>' + l.map(function (x) { return '<option>' + x + '</option>' }).join('') }
  function campo(id, rotulo, html, larga) { return '<div' + (larga ? ' class="c"' : '') + '><label for="an-' + id + '">' + rotulo + '</label>' + html + '</div>' }
  function inp(n, extra) { return '<input id="an-' + n + '" name="' + n + '" ' + extra + '>' }
  function sel(n, l, t) { return '<select id="an-' + n + '" name="' + n + '">' + op(l, t) + '</select>' }

  function montar() {
    if (document.getElementById('pg-anunciar')) return
    var s = document.createElement('section'); s.id = 'pg-anunciar'; s.className = 'pg'
    s.innerHTML = '<svg class="abg2" viewBox="0 0 556 600" aria-hidden="true"><use href="#so-a"/></svg><div class="wrap"><a class="back" href="#topo">&larr; Voltar ao início</a>' +
      '<div class="an-w"><div class="eyebrow">Anuncie seu imóvel</div><article class="cc"><form class="cform" novalidate><div class="an-g">' +
      campo('nome', 'Nome', inp('nome', 'autocomplete="name" placeholder="Seu nome" maxlength="80"'), 1) +
      campo('fone', 'Telefone (WhatsApp)', inp('fone', 'type="tel" autocomplete="tel" placeholder="Seu telefone com DDD" maxlength="20"')) +
      campo('email', 'E-mail', inp('email', 'type="email" autocomplete="email" placeholder="Seu e-mail" maxlength="120"')) +
      campo('cpf', 'CPF (opcional)', inp('cpf', 'inputmode="numeric" autocomplete="off" placeholder="000.000.000-00" maxlength="14"')) +
      campo('quer', 'Venda ou aluguel', sel('quer', ['Vender', 'Alugar'], 'Selecione')) +
      campo('tipo', 'Tipo do imóvel', sel('tipo', TIPOS, 'Selecione')) +
      campo('quartos', 'Quartos (opcional)', sel('quartos', ['1', '2', '3', '4 ou mais'], 'Selecione')) +
      campo('lista', 'Bairro', sel('lista', BAIRROS, 'Escolha na lista')) +
      campo('bairro', 'Ou digite o bairro', inp('bairro', 'placeholder="Se não estiver na lista" maxlength="40"')) +
      campo('cidade', 'Cidade', inp('cidade', 'value="Feira de Santana" maxlength="40"')) +
      campo('valor', 'Valor que você pensa (opcional)', inp('valor', 'placeholder="R$" maxlength="30"')) +
      campo('obs', 'Descrição (opcional)', '<textarea id="an-obs" name="obs" rows="3" maxlength="200" placeholder="Conte como é o imóvel"></textarea>', 1) +
      '</div><input name="website" tabindex="-1" autocomplete="off" style="position:absolute;left:-9999px" aria-hidden="true">' +
      '<div class="er" aria-live="polite"></div><button class="btn" type="submit">Enviar</button></form></article></div></div>'
    var ref = document.getElementById('pg-contato')
    ref.parentNode.insertBefore(s, ref)
    var f = s.querySelector('form'), er = s.querySelector('.er')
    f.elements.lista.onchange = function () { if (this.value) f.elements.bairro.value = '' }
    f.elements.bairro.oninput = function () { if (this.value) f.elements.lista.value = '' }
    f.elements.cpf.oninput = function () { var d = this.value.replace(/\D/g, '').slice(0, 11); this.value = d.replace(/^(\d{3})(\d)/, '$1.$2').replace(/^(\d{3}\.\d{3})(\d)/, '$1.$2').replace(/^(\d{3}\.\d{3}\.\d{3})(\d)/, '$1-$2') }
    f.onsubmit = function (e) {
      e.preventDefault()
      var v = function (n) { return f.elements[n].value.trim() }
      if (v('nome').length < 2 || v('fone').replace(/\D/g, '').length < 10) { er.textContent = 'Informe seu nome e o telefone com DDD.'; return }
      if (!v('quer') || !v('tipo')) { er.textContent = 'Escolha venda ou aluguel e o tipo do imóvel.'; return }
      if (v('cpf') && v('cpf').replace(/\D/g, '').length !== 11) { er.textContent = 'Confira o CPF, ou deixe em branco.'; return }
      var d = [['Quer', v('quer')], ['Tipo', v('tipo')], ['Cidade', v('cidade')], ['Bairro', v('lista') || v('bairro')], ['Quartos', v('quartos')], ['Valor', v('valor')], ['Descrição', v('obs')]]
        .filter(function (x) { return x[1] }).map(function (x) { return x[0] + ': ' + x[1].replace(/;/g, ',') }).join('; ')
      var bt = f.querySelector('.btn'); bt.disabled = true; er.textContent = ''
      fetch(CRM, { method: 'POST', headers: { 'content-type': 'application/json' }, mode: 'cors', body: JSON.stringify({ name: v('nome'), phone: v('fone'), email: v('email') || undefined, cpf: v('cpf') || undefined, message: 'Quer anunciar um imóvel no site. ' + d, source: 'site', website: v('website') }) })
        .then(function (r) { return r.json().catch(function () { return {} }).then(function (j) { if (!r.ok) throw new Error(j.error || '') }) })
        .then(function () { f.innerHTML = '<p class="ok">Sua solicitação foi enviada! ✅ Nossa equipe vai falar com você pelo WhatsApp.</p>' })
        .catch(function (x) { bt.disabled = false; er.textContent = x.message || 'Não consegui enviar. Tente de novo ou chame no WhatsApp.' })
    }
  }
  function rota() {
    var aqui = location.hash === '#anunciar'
    if (aqui) { montar(); document.body.classList.remove('ps', 'pc', 'pq', 'pk', 'det'); document.title = 'Anuncie seu imóvel | Apart Imóveis'; setTimeout(function () { window.scrollTo(0, 0) }, 20) }
    document.body.classList.toggle('pa', aqui)
  }
  window.addEventListener('hashchange', rota)
  document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('[data-anunciar]')) { e.preventDefault(); location.hash = 'anunciar' } })
  rota()
})()
