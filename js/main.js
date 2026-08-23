// DIME's Farming, site-wide scripts (shared across all pages)

// Tailwind Play CDN configuration is set inline in each page's <head> (must run before utilities are generated)

const d = document.documentElement;

// ---- Dark mode (persists across pages via localStorage) ----
const darkBtn = document.getElementById('darkBtn');
function setDarkIcon() {
  if (darkBtn) darkBtn.textContent = d.classList.contains('dark') ? '☾' : '☼';
}
function toggleDarkMode() {
  d.classList.toggle('dark');
  localStorage.theme = d.classList.contains('dark') ? 'dark' : 'light';
  setDarkIcon();
}
if (localStorage.theme === 'dark') d.classList.add('dark');
setDarkIcon();

// ---- Mobile menu ----
const menuBtn = document.getElementById('menuBtn');
const mobileMenu = document.getElementById('mobileMenu');
menuBtn?.addEventListener('click', () => mobileMenu.classList.toggle('hidden'));

// ---- Smooth in-page scroll (guarded for pages without the target) ----
function scrollToId(id) {
  const el = document.getElementById(id);
  if (el) el.scrollIntoView({ behavior: 'smooth' });
  if (mobileMenu) mobileMenu.classList.add('hidden');
}

// ---- Highlight the current page in the navigation ----
const currentPage = (location.pathname.split('/').pop() || 'index.html');
document.querySelectorAll('header a[href$=".html"], header nav a, .mobile-nav a, footer a[href$=".html"]').forEach(a => {
  if (a.getAttribute('href') === currentPage) {
    a.classList.add('text-midgreen', 'font-semibold');
    a.setAttribute('aria-current', 'page');
  }
});

// ---- Loader ----
const loader = document.getElementById('loader');
window.addEventListener('load', () => setTimeout(() => loader?.classList.add('hide'), 700));

// ---- Reveal-on-scroll ----
const fadeEls = document.querySelectorAll('.fade-up');
if (fadeEls.length) {
  const io = new IntersectionObserver(entries => entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('show'); }), { threshold: .12 });
  fadeEls.forEach(el => io.observe(el));
}

// ---- Animated counters (home page only) ----
const counters = document.querySelectorAll('[data-count]');
if (counters.length) {
  const countIO = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        counters.forEach(el => {
          const target = +el.dataset.count, dur = 1400, start = performance.now();
          const step = now => { const p = Math.min((now - start) / dur, 1); el.textContent = Math.floor(p * target).toLocaleString(); if (p < 1) requestAnimationFrame(step); };
          requestAnimationFrame(step);
        });
        countIO.disconnect();
      }
    });
  }, { threshold: .5 });
  countIO.observe(counters[0]);
}

// ---- Delivery coverage chart (delivery page only) ----
const deliveryChart = document.querySelector('#deliveryChart');
if (deliveryChart && typeof ApexCharts !== 'undefined') {
  new ApexCharts(deliveryChart, {
    chart: { type: 'radar', toolbar: { show: false }, foreColor: '#334155' },
    series: [{ name: 'Coverage', data: [96, 92, 88, 91, 95, 89, 93, 90] }],
    labels: ['Greater Accra','Ashanti','Central','Eastern','Western','Northern','Bono','Volta'],
    colors: ['#22c55e'],
    fill: { opacity: 0.25 },
    stroke: { width: 3 }
  }).render();
}
