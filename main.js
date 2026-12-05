const phoneLayout = matchMedia('(max-width: 680px)');

for (const preview of document.querySelectorAll('.project-window')) {
  const viewport = preview.querySelector('.site-viewport');
  const buttons = preview.querySelectorAll('[data-device-option]');
  const screens = preview.querySelectorAll('[data-device-screen]');
  let selectedByVisitor = false;

  function selectDevice(device) {
    preview.dataset.device = device;
    for (const button of buttons) {
      button.setAttribute('aria-pressed', String(button.dataset.deviceOption === device));
    }
    for (const screen of screens) {
      screen.hidden = screen.dataset.deviceScreen !== device;
    }
    viewport.scrollTop = 0;
  }

  function selectDefaultDevice() {
    if (!selectedByVisitor) selectDevice(phoneLayout.matches ? 'mobile' : 'desktop');
  }

  for (const button of buttons) {
    button.addEventListener('click', () => {
      if (button.dataset.deviceOption === preview.dataset.device) return;
      selectedByVisitor = true;
      selectDevice(button.dataset.deviceOption);
    });
  }
  phoneLayout.addEventListener('change', selectDefaultDevice);
  selectDefaultDevice();
}

const createOrder = document.querySelector('#create-order');
const advanceOrder = document.querySelector('#advance-order');
const askStatus = document.querySelector('#ask-status');
const resetDemo = document.querySelector('#reset-demo');
const orderCard = document.querySelector('#demo-order');
const emptyOrder = document.querySelector('#empty-order');
const orderStatus = document.querySelector('#order-status');
const feed = document.querySelector('#bot-feed');
const welcome = feed.firstElementChild;

const stages = [
  { title: 'Новая', action: 'Взять в расчёт', notification: 'Новая заявка № 104.' },
  { title: 'На расчёте', action: 'Отметить расчёт готовым', notification: 'Заявку № 104 взяли в расчёт.' },
  { title: 'Расчёт готов', action: 'Расчёт готов', notification: 'По заявке № 104 готов расчёт.' },
];
let orderStage = -1;

function appendMessage(text, sender) {
  const message = document.createElement('p');
  message.className = 'message ' + sender;
  message.textContent = text;
  feed.append(message);
  feed.scrollTop = feed.scrollHeight;
}

function showOrderStage() {
  const current = stages[orderStage];
  orderStatus.textContent = current.title;
  orderStatus.dataset.stage = orderStage;
  advanceOrder.textContent = current.action;
  advanceOrder.disabled = orderStage === stages.length - 1;
  appendMessage(current.notification, 'from-bot');
}

createOrder.addEventListener('click', () => {
  if (orderStage !== -1) return;
  orderStage = 0;
  emptyOrder.hidden = true;
  orderCard.hidden = false;
  createOrder.disabled = true;
  askStatus.disabled = false;
  resetDemo.disabled = false;
  showOrderStage();
  advanceOrder.focus({ preventScroll: true });
});

advanceOrder.addEventListener('click', () => {
  if (orderStage < 0 || orderStage === stages.length - 1) return;
  orderStage += 1;
  showOrderStage();
  if (advanceOrder.disabled) askStatus.focus({ preventScroll: true });
});

askStatus.addEventListener('click', () => {
  if (orderStage < 0) return;
  appendMessage('Какой статус у заявки № 104?', 'from-me');
  appendMessage('Заявка № 104 · ' + stages[orderStage].title, 'from-bot');
});

resetDemo.addEventListener('click', () => {
  orderStage = -1;
  emptyOrder.hidden = false;
  orderCard.hidden = true;
  feed.replaceChildren(welcome);
  createOrder.disabled = false;
  askStatus.disabled = true;
  resetDemo.disabled = true;
  createOrder.focus({ preventScroll: true });
});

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
      const x = (0.5 - crossing) * bounds.width * .73;
      const y = Math.sin(crossing * Math.PI) * -19 + 8;
      flybyPlanet.style.transform = `translate3d(${x}px, ${y}px, 0) rotate(${crossing * 9 - 4}deg)`;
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
      const drift = (time * .004 * depth + driftX * depth) % width;
      const left = (x * width + drift + width) % width;
      const top = y * height + (scrollOffset * .25 + driftY) * depth;
      context.globalAlpha = (.35 + Math.sin(time * .001 + phase) * .11) * depth;
      context.beginPath();
      context.arc(left, top, radius, 0, Math.PI * 2);
      context.fill();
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
