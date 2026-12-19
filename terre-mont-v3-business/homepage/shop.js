import v2Illustrations from './illustrations.js';
import { setBannerVideo } from './banner-video.js?v=fast-start-1207';
import { renderSupport } from './support.js?v=lien-he-chinh-thuc';
import highlandProducts from './tay-nguyen.js';
const illustrations = [...v2Illustrations, ...highlandProducts];
const highlandNames = new Set(highlandProducts.map(product => product.name));
const highlandFilter = 'series:tay-nguyen';
import { salesForm } from './operations.js';
let api;
import {money,node,img,button as b} from './model.js';const editorialDescriptions = new Map(Object.entries({
  "Cà phê cao nguyên": "Cà phê gói 250 g dành cho những buổi sáng pha phin. Dùng đen đá hoặc thêm sữa đặc tùy khẩu vị.",
  "Cà phê rang mộc": "Cà phê rang mộc gói 500 g, phù hợp để pha thường xuyên tại nhà. Thử pha phin đậm rồi thêm đá hoặc pha cùng sữa tươi.",
  "Trà thảo mộc": "Trà thảo mộc gói 100 g cho một ấm trà ấm vào buổi chiều. Có thể thêm chút mật ong khi trà đã nguội bớt.",
  "Trà xanh cao nguyên": "Trà xanh gói 100 g để pha ấm và rót mời khách. Thử pha từng lượt ngắn để điều chỉnh độ đậm theo khẩu vị.",
  "Mật ong cao nguyên": "Mật ong dùng cùng trà, phết lên bánh mì nướng hoặc trộn với sữa chua cho bữa sáng.",
  "Hạt mắc ca": "Hạt mắc ca gói 250 g dùng làm món ăn nhẹ, rắc lên yến mạch hoặc bày cùng trà khi có khách.",
  "Bộ quà Hương Núi": "Hộp quà ba món cho một chuyến ghé thăm hoặc lời cảm ơn. Phù hợp với người thích khám phá hương vị cao nguyên.",
  "Bộ quà Tinh Hoa": "Hộp quà bốn món để gửi biếu gia đình, đồng nghiệp hoặc đối tác trong những dịp sum họp."
}));
const searchKey = value => String(value ?? '').toLocaleLowerCase('vi').normalize('NFD').replace(/\p{Diacritic}/gu, '').replaceAll('đ', 'd').trim();
function productDescription(product) {
  const own = product.description?.trim();
  if (own && own !== 'Sản phẩm minh họa dùng để kiểm thử.' && !own.startsWith('Sản phẩm minh họa. Ảnh và giá mang tính tham khảo.')) return own;
  return editorialDescriptions.get(product.name) || own || '';
}
function productPhoto(product) {
  const fallback = illustrations.find(item => item.name === product.name)?.image;
  const source = img(product.image) || fallback;
  const placeholder = () => node('div', product.cat || 'TERRE MONT', 'art');
  const atlas = highlandProducts.find(item => item.name === product.name)?.atlas;
  if (!source && atlas) {
    const frame = node('div', undefined, 'atlas-photo');
    for (const key of ['cols', 'rows', 'col', 'row']) frame.style.setProperty('--' + key, atlas[key]);
    const photo = node('img');
    photo.src = atlas.url;
    photo.alt = product.name + ' (ảnh minh họa)';
    photo.loading = 'lazy';
    photo.decoding = 'async';
    photo.addEventListener('error', () => frame.replaceWith(placeholder()));
    frame.append(photo);
    return frame;
  }
  if (!source) return placeholder();
  const photo = node('img');
  photo.src = source;
  photo.alt = product.name;
  photo.loading = 'lazy';
  photo.decoding = 'async';
  photo.addEventListener('error', () => {
    if (fallback && photo.getAttribute('src') !== fallback) photo.src = fallback;
    else photo.replaceWith(placeholder());
  });
  return photo;
}

const $=x=>document.getElementById(x);const s={products:[],categories:[],posts:[],banners:[],appearance:[],settings:[]};let cart={};try{const v=JSON.parse(localStorage.getItem('tm-cart-v3-test')||'{}');for(const [k,n] of Object.entries(v))if(Number.isSafeInteger(n)&&n>0&&n<=99)cart[k]=n}catch{}let cartReady=false;function count(){$('cart').textContent='Giỏ ('+Object.values(cart).reduce((a,b)=>a+b,0)+')';if(cartReady&&api)api.saveCart(cart).catch(()=>$('mode').textContent='Không lưu được giỏ hàng lên Firebase.')}function visible(p){return p.active===true&&!p.test}const navigation = document.querySelector('.store-nav');
const desktopPointer = matchMedia('(hover: hover) and (pointer: fine) and (min-width: 671px)');
let openGroup = null;
let openFromHover = false;

