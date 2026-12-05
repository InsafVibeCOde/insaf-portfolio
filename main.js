const controls = [...document.querySelectorAll('[data-show]')];
const screens = [...document.querySelectorAll('[data-screen]')];
for (const control of controls) {
  control.addEventListener('click', () => {
    control.closest('.studio').dataset.mode = control.dataset.show;
    for (const button of controls) {
      button.setAttribute('aria-pressed', String(button === control));
    }
    for (const screen of screens) {
      screen.hidden = screen.dataset.screen !== control.dataset.show;
    }
  });
}

for (const preview of document.querySelectorAll('.project-preview')) {
  const buttons = preview.querySelectorAll('[data-view]');
  const panes = preview.querySelectorAll('[data-pane]');
  for (const button of buttons) {
    button.addEventListener('click', () => {
      for (const item of buttons) item.setAttribute('aria-pressed', String(item === button));
      for (const pane of panes) pane.hidden = pane.dataset.pane !== button.dataset.view;
    });
  }
}

const area = document.querySelector('#area');
const areaDisplay = document.querySelector('#area-display');
const estimate = document.querySelector('#estimate');
const plan = document.querySelector('.room-plan');
const dimensions = document.querySelector('#plan-size');
const meters = new Intl.NumberFormat('ru-RU', {minimumFractionDigits:1, maximumFractionDigits:1});
const rubles = new Intl.NumberFormat('ru-RU');
function updateEstimate() {
  const size = area.valueAsNumber;
  const areaText = size + ' м²';
  areaDisplay.textContent = areaText;
  area.setAttribute('aria-valuetext', areaText);
  // Проект «Люкс Монтаж»: 810 ₽/м², четыре светильника по 800 ₽ и обход трубы за 450 ₽.
  estimate.value = 'от ' + rubles.format(size * 810 + 4 * 800 + 450) + ' ₽';
  const width = Math.sqrt(size * 1.6);
  dimensions.textContent = '≈ ' + meters.format(width) + ' × ' + meters.format(size / width) + ' м';
  plan.style.setProperty('--plan-scale', 0.17 + 0.83 * Math.sqrt(size / 100));
}
area.addEventListener('input', updateEstimate);
updateEstimate();

const query = document.querySelector('#catalog-query');
const products = [...document.querySelectorAll('.product-list li')];
const searchStatus = document.querySelector('#search-status');
const suggestions = document.querySelectorAll('[data-term]');
function filterCatalog() {
  const normalized = query.value.trim().toLowerCase().replace(/фланцы/g, 'фланец');
  const words = normalized.split(/\s+/);
  let count = 0;
  for (const product of products) {
    const name = product.textContent.toLowerCase();
    product.hidden = !words.every(word => name.includes(word));
    if (!product.hidden) count++;
  }
  searchStatus.textContent = count ? 'Найдено позиций — ' + count : 'Совпадений нет. Попробуйте «трубы» или нажмите «Все товары».';
  for (const button of suggestions) {
    button.setAttribute('aria-pressed', String(normalized === button.dataset.term));
  }
}
query.addEventListener('input', filterCatalog);
for (const button of suggestions) {
  button.addEventListener('click', () => {
    query.value = button.dataset.term;
    filterCatalog();
  });
}
filterCatalog();

const motion = matchMedia('(prefers-reduced-motion: no-preference)');
const hero = document.querySelector('.hero-band');
const progress = document.querySelector('.reading-progress');
const flyby = document.querySelector('.flyby');
const flybyPlanet = document.querySelector('.flyby-planet');
let scenePaused = false;
let scrollFrame = 0;

function requestScrollUpdate() {
  if (!motion.matches || scrollFrame) return;
  scrollFrame = requestAnimationFrame(() => {
    scrollFrame = 0;
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const position = Math.max(0, window.scrollY);
    const bounds = flyby.getBoundingClientRect();
    const view = window.innerHeight;
    const crossing = Math.max(0, Math.min(1, (view - bounds.top) / (view + bounds.height)));

    progress.style.transform = 'scaleX(' + (scrollable > 0 ? Math.min(1, position / scrollable) : 0) + ')';
    if (!scenePaused) {
      const x = (0.5 - crossing) * bounds.width * .84;
      const y = Math.sin(crossing * Math.PI) * -35 + 15;
      flybyPlanet.style.transform = `translate3d(${x}px, ${y}px, 0) rotate(${crossing * 21 - 10}deg)`;
    }
  });
}

