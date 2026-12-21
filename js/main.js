// قائمة الموبايل
const menu = document.querySelector('.menu');
const nav = document.querySelector('.nav');
function setMenu(open) {
  nav.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', open);
}
menu.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
nav.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

// معرض الصور: تكبير وتنقل داخل نفس المجموعة (مشروع أو المعرض العام)
const box = document.querySelector('dialog');
const big = box.querySelector('img');
let group = [], current = 0;
function show(i) {
  current = (i + group.length) % group.length;
  const img = group[current].querySelector('img');
  big.src = img.src;
  big.alt = img.alt;
}
document.querySelectorAll('.shot').forEach(s => s.addEventListener('click', () => {
  group = [...s.closest('[data-gallery]').querySelectorAll('.shot')];
  show(group.indexOf(s));
  box.showModal();
}));
box.querySelector('.prev').addEventListener('click', () => show(current - 1));
box.querySelector('.next-photo').addEventListener('click', () => show(current + 1));
box.querySelector('.close').addEventListener('click', () => box.close());
box.addEventListener('click', e => { if (e.target === box) box.close(); });
box.addEventListener('keydown', e => {
  const rtl = document.documentElement.dir === 'rtl' ? -1 : 1;
  if (e.key === 'ArrowRight') show(current + rtl);
  if (e.key === 'ArrowLeft') show(current - rtl);
});

// حركة الصفحة: يظهر كل عنصر عند الوصول إليه، والأرقام تعدّ تصاعدياً
const sel = '.hero h1,.hero p,.hero .acts,.hero svg,.band h2,.intro,.prose>*,.facts>div,.group,.two>div,.next,.fields li,.proj>div,.shot,.cap li,.dots li,.contact>div,.end>svg,.foot';
const items = [...document.querySelectorAll(sel)];
items.forEach(el => {
  const sibs = [...el.parentElement.children].filter(c => c.matches(sel));
  el.style.setProperty('--d', Math.min(sibs.indexOf(el), 6) * 0.09 + 's');
});
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
function count(el) {
  const m = el.textContent.match(/^(\+?)(\d+)(\+?)$/);
  if (!m || still) return;
  const end = +m[2], t0 = performance.now();
  (function step(t) {
    const k = Math.min((t - t0) / 1400, 1);
    el.textContent = m[1] + Math.round(end * (1 - (1 - k) ** 3)) + m[3];
    if (k < 1) requestAnimationFrame(step);
  })(t0);
}
const seen = new IntersectionObserver(list => list.forEach(e => {
  if (!e.isIntersecting) return;
  e.target.classList.add('in');
  e.target.querySelectorAll('.facts dt, .big bdi').forEach(count);
  seen.unobserve(e.target);
}), { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
items.forEach(el => seen.observe(el));
// آخر عناصر الصفحة (مثل سطر التذييل) قد لا تدخل منطقة الظهور أبداً: أظهر الباقي عند الوصول لنهاية الصفحة
addEventListener('scroll', function end() {
  if (innerHeight + scrollY < document.documentElement.scrollHeight - 2) return;
  items.forEach(el => { el.classList.add('in'); seen.unobserve(el); });
  removeEventListener('scroll', end);
}, { passive: true });