function closeNavigation(restoreFocus = false) {
  if (!openGroup) return;
  const { trigger, panel } = openGroup;
  openGroup = null;
  openFromHover = false;
  trigger.setAttribute('aria-expanded', 'false');
  panel.hidden = true;
  if (restoreFocus) trigger.focus();
}

function openNavigation(group, hover) {
  if (openGroup !== group) closeNavigation();
  openGroup = group;
  openFromHover = hover;
  group.trigger.setAttribute('aria-expanded', 'true');
  group.panel.hidden = false;
}

for (const container of navigation.querySelectorAll('.nav-group')) {
  const trigger = container.querySelector('.nav-toggle');
  const panel = $(trigger.getAttribute('aria-controls'));
  const group = { trigger, panel };
  container.addEventListener('pointerenter', event => {
    if (event.pointerType === 'mouse' && desktopPointer.matches && openGroup !== group) openNavigation(group, true);
  });
  container.addEventListener('pointerleave', event => {
    if (event.pointerType === 'mouse' && openGroup === group && openFromHover && !container.contains(document.activeElement)) closeNavigation();
  });
  container.addEventListener('focusout', event => {
    if (openGroup === group && !container.contains(event.relatedTarget)) closeNavigation();
  });
  trigger.addEventListener('click', () => {
    if (openGroup === group && !openFromHover) closeNavigation();
    else openNavigation(group, false);
  });
}

desktopPointer.addEventListener('change', () => closeNavigation());
document.addEventListener('pointerdown', event => {
  if (!navigation.contains(event.target)) closeNavigation();
});
document.addEventListener('keydown', event => {
  if (event.key !== 'Escape' || !openGroup || $('basket').open) return;
  event.preventDefault();
  closeNavigation(true);
});

