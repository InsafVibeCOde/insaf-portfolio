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
const viewer = document.querySelector('.viewer');
const progress = document.querySelector('.reading-progress');
let scrollFrame = 0;

function updateScrollEffects() {
  scrollFrame = 0;
  const position = Math.max(0, window.scrollY);
  const scrollable = document.documentElement.scrollHeight - window.innerHeight;
  const heroProgress = Math.min(1, position / hero.offsetHeight);
  const distance = window.innerWidth > 790 ? 30 : 12;

  progress.style.transform = 'scaleX(' + (scrollable > 0 ? Math.min(1, position / scrollable) : 0) + ')';
  viewer.style.transform = 'translateY(' + (heroProgress * distance) + 'px)';
}

function requestScrollUpdate() {
  if (motion.matches && !scrollFrame) {
    scrollFrame = requestAnimationFrame(updateScrollEffects);
  }
}

window.addEventListener('scroll', requestScrollUpdate, { passive: true });
window.addEventListener('resize', requestScrollUpdate);
new ResizeObserver(requestScrollUpdate).observe(document.body);
motion.addEventListener('change', () => {
  if (motion.matches) {
    requestScrollUpdate();
  } else {
    cancelAnimationFrame(scrollFrame);
    scrollFrame = 0;
    progress.style.removeProperty('transform');
    viewer.style.removeProperty('transform');
  }
});
requestScrollUpdate();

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
