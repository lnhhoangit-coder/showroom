'use strict';
const $=id=>document.getElementById(id);
const {products:initial,offline,images,video,analytics}=JSON.parse($('data').textContent);
const {card,detail,esc,path:productURL}=renderKit(url=>images[url]||url,offline);
const fold=s=>String(s||'').normalize('NFD').replace(/\p{Diacritic}/gu,'').toLowerCase().replaceAll('đ','d').trim();
const safeURL=s=>{try{const u=new URL(s);return u.protocol==='https:'&&!u.username&&!u.password?u:null}catch{return null}};
const photo=s=>safeURL(s)?.href||(/^data:image\/jpeg;base64,[a-z0-9+/=]{1,250000}$/i.test(s)?s:'');
const defaults={phone:'0907029995',zalo:'0907029995',messenger:'https://www.facebook.com/profile.php?id=100084456476146'};
let contacts={...defaults},products=initial,category='Tất cả',all=false,current,activeId;
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const motion='IntersectionObserver' in window?new IntersectionObserver(entries=>{
 for(const e of entries)if(e.isIntersecting){
   if(!reduce.matches)e.target.classList.add('reveal');
   motion.unobserve(e.target);
 }
}):null;
function observe(){document.querySelectorAll('.card:not([data-seen]),#tet h2:not([data-seen]),#story:not([data-seen])').forEach(n=>{n.dataset.seen='';motion?.observe(n)})}
function channels(){
 const digits=s=>String(s||'').replace(/[\s.()-]/g,'');
 const tel=digits(contacts.phone);
 const phone=/^\+?\d{8,15}$/.test(tel)?tel:defaults.phone;
 const zone=digits(contacts.zalo).replace(/^(\+84|84)/,'0');
 const zalo=safeURL(contacts.zalo);
 const profile=safeURL(contacts.messenger);
 const name=profile?.pathname==='/profile.php'?profile.searchParams.get('id'):profile?.pathname.split('/').filter(Boolean).pop();
 const valid=['m.me','facebook.com','m.facebook.com','www.facebook.com'].includes(profile?.hostname)&&/^[a-z0-9._-]+$/i.test(name||'');
 const links={
   phone:'tel:'+phone,
   zalo:'https://zalo.me/'+(/^0\d{9}$/.test(zone)?zone:zalo?.hostname==='zalo.me'?zalo.pathname.slice(1):defaults.zalo),
   messenger:'https://m.me/'+(valid?name:'100084456476146'),
   facebook:valid&&profile.hostname!=='m.me'?profile.href:defaults.messenger
 };
 document.querySelectorAll('[data-channel]').forEach(a=>{
   const key=a.dataset.channel;a.href=links[key];
   if(key!=='phone'){a.target='_blank';a.rel='noopener noreferrer'}
   else if(a.closest('footer'))a.firstChild.textContent=phone.replace(/^(\d{4})(\d{3})(\d{3})$/,'$1 $2 $3')+' ';
 });
 $('contact-info').textContent=[contacts.address,contacts.email,contacts.supportHours].filter(Boolean).join(' · ');
}
document.addEventListener('click',e=>{
 const channel=e.target.closest('[data-channel]')?.dataset.channel;
 if(channel){
   const data={channel,product:current?.id||'home'};
   document.dispatchEvent(new CustomEvent('tm-contact',{detail:data}));
   if(!offline&&analytics&&typeof window.gtag==='function')window.gtag('event','contact_click',data);
 }
 if(!e.target.closest('#menu'))menu(false);
});
function menu(open){$('nav').classList.toggle('open',open);$('menu').setAttribute('aria-expanded',String(open));$('menu').setAttribute('aria-label',open?'Đóng menu':'Mở menu')}
$('menu').onclick=()=>menu(!$('nav').classList.contains('open'));
document.addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)});
$('theme').onclick=()=>{
 const root=document.documentElement;
 root.dataset.theme=root.dataset.theme==='dark'?'light':'dark';
 try{localStorage.setItem('tm-showroom',root.dataset.theme)}catch{}
};
let focusIndex=0;
const featured=['ca-phe-rang-moc','tra-xanh-cao-nguyen','mat-ong-cao-nguyen','bo-qua-huong-nui'];
function showSpot(delta=0){
 const list=featured.map(id=>products.find(p=>p.id===id)).filter(Boolean);
 $('spot').hidden=!list.length;
 if(!list.length)return;
 focusIndex=(focusIndex+delta+list.length)%list.length;
 const p=list[focusIndex],a=$('spot-link');
 a.href=productURL(p);
 a.innerHTML='<img src="'+esc(images[p.image]||p.image)+'" alt=""><span><small>Nổi bật &nbsp; / &nbsp; 0'+(focusIndex+1)+'</small><b>'+esc(p.name)+'</b></span>';
}
$('prev').onclick=()=>showSpot(-1);
$('next').onclick=()=>showSpot(1);
function render(){
 const rank=p=>featured.includes(p.id)?featured.indexOf(p.id):99;
 const items=products.filter(p=>!p.gift).sort((a,b)=>rank(a)-rank(b));
 const choices=['Tất cả',...new Set(items.map(p=>p.cat).filter(Boolean)),'Tuyển chọn Tây Nguyên'];
 if(!choices.includes(category))category=choices[0];
 if($('filters').dataset.key!==JSON.stringify(choices)){
   $('filters').dataset.key=JSON.stringify(choices);
   $('filters').replaceChildren(...choices.map(c=>{
     const b=document.createElement('button');b.textContent=c;b.onclick=()=>{category=c;all=false;render()};return b;
   }));
 }
 for(const b of $('filters').children)b.setAttribute('aria-pressed',String(category===b.textContent));
 const q=fold($('q').value);
 const results=q&&category===choices[0]?[...items,...products.filter(p=>p.gift)]:items;
 const found=results.filter(p=>(category===choices[0]||category===p.cat||category===choices.at(-1)&&p.region||category==='Quà tặng'&&p.gift)&&fold([p.name,p.cat,p.size,p.origin].join(' ')).includes(q));
 const shown=all?found:found.slice(0,8);
 $('items').innerHTML=shown.map(card).join('');
 $('more').hidden=found.length<=8;
 $('more').textContent=all?'Thu gọn ↑':'Xem thêm '+(found.length-8)+' sản phẩm ↓';
 $('count').textContent=found.length?shown.length+' / '+found.length+' sản phẩm':'Chưa tìm thấy sản phẩm. Thử từ khóa hoặc danh mục khác.';
 $('reset').hidden=found.length>0;
 const markup=products.filter(p=>p.gift).map(card).join('');
 if($('gifts').innerHTML!==markup)$('gifts').innerHTML=markup;
 observe();
}
$('reset').onclick=()=>{$('q').value='';category='Tất cả';all=false;render();$('filters').scrollLeft=0;$('q').focus()};
$('q').oninput=()=>{all=false;render()};
$('more').onclick=()=>{all=!all;render();if(!all)$('shop').scrollIntoView();else $('items').children[8]?.focus()};
const film=$('film');
film.ontimeupdate=()=>{$('elapsed').style.transform='scaleX('+(film.currentTime/film.duration||0)+')'};
let custom='',manualPause=false,disabled=false;
function play(force=false){
 if(disabled||current||activeId||document.hidden||(!force&&(manualPause||reduce.matches||navigator.connection?.saveData)))return;
 const src=custom||video||(matchMedia('(max-width: 800px)').matches?'/media/mang-den-mobile.mp4':'/media/mang-den.mp4');
 if(!film.hasAttribute('src')||film.getAttribute('src')!==src)film.src=src;
 film.muted=true;
 film.play().catch(()=>{if(film.paused)markPlaying(false)});
}
function markPlaying(playing){$('play').textContent=playing?'Ⅱ':'▶';$('play').setAttribute('aria-label',playing?'Tạm dừng video':'Phát video')}
film.onplaying=()=>{film.style.visibility='visible';markPlaying(true)};
film.onpause=()=>markPlaying(false);
film.onerror=()=>{film.style.visibility='hidden';markPlaying(false)};
$('play').onclick=()=>{manualPause=!film.paused;if(manualPause)film.pause();else play(true)};
document.addEventListener('visibilitychange',()=>document.hidden?film.pause():play());
reduce.addEventListener('change',()=>reduce.matches?film.pause():play());
function bindDetails(){
 const viewer=$('zoom');
 document.querySelectorAll('.gallery button:not(#expand)').forEach(b=>b.onclick=()=>{$('primary').src=b.firstChild.src});
 $('expand').onclick=()=>{
  $('enlarged').src=$('primary').src;$('enlarged').alt=current.name;viewer.showModal();
 };
 $('inquire').onclick=()=>openBrief(current);
 const nearby=products.filter(p=>p.id!==current.id);
 const weight=p=>p.cat===current.cat?0:p.gift===current.gift?1:2;
 $('related').querySelector('.grid').innerHTML=nearby.sort((a,b)=>weight(a)-weight(b)).slice(0,4).map(card).join('');
 observe();
}
for(const modal of [$('request'),$('zoom')]){
 modal.querySelector('.exit').onclick=()=>modal.close();
 modal.onclick=e=>{if(e.target===modal)modal.close()};
}
function openBrief(p){
 const isGift=!p||p.gift;
 const select=$('gift-option');
 $('brief').reset();
 $('feedback').textContent='';
 $('req-title').textContent=isGift?'Hỏi về quà tặng':p.name;
 select.closest('label').hidden=!isGift;
 $('brief').querySelector('.pair').hidden=!isGift;
 select.replaceChildren(new Option('Nhờ tư vấn chọn mẫu',''),...products.filter(row=>row.gift).map(row=>new Option(row.name,row.name)));
 select.value=p?.gift?p.name:'';
 const d=new Date();
 $('when').min=new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,10);
 const refresh=()=>{
   const item=isGift?'hộp quà'+(select.value?' '+select.value:' doanh nghiệp'):p.name+(p.size?' ('+p.size+')':'');
   const qty=$('qty').value,when=$('when').value;
   $('message').value='Chào TERRE MONT, tôi muốn được tư vấn về '+item+'.'+(qty?' Số lượng dự kiến '+qty+' hộp.':'')+(when?' Tôi cần nhận ngày '+when.split('-').reverse().join('/')+'.':'')+' Nhờ bạn gửi thêm thông tin và báo giá. Cảm ơn bạn!';
   $('feedback').textContent='';
 };
 for(const el of [select,$('qty'),$('when')])el.oninput=refresh;
 $('message').oninput=()=>{$('feedback').textContent=''};
 refresh();$('request').showModal();
}
$('prepare').onclick=()=>openBrief(null);
$('brief').onsubmit=async e=>{
 e.preventDefault();
 const message=$('message');
 if(!message.value.trim()){message.focus();return}
 try{await navigator.clipboard.writeText(message.value);$('feedback').textContent='Đã chép lời nhắn. Mở Zalo để dán và gửi.'}
 catch{message.focus();message.select();$('feedback').textContent='Đã chọn nội dung. Hãy sao chép rồi mở Zalo.'}
};
function route(){
 const match=offline?location.hash.match(/^#sp\/([^/]+)/):location.pathname.match(/^\/san-pham\/([^/]+)\/?$/);
 try{activeId=match?decodeURIComponent(match[1]):''}catch{activeId='invalid'}
 current=products.find(p=>p.id===activeId);
 $('home').hidden=!!activeId;$('detail').hidden=!activeId;
 document.title=(current?.name||'Nông sản Tây Nguyên và quà tặng')+' | TERRE MONT';
 if(activeId){
   film.pause();
   $('detail').innerHTML=current?detail(current):'<h1>Chưa tìm thấy sản phẩm</h1><a href="'+(offline?'':'/')+'#shop">Xem danh mục →</a>';
   if(current){
     bindDetails();
     $('share').onclick=async()=>{
       const info={title:current.name+' | TERRE MONT',text:current.name+' · '+current.size};
       if(!offline)info.url=location.href;
       const text=offline?info.text+' · Zalo '+contacts.zalo:location.href;
       try{if(navigator.share){await navigator.share(info);return}await navigator.clipboard.writeText(text);$('copied').textContent=offline?'Đã sao chép thông tin sản phẩm.':'Đã sao chép liên kết.'}
       catch(e){if(e.name!=='AbortError')$('copied').textContent=text}
     };
   }
 }else play();
 channels();quick();
}
if(offline){
 document.querySelectorAll('a[href^="/"]').forEach(a=>a.setAttribute('href',a.getAttribute('href').slice(1)||'#main'));
 addEventListener('hashchange',()=>{route();if(activeId)scrollTo({top:0,behavior:'instant'});else $(location.hash.slice(1)||'main')?.scrollIntoView()});
}
document.addEventListener('error',e=>{
 const n=e.target;
 if(n.tagName==='IMG'&&!n.dataset.fallback){n.dataset.fallback='1';n.src=images['/media/logo.webp']||'/media/logo.webp'}
},true);
function quick(){
 document.body.classList.toggle('over-film',!activeId&&scrollY<48);
 $('quick').hidden=!!activeId||$('hero').getBoundingClientRect().bottom>85||$('lien-he').getBoundingClientRect().top<innerHeight;
}
addEventListener('scroll',quick,{passive:true});
addEventListener('resize',quick);
addEventListener('hashchange',quick);
render();showSpot();route();
if(!offline)import('/catalog-feed.js').then(({listen})=>listen((key,rows)=>{
 if(key==='products'){
   const map=new Map(initial.map(p=>[p.id,p]));
   for(const row of rows){
     if(!row.active||row.test||!row.name)continue;
     const prior=initial.find(p=>fold(p.name)===fold(row.name));
     const id=prior?.id||'tm-'+row.id;
     map.set(id,{...prior,id,name:row.name,cat:row.cat||prior?.cat||'Nông sản',size:row.size||prior?.size||'',image:photo(row.image)||prior?.image||'/media/logo.webp',gallery:String(row.gallery||'').split('\n').map(photo).filter(Boolean).slice(0,8),origin:row.origin,usage:row.usage,storage:row.storage,description:!row.description||row.description.startsWith('Sản phẩm minh họa')?prior?.description||'':row.description});
   }
   products=[...map.values()];render();showSpot();if(activeId)route();
 }
 if(key==='settings'){
   contacts={...defaults,...Object.fromEntries(Object.entries(rows[0]||{}).filter(([,v])=>typeof v==='string'&&v.trim()))};channels();
 }
 if(key==='posts'){
   $('news').hidden=!rows.length;
   $('news').innerHTML=rows.map(p=>'<article><h3>'+esc(p.title)+'</h3><p>'+esc(p.body)+'</p></article>').join('');
 }
 if(key==='appearance'||key==='banners'){
   const row=rows[0]||{};
   if(row.title||row.headline)$('headline').textContent=row.title||row.headline;
   if(row.subtitle)$('intro').textContent=row.subtitle;
   if(row.story)$('storytext').textContent=row.story;
   if(key==='banners'){
     custom=safeURL(row.video)?.href||'';disabled=!!row.videoDisabled;
     $('play').hidden=disabled;$('location').hidden=disabled||!!custom;
     if(photo(row.image))$('hero').style.setProperty('--poster','url("'+photo(row.image)+'")');
     if(disabled){film.pause();film.style.visibility='hidden'}else play();
   }
 }
})).catch(()=>console.info('Đang dùng danh mục có sẵn.'));
