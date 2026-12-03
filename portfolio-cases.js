const el = id => document.getElementById(id);
const swipe = el('swipe-mode'), hook = el('hook-mode'), go = el('demo-go'), end = el('demo-end');
const title = el('demo-title'), status = el('demo-status');
let mode = 'swipe', timer;
function reset() {
  clearTimeout(timer);
  stopProgress();
  el('interaction-copy').getAnimations().forEach(animation => animation.cancel());
  swipe.setAttribute('aria-pressed', mode === 'swipe');
  hook.setAttribute('aria-pressed', mode === 'hook');
  end.hidden = mode === 'hook';
  go.disabled = false;
  end.disabled = false;
  go.textContent = mode === 'swipe' ? 'Skip ad' : 'Start hook';
  title.textContent = mode === 'swipe' ? 'In-stream ad' : 'Hook slide 1';
  status.textContent = mode === 'swipe' ? 'Skip the ad or simulate the video ending.' : 'Start the hook to see it advance after three seconds.';
}
swipe.addEventListener('click', () => { mode = 'swipe'; reset(); });
hook.addEventListener('click', () => { mode = 'hook'; reset(); });
function finishSwipe(trigger) {
  title.textContent = 'Next slide';
  status.textContent = trigger + ' triggered auto-swipe.';
  go.disabled = end.disabled = true;
  slideForward();
}
go.addEventListener('click', () => {
  if (mode === 'swipe') {
    finishSwipe('Skipping the ad');
    return;
  }
  go.disabled = true;
  status.textContent = 'Auto-slide starts in three seconds.';
  progress.hidden = reduceMotion.matches;
  animateOnce(progressFill, [{transform: 'scaleX(0)'}, {transform: 'scaleX(1)'}],
    {duration: 3000, easing: 'linear', fill: 'forwards'});
  timer = setTimeout(() => {
    title.textContent = 'Hook slide 2';
    status.textContent = 'The timer advanced the hook.';
    stopProgress();
    slideForward();
  }, 3000);
});
end.addEventListener('click', () => finishSwipe('The video ending'));
el('demo-reset').addEventListener('click', reset);
const ads = [
  {name: 'Studio Headphones', message: 'Wireless audio for everyday listening.', brand: 'North Coast Audio'},
  {name: 'Task Desk Lamp', message: 'Adjustable light for your desk.', brand: 'Fieldwork Home'},
];
el('sample-ad').addEventListener('change', event => {
  const ad = ads[Number(event.target.value)];
  el('sample-name').textContent = ad.name;
  el('sample-message').textContent = ad.message;
  el('sample-brand').textContent = 'Sponsored by ' + ad.brand;
});

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
function animateOnce(node, frames, options) {
  node.getAnimations().forEach(animation => animation.cancel());
  if (!reduceMotion.matches) node.animate(frames, options);
}
function slideForward() {
  animateOnce(el('interaction-copy'), [
    {transform: 'translateX(30px)', opacity: 0},
    {transform: 'translateX(0)', opacity: 1},
  ], {duration: 340, easing: 'cubic-bezier(.2,.75,.25,1)'});
}
const frame = el('interaction-frame');
let pointerStart = null;
frame.addEventListener('pointerdown', event => {
  if (mode === 'swipe' && !go.disabled && event.isPrimary && event.button === 0) {
    pointerStart = {id: event.pointerId, x: event.clientX, y: event.clientY};
    frame.setPointerCapture(event.pointerId);
  }
});
frame.addEventListener('pointerup', event => {
  if (pointerStart?.id !== event.pointerId) return;
  const dx = event.clientX - pointerStart.x;
  const dy = event.clientY - pointerStart.y;
  pointerStart = null;
  if (dx < -45 && Math.abs(dx) > Math.abs(dy) * 1.4) finishSwipe('Swiping left');
});
frame.addEventListener('pointercancel', () => { pointerStart = null; });
frame.addEventListener('lostpointercapture', () => { pointerStart = null; });
const progress = el('hook-progress');
const progressFill = progress.firstElementChild;
function stopProgress() {
  progress.hidden = true;
  progressFill.getAnimations().forEach(animation => animation.cancel());
}
el('sample-ad').addEventListener('change', () => {
  animateOnce(el('native-preview'), [{opacity: .55, transform: 'translateY(5px)'}, {opacity: 1, transform: 'none'}],
    {duration: 240, easing: 'ease-out'});
});
const sampleRoutes = {
  north: {label: 'North route', stops: ['Warehouse', 'Market', 'Depot'], minutes: [14, 23, 18]},
  south: {label: 'South route', stops: ['Station', 'Harbour', 'Depot'], minutes: [19, 13, 26]},
};
const dashboardModes = {
  stops: {title: 'Stop sequence', description: 'See the order in which stops were visited.'},
  time: {title: 'Travel time', description: 'Compare travel times at a glance.'},
  report: {title: 'Route report', description: 'Review each stop and its travel time.'},
};
let dashboardMode = 'stops';
const dashboardSwitches = [...document.querySelectorAll('[data-dashboard-view]')];
function renderDashboard() {
  const route = sampleRoutes[el('sample-route').value];
  const view = dashboardModes[dashboardMode];
  el('dashboard-title').textContent = route.label + ' · ' + view.title;
  el('dashboard-description').textContent = view.description;
  const list = el('dashboard-data');
  list.replaceChildren(...route.stops.map((stop, index) => {
    const row = document.createElement('li');
    const name = document.createElement('span');
    const value = document.createElement('span');
    name.textContent = stop;
    value.textContent = dashboardMode === 'stops' ? 'Stop ' + (index + 1) : route.minutes[index] + ' min';
    row.append(name);
    if (dashboardMode === 'time') {
      const bar = document.createElement('span');
      bar.className = 'route-mark';
      bar.style.width = (route.minutes[index] / 30 * 100) + '%';
      bar.setAttribute('aria-hidden', 'true');
      row.append(bar);
      animateOnce(bar, [{transform: 'scaleX(0)'}, {transform: 'scaleX(1)'}], {duration: 320, easing: 'ease-out'});
    }
    row.append(value);
    return row;
  }));
  dashboardSwitches.forEach(button => {
    button.setAttribute('aria-pressed', button.dataset.dashboardView === dashboardMode);
  });
}
dashboardSwitches.forEach(button => button.addEventListener('click', () => {
  dashboardMode = button.dataset.dashboardView;
  renderDashboard();
}));
el('sample-route').addEventListener('change', renderDashboard);
renderDashboard();