navigation.addEventListener('click', event => {
  const link = event.target.closest('a');
  if (!link || event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  closeNavigation();
  if (!link.dataset.catalog) return;
  $('cat').value = link.dataset.catalog;
  $('q').value = link.dataset.product || '';
  render();
});

let lastMenu = '';
function renderCatalogMenu(products, categories) {
  const groups = new Map();
  for (const name of categories) groups.set(name, []);
  for (const product of products) {
    if (groups.has(product.cat)) groups.get(product.cat).push(product.name);
  }
  const visibleGroups = [...groups].filter(([, names]) => names.length > 0);
  const signature = JSON.stringify(visibleGroups);
  if (signature === lastMenu) return;
  lastMenu = signature;

  const sections = visibleGroups.map(([name, names]) => {
    const section = node('div');
    const category = node('a', name, 'nav-category');
    category.href = '#shop';
    category.dataset.catalog = name;
    const list = node('ul', undefined, 'nav-links');
    for (const productName of new Set(names)) {
      const item = node('li');
      const link = node('a', productName);
      link.href = '#shop';
      link.dataset.catalog = name;
      link.dataset.product = productName;
      item.append(link);
      list.append(item);
    }
    section.append(category, list);
    return section;
  });
  $('nav-categories').replaceChildren(...sections);
}

function render() {
  const appearance = s.appearance[0] || {};
  const settings = s.settings[0] || {};
  renderSupport(settings);
  const banner = s.banners.find(row => row.active);
  setBannerVideo(banner);
  $('brand').textContent = settings.brand || 'TERRE MONT';
  const title = banner?.title || appearance.headline;
  if (title) $('headline').textContent = title;
  else $('headline').replaceChildren('Tinh hoa từ đất.', node('br'), 'Hương vị từ núi.');
  $('subtitle').textContent = banner?.subtitle || appearance.subtitle || 'Cà phê cho buổi sáng, trà cho buổi chuyện trò và những món quà mang hương vị cao nguyên.';
  $('story-default').hidden = Boolean(appearance.story);
  $('storytext').hidden = !appearance.story;
  $('storytext').textContent = appearance.story || '';
  $('contact').textContent = [settings.slogan || 'Tinh hoa từ đất – hương vị từ núi', settings.phone, settings.email, settings.address].filter(Boolean).join(' · ');

  const bannerPhoto = img(banner?.image);
  if (bannerPhoto) $('hero').style.setProperty('--hero-photo', 'url(' + JSON.stringify(bannerPhoto) + ')');
  else $('hero').style.removeProperty('--hero-photo');

  const names = new Set(s.products.map(product => product.name));
  const products = [...s.products, ...illustrations.filter(product => !names.has(product.name))].filter(visible);
  const categories = [...new Set([...s.categories.map(row => row.name), ...products.map(product => product.cat)].filter(Boolean))];
  renderCatalogMenu(products, categories);
  const filter = $('cat');
  const selected = filter.value;
  const options = [['Tất cả', 'Tất cả'], [highlandFilter, 'Tuyển chọn Tây Nguyên'], ...categories.map(name => [name, name])];
  filter.replaceChildren(...options.map(([value, label]) => {
    const option = node('option', label);
    option.value = value;
    return option;
  }));
  if (options.some(([value]) => value === selected)) filter.value = selected;

  const query = searchKey($('q').value);
  const items = $('items');
  items.replaceChildren();
  for (const product of products) {
    const matchesCategory = filter.value === highlandFilter
      ? highlandNames.has(product.name)
      : filter.value === 'Tất cả' || product.cat === filter.value;
    const indexed = searchKey([product.name, product.cat, product.sku].filter(Boolean).join(' '));
    if (!matchesCategory || !indexed.includes(query)) continue;

    const card = node('article', undefined, 'product');
    const info = node('div', undefined, 'info');
    const stock = Number(product.stock || 0);
    const isHighlandDraft = String(product.id).startsWith('tay-nguyen-');
    const isIllustration = isHighlandDraft || String(product.id).startsWith('v2-illustration-');
    const status = stock > 0 ? 'Có hàng TEST' : isIllustration ? 'Sản phẩm minh họa' : 'Hết hàng';
    info.append(
      node('small', product.cat),
      node('h3', product.name),
      node('p', product.size || '', 'product-size'),
      node('p', productDescription(product), 'description'),
      node('strong', product.price == null ? 'Chưa có giá bán' : money(product.price)),
      node('p', status, 'muted')
    );
    if (!isHighlandDraft) {
      const add = b('Thêm giỏ hàng', () => {
        cart[product.id] = Math.min(99, stock, (cart[product.id] || 0) + 1);
        count();
      }, 'primary');
      add.disabled = stock <= 0;
      info.append(add);
    }
    card.append(productPhoto(product), info);
    items.append(card);
  }
  if (!items.children.length) items.append(node('p', 'Chưa có sản phẩm phù hợp.'));

  const posts = s.posts.filter(post => post.active);
  $('news').hidden = !posts.length;
  $('posts').replaceChildren(...posts.map(post => {
    const article = node('article', undefined, 'panel');
    article.append(node('h3', post.title), node('p', post.body));
    return article;
  }));
}

function basket(){const d=$('basket');d.replaceChildren(node('h2','Giỏ hàng'));const lines=[];for(const p of s.products.filter(x=>visible(x)&&cart[x.id])){const qty=Math.min(cart[p.id],Number(p.stock||0));if(qty<=0)continue;lines.push({id:p.id,name:p.name,qty,price:p.price});const row=node('p',p.name+' × '+qty+' · '+money(p.price*qty));row.append(b('−',()=>{cart[p.id]--;if(cart[p.id]<=0)delete cart[p.id];count();basket()}));d.append(row)}const total=lines.reduce((a,x)=>a+x.qty*x.price,0);d.append(node('h3', money(total)));
if (lines.length && api) d.append(salesForm(s.products, api, false, lines, () => { cart = {}; count(); }));
d.append(b('Đóng',()=>d.close()));if(!d.open)d.showModal()}$('cart').onclick=basket;$('q').oninput=render;$('cat').onchange=render;count();render();try{({api}=await import('./backend.js'));const pending={...cart};try{cart={...await api.loadCart(),...pending}}catch{}cartReady=true;count();render();for(const k of Object.keys(s))api.watch(k,x=>{s[k]=x;render();$('mode').textContent='TERRE MONT BUSINESS · Ảnh sản phẩm minh họa, giá chỉ để tham khảo.'},e=>{$('mode').textContent='Lỗi dữ liệu: '+(e.code||e.message)})}catch(e){$('mode').textContent='Không tải được dữ liệu TEST.'}


