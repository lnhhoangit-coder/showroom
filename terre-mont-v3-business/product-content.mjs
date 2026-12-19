import { readFile, writeFile } from 'node:fs/promises';
const newline = String.fromCharCode(10);
const dataPath = 'public/illustrations.js';
const source = await readFile(dataPath, 'utf8');
const start = source.indexOf('['), end = source.lastIndexOf(']');
if (start < 0 || end < start) throw new Error('Không đọc được dữ liệu minh họa sản phẩm');
const products = JSON.parse(source.slice(start, end + 1));
const descriptions = {
  'v2-illustration-0': 'Cà phê gói 250 g dành cho pha phin tại nhà. Có thể thưởng thức nguyên chất, thêm đá hoặc pha cùng sữa đặc tùy khẩu vị.',
  'v2-illustration-1': 'Cà phê rang mộc gói 500 g, phù hợp để pha thường xuyên tại nhà. Thử pha phin đậm rồi thêm đá hoặc pha cùng sữa tươi.',
  'v2-illustration-2': 'Trà thảo mộc gói 100 g cho một ấm trà ấm vào buổi chiều. Có thể thêm chút mật ong khi trà đã nguội bớt.',
  'v2-illustration-3': 'Trà xanh gói 100 g để pha ấm và rót mời khách. Pha từng lượt ngắn để điều chỉnh độ đậm theo khẩu vị.',
  'v2-illustration-4': 'Mật ong cao nguyên gói 350 g, có thể dùng cùng trà, phết lên bánh mì hoặc trộn với sữa chua cho bữa sáng.',
  'v2-illustration-5': 'Hạt mắc ca gói 250 g dùng làm món ăn nhẹ, rắc lên yến mạch hoặc bày cùng trà khi có khách.',
  'v2-illustration-6': 'Hộp quà gồm trà xanh, mật ong và hạt mắc ca theo mẫu tham khảo. Thành phần, quy cách đóng gói và giá cần xác nhận trước khi đặt.',
  'v2-illustration-7': 'Hộp quà tuyển chọn sản vật cao nguyên theo mẫu tham khảo. Thành phần, quy cách đóng gói và giá cần xác nhận trước khi đặt.'
};
for (const product of products) {
  if (descriptions[product.id]) product.description = descriptions[product.id];
  if (product.price === 0 || product.price == null) product.price = null;
}
await writeFile(dataPath, 'export default ' + JSON.stringify(products) + ';' + newline, 'utf8');
let html = await readFile('public/index.html', 'utf8');
for (const amount of ['500.000.000 ₫', '700.000.000 ₫', '1.000.000.000 ₫']) {
  html = html.replace('<p class="gift-price">' + amount + '</p>', '<p class="gift-price">Mẫu tham khảo · chưa mở bán</p>');
}
const esc = s => s.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;');
function setMeta(attribute, name, content) {
  const a = html.indexOf('<meta ' + attribute + '="' + name + '"');
  const b = html.indexOf("<meta " + attribute + "='" + name + "'");
  const startTag = a >= 0 ? a : b;
  const tag = '<meta ' + attribute + '="' + name + '" content="' + esc(content) + '">';
  if (startTag >= 0) {
    const endTag = html.indexOf('>', startTag);
    html = html.slice(0, startTag) + tag + html.slice(endTag + 1);
  } else html = html.replace('</head>', tag + '</head>');
}
function setLink(rel, href) {
  const startTag = html.indexOf('<link rel="' + rel + '"');
  const tag = '<link rel="' + rel + '" href="' + esc(href) + '">';
  if (startTag >= 0) {
    const endTag = html.indexOf('>', startTag);
    html = html.slice(0, startTag) + tag + html.slice(endTag + 1);
  } else html = html.replace('</head>', tag + '</head>');
}
setLink('canonical','https://terre-mont.vercel.app/');
setLink('icon','/media/logo.webp');
setMeta('property','og:title','TERRE MONT BUSINESS | Nông sản cao nguyên');
setMeta('property','og:description','Khám phá cà phê, trà, nông sản cao nguyên và bộ quà Tết TERRE MONT.');
setMeta('property','og:type','website');
setMeta('property','og:url','https://terre-mont.vercel.app/');
setMeta('property','og:site_name','TERRE MONT');
setMeta('property','og:locale','vi_VN');
setMeta('property','og:image','https://terre-mont.vercel.app/media/terre-mont-hop-qua-2027.jpg');
setMeta('name','twitter:card','summary_large_image');
setMeta('name','twitter:title','TERRE MONT BUSINESS | Nông sản cao nguyên');
setMeta('name','twitter:description','Khám phá cà phê, trà, nông sản cao nguyên và bộ quà Tết TERRE MONT.');
setMeta('name','twitter:image','https://terre-mont.vercel.app/media/terre-mont-hop-qua-2027.jpg');
const graph={'@context':'https://schema.org','@graph':[
  {'@type':'Organization','@id':'https://terre-mont.vercel.app/#organization',name:'TERRE MONT',url:'https://terre-mont.vercel.app/',logo:'https://terre-mont.vercel.app/media/logo.webp'},
  {'@type':'WebSite','@id':'https://terre-mont.vercel.app/#website',name:'TERRE MONT BUSINESS',url:'https://terre-mont.vercel.app/',inLanguage:'vi-VN',publisher:{'@id':'https://terre-mont.vercel.app/#organization'}}
]};
const ld='<script id="tm-seo-jsonld" type="application/ld+json">'+JSON.stringify(graph)+'</script>';
const old=html.indexOf('<script id="tm-seo-jsonld"');
if(old>=0){const end=html.indexOf('</script>',old)+9;html=html.slice(0,old)+ld+html.slice(end)}else html=html.replace('</head>',ld+'</head>');
await writeFile('public/index.html',html,'utf8');
for (const path of ['public/customer-account.html','public/ai.html']) {
  let page=await readFile(path,'utf8');
  if(!page.includes('name="robots"')){
    const tag='<meta name="robots" content="noindex,nofollow">';
    const head=page.indexOf('<head>');
    const viewport=page.indexOf('<meta name="viewport"');
    if(head>=0) page=page.slice(0,head+6)+tag+page.slice(head+6);
    else if(viewport>=0) page=page.slice(0,viewport)+tag+page.slice(viewport);
    else page=page.replace('<html','<html'+tag);
  }
  await writeFile(path,page,'utf8');
}
console.log('SEO metadata ready; TEST pages remain noindex.');
