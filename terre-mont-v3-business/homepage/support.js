import { node } from './model.js';

// Published TERRE MONT channels. Leave a field blank until the brand confirms it.
const published = {
  phone: '0907 029 995',
  zalo: '0907029995',
  messenger: 'https://www.facebook.com/profile.php?id=100084456476146',
  email: '',
  address: '',
  supportHours: ''
};

const get = id => document.getElementById(id);
const widget = get('support-widget');
const toggle = get('support-toggle');
const popover = get('support-popover');
const channelRows = [...document.querySelectorAll('.support-channels [data-channel]')];
const info = get('support-info');

function setOpen(open, restoreFocus = false) {
  toggle.setAttribute('aria-expanded', String(open));
  popover.hidden = !open;
  if (restoreFocus) toggle.focus();
}

toggle.addEventListener('click', () => setOpen(popover.hidden));
get('support-close').addEventListener('click', () => setOpen(false, true));
widget.querySelector('.support-more').addEventListener('click', () => setOpen(false));
document.addEventListener('pointerdown', event => {
  if (!popover.hidden && !widget.contains(event.target)) setOpen(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && !popover.hidden && !get('basket').open) {
    event.preventDefault();
    setOpen(false, true);
  }
});

const clean = value => typeof value === 'string' ? value.trim() : '';
function number(value) {
  const compact = clean(value).replace(/[\s.()-]/g, '');
  return /^\+?\d{8,15}$/.test(compact) ? compact : '';
}
function https(value) {
  try {
    const url = new URL(/^https:\/\//i.test(value) ? value : 'https://' + value);
    if (url.protocol === 'https:' && !url.port && !url.username && !url.password) return url;
  } catch {}
  return null;
}
function linkZalo(value) {
  if (!value) return '';
  const phone = number(value);
  if (phone && /^(?:0|\+84|84)\d{9}$/.test(phone)) {
    return 'https://zalo.me/' + phone.replace(/^(?:\+84|84)/, '0');
  }
  const url = https(value);
  if (url?.hostname === 'zalo.me' && /^\/[a-z\d._-]+\/?$/i.test(url.pathname)) return url.origin + url.pathname;
  return '';
}
function linkMessenger(value) {
  if (!value) return '';
  const url = https(value);
  if (!url) return '';
  let name = '';
  if (url.hostname === 'm.me') {
    name = /^\/([a-z\d._-]+)\/?$/i.exec(url.pathname)?.[1] || '';
  } else if (['www.facebook.com', 'facebook.com', 'm.facebook.com'].includes(url.hostname)) {
    if (url.pathname === '/profile.php') name = url.searchParams.get('id') || '';
    else name = /^\/people\/[^/]+\/(\d+)\/?$/.exec(url.pathname)?.[1]
      || /^\/([a-z\d._-]+)\/?$/i.exec(url.pathname)?.[1] || '';
  }
  return /^[a-z\d._-]+$/i.test(name) && !/^(share|profile\.php|pages|home\.php|login|groups|marketplace)$/i.test(name)
    ? 'https://m.me/' + name : '';
}
const channelLabels = {
  zalo: ['Mở cuộc trò chuyện Zalo', 'Nhắn Zalo'],
  messenger: ['Mở cuộc trò chuyện Messenger', 'Nhắn Messenger'],
  phone: ['Gọi TERRE MONT', 'Gọi ngay'],
  email: ['Gửi email cho TERRE MONT', 'Gửi email']
};
let lastSupport = '';
export function renderSupport(settings) {
  const values = Object.fromEntries(Object.entries(published).map(([key, value]) => [key, clean(settings[key]) || value]));
  const signature = JSON.stringify(values);
  if (lastSupport === signature) return;
  lastSupport = signature;
  const phone = number(values.phone);
  const email = /^[a-z\d._%+-]+@[a-z\d.-]+\.[a-z]{2,}$/i.test(values.email) ? values.email : '';
  const links = {
    zalo: [linkZalo(values.zalo), 'Zalo TERRE MONT'],
    messenger: [linkMessenger(values.messenger), 'Messenger TERRE MONT'],
    phone: [phone && 'tel:' + phone, values.phone],
    email: [email && 'mailto:' + email, email]
  };
  for (const row of channelRows) {
    const channel = row.dataset.channel;
    const [href, detail] = links[channel];
    const link = row.querySelector('a');
    row.querySelector('small').textContent = href ? detail : 'Chờ cập nhật';
    link.hidden = !href;
    if (href) {
      link.href = href;
      link.textContent = channelLabels[channel][1];
      link.setAttribute('aria-label', channelLabels[channel][0]);
      if (['zalo', 'messenger'].includes(channel)) {
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
      }
    } else link.removeAttribute('href');
  }
  const facebook = get('support-facebook');
  const profile = https(values.messenger);
  const facebookHosts = ['www.facebook.com', 'facebook.com', 'm.facebook.com'];
  const facebookLink = links.messenger[0] && facebookHosts.includes(profile?.hostname)
    ? profile.origin + profile.pathname + profile.search
    : '';
  facebook.hidden = !facebookLink;
  if (facebookLink) facebook.href = facebookLink;
  else facebook.removeAttribute('href');

  const details = [['Địa chỉ', values.address], ['Giờ hỗ trợ', values.supportHours]].filter(([, value]) => value);
  info.replaceChildren(...details.flatMap(([label, value]) => [node('dt', label), node('dd', value)]));
  info.hidden = !details.length;
}
