const fs=require('node:fs'),path=require('node:path');
const products=require('./products.json'),kit=require('./render.js');
const read=f=>fs.readFileSync(f,'utf8');
const write=(file,s)=>{fs.mkdirSync(path.dirname(file),{recursive:true});fs.writeFileSync(file,s)};
const base=new URL(process.env.SITE_URL||'https://terre-mont.vercel.app').origin;
const analytics=/^G-[A-Z0-9]+$/.test(process.env.GA_ID||'')?process.env.GA_ID:'';
const template=read('index.html'),code=read('render.js')+'\n'+read('site.js');
const {esc,card,detail,path:href}=kit(v=>v,false);
const inline=f=>'data:'+({png:'image/png',webp:'image/webp',jpg:'image/jpeg',mp4:'video/mp4',woff2:'font/woff2'})[f.split('.').pop()]+';base64,'+fs.readFileSync(f).toString('base64');
const images={};
const homeTitle='Nông sản Tây Nguyên và quà tặng | TERRE MONT';
function page(product,offline=false){
 const title=product?product.name+' | TERRE MONT':homeTitle;
 const description=product?.description||'Khám phá cà phê, trà, mật ong, nông sản Tây Nguyên và các mẫu hộp quà Tết 2027 từ TERRE MONT.';
 const url=base+(product?href(product)+'/':'/');
 const image=base+(product?.image||'/media/terre-mont-hop-qua-2027.jpg');
 const schema=product?{'@type':'Product',name:product.name,image,description,category:product.cat,brand:{'@type':'Brand',name:'TERRE MONT'},url}:{'@type':'Organization',name:'TERRE MONT',url,logo:base+'/media/logo.webp'};
 const tags='<title>'+esc(title)+'</title><meta name="description" content="'+esc(description)+'"><link rel="canonical" href="'+url+'">'+
 Object.entries({title,description,image,url,type:'website',locale:'vi_VN'}).map(([k,v])=>'<meta property="og:'+k+'" content="'+esc(v)+'">').join('')+
 '<meta name="twitter:card" content="summary_large_image"><script type="application/ld+json">'+JSON.stringify({'@context':'https://schema.org',...schema}).replaceAll('<','\\u003c')+'</script>';
 const data={offline,images,products,video:offline?inline('media/mang-den-mobile.mp4'):'',analytics:offline?'':analytics};
 let html=template.replace('<!--meta-->',()=>tags).replace('<!--data-->',()=>'<script type="application/json" id="data">'+JSON.stringify(data).replaceAll('<','\\u003c')+'</script>');
 if(product)html=html.replace('id="detail" class="wrap" hidden','id="detail" class="wrap"').replace('id="home"','id="home" hidden').replace('<!--detail-->',()=>detail(product));
 if(!offline){
   if(analytics)html=html.replace('</head>','<script async src="https://www.googletagmanager.com/gtag/js?id='+analytics+'"></script><script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag("js",new Date());gtag("config","'+analytics+'");</script></head>');
   return html.replace('<!--cards-->',()=>products.filter(p=>!p.gift).map(card).join('')).replace('<!--gifts-->',()=>products.filter(p=>p.gift).map(card).join(''));
 }
 const css=read('site.css').replace(/url\(\/(.*?)\)/g,(_,f)=>'url('+inline(f)+')');
 return html.replace(/(src|href)="(\/media\/[^"]+)"/g,(_,a,f)=>a+'="'+images[f]+'"').replace('<link rel="stylesheet" href="/site.css">',()=>'<style>'+css+'</style>').replace('<script src="/site.js" defer></script>',()=>'<script>'+code+'</script>');
}
const seen=new Set();
for(const p of products){
 if(!/^[a-z0-9-]+$/.test(p.id)||seen.has(p.id)||!fs.existsSync('.'+p.image))throw Error('Kiểm tra sản phẩm '+p.id);
 seen.add(p.id);
}
if(process.argv.includes('--preview')){
 for(const f of fs.readdirSync('media'))if(!f.endsWith('.mp4'))images['/media/'+f]=inline('media/'+f);
 write('Terre-Mont-Preview.html',page(null,true));
}else{
 for(const dir of ['media','fonts'])fs.cpSync(dir,'public/'+dir,{recursive:true});
 for(const f of fs.readdirSync('internal'))write('public/'+(f==='admin.html'?'admin/index.html':f),read('internal/'+f));
 for(const f of ['catalog-feed.js','site.css'])write('public/'+f,read(f));
 write('public/site.js',code);
 write('public/index.html',page(null));
 for(const p of products)write('public'+href(p)+'/index.html',page(p));
 write('public/robots.txt','User-agent: *\nAllow: /\nDisallow: /api/\nSitemap: '+base+'/sitemap.xml\n');
 write('public/sitemap.xml','<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+['/',...products.map(p=>href(p)+'/')].map(u=>'<url><loc>'+base+u+'</loc></url>').join('')+'</urlset>');
}
console.log('TERRE MONT · '+products.length+' trang chi tiết');
