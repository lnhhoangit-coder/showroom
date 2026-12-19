const buttons = [...document.querySelectorAll('[data-filter]')];
if(buttons.length){
  const cards=[...document.querySelectorAll('[data-product]')];
  const result=document.getElementById('result-count');
  buttons[0].parentElement.hidden=false;
  function apply(initial,historyMode=false){
    const key=buttons.some(b=>b.dataset.filter===initial)?initial:'all';
    let n=0;
    for(const card of cards){card.hidden=key!=='all'&&card.dataset.product!==key;if(!card.hidden)n++;}
    for(const btn of buttons)btn.setAttribute('aria-pressed',String(btn.dataset.filter===key));
    result.textContent=n+' sản phẩm';
    if(historyMode){const url=new URL(location.href);if(key==='all')url.searchParams.delete('nhom');else url.searchParams.set('nhom',key);history.replaceState(null,'',url);}
  }
  for(const b of buttons)b.addEventListener('click',()=>apply(b.dataset.filter,true));
  apply(new URLSearchParams(location.search).get('nhom'));
}
const film=document.getElementById('film'), toggle=document.getElementById('film-toggle');
if(film&&toggle){
  toggle.hidden=false;
  const sync=()=>{toggle.textContent=film.paused?'Phát video nền':'Tạm dừng video nền';};
  const play=()=>film.play().catch(sync);
  for(const e of ['pause','playing','error'])film.addEventListener(e,sync);
  toggle.addEventListener('click',()=>film.paused?play():film.pause());
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches&&!navigator.connection?.saveData)play();
}
