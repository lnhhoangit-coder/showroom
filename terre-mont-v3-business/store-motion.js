const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const seen = new WeakSet();
const targets = '#items .product, #tet .gift-card, #tet h2, #tet .tet-intro, #story>*, #lien-he>*';
const observer = new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (!entry.isIntersecting) continue;
    if (!reduced.matches) entry.target.classList.add('tm-reveal');
    observer.unobserve(entry.target);
  }
}, {threshold:0.08});
function observeContent() {
  for (const element of document.querySelectorAll(targets)) {
    if (seen.has(element)) continue;
    seen.add(element);
    observer.observe(element);
  }
}
observeContent();
const items = document.querySelector('#items');
if (items) new MutationObserver(observeContent).observe(items,{childList:true});
document.addEventListener('animationend',event=>{
  if(event.animationName==='tm-reveal') event.target.classList.remove('tm-reveal');
});
const cart = document.querySelector('#cart');
const feedback = document.createElement('div');
feedback.id = 'tm-cart-feedback';
feedback.setAttribute('role','status');
feedback.setAttribute('aria-live','polite');
document.body.append(feedback);
let timer;
function count() { return Number(cart?.textContent.match(/\d+/)?.[0] || 0); }
let previous = count();
if(cart) new MutationObserver(()=>{
  const current = count();
  if(current>previous){
    feedback.textContent='Đã thêm sản phẩm vào giỏ hàng';
    clearTimeout(timer);
    timer=setTimeout(()=>{feedback.textContent='';},2600);
    if(!reduced.matches){
      cart.classList.remove('tm-cart-pulse');
      void cart.offsetWidth;
      cart.classList.add('tm-cart-pulse');
    }
  }
  previous=current;
}).observe(cart,{childList:true,subtree:true,characterData:true});
