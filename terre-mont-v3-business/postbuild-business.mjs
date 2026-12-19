import { readFile, writeFile } from 'node:fs/promises';
const base='https://terre-mont-v3-test-maua2v0om-lnhhoangit-9728.vercel.app';
let html=await readFile('public/index.html','utf8');
html=html.replaceAll(base+'/media/logo.webp','/media/logo.webp');
html=html.replace(/(src|href)=(["'])(\/(?:shop\.js|home\.css))(?:\?[^"']*)?\2/g,(_,attr,q,path)=>attr+'='+q+path+'?v=product-details-20261209'+q);
const illustrations=await readFile('public/illustrations.js','utf8');
await writeFile('public/illustrations.js',illustrations.replaceAll(base+'/media/','/media/'));

const style=`<style id="tm-product-details-style">
.product{cursor:pointer}
.product:focus-visible{outline:3px solid #9e8054;outline-offset:3px}
.tm-product-details-open{display:block;margin-top:.7rem;min-height:42px;padding:.55rem .9rem;border:1px solid #7e6846;border-radius:999px;background:transparent;color:inherit;font:inherit;cursor:pointer}
.tm-product-details-open:hover{background:rgba(126,104,70,.12)}
.tm-product-details{width:min(560px,calc(100vw - 28px));max-width:560px;max-height:88vh;padding:0;border:1px solid rgba(78,65,45,.22);border-radius:22px;background:#f7f2e7;color:#2f2a22;box-shadow:0 24px 80px rgba(0,0,0,.35)}
.tm-product-details::backdrop{background:rgba(15,18,14,.64);backdrop-filter:blur(3px)}
.tm-product-details__body{position:relative;overflow:auto;max-height:88vh;padding:clamp(18px,4vw,30px)}
.tm-product-details__close{position:absolute;top:12px;right:12px;width:40px;height:40px;border:0;border-radius:50%;background:rgba(255,255,255,.88);font-size:1.4rem;cursor:pointer}
.tm-product-details__image{display:block;width:100%;max-height:330px;object-fit:cover;border-radius:15px;margin:0 0 18px}
.tm-product-details__category{margin:0 0 6px;color:#756345;font-size:.82rem;letter-spacing:.08em;text-transform:uppercase}
.tm-product-details__title{margin:0 42px 12px 0;font-family:inherit;font-size:clamp(1.5rem,5vw,2rem);line-height:1.2}
.tm-product-details__description{line-height:1.65}
.tm-product-details__price{display:block;margin:14px 0;font-size:1.2rem}
@media(prefers-reduced-motion:reduce){.tm-product-details::backdrop{backdrop-filter:none}}
</style>`;
const script=`<script id="tm-product-details-script">
(()=>{const list=document.getElementById('items');if(!list)return;
const dialog=document.createElement('dialog');dialog.id='tm-product-details';dialog.className='tm-product-details';
const body=document.createElement('div');body.className='tm-product-details__body';
const close=document.createElement('button');close.type='button';close.className='tm-product-details__close';close.setAttribute('aria-label','Đóng');close.textContent='×';close.addEventListener('click',()=>dialog.close());body.append(close);dialog.append(body);document.body.append(dialog);
const addButton=card=>{if(card.querySelector('.tm-product-details-open'))return;const name=card.querySelector('h3')?.textContent?.trim();if(!name)return;card.setAttribute('tabindex','0');card.setAttribute('aria-label','Xem thông tin: '+name);const info=card.querySelector('.info');if(!info)return;const button=document.createElement('button');button.type='button';button.className='tm-product-details-open';button.textContent='Xem thông tin';button.setAttribute('aria-label','Xem thông tin '+name);info.append(button)};
const enhance=()=>list.querySelectorAll('article.product').forEach(addButton);enhance();new MutationObserver(enhance).observe(list,{childList:true,subtree:true});
const open=card=>{const info=card.querySelector('.info');if(!info)return;body.querySelectorAll('.tm-product-details__image,.tm-product-details__category,.tm-product-details__title,.tm-product-details__size,.tm-product-details__description,.tm-product-details__price,.tm-product-details__status').forEach(n=>n.remove());const image=card.querySelector('img');if(image?.src){const img=document.createElement('img');img.className='tm-product-details__image';img.src=image.currentSrc||image.src;img.alt=image.alt||card.querySelector('h3')?.textContent||'';body.insertBefore(img,close)}const category=info.querySelector('small');if(category){const n=document.createElement('p');n.className='tm-product-details__category';n.textContent=category.textContent;body.insertBefore(n,close)}const title=document.createElement('h2');title.className='tm-product-details__title';title.textContent=info.querySelector('h3')?.textContent||'Thông tin sản phẩm';title.id='tm-product-details-title';dialog.setAttribute('aria-labelledby',title.id);body.insertBefore(title,close);for(const [selector,cls] of [['.product-size','tm-product-details__size'],['.description','tm-product-details__description'],['strong','tm-product-details__price'],['.muted','tm-product-details__status']]){const source=info.querySelector(selector);if(source){const n=document.createElement(selector==='strong'?'strong':'p');n.className=cls;n.textContent=source.textContent;body.insertBefore(n,close)}}if(typeof dialog.showModal==='function')dialog.showModal();else dialog.setAttribute('open','');close.focus()};
list.addEventListener('click',event=>{const card=event.target.closest('article.product');if(!card)return;const trigger=event.target.closest('.tm-product-details-open');if(event.target.closest('button')&&!trigger)return;open(card)});
list.addEventListener('keydown',event=>{const card=event.target.closest('article.product');if(card&&event.target===card&&(event.key==='Enter'||event.key===' ')){event.preventDefault();open(card)}});
dialog.addEventListener('click',event=>{if(event.target===dialog)dialog.close()});
})();
</script>`;
if(!html.includes('tm-product-details-script'))html=html.replace('</head>',style+'</head>').replace('</body>',script+'</body>');
await writeFile('public/index.html',html);