reset();
const shopProducts = [
  {name: 'Studio Headphones', price: '$79'},
  {name: 'Task Desk Lamp', price: '$42'},
  {name: 'Travel Mug', price: '$24'},
];
const shopButtons = [...document.querySelectorAll('[data-shop]')];
const shopVideo = el('shop-video');
const shopPlay = el('shop-play');
const shopSeek = el('shop-seek');
const shopTime = el('shop-time');
const secondsPerProduct = 4;
let shopIndex = 0;

function formatVideoTime(time) {
  const seconds = Math.floor(time);
  return Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');
}

function syncProductWithVideo() {
  const time = shopVideo.currentTime;
  const duration = Number.isFinite(shopVideo.duration) ? shopVideo.duration : 12;
  shopSeek.max = duration;
  shopSeek.value = time;
  shopSeek.setAttribute('aria-valuetext', formatVideoTime(time) + ' of ' + formatVideoTime(duration));
  shopTime.textContent = formatVideoTime(time) + ' / ' + formatVideoTime(duration);

  const next = Math.min(shopProducts.length - 1, Math.floor(time / secondsPerProduct));
  if (next === shopIndex) return;
  const offset = next === (shopIndex + 1) % shopProducts.length ? 18 : -18;
  shopIndex = next;
  const product = shopProducts[shopIndex];
  el('shop-art').dataset.product = shopIndex;
  el('shop-name').textContent = product.name;
  el('shop-price').textContent = product.price;
  shopButtons.forEach((button, index) => button.setAttribute('aria-pressed', index === shopIndex));
  animateOnce(el('shop-card'), [{opacity: .45, transform: 'translateX(' + offset + 'px)'}, {opacity: 1, transform: 'translateX(0)'}],
    {duration: 300, easing: 'cubic-bezier(.22,.7,.25,1)'});
}

function updateShopPlayback() {
  shopPlay.textContent = shopVideo.paused ? 'Play' : 'Pause';
}

shopPlay.addEventListener('click', async () => {
  if (!shopVideo.paused) {
    shopVideo.pause();
    return;
  }
  try {
    await shopVideo.play();
    el('shop-error').hidden = true;
  } catch (error) {
    if (error.name === 'AbortError') return;
    el('shop-error').textContent = 'The sample video could not start. Try again.';
    el('shop-error').hidden = false;
  }
});
shopSeek.addEventListener('input', () => {
  shopVideo.currentTime = Number(shopSeek.value);
  syncProductWithVideo();
});
shopButtons.forEach(button => button.addEventListener('click', () => {
  shopVideo.currentTime = Number(button.dataset.shop) * secondsPerProduct;
  syncProductWithVideo();
}));
['loadedmetadata', 'timeupdate', 'seeked'].forEach(event => shopVideo.addEventListener(event, syncProductWithVideo));
['play', 'pause'].forEach(event => shopVideo.addEventListener(event, updateShopPlayback));
syncProductWithVideo();
updateShopPlayback();
el('shop-controls').hidden = false;
shopVideo.controls = false;
el('shop-player').classList.add('shop-enhanced');
