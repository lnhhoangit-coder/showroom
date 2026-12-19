import {api} from './backend.js';
const $=id=>document.getElementById(id);
const admin=location.hash==='#admin';
let products=[],lots=[],orders=[],reportData={};
const money=n=>Number(n).toLocaleString('vi-VN')+' ₫';
function text(tag,value,parent){const e=document.createElement(tag);e.textContent=value;parent.append(e);return e}
if(admin){
 document.querySelector('main').hidden=true;
 const {auth,access}=await import('./admin-auth.js');
 await auth.authStateReady();
 try{await access();document.querySelector('main').hidden=false;}catch{location.replace('/admin');throw new Error('Admin sign-in required');}

 $('business').hidden=false;
 $('notice').textContent='Công cụ AI dùng dữ liệu TEST trên trình duyệt. Bản nháp cần được kiểm tra trước khi dùng.';
 for(const [value,label] of [['description','Viết mô tả sản phẩm'],['careDraft','Soạn phản hồi CSKH']]){const o=text('option',label,$('task'));o.value=value}
}
const today=new Date().toLocaleDateString('en-CA',{timeZone:'Asia/Ho_Chi_Minh'});
$('to').value=today;
const start=new Date(today+'T00:00:00+07:00');start.setDate(start.getDate()-29);
$('from').value=start.toLocaleDateString('en-CA',{timeZone:'Asia/Ho_Chi_Minh'});
function updateProducts(rows){
 products=rows.filter(p=>!p.test);
 const selected=$('product').value;
 $('product').replaceChildren();
 for(const p of products){const o=text('option',p.name,$('product'));o.value=p.id}
 if(products.some(p=>p.id===selected)) $('product').value=selected;
 calculate();
}
function calculate(){
 if(!admin)return;
 const from=$('from').value,to=$('to').value;
 if(!from||!to||from>to){$('summary').textContent='Vui lòng chọn khoảng ngày hợp lệ.';reportData={error:'Khoảng ngày chưa hợp lệ'};return}
 const end=Date.parse(to+'T23:59:59+07:00'),begin=Date.parse(from+'T00:00:00+07:00');
 const completed=orders.filter(o=>o.status==='Hoàn thành');
 const done=completed.filter(o=>Date.parse(o.completedAt)>=begin&&Date.parse(o.completedAt)<=end);
 const revenue=done.reduce((s,o)=>s+(Number(o.total)||0),0);
 const alerts=[];
 for(const p of products)if(Number(p.stock)<=$('low').value)alerts.push({name:p.name,warning:'Tồn thấp: '+p.stock});
 for(const lot of lots.filter(l=>Number(l.qty)>0)){
  if(!lot.expiry){alerts.push({name:lot.sku+' / '+lot.lot,warning:'Thiếu hạn dùng'});continue}
  const days=Math.round((Date.parse(lot.expiry+'T00:00:00+07:00')-Date.parse(today+'T00:00:00+07:00'))/86400000);
  if(days<=Number($('days').value))alerts.push({name:lot.sku+' / '+lot.lot,warning:days<0?'Đã hết hạn '+Math.abs(days)+' ngày':'Còn '+days+' ngày, tồn '+lot.qty});
 }
 const period=Math.max(1,Math.round((Date.parse(to)-Date.parse(from))/86400000)+1);
 const recommendations=products.map(p=>{
  const sold=done.flatMap(o=>o.lines||[]).filter(l=>l.id===p.id||l.sku===p.sku).reduce((s,l)=>s+Math.max(0,Number(l.qty)||0),0);
  return {name:p.name,sold,stock:Number(p.stock)||0,suggested:Math.max(0,Math.ceil(sold/period*14)-(Number(p.stock)||0))};
 }).filter(p=>p.sold>0);
 reportData={source:'TEST trên trình duyệt',from,to,completedOrders:done.length,revenue,ordersMissingCompletionDate:completed.filter(o=>!o.completedAt||!Number.isFinite(Date.parse(o.completedAt))).length,alerts,recommendations};
 $('summary').textContent=done.length+' đơn hoàn thành · Doanh thu '+money(revenue)+' · '+reportData.ordersMissingCompletionDate+' đơn thiếu ngày hoàn thành được loại khỏi kỳ.';
 $('alerts').replaceChildren();for(const a of alerts){const tr=text('tr','',$('alerts'));text('td',a.name,tr);text('td',a.warning,tr)}
 if(!alerts.length){const tr=text('tr','',$('alerts'));text('td','Chưa có cảnh báo theo ngưỡng đã chọn.',tr).colSpan=2}
 $('restock').replaceChildren();for(const p of recommendations)text('li',p.name+': bán '+p.sold+', tồn '+p.stock+', gợi ý nhập '+p.suggested,$('restock'));
 if(!recommendations.length)text('li','Chưa có dữ liệu bán hoàn thành trong kỳ để đề xuất nhập hàng.',$('restock'));
}
$('task').onchange=()=>{$('productLabel').hidden=$('task').value!=='description'};
$('refresh').onclick=calculate;
async function ask(question,context){
 $('send').disabled=true;$('report').disabled=true;$('status').textContent='AI đang xử lý…';$('answer').textContent='';
 try{
 const r=await fetch('/api/ai',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({question,context:JSON.stringify(context)})});
 const data=await r.json();
 if(!r.ok)throw Error(data.error+(data.providerStatus?' ('+data.providerStatus+')':''));
 $('answer').textContent=data.text;$('status').textContent='Bản trả lời AI — vui lòng kiểm tra trước khi sử dụng.';
 }catch(e){$('status').textContent=e.message}
 finally{$('send').disabled=false;$('report').disabled=false}
}
$('ask').onsubmit=e=>{
 e.preventDefault();
 const selected=products.find(p=>p.id===$('product').value);
 const list=$('task').value==='description'?[selected].filter(Boolean):products.filter(p=>p.active);
 const catalog=list.map(p=>({name:p.name,category:p.cat,size:p.size,price:p.price,description:p.description,stock:p.stock}));
 ask(($('task').value==='description'?'Soạn mô tả dạng bản nháp cho sản phẩm. ':'')+$('question').value,{source:'TEST',products:catalog,contact:'Hotline/Zalo 0907029995',policies:'Chưa có chính sách đổi trả, giao hàng được xác nhận.'});
};
$('report').onclick=()=>{calculate();if(!reportData.error)ask('Tổng hợp báo cáo kinh doanh ngắn, cảnh báo và gợi ý nhập hàng. Nêu rõ giới hạn dữ liệu TEST.',reportData)};
$('download').onclick=()=>{
 calculate();const blob=new Blob([JSON.stringify(reportData,null,2)],{type:'application/json'});
 const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='TERRE-MONT-bao-cao-TEST.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
};
api.watch('products',updateProducts,e=>{$('status').textContent=e.message});
if(admin){api.watch('lots',r=>{lots=r;calculate()});api.watch('orders',r=>{orders=r;calculate()})}
