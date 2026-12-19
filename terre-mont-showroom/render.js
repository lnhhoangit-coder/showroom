function renderKit(media, offline) {
  const esc = x => String(x ?? '').replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;');
  const path = p => (offline ? '#sp/' : '/san-pham/') + encodeURIComponent(p.id);
  const card = p => `<a class="card" href="${path(p)}"><span class="photo"><img loading="lazy" alt="${esc(p.name)}" src="${esc(media(p.image))}" width="500" height="500"></span><small>${esc(p.gift?'Tết 2027':p.cat)} · ${esc(p.size || 'Liên hệ')}</small><h3>${esc(p.name)}</h3></a>`;
  const detail = p => {
    const main = media(p.image);
    const images = [main,...(p.gallery||[])];
    const back = (offline?'':'/')+(p.gift?'#tet':'#shop');
    return `<a class="back" href="${back}">← ${p.gift?'Quà Tết 2027':'Tất cả sản phẩm'}</a>
    <article class="detail"><div class="gallery"><img id="primary" src="${esc(main)}" alt="${esc(p.name)}">
    ${images.length>1?images.map((url,i)=>`<button aria-label="Ảnh ${i+1}"><img src="${esc(url)}" alt=""></button>`).join(''):''}
    </div><div><p class="kicker">${esc(p.cat)}</p><h1>${esc(p.name)}</h1>
    <p>${esc(p.description)}</p>
    ${p.items?'<ul>'+p.items.map(s=>'<li>'+esc(s)+'</li>').join('')+'</ul>':''}
    ${[['Quy cách',p.size],['Xuất xứ',p.origin],['Cách dùng',p.usage],['Bảo quản',p.storage || (p.gift || p.cat==='Quà tặng'?'Theo hướng dẫn trên từng sản phẩm trong hộp.':'Để nơi khô ráo, tránh nắng trực tiếp. Ưu tiên hướng dẫn trên bao bì.')]].filter(([,v])=>v).map(([label,v])=>'<div><b>'+label+'</b> · '+esc(v)+'</div>').join('')}
    <strong>Liên hệ tư vấn và báo giá</strong><div class="actions"><a class="btn solid" data-channel="zalo" href="https://zalo.me/0907029995">Nhắn Zalo ↗</a><a class="btn" data-channel="phone" href="tel:0907029995">Gọi ngay</a><a class="btn" data-channel="messenger" href="https://m.me/100084456476146">Messenger</a></div>
    <button id="share" class="textlink">Chia sẻ sản phẩm ↗</button><p id="copied" role="status"></p><small>Hình ảnh minh họa. Vui lòng liên hệ để xác nhận quy cách thực tế.</small></div></article>`;
  };
  return {esc,card,detail,path};
}
if(typeof module!=='undefined')module.exports=renderKit;
