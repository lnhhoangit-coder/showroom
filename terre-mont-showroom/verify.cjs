const {readFileSync:read,existsSync:exists,readdirSync:ls}=require('node:fs');
const assert=require('node:assert/strict');
const products=require('./products.json');
const html=f=>read('public/'+f,'utf8');
assert.equal(new Set(products.map(p=>p.id)).size,products.length);
const main=html('index.html'),map=html('sitemap.xml');
assert(!/noindex|customer-account|giỏ hàng|đăng ký|đăng nhập|đặt mua/i.test(main));
assert(!/saveCart|loadCart|checkout|createUserWithEmailAndPassword/.test(html('site.js')));
assert(html('admin/index.html').includes('admin-password'));
assert(html('admin.js').includes('admin-auth.js'));
assert(!exists('public/customer-account.html'));
assert.equal(ls('public/san-pham').length,products.length);
for(const p of products){
 const link='/san-pham/'+p.id, page=html(link.slice(1)+'/index.html');
 assert(exists('public'+p.image)&&main.includes(link)&&map.includes(link+'/'));
 assert(page.includes('<h1>'+p.name+'</h1>')&&page.includes('id="share"'));
 for(const ch of ['zalo','messenger','phone','facebook'])assert(page.includes('data-channel="'+ch+'"'));
}
for(const v of ['mang-den-mobile.mp4','mang-den.mp4']){
 const f=read('public/media/'+v);
 assert(f.indexOf('moov')>0 && f.indexOf('moov')<f.indexOf('mdat'));
}
console.log('Kiểm tra thành công',products.length,'trang chi tiết và 2 video.');
