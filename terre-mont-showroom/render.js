function renderKit(media, offline) {
  const esc = x => String(x ?? '').replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;');
  const path = p => (offline ? '#sp/' : '/san-pham/') + encodeURIComponent(p.id);
  const card = p => `<a class="card" href="${path(p)}"><span class="photo"><img loading="lazy" alt="" src="${esc(media(p.image))}" width="500" height="500"><span class="view">Xem chi tiết ↗</span></span><small>${esc(p.gift?'Tết 2027':p.cat)} · ${esc(p.size || 'Liên hệ')}</small><h3>${esc(p.name)}</h3>${p.gift?'<p>'+esc(p.description)+'</p>':''}</a>`;
  const detail = p => {
    const main = media(p.image);
    const images = [main,...(p.gallery||[])];
    const back = (offline?'':'/')+(p.gift?'#tet':'#shop');
    return `<a class="back" href="${back}">← ${p.gift?'Quà Tết 2027':'Tất cả sản phẩm'}</a>
    <article class="detail"><div class="gallery"><button id="expand" type="button" aria-label="Phóng to ảnh sản phẩm"><img id="primary" src="${esc(main)}" alt="${esc(p.name)}"><span aria-hidden="true"><svg viewBox="0 0 24 24"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6M7 10h6m-3-3v6"/></svg></span></button>
    ${images.length>1?images.map((url,i)=>`<button aria-label="Ảnh ${i+1}"><img src="${esc(url)}" alt=""></button>`).join(''):''}
    </div><div><p class="kicker">${esc(p.cat)}</p><h1>${esc(p.name)}</h1>
    <p>${esc(p.description)}</p>
    ${p.items?'<ul>'+p.items.map(s=>'<li>'+esc(s)+'</li>').join('')+'</ul>':''}
    ${[['Quy cách',p.size],['Xuất xứ',p.origin],['Cách dùng',p.usage],['Bảo quản',p.storage || (p.gift || p.cat==='Quà tặng'?'Theo hướng dẫn trên từng sản phẩm trong hộp.':'Để nơi khô ráo, tránh nắng trực tiếp. Ưu tiên hướng dẫn trên bao bì.')]].filter(([,v])=>v).map(([label,v])=>'<div><b>'+label+'</b> · '+esc(v)+'</div>').join('')}
    <strong>Liên hệ tư vấn và báo giá</strong><div class="actions"><a class="btn solid" data-channel="zalo" href="https://zalo.me/0907029995">Nhắn Zalo ↗</a><a class="btn" data-channel="phone" href="tel:0907029995">Gọi ngay</a><a class="btn" data-channel="messenger" href="https://m.me/100084456476146">Messenger</a></div>
    <div class="secondary"><button id="inquire" class="textlink">${p.gift?'Hỏi về hộp quà':'Soạn lời hỏi về sản phẩm'}</button><button id="share" class="textlink">Chia sẻ ↗</button></div><p id="copied" role="status"></p><small>Hình ảnh minh họa. Vui lòng liên hệ để xác nhận quy cách thực tế.</small></div></article><section id="related"><p class="kicker">Khám phá thêm</p><h2>Có thể bạn cũng thích</h2><div class="grid"></div></section>`;
  };
  return {esc,card,detail,path};
}
if(typeof module!=='undefined')module.exports=renderKit;
