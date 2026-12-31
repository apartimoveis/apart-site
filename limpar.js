/* Botão "Limpar" da busca e dos filtros: só aparece quando há algo escolhido */
(function(){
  var f=document.getElementById('busca'),tabs=document.getElementById('tabs');if(!f||!tabs)return;
  var IC='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.5-5.8"/><path d="M4 4v4.5h4.5"/></svg>';
  var css=document.createElement('style');css.textContent=
    '.lp-l{grid-column:1/-1;display:flex;gap:12px;min-width:0}.lp-l .btn.go{flex:1 1 0;width:auto;min-width:0}@media (max-width:600px){.lp-l{gap:8px}.lp-l .btn.go{padding-left:8px;padding-right:8px}.lp-l .lp{padding:0 12px;gap:6px}}'+
    '.lp{display:inline-flex;align-items:center;justify-content:center;gap:8px;flex:none;border:1.5px solid var(--red);background:#fff;color:var(--red);border-radius:8px;cursor:pointer;font:600 15px var(--f-b);padding:0 20px}'+
    '.lp[hidden]{display:none}'+
    '.lp svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}'+
    '.lp.so{padding:0;width:40px;align-self:stretch;min-height:38px}';
  document.head.appendChild(css);
  var go=f.querySelector('.go'),linha=document.createElement('div');linha.className='lp-l';go.parentNode.insertBefore(linha,go);linha.appendChild(go);
  var b=document.createElement('button');b.type='button';b.className='lp';b.innerHTML=IC+'Limpar';b.hidden=true;linha.appendChild(b);
  var CAMPOS={'f-nome':'','f-cod':'','f-neg':'todos','f-bairro':'todos','f-tipo':'todos','f-constr':'todos'};
  function campo(k){return document.getElementById(k)}
  function ver(){b.hidden=!Object.keys(CAMPOS).some(function(k){return (campo(k).value||'').trim()!==CAMPOS[k]})}
  f.addEventListener('input',ver);f.addEventListener('change',ver);
  b.addEventListener('click',function(){Object.keys(CAMPOS).forEach(function(k){var c=campo(k);c.value=CAMPOS[k];c.dispatchEvent(new Event(c.tagName==='SELECT'?'change':'input',{bubbles:true}))});ver()});
  function aba(){
    var on=tabs.querySelector('[aria-pressed="true"]');
    if(!on||on.dataset.f==='todos'||tabs.querySelector('.lp'))return;
    var x=document.createElement('button');x.type='button';x.className='lp so';x.innerHTML=IC;x.title='Limpar';x.setAttribute('aria-label','Limpar filtro');
    x.addEventListener('click',function(e){e.stopPropagation();tabs.querySelector('[data-f="todos"]').click()});
    tabs.appendChild(x);
  }
  new MutationObserver(aba).observe(tabs,{childList:true});ver();aba();
})();