window.addEventListener('scroll', requestScrollUpdate, { passive: true });
window.addEventListener('resize', requestScrollUpdate);
new ResizeObserver(requestScrollUpdate).observe(document.body);
motion.addEventListener('change', () => {
  cancelAnimationFrame(scrollFrame);
  scrollFrame = 0;
  progress.style.removeProperty('transform');
  flybyPlanet.style.removeProperty('transform');
  requestScrollUpdate();
});
requestScrollUpdate();

const planet = document.querySelector('.hero-planet');
const sky = document.querySelector('.star-field');
const context = sky.getContext('2d');
const pauseButton = document.querySelector('.motion-toggle');
const pointer = matchMedia('(hover: hover) and (pointer: fine)');

if (context && 'IntersectionObserver' in window) {
  const stars = Array.from({ length: 66 }, () => ({
    x: Math.random(),
    y: Math.random(),
    radius: .45 + Math.random() * 1.05,
    depth: .24 + Math.random() * .76,
    phase: Math.random() * Math.PI * 2,
  }));
  let visible = false;
  let frame = 0;
  let lastPaint = 0;
  let width = 0;
  let height = 0;
  let pointerX = 0;
  let pointerY = 0;
  let driftX = 0;
  let driftY = 0;

  function paint(time) {
    frame = requestAnimationFrame(paint);
    if (time - lastPaint < 32) return;
    lastPaint = time;

    driftX += (pointerX - driftX) * .13;
    driftY += (pointerY - driftY) * .13;
    const scrollOffset = Math.max(0, window.scrollY) * .13;

    planet.style.transform = `translate3d(${driftX}px, ${scrollOffset + driftY}px, 0)`;
    context.clearRect(0, 0, width, height);
    context.fillStyle = '#bcdeff';

    const count = width < 650 ? 30 : stars.length;
    for (let index = 0; index < count; index++) {
      const { x, y, radius, depth, phase } = stars[index];
      const drift = (time * .008 * depth + driftX * depth) % width;
      const left = (x * width + drift + width) % width;
      const top = y * height + (scrollOffset * .25 + driftY) * depth;
      context.globalAlpha = (.36 + Math.sin(time * .0017 + phase) * .22) * depth;
      context.beginPath();
      context.arc(left, top, radius, 0, Math.PI * 2);
      context.fill();
    }

    const pass = (time % 7300 - 6100) / 1200;
    if (pass >= 0) {
      const x = width * (.78 + pass * .14);
      const y = height * (.15 + pass * .08);
      context.globalAlpha = Math.sin(Math.PI * pass) * .72;
      context.strokeStyle = '#baebff';
      context.lineWidth = 1;
      context.beginPath();
      context.moveTo(x - 40, y - 14);
      context.lineTo(x, y);
      context.stroke();
    }
  }

  function updatePlayback() {
    const running = motion.matches && visible && !scenePaused && !document.hidden;
    if (running && !frame) {
      frame = requestAnimationFrame(paint);
    } else if (!running) {
      cancelAnimationFrame(frame);
      frame = 0;
    }
    if (!motion.matches) {
      planet.style.removeProperty('transform');
    }
  }

  new ResizeObserver(() => {
    width = hero.clientWidth;
    height = hero.clientHeight;
    const density = Math.min(window.devicePixelRatio || 1, width < 650 ? 1 : 1.5);
    sky.width = Math.round(width * density);
    sky.height = Math.round(height * density);
    context.setTransform(density, 0, 0, density, 0, 0);
  }).observe(hero);

  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    updatePlayback();
  }).observe(hero);

  hero.addEventListener('pointermove', (event) => {
    if (!pointer.matches) return;
    const bounds = hero.getBoundingClientRect();
    pointerX = ((event.clientX - bounds.left) / bounds.width - .5) * -38;
    pointerY = ((event.clientY - bounds.top) / bounds.height - .5) * -24;
  });
  hero.addEventListener('pointerleave', () => {
    pointerX = 0;
    pointerY = 0;
  });
  pauseButton.dataset.ready = '';
  pauseButton.addEventListener('click', () => {
    scenePaused = !scenePaused;
    pauseButton.setAttribute('aria-pressed', String(!scenePaused));
    updatePlayback();
    requestScrollUpdate();
  });
  document.addEventListener('visibilitychange', updatePlayback);
  motion.addEventListener('change', updatePlayback);
}

if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
        observer.unobserve(entry.target);
      }
    }
  }, { rootMargin: '0px 0px -14% 0px', threshold: 0.08 });

  for (const section of document.querySelectorAll('[data-reveal]')) {
    observer.observe(section);
  }
}
