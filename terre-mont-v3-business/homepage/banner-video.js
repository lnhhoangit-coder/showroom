import { bannerVideoUrl } from './model.js';

const hero = document.getElementById('hero');
const film = document.getElementById('hero-film');
const toggle = document.getElementById('hero-motion');
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
const conserveData = () => Boolean(navigator.connection?.saveData);
let configured = '';
let serial = 0;
let mode = 'idle';
let userRequested = false;
let manualPause = false;
let timer;

function show(next, label) {
  mode = next;
  clearTimeout(timer);
  toggle.textContent = label || ({
    idle: 'Phát video nền',
    pending: 'Đang tải video…',
    playing: 'Tạm dừng video nền',
    failed: 'Thử phát lại'
  })[next];
  toggle.setAttribute('aria-busy', String(next === 'pending'));
  if (next === 'pending') {
    timer = setTimeout(() => {
      if (mode === 'pending') toggle.textContent = 'Video đang tải…';
    }, 6000);
  }
}
toggle.setAttribute('aria-live', 'polite');

function reset() {
  serial++;
  userRequested = false;
  show('idle');
  hero.removeAttribute('data-video-ready');
  film.pause();
  film.removeAttribute('src');
  film.load();
}

async function start(byClick = false) {
  if (!configured || (mode === 'pending' && (!byClick || userRequested))) return;
  const current = ++serial;
  userRequested = byClick;
  show('pending');
  if (film.error) film.load();
  if (film.getAttribute('src') !== configured) film.src = configured;
  film.muted = true;
  try { await film.play(); }
  catch (error) {
    if (serial !== current) return;
    if (error?.name === 'NotAllowedError') show('idle');
    else {
      hero.removeAttribute('data-video-ready');
      show('failed');
    }
  }
}

toggle.addEventListener('click', () => {
  if (mode === 'playing') {
    manualPause = true;
    userRequested = false;
    show('idle');
    film.pause();
  } else {
    manualPause = false;
    start(true);
  }
});
film.addEventListener('playing', () => {
  if (!configured || film.getAttribute('src') !== configured || film.paused || manualPause) return;
  hero.setAttribute('data-video-ready', '');
  show('playing');
});
film.addEventListener('waiting', () => {
  if (configured && !film.paused && !manualPause && mode !== 'pending') show('pending');
});
film.addEventListener('pause', () => {
  if (mode === 'playing') show('idle');
});
film.addEventListener('error', () => {
  if (!configured || film.getAttribute('src') !== configured) return;
  hero.removeAttribute('data-video-ready');
  show('failed');
});
reduceMotion.addEventListener('change', () => {
  if (reduceMotion.matches) reset();
  else if (!manualPause && !conserveData()) start();
});

export function setBannerVideo(banner) {
  const defaultVideo = '/media/terre-mont-banner-3f1f705720cf.mp4?v=fast-start-1207';
  const source = banner?.videoDisabled ? '' : bannerVideoUrl(banner?.video) || defaultVideo;
  if (source === configured) return;
  configured = source;
  toggle.hidden = !source;
  reset();
  if (source && !manualPause && !reduceMotion.matches && !conserveData()) start();
}
