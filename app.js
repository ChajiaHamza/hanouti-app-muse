'use strict';
/* ============================================================
   حانوتي — تطبيق التاجر المغربي
   Offline-first PWA · البيانات تبقى في جهازك (IndexedDB)
   كل سجل عندو: id + createdAt + updatedAt + deviceId
   باش المزامنة بين الهواتف تزيد من بعد بلا ما يتبدل الشكل.
   ============================================================ */

/* ---------- الأيقونات (SVG) ---------- */
const ICONS = {
  home:'<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M9.5 21v-6h5v6"/>',
  box:'<path d="M21 8 12 3 3 8v8l9 5 9-5V8Z"/><path d="M3 8l9 5 9-5"/><path d="M12 13v8"/>',
  boxes:'<path d="M12 3 21 7.5v9L12 21l-9-4.5v-9L12 3Z"/><path d="M3 7.5 12 12l9-4.5M12 12v9"/><path d="m7.5 5.2 9 4.5"/>',
  scan:'<path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3"/><path d="M4 12h16"/>',
  users:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.2 3.4-5 6.5-5s5.7 1.8 6.5 5"/><path d="M16 5.2a3.5 3.5 0 0 1 0 5.9M17.8 15.4c2 .7 3.3 2.2 3.8 4.6"/>',
  user:'<circle cx="12" cy="8" r="4"/><path d="M4.5 20.5c1-3.6 4-5.5 7.5-5.5s6.5 1.9 7.5 5.5"/>',
  more:'<circle cx="5" cy="12" r="1.9" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.9" fill="currentColor" stroke="none"/><circle cx="19" cy="12" r="1.9" fill="currentColor" stroke="none"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',
  search:'<circle cx="11" cy="11" r="7"/><path d="m20.5 20.5-4.6-4.6"/>',
  cart:'<path d="M3 4h2.5l2.2 12.2a1.5 1.5 0 0 0 1.5 1.2h8.9a1.5 1.5 0 0 0 1.5-1.2L21 8H6"/><circle cx="10" cy="21" r="1.2"/><circle cx="18" cy="21" r="1.2"/>',
  cash:'<rect x="2.5" y="6" width="19" height="12" rx="2.5"/><circle cx="12" cy="12" r="3"/><path d="M6 9.5h.01M18 14.5h.01"/>',
  chart:'<path d="M4 4v15.5A.5.5 0 0 0 4.5 20H20"/><path d="M8.5 16v-5M12.5 16V8M16.5 16v-8"/>',
  trend:'<path d="m3 17 6-6 4 4 7-8"/><path d="M14 7h6v6"/>',
  alert:'<path d="M12 3.5 22 20H2L12 3.5Z"/><path d="M12 10v4.5M12 17.5h.01"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>',
  eye:'<path d="M2.5 12S6 5 12 5s9.5 7 9.5 7-3.5 7-9.5 7-9.5-7-9.5-7Z"/><circle cx="12" cy="12" r="3"/>',
  eyeOff:'<path d="M4 4l16 16"/><path d="M10.6 6.1A9.8 9.8 0 0 1 12 6c6 0 9.5 6 9.5 6a17.6 17.6 0 0 1-3 3.7M6.6 6.9A16.9 16.9 0 0 0 2.5 12S6 18 12 18c1.5 0 2.9-.4 4.1-1"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/>',
  moon:'<path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5Z"/>',
  sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5 5l1.8 1.8M17.2 17.2 19 19M19 5l-1.8 1.8M6.8 17.2 5 19"/>',
  truck:'<path d="M2.5 6h12v11h-12z"/><path d="M14.5 10h4l3 3.5V17h-7"/><circle cx="6.5" cy="19" r="1.8"/><circle cx="17.5" cy="19" r="1.8"/>',
  clipboard:'<rect x="5.5" y="4.5" width="13" height="17" rx="2"/><path d="M9.5 4.5a2.5 2.5 0 0 1 5 0"/><path d="M9 11h6M9 15h4"/>',
  archive:'<rect x="3" y="4" width="18" height="5" rx="1.5"/><path d="M5 9v10a1.5 1.5 0 0 0 1.5 1.5h11A1.5 1.5 0 0 0 19 19V9"/><path d="M10 13.5h4"/>',
  tag:'<path d="M3.5 12.5v-8a1 1 0 0 1 1-1h8L21 12l-8.5 8.5L3.5 12.5Z"/><circle cx="8" cy="8" r="1.6"/>',
  qr:'<rect x="3.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.5"/><path d="M13.5 13.5h3v3h-3zM20.5 13.5v.01M13.5 20.5v.01M17 17h3.5v3.5H17z"/>',
  crown:'<path d="m3 8 4.5 4L12 5l4.5 7L21 8l-1.6 10H4.6L3 8Z"/><path d="M5 21h14"/>',
  gear:'<path d="M10.3 4.1a1.7 1.7 0 0 1 3.4 0l.3 1.6 1.5-.6a1.7 1.7 0 0 1 2.4 2.4l-.6 1.5 1.6.3a1.7 1.7 0 0 1 0 3.4l-1.6.3.6 1.5a1.7 1.7 0 0 1-2.4 2.4l-1.5-.6-.3 1.6a1.7 1.7 0 0 1-3.4 0l-.3-1.6-1.5.6a1.7 1.7 0 0 1-2.4-2.4l.6-1.5-1.6-.3a1.7 1.7 0 0 1 0-3.4l1.6-.3-.6-1.5a1.7 1.7 0 0 1 2.4-2.4l1.5.6.3-1.6Z"/><circle cx="12" cy="12" r="3"/>',
  lock:'<rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/><circle cx="12" cy="15.5" r="1.6"/>',
  key:'<circle cx="8" cy="15.5" r="4.5"/><path d="m11.2 12.3 8.3-8.3M17 6.5l2.5 2.5M14 9.5l2 2"/>',
  shield:'<path d="M12 3 5 5.8v5.4c0 4.6 3 7.7 7 9.3 4-1.6 7-4.7 7-9.3V5.8L12 3Z"/><path d="m9 11.8 2.2 2.2L15.5 9.7"/>',
  mail:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
  phone:'<path d="M5 3.5h4l1.8 5-2.3 1.8a13 13 0 0 0 5.2 5.2l1.8-2.3 5 1.8v4a2 2 0 0 1-2.2 2C10 20.3 3.7 14 3 5.7a2 2 0 0 1 2-2.2Z"/>',
  whatsapp:'<path fill="#25D366" stroke="none" d="M12 2.5a9.5 9.5 0 0 0-8.1 14.4L2.5 21.5l4.7-1.3A9.5 9.5 0 1 0 12 2.5Z"/><path fill="#fff" stroke="none" d="M8.9 7.6c.2-.5.5-.5.8-.5h.6c.2 0 .4 0 .6.5l.8 2c.1.2 0 .4-.1.6l-.6.7c-.1.2-.2.4 0 .6a7.4 7.4 0 0 0 3.4 3c.2.1.4.1.6-.1l.8-.9c.2-.2.4-.2.6-.1l1.9.9c.3.1.5.2.5.4 0 1.2-1 2.3-2.1 2.4-3.5.3-8.6-4.6-8.9-8.1 0-.6.3-1.4.7-2Z"/>',
  trash:'<path d="M4 7h16M9.5 7V4.5h5V7M6.5 7l1 13h9l1-13"/><path d="M10 11v6M14 11v6"/>',
  edit:'<path d="M4 20h4.5L20 8.5a2.1 2.1 0 0 0-3-3L5.5 17 4 20Z"/><path d="m14.5 6.5 3 3"/>',
  x:'<path d="M5 5l14 14M19 5 5 19"/>',
  check:'<path d="m4.5 12.5 5 5 10-11"/>',
  chev:'<path d="m9 5 7 7-7 7"/>',
  chevDown:'<path d="m5 9 7 7 7-7"/>',
  basket:'<path d="M5 9.5 8 4M19 9.5 16 4"/><path d="M3.5 9.5h17l-1.6 9.2a2 2 0 0 1-2 1.8H7.1a2 2 0 0 1-2-1.8L3.5 9.5Z"/><path d="M8.5 13.5v3M12 13.5v3M15.5 13.5v3"/>',
  apple:'<path d="M12 7.5c.2-2 1.5-3.5 3.5-3.8.2 2.2-1.2 3.9-3.5 3.8Z"/><path d="M12 8c-1.2-1-3-1.4-4.5-.5C5 9 4.8 12.5 6.3 16c1.2 2.8 2.8 4.8 4.3 4.5.7-.1 1-.4 1.4-.4s.7.3 1.4.4c1.5.3 3.1-1.7 4.3-4.5 1.5-3.5 1.3-7-1.2-8.5C15 6.6 13.2 7 12 8Z"/>',
  carrot:'<path d="M14.5 9.5c2-3.5 5-5 6.5-5-.3 1.8-1.8 4.8-5 6.2"/><path d="M13 8.5c2.8 1 3.6 3.4 2.6 5.4-1.3 2.6-6.4 6.3-10.6 7.6-.8.2-1.5-.5-1.3-1.3C4.9 15.9 8.6 10.8 11.2 9.5c.6-.3 1.2-.6 1.8-1Z"/><path d="m8.5 14.5 2 2M11 11.5l2 2"/>',
  paint:'<rect x="3.5" y="4" width="13" height="6" rx="1.5"/><path d="M16.5 7H20v4h-8v3"/><rect x="10.5" y="14" width="3" height="6.5" rx="1"/>',
  phoneDev:'<rect x="7" y="2.8" width="10" height="18.4" rx="2.5"/><path d="M10.5 18.5h3"/>',
  shirt:'<path d="M9 4 4 7.5 6.5 11 8.5 9.8V20h7V9.8l2 1.2L20 7.5 15 4a3.2 3.2 0 0 1-6 0Z"/>',
  sparkleBottle:'<path d="M10 3h4M11 3v3h2V3"/><path d="M9.5 8.5A2.5 2.5 0 0 1 12 6h0a2.5 2.5 0 0 1 2.5 2.5V19a1.5 1.5 0 0 1-1.5 1.5h-2A1.5 1.5 0 0 1 9.5 19V8.5Z"/><path d="M9.5 13h5"/>',
  cross:'<path d="M12 3.5v17M3.5 12h17"/>',
  sofa:'<path d="M6 11V8a3 3 0 0 1 3-3h6a3 3 0 0 1 3 3v3"/><path d="M4 13a2 2 0 0 1 4 0v1h8v-1a2 2 0 0 1 4 0v3a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-3Z"/><path d="M7 20v-2M17 20v-2"/>',
  book:'<path d="M5 4.5A1.5 1.5 0 0 1 6.5 3H19v15H6.5A1.5 1.5 0 0 0 5 19.5v-15Z"/><path d="M5 18.5A1.5 1.5 0 0 1 6.5 17H19v4H6.5A1.5 1.5 0 0 1 5 19.5Z"/>',
  wrench:'<path d="M14.5 6.5a4.2 4.2 0 0 1 5.6-4L17.5 5l2.5 2.5 2.5-2.6a4.2 4.2 0 0 1-5.5 5L8 19a2 2 0 0 1-2.8-2.8l9.3-9.7Z"/>',
  leaf:'<path d="M5 19C5 10 11 4.5 20 4c.5 9-5 15-14 15"/><path d="M5 19c2-6 6-10 11-12"/>',
  toy:'<circle cx="9" cy="8" r="4.5"/><circle cx="17" cy="16.5" r="3.8"/><path d="M12.5 5.5 14 4M6 12l-1.5 4"/>',
  dots:'<circle cx="6" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="18" cy="12" r="1.6"/>',
  back:'<path d="m15 5-7 7 7 7"/>',
  camera:'<path d="M4 8h3l2-2.5h6L17 8h3a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1Z"/><circle cx="12" cy="13.5" r="3.5"/>',
  image:'<rect x="3.5" y="5" width="17" height="14" rx="2.5"/><circle cx="9" cy="10" r="1.8"/><path d="m5 18 5-5 3 3 2.5-2.5L20 18"/>',
  download:'<path d="M12 4v11M7 11l5 5 5-5"/><path d="M4 20h16"/>',
  upload:'<path d="M12 15V4M7 8l5-5 5 5"/><path d="M4 20h16"/>',
  printer:'<path d="M7 8V3.5h10V8"/><rect x="3.5" y="8" width="17" height="8" rx="2"/><path d="M7 13.5h10v7H7z"/>',
  undo:'<path d="M8.5 6 4.5 10l4 4"/><path d="M4.5 10H15a5 5 0 0 1 0 10h-3"/>',
  wallet:'<path d="M3.5 7A2.5 2.5 0 0 1 6 4.5h13V7"/><path d="M3.5 7v10.5A2.5 2.5 0 0 0 6 20h13.5a1 1 0 0 0 1-1v-9a1 1 0 0 0-1-1H6.5a3 3 0 0 1-3-3Z"/><circle cx="16.8" cy="14.5" r="1.2"/>',
  receipt:'<path d="M6 3h12v18l-2-1.4L14 21l-2-1.4L10 21l-2-1.4L6 21V3Z"/><path d="M9 8h6M9 12h6"/>',
  store:'<path d="M4 10.5 5.5 4h13L20 10.5a3.2 3.2 0 0 1-6.4 0 3.2 3.2 0 0 1-6.4 0A3.2 3.2 0 0 1 4 10.5Z"/><path d="M5.5 13.5V20h13v-6.5"/><path d="M9.5 20v-4.5h5V20"/>',
  calendar:'<rect x="3.5" y="5.5" width="17" height="15" rx="2.5"/><path d="M3.5 10h17M8 3.5v4M16 3.5v4"/>',
  scale:'<path d="M12 4v16M6 20h12"/><path d="M12 6 5 7m7-1 7 1"/><path d="m5 7-2.5 6a3.6 3.6 0 0 0 5 0L5 7ZM19 7l-2.5 6a3.6 3.6 0 0 0 5 0L19 7Z"/>',
  sparkle:'<path d="M12 3.5 13.8 10 20.5 12 13.8 14 12 20.5 10.2 14 3.5 12 10.2 10 12 3.5Z"/>',
  info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5.5M12 7.8h.01"/>',
  minus:'<path d="M5 12h14"/>',
  pause:'<path d="M9 5v14M15 5v14"/>',
  share:'<circle cx="6" cy="12" r="2.6"/><circle cx="17.5" cy="5.5" r="2.6"/><circle cx="17.5" cy="18.5" r="2.6"/><path d="m8.3 10.8 6.8-3.9M8.3 13.2l6.8 3.9"/>',
  refresh:'<path d="M20 12a8 8 0 1 1-2.3-5.6"/><path d="M20.5 3.5v4h-4"/>',
  globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.8 5.7 3.8 9S14.5 18.4 12 21c-2.5-2.6-3.8-5.7-3.8-9S9.5 5.6 12 3Z"/>',
  logout:'<path d="M14 4h-7a1.5 1.5 0 0 0-1.5 1.5v13A1.5 1.5 0 0 0 7 20h7"/><path d="M10.5 12H21M17.5 8.5 21 12l-3.5 3.5"/>',
  google:'<path fill="#4285F4" d="M21.4 12.3c0-.8-.1-1.5-.2-2.3H12v4.3h5.3a4.5 4.5 0 0 1-2 3v2.5h3.2c1.9-1.8 2.9-4.4 2.9-7.5Z"/><path fill="#34A853" d="M12 22c2.7 0 5-.9 6.6-2.4l-3.2-2.5c-.9.6-2 1-3.4 1-2.6 0-4.8-1.8-5.6-4.1H3.1v2.6A10 10 0 0 0 12 22Z"/><path fill="#FBBC05" d="M6.4 14a6 6 0 0 1 0-4V7.4H3.1a10 10 0 0 0 0 9.2L6.4 14Z"/><path fill="#EA4335" d="M12 5.9c1.5 0 2.8.5 3.8 1.5l2.9-2.9A10 10 0 0 0 3.1 7.4L6.4 10c.8-2.3 3-4.1 5.6-4.1Z"/>',
  facebook:'<circle cx="12" cy="12" r="10" fill="#1877F2"/><path fill="#fff" d="M13.5 21v-7h2.4l.4-3h-2.8V9.1c0-.9.3-1.5 1.6-1.5h1.3V4.9c-.3 0-1.1-.1-2.1-.1-2.1 0-3.6 1.3-3.6 3.7V11H8.2v3h2.5v7h2.8Z"/>'
};
const icon = (n, cls='') => `<svg class="ic ${cls}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n]||''}</svg>`;

/* ---------- أدوات ---------- */
const $ = (s, r=document) => r.querySelector(s);
const $$ = (s, r=document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid = () => {
  if (crypto?.getRandomValues) {
    const b = new Uint8Array(9); crypto.getRandomValues(b);
    return Date.now().toString(36) + [...b].map(x=>x.toString(36).padStart(2,'0')).join('').slice(0,12);
  }
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 9);
};
const round2 = (n) => Math.round((Number(n) || 0) * 100) / 100;
const fmt = (n) => {
  const v = round2(n);
  return v.toLocaleString('en-US', {minimumFractionDigits: Number.isInteger(v) ? 0 : 2, maximumFractionDigits: 2});
};
const curUnit = () => _printArabic || LANG === 'ar' ? 'د.م.' : LANG === 'fr' ? 'DH' : 'MAD';
const money = (n, cls='') => `<bdi class="money-unit ${cls}"><span class="num">${fmt(n)}</span> <span class="cur">${curUnit()}</span></bdi>`;
/* أرقام متحركة بحال NumberFlow بلا مكتبات: كتعدّ من القيمة القديمة للجديدة */
const animMoney = (n, key) => `<bdi class="money-unit"><span class="num" data-anim="${key}" data-val="${round2(n)}">${fmt(n)}</span> <span class="cur">${curUnit()}</span></bdi>`;
const animNum = (n, key) => `<span class="num" data-anim="${key}" data-val="${round2(n)}">${fmt(n)}</span>`;
const _animPrev = {};
const reducedMotion = () => !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
function animateNumbers(root = document) {
  root.querySelectorAll('[data-anim]').forEach(el => {
    const key = el.dataset.anim, to = Number(el.dataset.val) || 0;
    const from = _animPrev[key] ?? 0; _animPrev[key] = to;
    if (reducedMotion() || from === to || !window.requestAnimationFrame) { el.textContent = fmt(to); return; }
    const t0 = performance.now(), dur = 650;
    const step = (t) => {
      if (!el.isConnected) return;
      const p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3);
      el.textContent = fmt(from + (to - from) * e);
      if (p < 1) requestAnimationFrame(step); else el.textContent = fmt(to);
    };
    requestAnimationFrame(step);
  });
}
/* إخفاء الربح وثمن الشراء على البائع: مفتاح واحد كيتحكم في كل الشاشات */
const profitHidden = () => !!(typeof S !== 'undefined' && S && S.settings &&
  (S.settings.hideProfit || (S.settings.workerMode && !(S.settings.workerPerms || {}).profit)));
/* الأدوار (v97، توضيح حمزة): الخدام كيدخل بحسابو في تيليفون آخر
   (الخطة 2 و3) وما يقدرش يخرج من وضع الخدام لوضع مول المحل/الأدمن —
   الخروج الوحيد هو تسجيل الخروج من حساب الخدام لشاشة الدخول.
   مول المحل يقدر يدخل بحسابو هو في تيليفون آخر ويخلي خدام يخدم
   بالأدمن إلا بغا، ما دام مجموع الهواتف في حد الخطة. */
const WORKER_PERM_KEYS = ['sale','returns','stockIn','products','customers','payments','cheques','expenses','reports','backup','profit','settings'];
const WORKER_PERM_DEFAULTS = {sale:true, returns:false, stockIn:false, products:false, customers:true,
  payments:false, cheques:false, expenses:false, reports:false, backup:false, profit:false, settings:false};
/* ترحيل الصلاحيات القديمة للائحة الجديدة بلا توسيع (v98) */
function normalizeWorkerPerms(perms) {
  const src = (perms && typeof perms === 'object') ? perms : {};
  const out = {...WORKER_PERM_DEFAULTS};
  if (src.credit !== undefined && src.customers === undefined) out.customers = false; /* قديم: الكريدي بوحدو ما كيشعلش الزبناء */
  const has = (k) => src[k] !== undefined;
  /* ترحيل ضيق (v98): الصلاحيات القديمة ما كتوسّعش — اللي كان عندو
     غير «الكريدي» ما كيوليش عندو الزبناء والدفعات والإرجاع مشعلين؛
     كيبقاو مطفيين حتى يشعلهم صاحب الحانوت بيدو من الخدامة. */
  for (const k of WORKER_PERM_KEYS) if (has(k)) out[k] = !!src[k];
  out.sale = true; /* البيع والسكان ديما خدامين للخدام */
  return out;
}
const workerCan = (area) => {
  if (!(typeof S !== 'undefined' && S?.settings?.workerMode)) return true;
  if (area === 'sale') return true;
  const perms = S.settings.workerPerms || {};
  if (area === 'credit') return !!perms.customers;
  return !!perms[area];
};
const pMoney = (n, cls='') => profitHidden() ? '••••••' : money(n, cls);
const pFmt = (n) => profitHidden() ? '••••' : fmt(n);
const DAY = 86400000;
const startOfDay = (t) => { const d = new Date(t); d.setHours(0,0,0,0); return d.getTime(); };
const fmtDate = (t) => new Date(t).toLocaleDateString(langLocale(), {day:'numeric', month:'long', year:'numeric'});
const fmtDateShort = (t) => new Date(t).toLocaleDateString('en-GB', {day:'2-digit', month:'2-digit', year:'numeric'});
const fmtDateISO = (t) => { const d = new Date(t); return d.getFullYear() + '/' + String(d.getMonth()+1).padStart(2,'0') + '/' + String(d.getDate()).padStart(2,'0'); };
const fmtTime = (t) => new Date(t).toLocaleTimeString(langLocale(), {hour:'2-digit', minute:'2-digit'});
const dayName = (t) => (LANG === 'fr' ? ['dimanche','lundi','mardi','mercredi','jeudi','vendredi','samedi']
  : LANG === 'en' ? ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday']
  : ['الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'])[new Date(t).getDay()];
const relDay = (ts) => {
  const d = startOfDay(ts), today = startOfDay(Date.now());
  if (d === today) return t('اليوم');
  if (d === today - DAY) return t('البارح');
  return `${dayName(ts)} ${fmtDateShort(ts)}`;
};
const toDateInput = (t) => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; };
const fromDateInput = (s) => { const [y,m,d] = s.split('-').map(Number); return new Date(y, m-1, d, 12).getTime(); };
const norm = (s) => String(s||'').toLowerCase().replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').replace(/[\u064B-\u0652]/g,'').trim();
const initials = (name) => (String(name||'؟').trim().split(/\s+/).slice(0,2).map(w=>w[0]).join('') || '؟');
const avatarCls = (name) => 'c' + (1 + ([...String(name)].reduce((a,c)=>a+c.charCodeAt(0),0) % 4));

/* ---------- اللغة (العربية / Français / English) ----------
   النصوص الأصلية بالدارجة في الكود، والترجمة كتطبّق على النص المعروض
   (نصوص الشاشات والأزرار والتنبيهات) بقاموس عبارات. معلومات التاجر
   (أسماء المنتوجات والزبناء والموردين) ما كايناش في القاموس فما كتتبدلش،
   والطباعة (الوصولات وملخص النهار) كتبقى بالعربية. الاختيار محفوظ في
   الجهاز بوحدو (ماشي في النسخة الاحتياطية)، وإلا ما تختار حتى لغة
   كنتبعو لغة الهاتف. */
const I18N = {"تم التفعيل":{"fr":"Activation confirmée","en":"Activation confirmed"},"كنتأكدو من الكود…":{"fr":"Vérification du code…","en":"Verifying your code…"},"كنطبعو تأكيد الخطة…":{"fr":"Impression de la confirmation…","en":"Printing your plan confirmation…"},"الخطة":{"fr":"Formule","en":"Plan"},"المدة":{"fr":"Durée","en":"Duration"},"الثمن":{"fr":"Prix","en":"Price"},"صالحة حتى":{"fr":"Valable jusqu'au","en":"Valid until"},"شهر واحد":{"fr":"1 mois","en":"1 month"},"3 اشهر":{"fr":"3 mois","en":"3 months"},"6 اشهر":{"fr":"6 mois","en":"6 months"},"سنة كاملة":{"fr":"1 an","en":"1 year"},"حانوتك في جيبك":{"fr":"Votre boutique en poche","en":"Your shop in your pocket"},"سياسة الخصوصية":{"fr": "Politique de confidentialité", "en": "Privacy policy"},"شروط الاستخدام":{"fr": "Conditions d'utilisation", "en": "Terms of use"},"الكوكيز والتخزين المحلي":{"fr": "Cookies et stockage local", "en": "Cookies and local storage"},"حذف الحساب والبيانات":{"fr": "Supprimer le compte et les données", "en": "Delete account and data"},"شنو كيتجمع، فين كيتخزن، وحقوقك":{"fr": "Ce qui est collecté, où c'est stocké, vos droits", "en": "What is collected, where it is stored, your rights"},"الخطط، التجربة، والتفعيل بلا رسوم مخفية":{"fr": "Formules, essai et activation sans frais cachés", "en": "Plans, trial and activation with no hidden fees"},"بلا كوكيز تتبع ولا إعلانات":{"fr": "Sans cookies de suivi ni publicité", "en": "No tracking cookies or ads"},"كيفاش تمسح حسابك ومعلوماتك نهائياً":{"fr": "Comment effacer définitivement votre compte et vos données", "en": "How to permanently erase your account and data"},"حذف الحساب والبيانات — مسح نهائي":{"fr": "Supprimer le compte et les données — effacement définitif", "en": "Delete account and data — permanent erase"},"باش تكون الصورة واضحة: رمز PIN كيقفل غير واجهة التطبيق، والمعلومات المحفوظة في هاد الجهاز ما مشفّراش. اللي وصل للتلفون ولا لملف المتصفح ديالك يقدر يقراها. خلي تلفونك مقفل ديما برمز ولا بصمة، ودير نسخة احتياطية مشفّرة بكلمة سر وخليها برا التلفون — هي النسخة المحمية بالصح.":{"fr":"Pour être clair : le PIN verrouille seulement l'interface, et les données sur cet appareil ne sont pas chiffrées. Qui accède au téléphone ou au fichier du navigateur peut les lire. Gardez votre téléphone verrouillé par code ou empreinte, et gardez une sauvegarde chiffrée par mot de passe hors du téléphone : c'est elle la vraie protection.","en":"To be clear: the PIN only locks the app interface, and the data stored on this device is not encrypted. Anyone who reaches the phone or the browser file can read it. Keep your phone locked with a code or fingerprint, and keep a password-encrypted backup off the phone — that is the real protection."},"خدام دابا بمزايا خطة الأعمال كاملة.":{"fr":"Vous utilisez toutes les fonctions de la formule Business.","en":"You're using all Business plan features."},"صلاحيات الخدام":{"fr":"Permissions de l'employé","en":"Worker permissions"},"الخدامة":{"fr":"Employés","en":"Workers"},"سجل التغييرات":{"fr":"Journal des changements","en":"Change log"},"نشاط الخدامة":{"fr":"Activité des employés","en":"Worker activity"},"كلشي":{"fr":"Tout","en":"All"},"السلعة والمخزون":{"fr":"Marchandise et stock","en":"Goods and stock"},"الدخول والخروج":{"fr":"Connexions","en":"Sign-ins"},"كلمة سر الخدام * (8 حروف على الأقل)":{"fr":"Mot de passe de l'employé * (8 caractères min)","en":"Worker password * (at least 8 characters)"},"كلمة السر مديورة":{"fr":"Mot de passe défini","en":"Password set"},"بلا كلمة سر":{"fr":"Sans mot de passe","en":"No password"},"بدّل كلمة سر الخدام":{"fr":"Changer le mot de passe de l'employé","en":"Change worker password"},"دير كلمة سر للخدام":{"fr":"Définir le mot de passe de l'employé","en":"Set worker password"},"دخول الخدام":{"fr":"Connexion employé","en":"Worker sign-in"},"الإيميل ولا رقم الهاتف *":{"fr":"E-mail ou téléphone *","en":"Email or phone *"},"كلمة سر الخدام خاصها 8 حروف على الأقل":{"fr":"Le mot de passe de l'employé doit faire 8 caractères min","en":"Worker password must be at least 8 characters"},"دخّل إيميل الخدام ولا رقمو باش يدخل بيه":{"fr":"Entrez l'e-mail ou le téléphone de l'employé pour sa connexion","en":"Enter the worker's email or phone so they can sign in"},"غير مول المحل يقدر يزيد خدام":{"fr":"Seul le propriétaire peut ajouter un employé","en":"Only the shop owner can add a worker"},"غير مول المحل يقدر يبدّل كلمة سر الخدام":{"fr":"Seul le propriétaire peut changer le mot de passe de l'employé","en":"Only the shop owner can change the worker password"},"تبدلات كلمة سر الخدام":{"fr":"Mot de passe de l'employé changé","en":"Worker password changed"},"خدام":{"fr":"Employé","en":"Worker"},"زيد خدام بمعلوماتو، وحدد شنو يقدر يشوف.":{"fr":"Ajoutez un employé avec ses infos et choisissez ce qu'il peut voir.","en":"Add a worker with their details and choose what they can see."},"اسم الخدام":{"fr":"Nom de l'employé","en":"Worker name"},"زيد الخدام":{"fr":"Ajouter l'employé","en":"Add worker"},"ما عندك حتى خدام بعد — زيد أول خدام من هنا.":{"fr":"Aucun employé pour le moment — ajoutez le premier ici.","en":"No workers yet — add your first worker here."},"دخول الخدام من تيليفونو بمعلوماتو غادي يتفعّل مع Supabase. دابا المعلومات والصلاحيات محفوظة في هاد الجهاز، ووضع الخدام كيتفعّل هنا.":{"fr":"La connexion de l'employé depuis son téléphone arrivera avec Supabase. Pour l'instant, ses infos et permissions sont sur cet appareil, et le mode employé s'active ici.","en":"Worker sign-in from their own phone will come with Supabase. For now, their details and permissions are saved on this device, and worker mode is turned on here."},"فعّل وضع هاد الخدام":{"fr":"Activer le mode de cet employé","en":"Turn on this worker's mode"},"حيّد الخدام":{"fr":"Retirer l'employé","en":"Remove worker"},"دخّل اسم الخدام":{"fr":"Entrez le nom de l'employé","en":"Enter the worker's name"},"تزاد الخدام":{"fr":"Employé ajouté","en":"Worker added"},"هاد الإيميل ولا الرقم ديجا عند خدام آخر":{"fr":"Cet e-mail ou numéro est déjà chez un autre employé","en":"This email or phone already belongs to another worker"},"الربح وثمن الشراء":{"fr":"Bénéfice et prix d'achat","en":"Profit and buy price"},"الكريدي والزبناء":{"fr":"Crédit et clients","en":"Credit and customers"},"الإعدادات والاشتراك":{"fr":"Réglages et abonnement","en":"Settings and subscription"},"وضع الخدام":{"fr":"Mode employé","en":"Worker mode"},"خروج من وضع الخدام":{"fr":"Quitter le mode employé","en":"Exit worker mode"},"فعّل وضع الخدام في هاد الجهاز":{"fr":"Activer le mode employé sur cet appareil","en":"Turn on worker mode on this device"},"مفتوح للخدام":{"fr":"Visible pour l'employé","en":"Worker can see"},"مخفي على الخدام":{"fr":"Masqué pour l'employé","en":"Hidden from worker"},"دخّل الإيميل ديال حسابك باش نتحققو منو":{"fr":"Entrez l'e-mail de votre compte pour le vérifier","en":"Enter your account email so we can check it"},"تحقق وكمّل":{"fr":"Vérifier et continuer","en":"Check and continue"},"جرّب إيميل آخر":{"fr":"Essayer un autre e-mail","en":"Try another email"},"نسيت كلمة السر؟":{"fr":"Mot de passe oublié ?","en":"Forgot your password?"},"كلمة السر * (8 حروف على الأقل)":{"fr":"Mot de passe * (8 caractères minimum)","en":"Password * (at least 8 characters)"},"انتهت مدة التجربة":{"fr":"L'essai est terminé","en":"Your trial has ended"},"قناة واتساب":{"fr":"Chaîne WhatsApp","en":"WhatsApp channel"},"آخر تحديثات التطبيق وأخبارو":{"fr":"Les dernières mises à jour et nouveautés de l'application","en":"The latest app updates and news"},"ذكّرني بعد 3 أيام":{"fr":"Rappelez-moi dans 3 jours","en":"Remind me in 3 days"},"كاينة نسخة جديدة من حانوتي":{"fr":"Une nouvelle version de Hanouti est disponible","en":"A new version of Hanouti is available"},"حدّث دابا":{"fr":"Mettre à jour","en":"Update now"},"قريبين يساليو":{"fr":"Bientôt épuisés","en":"Running low"},"شنو كيوقع؟":{"fr":"Que se passe-t-il ?","en":"What happens?"},"مطفي":{"fr":"Désactivé","en":"Off"},"حتى وحدة":{"fr":"Aucune","en":"None yet"},"نسخ نهارية محلية":{"fr":"Copies locales quotidiennes","en":"Daily local copies"},"4 أرقام، كيتقفل بوحدو من بعد 5 دقايق":{"fr":"4 chiffres, se verrouille après 5 minutes","en":"4 digits, locks itself after 5 minutes"},"كيرجعك لحسابك إلا نسيتي كلمة السر":{"fr":"Vous ramène à votre compte si vous oubliez le mot de passe","en":"Gets you back into your account if you forget your password"},"نسخة مشفّرة، كترجع بيها فأي جهاز":{"fr":"Copie chiffrée, restaurable sur n'importe quel appareil","en":"Encrypted copy you can restore on any device"},"نسخة كل نهار — آخر 7 أيام":{"fr":"Une copie par jour — 7 derniers jours","en":"One copy a day — last 7 days"},"جداول Excel: المنتوجات، الزبناء، المبيعات، الموردين.":{"fr":"Tableaux Excel : produits, clients, ventes, fournisseurs.","en":"Excel tables: products, customers, sales, suppliers."},"الخروج ما كيمسح والو — معلوماتك كتبقى في هاد الجهاز.":{"fr":"La déconnexion n'efface rien — vos informations restent sur cet appareil.","en":"Signing out deletes nothing — your information stays on this device."},"مسح المنتوجات والزبناء التجريبيين والبداية من الصفر.":{"fr":"Effacer les produits et clients de démonstration et repartir de zéro.","en":"Delete the demo products and customers and start from scratch."},"ملي الربح مخفي ما كيبان حتى في بلاصة، والإظهار كيطلب رمز PIN إلا كان مفعّل.":{"fr":"Quand le bénéfice est masqué, il n'apparaît nulle part ; l'afficher demande le PIN s'il est activé.","en":"When profit is hidden it shows nowhere; revealing it asks for the PIN if enabled."},"مسح نهائي لكلشي من هاد الجهاز. دير نسخة احتياطية قبل.":{"fr":"Effacement définitif de tout sur cet appareil. Faites une sauvegarde avant.","en":"Permanently erases everything on this device. Make a backup first."},"سلعة":{"fr":"article","en":"item"},"سلع":{"fr":"articles","en":"items"},"باقي ليك":{"fr":"Il vous reste","en":"You have"},"أيام فالتجربة المجانية":{"fr":"jours d'essai gratuit","en":"days left in your free trial"},"يوم واحد فالتجربة المجانية":{"fr":"1 jour d'essai gratuit","en":"1 day left in your free trial"},"اليوم آخر يوم فالتجربة المجانية":{"fr":"Dernier jour d'essai gratuit","en":"Last day of your free trial"},"نزّل نسخة احتياطية":{"fr":"Télécharger une sauvegarde","en":"Download a backup"},"فعّل خطتك بواتساب":{"fr":"Activez votre formule par WhatsApp","en":"Activate your plan on WhatsApp"},"نسيت الـPIN؟":{"fr": "PIN oublié ?", "en": "Forgot your PIN?"},"نسيت الـPIN":{"fr": "PIN oublié", "en": "Forgot your PIN"},"دخّل كلمة سر الحساب ودير رمز PIN جديد":{"fr": "Entrez le mot de passe du compte et choisissez un nouveau PIN", "en": "Enter your account password and choose a new PIN"},"رمز PIN جديد من 4 أرقام *":{"fr": "Nouveau PIN à 4 chiffres *", "en": "New 4-digit PIN *"},"عاود رمز PIN الجديد *":{"fr": "Répétez le nouveau PIN *", "en": "Repeat the new PIN *"},"بدّل الـPIN":{"fr": "Changer le PIN", "en": "Change PIN"},"نسيت كلمة السر حتى هي؟":{"fr": "Mot de passe aussi oublié ?", "en": "Forgot your password too?"},"رجوع لإدخال الـPIN":{"fr": "Retour à la saisie du PIN", "en": "Back to PIN entry"},"نسيت كلمة السر":{"fr": "Mot de passe oublié", "en": "Forgot password"},"بدّلها بكود الاسترجاع اللي حفظتي برا التلفون":{"fr": "Réinitialisez-le avec le code de récupération gardé hors du téléphone", "en": "Reset it with the recovery code you kept off the phone"},"بدّل كلمة السر":{"fr": "Changer le mot de passe", "en": "Change password"},"حفظت الكود — كمّل":{"fr": "Code enregistré — continuer", "en": "Code saved — continue"},"تبدّل رمز PIN — دخّل الرمز الجديد باش تفتح":{"fr": "PIN changé — entrez le nouveau code pour ouvrir", "en": "PIN changed — enter the new code to open"},"كلمة سر الحساب غلط":{"fr": "Mot de passe du compte incorrect", "en": "Wrong account password"},"الرمز الجديد خاصو يكون 4 أرقام":{"fr": "Le nouveau PIN doit comporter 4 chiffres", "en": "The new PIN must be 4 digits"},"خطتك كانت مفعّلة من قبل، ولكن خاصك تعاود تدخّل كود التفعيل اللي وصلك بواتساب باش تتأكد في هاد النسخة. بياناتك باقية كيفما هي.":{"fr": "Votre formule était déjà activée, mais vous devez ressaisir le code d'activation reçu par WhatsApp pour la confirmer dans cette version. Vos données restent inchangées.", "en": "Your plan was already activated, but you need to re-enter the activation code you received by WhatsApp to confirm it in this version. Your data stays unchanged."},"إلا نسيتي الرمز، تقدر تبدّلو من شاشة القفل بكلمة سر الحساب. خلي الرمز في بالك ولا كتبو في بلاصة آمنة.":{"fr": "Si vous oubliez le PIN, vous pouvez le changer depuis l'écran de verrouillage avec le mot de passe du compte. Gardez le PIN en mémoire ou notez-le en lieu sûr.", "en": "If you forget the PIN, you can change it from the lock screen with your account password. Keep the PIN in mind or write it somewhere safe."},"ما عندكش كلمة سر حساب في هاد الجهاز، فما كاين حتى طريقة نبدّلو بيها الـPIN من شاشة القفل. الـPIN هو الدليل الوحيد هنا دابا.":{"fr": "Vous n'avez pas de mot de passe de compte sur cet appareil, donc le PIN ne peut pas être changé depuis l'écran de verrouillage. Le PIN est la seule preuve ici.", "en": "You have no account password on this device, so the PIN cannot be changed from the lock screen. The PIN is the only proof here."},"ولا كتب صنفك هنا":{"fr":"Ou écrivez votre catégorie ici","en":"Or type your category here"},"وصلتي لحد خطتك":{"fr":"Vous avez atteint la limite de votre formule","en":"You reached your plan limit"},"خطتك دابا":{"fr":"Votre formule actuelle","en":"Your current plan"},"إلا رقّيتي":{"fr":"Si vous passez au niveau supérieur","en":"If you upgrade"},"من بعد":{"fr":"Plus tard","en":"Later"},"شوف الخطط كاملة":{"fr":"Voir toutes les formules","en":"See all plans"},"مقفلة":{"fr":"verrouillé","en":"locked"},"مفتوحة":{"fr":"débloqué","en":"unlocked"},"حتى":{"fr":"Jusqu’à","en":"Up to"},"بلا حدود":{"fr":"sans limite","en":"unlimited"},"منتوج":{"fr":"produits","en":"products"},"زبون كريدي":{"fr":"clients à crédit","en":"credit customers"},"الخلاص بواتساب، وكود التفعيل كيوصلك من بعد الخلاص. منتوجاتك وبياناتك كيبقاو كيفما هما.":{"fr":"Paiement par WhatsApp, le code d’activation arrive après le paiement. Vos produits et vos données restent inchangés.","en":"Pay by WhatsApp; your activation code arrives after payment. Your products and data stay exactly as they are."},"البيع والخدمة كيبقاو خدامين عادي — غير الزيادة كتوقف حتى ترقّي.":{"fr":"Les ventes continuent normalement — seul l’ajout est bloqué jusqu’à la mise à niveau.","en":"Selling keeps working as usual — only adding more is paused until you upgrade."},"كاينة غير في خطة الأعمال. رقّي ليها باش تفتحها.":{"fr":"n’est disponible que dans la formule Business. Passez-y pour la débloquer.","en":"is only available on the Business plan. Upgrade to unlock it."},"ما كايناش في خطتك الحالية. رقّي للاحترافية باش تفتحها.":{"fr":"n’est pas dans votre formule actuelle. Passez à Pro pour la débloquer.","en":"is not on your current plan. Upgrade to Pro to unlock it."},"تنزّل الملف في":{"fr": "Fichier enregistré dans", "en": "File saved in"},"ما قدرناش نحفظو الملف":{"fr": "Impossible d'enregistrer le fichier", "en": "Could not save the file"},"هاد النسخة ديال التطبيق قديمة وما فيهاش حفظ الملفات — حدّث التطبيق":{"fr": "Cette version de l'application est ancienne et ne peut pas enregistrer de fichiers — mettez-la à jour", "en": "This app version is old and cannot save files — update the app"},"هاد النسخة ديال التطبيق قديمة وما فيهاش حفظ الملفات — حدّث التطبيق وعاود":{"fr": "Cette version de l'application est ancienne et ne peut pas enregistrer de fichiers — mettez-la à jour et réessayez", "en": "This app version is old and cannot save files — update the app and retry"},"تلغى الحفظ — ما تسجّلات حتى نسخة":{"fr": "Enregistrement annulé — aucune sauvegarde", "en": "Save cancelled — no backup recorded"},"تحفّظات النسخة المشفّرة في":{"fr": "Sauvegarde chiffrée enregistrée dans", "en": "Encrypted backup saved in"},"خليها برا التلفون":{"fr": "gardez-la hors du téléphone", "en": "keep it off the phone"},"(8 حروف على الأقل)":{"fr":"(8 caractères minimum)","en":"(at least 8 characters)"},"(أثمنة نهار البيعة)":{"fr":"(prix du jour de la vente)","en":"(prices on the day of sale)"},"(باقي عند الزبناء)":{"en":"(still owed by customers)","fr":"(reste dû par les clients)"},"(بلا مورد)":{"fr":"(sans fournisseur)","en":"(no supplier)"},"(تخلّص مع الشراء)":{"en":"(paid at purchase)","fr":"(payé à l'achat)"},"(رجع":{"fr":"(Retourné","en":"(Returned"},"(عليه":{"fr":"(Doit","en":"(Owes"},"(مربعة) باش تبان مزيان.":{"fr":"(carrée) pour qu'elle s'affiche bien.","en":"(square) so it displays well."},") ما معروفش — زيدو كباركود في صفحة المنتوج":{"fr":") inconnu — ajoutez-le comme code-barres sur la fiche produit","en":") unknown — add it as a barcode on the product page"},")؟ *":{"fr":")? *","en":")? *"},"+ زبون جديد…":{"fr":"+ Nouveau client…","en":"+ New customer…"},"+ مصروف جديد":{"fr":"+ Nouvelle dépense","en":"+ New expense"},". الدفع ما زال ما تفعّلش، فهاد التبديل غير للتجربة دابا.":{"fr":". Le paiement n'est pas encore activé, ce changement est donc pour l'essai pour le moment.","en":". Payment isn't enabled yet, so this switch is for trial purposes for now."},". باقي عندك":{"fr":". Il vous reste","en":". You still have"},"7 أيام":{"fr":"7 jours","en":"7 days"},"· البائع:":{"fr":"· Vendeur :","en":"· Seller:"},"· الصلاحية:":{"fr":"· Date d'expiration:","en":"· Expiry date:"},"· بيع":{"en":"· sale","fr":"· vente"},"· تخفيض":{"fr":"· réduction","en":"· discount"},"· تطبع بحانوتي":{"fr":"· imprimé avec Hanouti","en":"· printed with Hanouti"},"· خطة":{"fr":"· formule","en":"· plan"},"· خلّصتي":{"fr":"· payé","en":"· paid"},"· ربح":{"fr":"· Bénéfice","en":"· Profit"},"· شراء":{"fr":"· Achat","en":"· Purchase"},"· عندك":{"fr":"· vous avez","en":"· you have"},"· عندك دابا":{"en":"· you have now","fr":"· vous avez maintenant"},"· نقداً":{"fr":"· espèces","en":"· cash"},"» باقي عليه":{"fr":"» reste dû","en":"» still owes"},"» بالكود":{"fr":"» par code","en":"» by code"},"» تبدّل من":{"fr":"» changé de","en":"» changed from"},"» سالات من المخزون":{"fr":"» en rupture de stock","en":"» out of stock"},"» في السلة":{"fr":"» dans le panier","en":"» in the cart"},"» كمنتوج جديد":{"fr":"» comme nouveau produit","en":"» as a new product"},"» ما بقاش في المنتوجات":{"fr":"» n'est plus dans les produits","en":"» is no longer in products"},"» من القائمة، والسجل القديم غادي يبقى محفوظ في الأرشيف.":{"fr":"» de la liste, et l'ancien historique restera dans les archives.","en":"» from the list, and the old history will stay in the archive."},"» من القائمة، ولكن المبيعات القديمة غادي تبقى مسجلة، والكود":{"fr":"» de la liste, mais les anciennes ventes resteront enregistrées, et le code","en":"» from the list, but past sales will stay recorded, and the code"},"، خاصنا نجيبو":{"fr":"، il faut en commander","en":"، we need to get more"},"، معاك":{"fr":", avec vous","en":", with you"},"، وأي حاجة تدارت من بعد غادي تمشي. الحالة الحالية غادي تتحفظ قبل الرجوع، ورمز PIN وحسابك الحاليين غادي يبقاو كيفما هما.":{"fr":", et tout ce qui a été fait ensuite disparaîtra. L'état actuel sera sauvegardé avant le retour, et votre PIN et votre compte actuels resteront tels quels.","en":", and anything done afterwards will be gone. The current state will be saved before restoring, and your current PIN and account will stay as they are."},"آخر 7 أيام":{"fr":"7 derniers jours","en":"Last 7 days"},"آخر 7 أيام ·":{"fr":"7 derniers jours ·","en":"Last 7 days ·"},"آخر الحركات":{"fr":"Derniers mouvements","en":"Latest movements"},"آخر المبيعات":{"fr":"Dernières ventes","en":"Latest sales"},"آخر المشتريات":{"fr":"Derniers achats","en":"Latest purchases"},"آخر مرة قلبنا":{"fr":"Dernier contrôle","en":"Last checked"},"آخر مرة قلبنا:":{"fr":"Dernière vérification :","en":"Last checked:"},"آخر نسخة احتياطية":{"fr":"Dernière sauvegarde","en":"Last backup"},"أتاي":{"en":"Tea","fr":"Thé"},"أثاث":{"fr":"Meubles","en":"Furniture"},"أجهزة منزلية كهربائية":{"fr":"Électroménager","en":"Home appliances"},"أجور":{"fr":"Salaires","en":"Wages"},"أحذية":{"en":"Shoes","fr":"Chaussures"},"أحسن المنتوجات (":{"fr":"Meilleurs produits (","en":"Top products ("},"أخرى":{"fr":"Autre","en":"Other"},"أدوات فلاحية":{"en":"Agricultural tools","fr":"Outils agricoles"},"أدوية":{"fr":"Médicaments","en":"Medicines"},"أدوية وعناية صحية":{"fr":"Médicaments et soins de santé","en":"Medicines & health care"},"أستاذ":{"fr":"Professeur","en":"Teacher"},"أسمدة":{"fr":"Engrais","en":"Fertilizers"},"أعشاب وتوابل":{"fr":"Herbes et épices","en":"Herbs and spices"},"أعلاف":{"en":"Animal feed","fr":"Aliments pour bétail"},"أغطية ومفروشات":{"en":"Blankets and bedding","fr":"Couvertures et linge de maison"},"أقلام":{"fr":"Stylos","en":"Pens"},"أكدت الحفظ — دخول":{"fr":"J'ai confirmé la sauvegarde — Entrer","en":"I confirmed saving — Enter"},"أكياس وتغليف":{"fr":"Sacs et emballage","en":"Bags and packaging"},"أكّد الإرجاع":{"fr":"Confirmer le retour","en":"Confirm return"},"أكّد البيعة":{"fr":"Confirmer la vente","en":"Confirm sale"},"أكّد البيعة بالكريدي":{"fr":"Confirmer la vente à crédit","en":"Confirm credit sale"},"ألبان":{"fr":"Produits laitiers","en":"Dairy"},"ألعاب":{"fr":"Jouets","en":"Toys"},"ألعاب تعليمية":{"fr":"Jeux éducatifs","en":"Educational toys"},"ألعاب وأطفال":{"en":"Toys and kids","fr":"Jouets et enfants"},"ألعاب ولوازم الأطفال":{"en":"Toys and children's supplies","fr":"Jouets et articles pour enfants"},"أندرويد غادي يطلب منك تأكد التثبيت، والمعلومات ديالك غادي تبقى كيفما هي":{"fr":"Android vous demandera de confirmer l'installation, et vos données resteront inchangées","en":"Android will ask you to confirm the installation, and your data will stay as it is"},"أواني المطبخ":{"fr":"Ustensiles de cuisine","en":"Kitchenware"},"أواني منزلية":{"fr":"Ustensiles de cuisine","en":"Kitchenware"},"أواني منزلية وأثاث":{"fr":"Articles ménagers et meubles","en":"Household items & furniture"},"أواني وأثاث وديكور":{"fr":"Vaisselle, meubles et décoration","en":"Kitchenware, furniture and decor"},"أول عملية بيع غادي تبان هنا.":{"fr":"Votre première vente apparaîtra ici.","en":"Your first sale will appear here."},"أولوية في الدعم":{"fr":"Support prioritaire","en":"Priority support"},"أيام":{"en":"days","fr":"jours"},"أييه، أكّد المسح النهائي":{"fr":"Oui, confirmer l'effacement définitif","en":"Yes, confirm permanent deletion"},"أييه، بدّل الخطة":{"fr":"Oui, changer de formule","en":"Yes, change plan"},"أييه، بدّل الكود":{"fr":"Oui, changer le code","en":"Yes, change code"},"أييه، حذف":{"fr":"Oui, supprimer","en":"Yes, delete"},"أييه، خرج":{"fr":"Oui, sortir","en":"Yes, log out"},"أييه، رجّع هاد النسخة":{"fr":"Oui, restaurer cette copie","en":"Yes, restore this backup"},"أييه، رجّعها":{"fr":"Oui, la restaurer","en":"Yes, restore it"},"أييه، مسح كلشي":{"fr":"Oui, tout effacer","en":"Yes, erase everything"},"أييه، مسح نهائي":{"fr":"Oui, effacement définitif","en":"Yes, permanent erase"},"إجراءات سريعة":{"fr":"Actions rapides","en":"Quick actions"},"إخفاء الربح وثمن الشراء على البائع":{"en":"Hide profit and purchase price from the seller","fr":"Masquer le bénéfice et le prix d'achat au vendeur"},"إرجاع":{"fr":"Retour","en":"Return"},"إرجاع سلعة":{"fr":"Retour de marchandise","en":"Merchandise return"},"إرجاع من بيعة #":{"fr":"Retour de la vente #","en":"Return from sale #"},"إضاءة":{"en":"Lighting","fr":"Éclairage"},"إطارات وبطاريات":{"en":"Tires and batteries","fr":"Pneus et batteries"},"إظهار أو إخفاء الربح":{"fr":"Afficher ou masquer le bénéfice","en":"Show or hide profit"},"إظهار الربح":{"fr":"Afficher le bénéfice","en":"Show profit"},"إظهار الربح بلا رمز":{"fr":"Afficher le bénéfice sans code","en":"Show profit without a code"},"إظهار الربح وثمن الشراء":{"en":"Show profit and purchase price","fr":"Afficher le bénéfice et le prix d'achat"},"إعادة ضبط الجهاز":{"fr":"Réinitialiser l'appareil","en":"Reset device"},"إعادة ضبط الجهاز — مسح نهائي":{"fr":"Réinitialiser l'appareil — effacement définitif","en":"Reset device — permanent erase"},"إعادة ضبط الجهاز؟":{"fr":"Réinitialiser l'appareil ?","en":"Reset device?"},"إعداد الحانوت":{"fr":"Configurer la boutique","en":"Set up shop"},"إكسسوارات":{"fr":"Accessoires","en":"Accessories"},"إكسسوارات الهاتف":{"fr":"Accessoires de téléphone","en":"Phone accessories"},"إكسسوارات تجميل":{"fr":"Accessoires de beauté","en":"Beauty accessories"},"إكسسوارات سيارات":{"fr":"Accessoires automobiles","en":"Car accessories"},"إلا خليتيه خاوي، غادي يتحسب مخلّص كامل.":{"fr":"Si vous le laissez vide, ce sera considéré comme entièrement payé.","en":"If you leave it empty, it will count as fully paid."},"إلا خليتيه خاوي، غادي يتحسب مخلّص كامل. بلا مورد ما كيتسجل حتى دين.":{"fr":"Si vous le laissez vide, il sera considéré comme entièrement payé. Sans fournisseur, aucune dette ne sera enregistrée.","en":"If you leave it empty, it will be counted as fully paid. Without a supplier, no debt will be recorded."},"إلا فعّلتي القفل، التطبيق غادي يطلب رمز من 4 أرقام كل مرة يتحل، وغادي يتقفل بوحدو بعد 5 دقائق بلا استعمال ولا ملي كتخرج منو. المحاولات الغلط المتكررة كتوقف الدخول مؤقتاً. الرمز كيتخزن مشفّر وما كيبان حتى لشي حد.":{"fr":"Si vous activez le verrouillage, l'app demandera un code à 4 chiffres à chaque ouverture et se verrouillera seule après 5 minutes sans utilisation ou quand vous la quittez. Les essais incorrects répétés bloquent temporairement l'accès. Le code est stocké chiffré et n'apparaît à personne.","en":"If you enable the lock, the app will ask for a 4-digit code every time it opens and will lock itself after 5 minutes idle or when you leave it. Repeated wrong attempts temporarily block access. The code is stored encrypted and shown to no one."},"إلا كان على المنتوج باركود مطبوع، دخّلو هنا والسكان غادي يعرفو مباشرة بلا ملصق.":{"fr":"Si le produit a un code-barres imprimé, saisissez-le ici et le scan le reconnaîtra directement, sans étiquette.","en":"If the product has a printed barcode, enter it here and scanning will recognize it directly, no label needed."},"إلا كمّلتي السلة المعلّقة، السلة اللي خدامة دابا غادي تتبدل بيها. علّق الحالية أولاً إلا بغيتي تحتافظ بيها.":{"fr":"Si vous reprenez le panier en attente, le panier actuel sera remplacé. Mettez l'actuel en attente d'abord si vous voulez le garder.","en":"If you resume the held cart, the current cart will be replaced by it. Hold the current one first if you want to keep it."},"إلا ما حفظتيش الكود، دخّل كلمة سر الحساب وولّد كود جديد — القديم غادي يوقف نيشان.":{"fr":"Si vous n'avez pas sauvegardé le code, saisissez le mot de passe du compte et générez-en un nouveau — l'ancien cessera immédiatement.","en":"If you didn't save the code, enter your account password and generate a new one — the old one stops immediately."},"إلا مازال عاقل على كلمة السر، دخّل بيها ودير كود استرجاع من «المزيد ← الإعدادات والأمان ← الحساب ديالك» باش ما توقعش في هاد المشكل مرة أخرى.":{"fr":"Si vous vous souvenez encore du mot de passe, connectez-vous avec et créez un code de récupération depuis « Plus ← Paramètres et sécurité ← Votre compte » pour éviter ce problème.","en":"If you still remember the password, sign in with it and create a recovery code from “More ← Settings & security ← Your account” so this doesn't happen again."},"إلا نسيتي الرمز، ما غاديش تقدر تدخل للتطبيق — خليه في بالك ولا كتبو في بلاصة آمنة.":{"fr":"Si vous oubliez le code, vous ne pourrez plus entrer dans l'app — gardez-le en tête ou écrivez-le en lieu sûr.","en":"If you forget the code, you won't be able to enter the app — keep it in mind or write it somewhere safe."},"إلا نسيتي كلمة السر، النسخة ما غاديش تتحل أبداً — ما كاين حتى طريقة نرجعوها. كتبها في بلاصة آمنة.":{"fr":"Si vous oubliez le mot de passe, la copie ne s'ouvrira jamais — aucun moyen de la récupérer. Écrivez-le en lieu sûr.","en":"If you forget the password, the backup will never open — there's no way to recover it. Write it somewhere safe."},"إلا وصلات الكمية لهاد الحد، غادي يطلع ليك تنبيه.":{"fr":"Si la quantité atteint cette limite, une alerte s'affichera.","en":"If quantity reaches this limit, you'll get an alert."},"إلكترونيات":{"en":"Electronics","fr":"Électronique"},"إلكترونيات وهواتف":{"fr":"Électronique et téléphones","en":"Electronics and phones"},"إلى":{"en":"to","fr":"à"},"إنشاء الحساب والدخول":{"fr":"Créer un compte et se connecter","en":"Create account and sign in"},"اختار الزبون أولاً":{"fr":"Choisissez d'abord le client","en":"Choose the customer first"},"اختار اللغة اللي بغيتي":{"fr":"Choisissez votre langue","en":"Choose your language"},"اختار المنتوج":{"fr":"Choisissez le produit","en":"Choose the product"},"اختار المنتوجات وعدد النسخ، وطبع الملصقات على الرفوف":{"fr":"Choisissez les produits et le nombre de copies, puis imprimez les étiquettes pour les rayons","en":"Choose products and copy counts, then print labels for the shelves"},"اختار شحال رجّع الزبون من كل منتوج. السلعة غادي ترجع للمخزون، والفلوس/الكريدي غادي يتصححو بوحدهم.":{"fr":"Choisissez combien le client a rendu de chaque produit. La marchandise retournera au stock, et l'argent/crédit se corrigera tout seul.","en":"Choose how much the customer returned of each product. Stock will be restored, and money/credit will correct itself."},"اختار على الأقل منتوج واحد":{"fr":"Choisissez au moins un produit","en":"Choose at least one product"},"اختار على حساب عرض الورق ديال الطابعة (58 ولا 80mm) — الورقة غادي تخرج بنفس القياس، حتى إلا حفظتي PDF. الاختيار كيتحفظ للمرة الجاية.":{"fr":"Choisissez selon la largeur du papier de l'imprimante (58 ou 80 mm) — la page sortira à cette taille, même en PDF. Le choix est mémorisé.","en":"Choose by your printer's paper width (58 or 80mm) — the page comes out at that size, even when saving a PDF. The choice is remembered."},"اختار نوع المحل باش نقترحو عليك أصناف المنتوجات المناسبة ليه.":{"fr":"Choisissez le type de boutique pour que nous vous proposions les catégories adaptées.","en":"Choose your shop type so we suggest the right product categories."},"اختار نوع المحل — الأصناف والوحدات غادي يتبدلو على حسابو":{"en":"Choose the shop type — categories and units will adapt to it","fr":"Choisissez le type de magasin — les catégories et les unités s'adapteront"},"اختيار":{"fr":"Choisir","en":"Choose"},"اختياري":{"fr":"Facultatif","en":"Optional"},"اختياري — غادي ننبّهوك ملي تقرب تسالي.":{"fr":"Optionnel — nous vous préviendrons quand l'échéance approchera.","en":"Optional — we'll warn you as expiry approaches."},"اختياري — نقداً، تحويل…":{"fr":"Optionnel — espèces, virement…","en":"Optional — cash, transfer…"},"استرجاع النسخة؟":{"fr":"Restaurer la copie ?","en":"Restore backup?"},"اسم الحانوت":{"fr":"Nom de la boutique","en":"Shop name"},"اسم الحانوت *":{"fr":"Nom de la boutique *","en":"Shop name *"},"اسم الحانوت، قفل PIN، النسخ الاحتياطي":{"en":"Shop name, PIN lock, backup","fr":"Nom du magasin, verrouillage PIN, sauvegarde"},"اسم الزبون الجديد *":{"fr":"Nom du nouveau client *","en":"New customer name *"},"اسم الزبون ولا ملاحظة (اختياري)":{"fr":"Nom du client ou note (optionnel)","en":"Customer name or note (optional)"},"اسم الصنف *":{"fr":"Nom de la catégorie *","en":"Category name *"},"اسم المنتوج ولا الكود HNT-…":{"en":"Product name or code HNT-…","fr":"Nom du produit ou code HNT-…"},"اسم المورد":{"fr":"Nom du fournisseur","en":"Supplier name"},"اسم المورد ولا الشركة":{"en":"Supplier or company name","fr":"Nom du fournisseur ou de la société"},"اسمك (كيبان كبائع في الوصولات)":{"fr":"Votre nom (apparaît comme vendeur sur les reçus)","en":"Your name (shown as seller on receipts)"},"اسمك (كيبان كبائع وفي رسائل واتساب)":{"fr":"Votre nom (apparaît comme vendeur et dans les messages WhatsApp)","en":"Your name (shown as seller and in WhatsApp messages)"},"افتح النسخة":{"fr":"Ouvrir la copie","en":"Open backup"},"الأحد":{"fr":"Dimanche","en":"Sunday"},"الأربعاء":{"fr":"Mercredi","en":"Wednesday"},"الأرشيف":{"fr":"Archives","en":"Archive"},"الأرشيف كامل":{"fr":"Toutes les archives","en":"Full archive"},"الأرصدة دابا":{"fr":"Soldes actuels","en":"Current balances"},"الأساسية":{"fr":"Essentielle","en":"Basic"},"الأعمال":{"fr":"Entreprise","en":"Business"},"الأكثر اختياراً":{"fr":"Le plus choisi","en":"Most chosen"},"الإرجاع":{"fr":"Le retour","en":"Returns"},"الإعدادات والأمان":{"en":"Settings and security","fr":"Paramètres et sécurité"},"الإيميل":{"fr":"E-mail","en":"Email"},"الإيميل *":{"fr":"E-mail *","en":"Email *"},"الإيميل ما صحيحش":{"fr":"L'e-mail n'est pas valide","en":"Email is not valid"},"الإيميل ما مطابقش للحساب ديال هاد الجهاز":{"fr":"L'e-mail ne correspond pas au compte de cet appareil","en":"Email doesn't match this device's account"},"الإيميل وكلمة السر":{"fr":"E-mail et mot de passe","en":"Email and password"},"الاثنين":{"en":"Monday","fr":"Lundi"},"الاحترافية":{"fr":"Professionnelle","en":"Pro"},"الاسم":{"fr":"Nom","en":"Name"},"الاسم *":{"fr":"Nom *","en":"Name *"},"الاسم الكامل":{"en":"Full name","fr":"Nom complet"},"الاسم الكامل *":{"fr":"Nom complet *","en":"Full name *"},"الاشتراك":{"en":"Subscription","fr":"Abonnement"},"البارح":{"fr":"Hier","en":"Yesterday"},"البيانات التجريبية":{"fr":"Données de démonstration","en":"Demo data"},"البيانات باقية في الجهاز، غير القراءة تعثّرات. عاود فتح التطبيق.":{"fr":"Les données sont toujours sur l'appareil, seule la lecture a échoué. Rouvrez l'app.","en":"Data is still on the device, only reading failed. Reopen the app."},"البيع بالسكان وملصقات QR":{"fr":"Vente par scan et étiquettes QR","en":"Scan selling & QR labels"},"التاريخ":{"fr":"Date","en":"Date"},"التحديث التلقائي":{"en":"Automatic update","fr":"Mise à jour automatique"},"التحديث التلقائي خدام":{"fr":"Mise à jour automatique activée","en":"Auto-update on"},"التحديث التلقائي واقف":{"fr":"Mise à jour automatique désactivée","en":"Auto-update off"},"التحديث غادي يعاود يفتح التطبيق بالنسخة الجديدة، والمعلومات ديالك غادي تبقى كيفما هي":{"en":"The update will reopen the app with the new version, and your data will stay as it is","fr":"La mise à jour rouvrira l'application avec la nouvelle version, et vos données resteront inchangées"},"التخفيض":{"fr":"Remise","en":"Discount"},"التخفيض: −":{"fr":"Remise : −","en":"Discount: −"},"الترتيب":{"fr":"Tri","en":"Sort"},"الترتيب: الاسم":{"fr":"Tri : nom","en":"Sort: name"},"الترتيب: الحديثة أولاً":{"fr":"Tri : plus récents d'abord","en":"Sort: newest first"},"الترتيب: القديمة أولاً":{"fr":"Tri : plus anciens d'abord","en":"Sort: oldest first"},"الترتيب: الصلاحية (القريبة أولاً)":{"en":"Sort: expiry date (soonest first)","fr":"Tri : date de péremption (la plus proche d'abord)"},"الترتيب: الكمية (القليل أولاً)":{"fr":"Tri: quantité (le plus faible d'abord)","en":"Sort: quantity (lowest first)"},"أصنافك":{"fr":"Vos catégories","en":"Your categories"},"اقتراحات على حساب نوع الحانوت":{"fr":"Suggestions selon le type de boutique","en":"Suggestions for your shop type"},"اختار الصنف":{"fr":"Choisissez la catégorie","en":"Choose a category"},"ما عندك حتى صنف بعد — كتب صنفك هنا ولا اختار من الاقتراحات.":{"fr":"Vous n'avez pas encore de catégorie — écrivez la vôtre ici ou choisissez une suggestion.","en":"You have no categories yet — type yours here or pick a suggestion."},"الترقية كتحيّد هاد الحد. الدفع ما زال ما تفعّلش، فالتبديل للتجربة دابا.":{"fr":"La mise à niveau supprime cette limite. Le paiement n'est pas encore activé, le changement est donc pour l'essai pour le moment.","en":"Upgrading removes this limit. Payment isn't enabled yet, so switching is for trial purposes for now."},"التشفير خاصو رابط آمن (https) — افتح التطبيق من الرابط الرسمي":{"fr":"Le chiffrement exige un lien sécurisé (https) — ouvrez l'app depuis le lien officiel","en":"Encryption needs a secure link (https) — open the app from the official link"},"التطبيق جا بمنتوجات وزبناء تجريبيين باش تجرب. ملي تكون واجد تبدا بالصح، مسحهم وبدا من الصفر.":{"fr":"L'app contient des produits et clients de démonstration pour essayer. Quand vous serez prêt à commencer pour de vrai, effacez-les et repartez de zéro.","en":"The app comes with demo products and customers to try. When you're ready to start for real, erase them and start from scratch."},"التطبيق كيدير نسخة محلية كل نهار في هاد الجهاز، وتقدر ترجع لأي وحدة فيهم. هادي كتحميك من غلط ولا تلف في البيانات، ولكن ما كتعوضش الملف المشفّر إلا ضاع التيليفون.":{"fr":"L'app crée une copie locale chaque jour sur cet appareil, et vous pouvez revenir à l'une d'elles. Elle vous protège d'une erreur ou d'une corruption, mais ne remplace pas le fichier chiffré si le téléphone est perdu.","en":"The app makes a local copy every day on this device, and you can go back to any of them. It protects you from mistakes or data corruption, but doesn't replace the encrypted file if the phone is lost."},"التنقل الرئيسي":{"fr":"Navigation principale","en":"Main navigation"},"الثلاثاء":{"fr":"Mardi","en":"Tuesday"},"الثمن اللي في الملصق يقدر يولي قديم إلا بدّلتي الأثمنة من بعد — الكود QR كيبقى صحيح ديما، والثمن الحقيقي هو اللي في التطبيق.":{"fr":"Le prix sur l'étiquette peut devenir ancien si vous changez les prix ensuite — le code QR reste toujours correct, et le vrai prix est celui de l'app.","en":"The price on the label can go stale if you change prices later — the QR code always stays correct, and the real price is the one in the app."},"الجرد":{"fr":"Inventaire","en":"Stocktake"},"الجرد والتعديلات":{"fr":"Inventaire et ajustements","en":"Stocktake & adjustments"},"الجمعة":{"fr":"Vendredi","en":"Friday"},"الحالة دابا":{"fr":"État actuel","en":"Current state"},"الحانوت":{"fr":"La boutique","en":"The shop"},"الحد الأقصى 60 نسخة":{"fr":"Maximum 60 copies","en":"Maximum 60 copies"},"الحساب ديالك":{"fr":"Votre compte","en":"Your account"},"الحساب ديالك محفوظ غير في هاد الجهاز دابا، فما كاين حتى إيميل يقدر يصيفط ليك رابط تبديل كلمة السر. التبديل بالإيميل غادي يولي ممكن ملي تتفعّل المزامنة مع السيرفر.":{"fr":"Votre compte n'est conservé que sur cet appareil pour le moment, aucun e-mail ne peut donc vous envoyer de lien de réinitialisation. La réinitialisation par e-mail sera possible quand la synchronisation serveur sera activée.","en":"Your account is stored only on this device for now, so no email can send you a password-reset link. Email reset will be possible once server sync is enabled."},"الخصوصية والأمان":{"fr":"Confidentialité et sécurité","en":"Privacy & security"},"الخطة الحالية:":{"fr":"Formule actuelle :","en":"Current plan:"},"الخميس":{"fr":"Jeudi","en":"Thursday"},"الدخول بـ":{"fr":"Connexion avec","en":"Sign in with"},"الدخول للحساب":{"fr":"Connexion au compte","en":"Account sign-in"},"الخلاص كيكون بواتساب مع صاحب التطبيق، ومن بعد كيعطيك كود التفعيل. الخطة ما كتتبدّلش بلا كود صحيح. واللي مكتوب حداها «قريباً» مازال ما خداماش — ما كنبيعوهاش كأنها موجودة.":{"fr":"Le paiement électronique arrive bientôt. Vous pouvez changer de formule ici pour l'essai, l'activation réelle viendra quand le paiement sera disponible. Ce qui est marqué « bientôt » ne fonctionne pas encore — nous ne le vendons pas comme s'il existait.","en":"Online payment is coming soon. You can switch plans here for trial; real activation comes once payment is available. Anything marked “soon” doesn't work yet — we don't sell it as if it existed."},"الدفع ما زال ما تفعّلش، فالتبديل للتجربة دابا.":{"en":"Payment isn't activated yet, so switching is just for trial for now.","fr":"Le paiement n'est pas encore activé, le changement est donc à titre d'essai pour le moment."},"الدفعات":{"fr":"Paiements","en":"Payments"},"الرئيسية":{"fr":"Accueil","en":"Home"},"الربح":{"fr":"Bénéfice","en":"Profit"},"الربح الكامل":{"fr":"Bénéfice total","en":"Total profit"},"الربح ديال الأسبوع":{"fr":"Bénéfice de la semaine","en":"This week's profit"},"الربح ديال الشهر":{"fr":"Bénéfice du mois","en":"This month's profit"},"الربح ديال اليوم":{"fr":"Bénéfice du jour","en":"Today's profit"},"الربح في الوحدة":{"fr":"Bénéfice par unité","en":"Profit per unit"},"الربح في كل وحدة:":{"fr":"Bénéfice par unité :","en":"Profit per unit:"},"الربح في هاد البيعة":{"fr":"Bénéfice de cette vente","en":"Profit on this sale"},"الربح في هذه الفترة":{"fr":"Bénéfice de cette période","en":"Profit in this period"},"الرجوع لنسخة محفوظة؟":{"fr":"Revenir à une copie sauvegardée ?","en":"Go back to a saved copy?"},"الرجوع ما كيبدّلش رمز PIN ولا حسابك الحاليين.":{"fr":"La restauration ne modifie ni votre code PIN actuel ni votre compte.","en":"Restoring doesn't change your current PIN or account."},"الرمز الحالي *":{"fr":"Code actuel *","en":"Current code *"},"الرمز الحالي غلط":{"fr":"Le code actuel est incorrect","en":"Current code is wrong"},"الرمز خاصو يكون 4 أرقام":{"fr":"Le code doit contenir 4 chiffres","en":"Code must be 4 digits"},"الرمز غلط":{"fr":"Code incorrect","en":"Wrong code"},"الرمز غلط، عاود المحاولة":{"fr":"Code incorrect, réessayez","en":"Wrong code, try again"},"الرمزين ما متطابقينش":{"fr":"Les deux codes ne correspondent pas","en":"The two codes don't match"},"الزبناء":{"en":"Customers","fr":"Clients"},"الزبناء والكريدي":{"fr":"Clients et crédit","en":"Customers & credit"},"الزبون":{"fr":"Client","en":"Customer"},"الزبون *":{"fr":"Client *","en":"Customer *"},"الزبون:":{"fr":"Client :","en":"Customer:"},"السبب *":{"fr":"Motif *","en":"Reason *"},"السبت":{"fr":"Samedi","en":"Saturday"},"السجل":{"fr":"Historique","en":"History"},"السجل خاوي":{"fr":"Historique vide","en":"History is empty"},"السلات المعلّقة":{"fr":"Paniers en attente","en":"Held carts"},"السلام":{"en":"Hello","fr":"Bonjour"},"السلام،":{"fr":"Bonjour،","en":"Hello،"},"السلة":{"fr":"Panier","en":"Cart"},"السلة خاوية":{"fr":"Panier vide","en":"Cart is empty"},"السلعة اللي دخلت":{"fr":"Marchandise reçue","en":"Goods received"},"الشهر":{"fr":"Le mois","en":"Month"},"أسبوعين تجربة مجانية · الخلاص السنوي = 12 شهر كاملين بلا تخفيض · الخلاص بواتساب والتفعيل بكود":{"fr":"2 semaines d'essai gratuit · paiement annuel = 12 mois complets, sans remise · paiement par WhatsApp, activation par code","en":"2-week free trial · annual payment = 12 full months, no discount · pay by WhatsApp, activate with a code"},"الصافي النقدي":{"en":"Net cash","fr":"Net en espèces"},"الصافي النقدي (اللي بقى في الصندوق)":{"fr":"Net en espèces (ce qui reste en caisse)","en":"Net cash (what's left in the till)"},"الصافي النقدي = اللي تخلّص − المصاريف − تخليص ديون الموردين − الشراء المخلّص، وهو نفس الحساب ديال ملخص الفترة المختارة لتحت. الربح بوحدو: كيتحسب بأثمنة الشراء والبيع نهار كل بيعة، وما كيدخلش في الصافي النقدي.":{"fr":"Net en espèces = encaissé − dépenses − dettes fournisseurs payées − achats payés, même calcul que le résumé de la période choisie ci-dessous. Le bénéfice est à part : calculé avec les prix d'achat et de vente du jour de chaque vente, il n'entre pas dans le net en espèces.","en":"Net cash = collected − expenses − supplier debts paid − paid purchases, the same calculation as the selected-period summary below. Profit is separate: computed from buy/sell prices on each sale day, it isn't part of net cash."},"الصرف اللي ترجع:":{"fr":"Monnaie à rendre :","en":"Change to give:"},"الصلاحية اليوم":{"en":"Expires today","fr":"Péremption aujourd'hui"},"الصلاحية في":{"fr":"Expire dans","en":"Expires in"},"الصنف":{"fr":"Catégorie","en":"Category"},"العربية":{"fr":"العربية","en":"العربية"},"الفحص كيجيب غير رقم آخر نسخة من الموقع الرسمي — معلومات الحانوت والزبناء ما كتخرجش من تلفونك.":{"fr":"La vérification récupère seulement le numéro de la dernière version depuis le site officiel — les informations de votre boutique et de vos clients ne quittent pas votre téléphone.","en":"The check only fetches the latest version number from the official site — your shop and customer information never leaves your phone."},"الفلوس":{"fr":"Argent","en":"Money"},"الفلوس والتقارير":{"fr":"Argent et rapports","en":"Money and reports"},"القفل ما مفعّلش":{"fr":"Verrouillage non activé","en":"Lock not enabled"},"القفل مفعّل أصلاً.":{"en":"The lock is already enabled.","fr":"Le verrouillage est déjà activé."},"الكاميرا/السكان ما متاحش في هاد المتصفح — قلب بالاسم ولا الكود":{"fr":"Caméra/scan indisponible dans ce navigateur — cherchez par nom ou code","en":"Camera/scan unavailable in this browser — search by name or code"},"الكريدي":{"fr":"Le crédit","en":"Credit"},"الكريدي خاصو زبون معروف بالاسم والهاتف، باش يبقى حقك محفوظ.":{"fr":"Le crédit exige un client connu par nom et téléphone, pour protéger votre droit.","en":"Credit requires a customer known by name and phone, to protect what you're owed."},"الكل":{"fr":"Tous","en":"All"},"الكمية":{"fr":"Quantité","en":"Quantity"},"الكمية الحقيقية اللي لقيتي في الجرد *":{"fr":"Quantité réelle trouvée à l'inventaire *","en":"Actual quantity found in stocktake *"},"الكمية اللي دخلت (":{"fr":"Quantité reçue (","en":"Quantity received ("},"الكمية ما كتبدلش في السر — كل تعديل عندو سبب وكيتسجل":{"fr":"La quantité ne change jamais en secret — chaque ajustement a un motif et est enregistré","en":"Quantity never changes silently — every adjustment has a reason and is recorded"},"الكمية ما يمكنش تولي سالبة":{"fr":"La quantité ne peut pas devenir négative","en":"Quantity can't go negative"},"الكمية — كتب الرقم نيشان":{"fr":"Quantité — saisissez le nombre directement","en":"Quantity — type the number directly"},"الكود":{"en":"Code","fr":"Code"},"الكود الجديد":{"fr":"Nouveau code","en":"New code"},"الكود الجديد ديالك":{"fr":"Votre nouveau code","en":"Your new code"},"الكود القديم غادي يوقف نيشان":{"fr":"L'ancien code cessera immédiatement de fonctionner","en":"The old code will stop working right away"},"الكود القديم وقف. هادا كود الاسترجاع الجديد ديالك:":{"fr":"L'ancien code a cessé. Voici votre nouveau code de récupération :","en":"The old code stopped. Here's your new recovery code:"},"الكود القديم وقف. هادا هو الكود الجديد:":{"fr":"L'ancien code a cessé. Voici le nouveau code :","en":"The old code stopped. Here's the new code:"},"اللي تخلّص − المصاريف − تخليص الموردين − الشراء المخلّص":{"fr":"Encaissé − dépenses − fournisseurs payés − achats payés","en":"Collected − expenses − suppliers paid − paid purchases"},"المبلغ (د.م.) *":{"fr":"Montant (DH) *","en":"Amount (MAD) *"},"المبيعات":{"fr":"Ventes","en":"Sales"},"المبيعات والدفعات ديال هاد الزبون غادي يبانو هنا.":{"fr":"Les ventes et paiements de ce client apparaîtront ici.","en":"This customer's sales and payments will appear here."},"المبيعات:":{"fr":"Ventes :","en":"Sales:"},"المتابعة عبر Facebook":{"fr":"Continuer avec Facebook","en":"Continue with Facebook"},"المتابعة عبر Google":{"fr":"Continuer avec Google","en":"Continue with Google"},"المجموع":{"fr":"Total","en":"Total"},"المجموع الصافي":{"fr":"Total net","en":"Net total"},"المجموع اللي غادي يتخلص":{"fr":"Total à payer","en":"Total to pay"},"المجموع قبل التخفيض":{"fr":"Total avant remise","en":"Total before discount"},"المجموع:":{"fr":"Total :","en":"Total:"},"المخلّص للمورد":{"fr":"Payé au fournisseur","en":"Paid to supplier"},"المداخيل (":{"fr":"Revenus (","en":"Revenue ("},"المداخيل، الربح، المصاريف وأحسن المنتوجات":{"fr":"Revenus, bénéfice, dépenses et meilleurs produits","en":"Revenue, profit, expenses & best products"},"المزيد":{"fr":"Plus","en":"More"},"المساحة ضيقة: نقصنا عدد النسخ النهارية المحفوظة":{"fr":"Espace limité : nous avons réduit le nombre de copies quotidiennes conservées","en":"Storage is tight: we reduced the number of daily backups kept"},"المشتريات":{"fr":"Achats","en":"Purchases"},"المصاريف":{"fr":"Dépenses","en":"Expenses"},"الملصقات":{"en":"Labels","fr":"Étiquettes"},"الملف غادي يتشفّر بكلمة سر من عندك. إلا ضاع التلفون ولا وقع ليه شي حاجة، هاد الملف + كلمة السر كيرجعو ليك كلشي: المنتوجات، الزبناء، الكريدي والفلوس.":{"fr":"Le fichier sera chiffré avec votre mot de passe. Si le téléphone est perdu ou endommagé, ce fichier + le mot de passe restaurent tout : produits, clients, crédit et argent.","en":"The file will be encrypted with your password. If the phone is lost or damaged, this file + password restore everything: products, customers, credit and money."},"المنتوج":{"en":"Product","fr":"Produit"},"المنتوج *":{"fr":"Produit *","en":"Product *"},"المنتوج ما كاينش":{"en":"Product not found","fr":"Produit introuvable"},"المنتوجات":{"fr":"Produits","en":"Products"},"المنتوجات، الزبناء، أرقام الهواتف والفلوس — كلشي كيتخزن غير في هاد الجهاز (IndexedDB). ما كاين حتى خادم كيوصلو والو. إلا بغيتي المزامنة بين الهواتف من بعد، غادي تكون اختيارية ومشفّرة.":{"fr":"Produits, clients, numéros de téléphone et argent — tout est stocké uniquement sur cet appareil (IndexedDB). Aucun serveur ne reçoit rien. La synchronisation entre téléphones, si elle vient, sera optionnelle et chiffrée.","en":"Products, customers, phone numbers and money — everything is stored only on this device (IndexedDB). No server receives anything. Phone sync, if added later, will be optional and encrypted."},"المورد":{"fr":"Fournisseur","en":"Supplier"},"المورد (اختياري)":{"fr":"Fournisseur (optionnel)","en":"Supplier (optional)"},"المورد *":{"fr":"Fournisseur *","en":"Supplier *"},"الموردين":{"fr":"Fournisseurs","en":"Suppliers"},"الموردين وديونهم":{"fr":"Fournisseurs et leurs dettes","en":"Suppliers and their debts"},"النسخ الاحتياطي":{"fr":"Sauvegarde","en":"Backup"},"النسخة":{"fr":"Version","en":"Version"},"النسخة الجديدة موجودة، ولكن رابط التنزيل المباشر ما زال ما تنشرش — تواصل معنا باش توصلك النسخة الجديدة":{"fr":"La nouvelle version existe, mais le lien de téléchargement direct n'est pas encore publié — contactez-nous pour la recevoir","en":"A new version exists, but the direct download link isn't published yet — contact us to get the new version"},"النسخة الجديدة واجدة":{"en":"The new version is ready","fr":"La nouvelle version est prête"},"النسخة الحالية":{"fr":"Version actuelle","en":"Current version"},"النسخة فيها":{"fr":"La copie contient","en":"The backup contains"},"النوع":{"fr":"Type","en":"Type"},"الهاتف":{"fr":"Téléphone","en":"Phone"},"الوحدة":{"fr":"Unité","en":"Unit"},"الوصل":{"fr":"Reçu","en":"Receipt"},"اليوم":{"fr":"Aujourd'hui","en":"Today"},"انتبه: ثمن البيع قل من ثمن الشراء — غادي تخسر":{"fr":"Attention : prix de vente inférieur au prix d'achat — vous perdrez","en":"Warning: sell price below buy price — you'll lose money"},"باركود المصنع":{"fr":"Code-barres du fabricant","en":"Factory barcode"},"باركود المصنع (EAN)":{"fr":"Code-barres fabricant (EAN)","en":"Factory barcode (EAN)"},"باركود المصنع خاصو يكون بين 8 و14 رقم":{"fr":"Le code-barres fabricant doit contenir 8 à 14 chiffres","en":"Factory barcode must be 8–14 digits"},"باش تبدا؟":{"fr":"Par quoi commencer ?","en":"How to start?"},"باش تعرف كل سلة معلّقة ديال من ملي ترجع ليها.":{"fr":"Pour savoir à qui appartient chaque panier en attente quand vous y reviendrez.","en":"So you know whose held cart is whose when you come back to it."},"باش تكون الصورة واضحة: رمز PIN كيقفل غير واجهة التطبيق، والمعلومات المحفوظة في هاد الجهاز ما مشفّراش. اللي وصل للتلفون ولا لملف المتصفح ديالك يقدر يقراها. خلي تلفونك مقفل ديما برمز ولا بصمة، والنسخة الاحتياطية المشفّرة بكلمة سر هي النسخة المحمية بالصح.":{"fr":"Pour être clair : le PIN verrouille seulement l'interface, et les données sur cet appareil ne sont pas chiffrées. Qui accède au téléphone ou au fichier du navigateur peut les lire. Gardez votre téléphone verrouillé par code ou empreinte ; la sauvegarde chiffrée par mot de passe est la copie vraiment protégée.","en":"To be clear: the PIN only locks the app interface, and data on this device is not encrypted. Anyone who reaches the phone or browser file can read it. Keep your phone locked with a code or fingerprint; the password-encrypted backup is the truly protected copy."},"باش نتأكدو بلي نتا هو صاحب الحساب، دخّل كلمة سر الحساب الحالية. من بعد غادي يبان ليك":{"fr":"Pour confirmer que vous êtes le propriétaire du compte, saisissez le mot de passe actuel. Ensuite s'affichera","en":"To confirm you're the account owner, enter the current account password. Then you'll see"},"باقي":{"fr":"Reste","en":"Remaining"},"باقي (كريدي)":{"fr":"Reste (crédit)","en":"Remaining (credit)"},"باقي خاصك تأكد حفظ الكود قبل ما تدخل":{"fr":"Vous devez encore confirmer la sauvegarde du code avant d'entrer","en":"You still need to confirm saving the code before entering"},"باقي عليك (درهم)":{"fr":"Vous devez encore (DH)","en":"You still owe (MAD)"},"باقي عليه":{"en":"Still owes","fr":"Reste dû"},"باقي عليه (درهم)":{"fr":"Il doit encore (DH)","en":"Still owes (MAD)"},"باقي عند الزبناء (كريدي)":{"fr":"Reste chez les clients (crédit)","en":"Owed by customers (credit)"},"باقي عند الزبناء:":{"fr":"Reste chez les clients :","en":"Still owed by customers:"},"باقي كريدي عند الزبناء":{"fr":"Crédit restant chez les clients","en":"Credit still owed by customers"},"باقي:":{"fr":"Reste :","en":"Remaining:"},"بالإيميل":{"fr":"Par e-mail","en":"By email"},"بان الربح — فعّل رمز PIN من الإعدادات باش تحميه":{"fr":"Bénéfice affiché — activez un PIN dans les paramètres pour le protéger","en":"Profit shown — enable a PIN in settings to protect it"},"بدا البيع":{"fr":"Commencer la vente","en":"Start selling"},"بدّل التصويرة":{"fr":"Changer la photo","en":"Change photo"},"بدّل الرمز":{"fr":"Changer le code","en":"Change code"},"بدّل الفترة ولا بدا البيع من زر السكان.":{"fr":"Changez la période ou commencez à vendre avec le bouton de scan.","en":"Change the period or start selling with the scan button."},"بدّل كلمة السر":{"fr":"Changer le mot de passe","en":"Change password"},"بدّل كلمة السر ودخول":{"fr":"Changer le mot de passe et entrer","en":"Change password and enter"},"بدّل كود الاسترجاع":{"fr":"Changer le code de récupération","en":"Change recovery code"},"بدّلها بالمعلّقة":{"fr":"Le remplacer par celui en attente","en":"Replace with the held one"},"بذور":{"fr":"Semences","en":"Seeds"},"بذور وأسمدة وأعلاف":{"fr":"Semences, engrais et aliments pour bétail","en":"Seeds, fertilizers and feed"},"برا التلفون":{"fr":"hors du téléphone","en":"off the phone"},"بـ":{"fr":"à","en":"for"},"بـ Facebook":{"en":"With Facebook","fr":"Avec Facebook"},"بـ Google":{"fr":"avec Google","en":"with Google"},"بقات":{"en":"Left","fr":"Reste"},"بقات غير":{"fr":"Il ne reste que","en":"Only left"},"بلا أنترنت — خدام عادي":{"fr":"Hors ligne — ça marche quand même","en":"Offline — still working"},"بلا مورد":{"fr":"Sans fournisseur","en":"No supplier"},"بلا مورد ما كيتسجل حتى دين — غادي يتحسب مخلّص كامل.":{"fr":"Sans fournisseur, aucune dette ne sera enregistrée — il sera considéré comme entièrement payé.","en":"Without a supplier, no debt will be recorded — it will be counted as fully paid."},"بلا هاتف":{"fr":"Sans téléphone","en":"No phone"},"بلاطو":{"fr":"Plateau","en":"Tray"},"بيض":{"fr":"Œufs","en":"Eggs"},"بيع":{"fr":"Vendre","en":"Sell"},"بيع #":{"fr":"Vente #","en":"Sale #"},"بيع / سكان":{"en":"Sale / Scan","fr":"Vente / Scan"},"بيع بالسكان":{"fr":"Vente par scan","en":"Sell by scanning"},"بيع بالكريدي":{"fr":"Vente à crédit","en":"Credit sale"},"بيع نقداً":{"fr":"Vente en espèces","en":"Cash sale"},"بيعة. المعلومات اللي في هاد الجهاز دابا غادي تتعوض بيها.":{"fr":"ventes. Les données actuelles de cet appareil seront remplacées.","en":"sales. This device's current data will be replaced by it."},"تأكيد":{"en":"Confirm","fr":"Confirmer"},"تاريخ الصلاحية":{"fr":"Date d'expiration","en":"Expiry date"},"تالف":{"fr":"Endommagé","en":"Damaged"},"تالف، ضياع، تصحيح الجرد — كلشي مسجل":{"fr":"Endommagé, perte, correction d'inventaire — tout est enregistré","en":"Damaged, loss, stock correction — everything is recorded"},"تباع":{"fr":"Vendu","en":"Sold"},"تباع منو حتى دابا":{"fr":"Vendu jusqu'ici","en":"Sold so far"},"تبدلات كلمة السر":{"fr":"Mot de passe changé","en":"Password changed"},"تبدلات كلمة السر — مرحبا بيك من جديد":{"fr":"Mot de passe changé — bon retour","en":"Password changed — welcome back"},"تبدلات كلمة السر، والكود اللي استعملتي وقف. هادا كود استرجاع جديد ديالك:":{"fr":"Mot de passe changé, et le code utilisé a cessé. Voici votre nouveau code de récupération :","en":"Password changed, and the used code stopped. Here's your new recovery code:"},"تبديل كلمة سر الحساب":{"fr":"Changer le mot de passe du compte","en":"Change account password"},"تبديل كود الاسترجاع":{"fr":"Changer le code de récupération","en":"Change recovery code"},"تبديل كود الاسترجاع؟":{"fr":"Changer le code de récupération ?","en":"Change recovery code?"},"تبدّل المنتوج":{"fr":"Produit modifié","en":"Product updated"},"تبدّل رمز القفل":{"fr":"Code de verrouillage modifié","en":"Lock code changed"},"تجميل":{"fr":"Beauté","en":"Beauty"},"تجميل وعطور":{"fr":"Beauté et parfums","en":"Beauty and perfumes"},"تحديث التطبيق":{"fr":"Mettre à jour l'application","en":"Update the app"},"تحذف الزبون":{"fr":"Client supprimé","en":"Customer deleted"},"تحذف المصروف":{"fr":"Dépense supprimée","en":"Expense deleted"},"تحذف المنتوج":{"fr":"Produit supprimé","en":"Product deleted"},"تحذفات السلة المعلّقة":{"fr":"Panier en attente supprimé","en":"Held cart deleted"},"تحفظ الإيميل والرقم":{"fr":"E-mail et numéro enregistrés","en":"Email and number saved"},"تحفظ الزبون":{"fr":"Client enregistré","en":"Customer saved"},"تحفظات الإعدادات":{"fr":"Paramètres enregistrés","en":"Settings saved"},"تحفظات كلمة السر. وهادا كود الاسترجاع ديالك — بيه ترجع لحسابك إلا نسيتي كلمة السر:":{"fr":"Mot de passe enregistré. Voici votre code de récupération — il vous ramène à votre compte si vous oubliez le mot de passe :","en":"Password saved. Here's your recovery code — it gets you back into your account if you forget the password:"},"تحفظات كلمة سر الحساب":{"fr":"Mot de passe du compte enregistré","en":"Account password saved"},"تحييد القفل":{"fr":"Retirer le verrouillage","en":"Remove lock"},"تحيّد القفل":{"fr":"Verrouillage retiré","en":"Lock removed"},"تخبّى الربح وثمن الشراء":{"fr":"Bénéfice et prix d'achat masqués","en":"Profit and buy price hidden"},"تخطّي دابا":{"fr":"Passer pour le moment","en":"Skip for now"},"تخفيض للزبون (اختياري)":{"fr":"Remise client (optionnel)","en":"Customer discount (optional)"},"تخلق حسابك — مرحبا بيك في حانوتي. قبل ما تبدا، هادا كود الاسترجاع ديالك:":{"fr":"Votre compte est créé — bienvenue dans Hanouti. Avant de commencer, voici votre code de récupération :","en":"Your account is created — welcome to Hanouti. Before you start, here's your recovery code:"},"تخليص المورد":{"fr":"Payer le fournisseur","en":"Pay supplier"},"تخليص المورد:":{"fr":"Paiement fournisseur :","en":"Supplier payment:"},"تخليص الموردين":{"fr":"Payer les fournisseurs","en":"Pay suppliers"},"تخليص ديون الموردين":{"en":"Paying supplier debts","fr":"Paiement des dettes fournisseurs"},"تخليص مورد":{"fr":"Payer un fournisseur","en":"Pay a supplier"},"تخلّص":{"fr":"Encaissé","en":"Collected"},"تخلّص عند البيعة":{"fr":"Encaissé à la vente","en":"Collected at sale"},"تخلّص فعلاً":{"fr":"Réellement encaissé","en":"Actually collected"},"تخلّص فعلاً (دخل للصندوق)":{"fr":"Réellement encaissé (entré en caisse)","en":"Actually collected (into the till)"},"تخلّص في الصندوق":{"fr":"Encaissé en caisse","en":"Received in cash register"},"تخلّص في الصندوق (نقداً + دفعات كريدي)":{"fr":"Encaissé en caisse (espèces + paiements de crédit)","en":"Received in cash register (cash + credit payments)"},"تخلّص في الصندوق:":{"fr":"Encaissé en caisse :","en":"Collected into till:"},"تخلّص كامل. شكراً!":{"fr":"Entièrement payé. Merci !","en":"Paid in full. Thank you!"},"ترجعات النسخة الاحتياطية بنجاح":{"fr":"Sauvegarde restaurée avec succès","en":"Backup restored successfully"},"ترقية":{"fr":"Passer à","en":"Upgrade to"},"تزاد «":{"fr":"« ajouté","en":"“ added"},"تزادت السلعة — ولات عندك":{"en":"Stock added — you now have","fr":"Marchandise ajoutée — vous avez maintenant"},"تسجلات البيعة #":{"fr":"Vente enregistrée #","en":"Sale recorded #"},"تسجلات دفعة":{"fr":"Paiement enregistré","en":"Payment recorded"},"تسجيل الخروج":{"fr":"Déconnexion","en":"Log out"},"تسجيل الخروج ما كيمسح حتى معلومة — غير كيرجعك لشاشة الدخول. معلوماتك كتبقى في هاد الجهاز.":{"fr":"La déconnexion n'efface aucune donnée — elle vous ramène seulement à l'écran de connexion. Vos données restent sur cet appareil.","en":"Logging out erases nothing — it only returns you to the sign-in screen. Your data stays on this device."},"تسجيل الخروج؟":{"fr":"Se déconnecter ?","en":"Log out?"},"تسجيل دفعة":{"fr":"Enregistrer un paiement","en":"Record payment"},"تسجّل الإرجاع:":{"fr":"Retour enregistré :","en":"Return recorded:"},"تسجّل التعديل":{"fr":"Ajustement enregistré","en":"Adjustment recorded"},"تسجّل المصروف":{"fr":"Dépense enregistrée","en":"Expense recorded"},"تسجّل تخليص":{"fr":"Paiement enregistré","en":"Payment recorded"},"تسجّل دخول السلعة وتزاد المخزون":{"fr":"Entrée de marchandise enregistrée et stock augmenté","en":"Stock-in recorded and inventory increased"},"تسجّل دخول السلعة — باقي عليك":{"fr":"Entrée enregistrée — vous devez encore","en":"Stock-in recorded — you still owe"},"تصدير Excel (CSV)":{"fr":"Exporter Excel (CSV)","en":"Export Excel (CSV)"},"تصويرة المنتوج":{"en":"Product photo","fr":"Photo du produit"},"تطبع بـ":{"fr":"Imprimé avec","en":"Printed with"},"تعديل":{"fr":"Modifier","en":"Edit"},"تعديل الزبون":{"fr":"Modifier le client","en":"Edit customer"},"تعديل المنتوج":{"en":"Edit product","fr":"Modifier le produit"},"تعلّقات السلة — غادي تلقاها لتحت":{"fr":"Panier mis en attente — vous le trouverez ci-dessous","en":"Cart held — you'll find it below"},"تعلّقات سلة «":{"fr":"Panier « mis en attente","en":"Cart “ held"},"تفعّل قفل التطبيق":{"fr":"Verrouillage de l'app activé","en":"App lock enabled"},"تقارير الشهر والفترات الخاصة":{"fr":"Rapports du mois et périodes personnalisées","en":"Month & custom-period reports"},"تقارير الشهر وفترات خاصة":{"fr":"Rapports du mois et périodes spéciales","en":"Month & special-period reports"},"تقارير اليوم والأسبوع":{"fr":"Rapports du jour et de la semaine","en":"Day & week reports"},"تقارير كاملة وفترات خاصة":{"fr":"Rapports complets et périodes personnalisées","en":"Full reports & custom periods"},"تقارير لكل فرع وبائع":{"fr":"Rapports par branche et vendeur","en":"Reports per branch & seller"},"تقدر تزيدو دابا كمنتوج جديد وغادي يتختار مباشرة.":{"en":"You can add it now as a new product and it will be selected right away.","fr":"Vous pouvez l'ajouter maintenant comme nouveau produit, il sera sélectionné directement."},"تلفزات":{"fr":"Téléviseurs","en":"TVs"},"تمر":{"fr":"Dattes","en":"Dates"},"تمسح كلشي — مرحبا بيك في حانوتك الجديد":{"fr":"Tout effacé — bienvenue dans votre nouvelle boutique","en":"Everything erased — welcome to your new shop"},"تمور ومكسرات":{"fr":"Dattes et fruits secs","en":"Dates and nuts"},"تنبيه: ما قدرناش نحفظو النسخة النهارية — المساحة ضيقة. نزّل نسخة احتياطية":{"en":"Warning: couldn't save today's backup — storage is full. Download a backup","fr":"Attention : impossible d'enregistrer la sauvegarde du jour — espace insuffisant. Téléchargez une sauvegarde"},"تنبيه: ما قدرناش نحفظو في الجهاز — نزّل نسخة احتياطية دابا":{"fr":"Attention: impossible d'enregistrer sur l'appareil — téléchargez une sauvegarde maintenant","en":"Warning: we couldn't save on the device — download a backup now"},"تنبيهات نقص السلعة والصلاحية":{"fr":"Alertes stock faible et péremption","en":"Low-stock & expiry alerts"},"تنزلات النسخة المشفّرة — خليها برا التلفون":{"fr":"Sauvegarde chiffrée téléchargée — gardez-la hors du téléphone","en":"Encrypted backup downloaded — keep it off the phone"},"تنزّل الملف — كيتحل في Excel":{"fr":"Fichier téléchargé — s'ouvre dans Excel","en":"File downloaded — opens in Excel"},"تنسخ الكود — خليه في بلاصة آمنة برا التلفون":{"fr":"Code copié — gardez-le en lieu sûr hors du téléphone","en":"Code copied — keep it somewhere safe off the phone"},"تنظيم وتخزين":{"en":"Organization and storage","fr":"Organisation et rangement"},"تولّد ليك كود استرجاع وباقي ما أكدتيش بلي حفظتيه برا التلفون. الكود كيبان مرة وحدة وما نقدروش نعاودو نبيّنوه ليك.":{"fr":"Un code de récupération vous a été généré et vous n'avez pas encore confirmé l'avoir sauvegardé hors du téléphone. Le code ne s'affiche qu'une fois et nous ne pouvons pas le remontrer.","en":"A recovery code was generated for you and you haven't yet confirmed saving it off the phone. The code shows only once and we can't show it again."},"تيليفون واحد":{"fr":"Un téléphone","en":"One phone"},"ثانية وعاود":{"fr":"secondes et réessayez","en":"seconds and retry"},"ثانية وعاود المحاولة":{"fr":"secondes et réessayez","en":"seconds and try again"},"ثبّت":{"fr":"Installer","en":"Install"},"ثبّت حانوتي في تلفونك":{"en":"Install Hanouti on your phone","fr":"Installez Hanouti sur votre téléphone"},"ثمن «":{"fr":"Prix de «","en":"Price of “"},"ثمن البيع":{"fr":"Prix de vente","en":"Sell price"},"ثمن البيع (د.م.) *":{"fr":"Prix de vente (DH) *","en":"Sell price (MAD) *"},"ثمن الشراء":{"fr":"Prix d'achat","en":"Purchase price"},"ثمن الشراء (د.م.) *":{"fr":"Prix d'achat (DH) *","en":"Buy price (MAD) *"},"ثمن الشراء للوحدة":{"fr":"Prix d'achat unitaire","en":"Unit purchase price"},"ثمن الشراء للوحدة (د.م.)":{"fr":"Prix d'achat unitaire (DH)","en":"Unit purchase price (MAD)"},"جرد":{"en":"Inventory","fr":"Inventaire"},"جرّب اسم آخر ولا زيد المنتوج من صفحة المنتوجات.":{"fr":"Essayez un autre nom ou ajoutez le produit depuis la page Produits.","en":"Try another name or add the product from the Products page."},"جرّب كلمة أخرى ولا بدّل نوع الحركة.":{"fr":"Essayez un autre mot ou changez le type d'opération.","en":"Try another word or change the transaction type."},"جوج علب تنفخو":{"fr":"Deux boîtes ont gonflé","en":"Two boxes swelled"},"حالة الاتصال":{"fr":"État de la connexion","en":"Connection status"},"حانوت عام (شامل)":{"en":"General shop (all)","fr":"Magasin général (tout)"},"حانوتك في جيبك":{"fr":"Votre boutique en poche","en":"Your shop in your pocket"},"حانوتك في جيبك · النسخة 1.2 · كيخدم بلا أنترنت":{"fr":"Votre boutique en poche · Version 1.2 · fonctionne hors ligne","en":"Your shop in your pocket · Version 1.2 · works offline"},"حانوتك في جيبك — سجّل الدخول باش تبدا":{"fr":"Votre boutique en poche — connectez-vous pour commencer","en":"Your shop in your pocket — sign in to start"},"حانوتي":{"fr":"Hanouti","en":"Hanouti"},"حانوتي — حانوتك في جيبك":{"fr":"Hanouti — votre boutique en poche","en":"Hanouti — your shop in your pocket"},"حبة":{"fr":"Pièce","en":"Piece"},"حتى 100 زبون كريدي":{"fr":"Jusqu'à 100 clients à crédit","en":"Up to 100 credit customers"},"حتى 50 منتوج":{"fr":"Jusqu'à 50 produits","en":"Up to 50 products"},"حتى 50 زبون كريدي":{"fr":"Jusqu'à 50 clients à crédit","en":"Up to 50 credit customers"},"حتى 100 منتوج":{"fr":"Jusqu'à 100 produits","en":"Up to 100 products"},"حتى منتوج من هاد السلة ما متاح دابا — بقات معلّقة":{"fr":"Aucun produit de ce panier n'est disponible — il reste en attente","en":"No product from this cart is available now — it stays held"},"حجم الملصق":{"fr":"Taille d'étiquette","en":"Label size"},"حد التنبيه":{"fr":"Seuil d'alerte","en":"Alert threshold"},"حد الكريدي والشيكات (ملي يتزادو)":{"fr":"Limite de crédit et chèques (quand ils arriveront)","en":"Credit limit & cheques (when added)"},"حديد وأدوات":{"fr":"Fer et outils","en":"Iron and tools"},"حدّث دابا":{"fr":"Mettre à jour maintenant","en":"Update now"},"حذف":{"fr":"Supprimer","en":"Delete"},"حذف الزبون؟":{"fr":"Supprimer le client ?","en":"Delete customer?"},"حذف السلة المعلّقة؟":{"fr":"Supprimer le panier en attente ?","en":"Delete held cart?"},"حذف المصروف":{"en":"Delete expense","fr":"Supprimer la dépense"},"حذف المصروف؟":{"fr":"Supprimer la dépense ?","en":"Delete expense?"},"حذف المنتوج؟":{"fr":"Supprimer le produit ?","en":"Delete product?"},"حذف هاد السطر":{"fr":"Supprimer cette ligne","en":"Delete this line"},"حرارية 58mm":{"fr":"Thermique 58 mm","en":"Thermal 58mm"},"حرارية 80mm":{"fr":"Thermique 80 mm","en":"Thermal 80mm"},"حركة الأسبوع":{"fr":"Activité de la semaine","en":"This week's activity"},"حركة الشهر":{"fr":"Activité du mois","en":"This month's activity"},"حركة الفترة":{"fr":"Activité de la période","en":"Period activity"},"حركة اليوم":{"fr":"Activité du jour","en":"Today's activity"},"حساب لكل بائع وصلاحيات":{"fr":"Compte par vendeur et permissions","en":"Account per seller & permissions"},"حفاظات":{"fr":"Couches","en":"Diapers"},"حفظ":{"fr":"Enregistrer","en":"Save"},"حفظ الإيميل والرقم":{"fr":"Enregistrer l'e-mail et le numéro","en":"Save email and number"},"حفظ كلمة السر":{"fr":"Enregistrer le mot de passe","en":"Save password"},"حفظت الكود في بلاصة آمنة برا التلفون":{"fr":"J'ai sauvegardé le code en lieu sûr hors du téléphone","en":"I saved the code somewhere safe off the phone"},"حفظت الكود — دخول":{"fr":"Code sauvegardé — Entrer","en":"Code saved — Enter"},"حقائب":{"fr":"Sacs","en":"Bags"},"حلويات":{"en":"Sweets","fr":"Confiseries"},"حليب":{"en":"Milk","fr":"Lait"},"حواسيب":{"fr":"Ordinateurs","en":"Computers"},"حيّد القفل":{"fr":"Retirer le verrouillage","en":"Remove lock"},"خاصك تجيب هاد السلعة":{"fr":"Vous devez réapprovisionner ces articles","en":"You need to restock these items"},"خبز وحلويات":{"fr":"Pain et pâtisseries","en":"Bread & pastries"},"خشب":{"fr":"Bois","en":"Wood"},"خضر":{"en":"Vegetables","fr":"Légumes"},"خضر وفواكه":{"fr":"Légumes et fruits","en":"Vegetables and fruit"},"خضر وفواكه طازجة":{"fr":"Légumes et fruits frais","en":"Fresh vegetables & fruit"},"خطة":{"fr":"formule","en":"plan"},"خطتك الحالية":{"fr":"Votre formule actuelle","en":"Your current plan"},"خليه خاوي إلا ما بغيتيش القفل دابا":{"fr":"Laissez vide si vous ne voulez pas de verrouillage pour le moment","en":"Leave empty if you don't want a lock right now"},"خلّي كلمة السر في بالك ولا كتبها في بلاصة آمنة. إلا نسيتيها، كود الاسترجاع هو اللي غادي يرجعك لحسابك — كيبان مرة وحدة ملي كتدير كلمة السر أول مرة، وتقدر تولّدو ولا تبدلو من الإعدادات.":{"fr":"Gardez le mot de passe en tête ou écrivez-le en lieu sûr. Si vous l'oubliez, le code de récupération vous ramènera à votre compte — il s'affiche une fois quand vous créez le mot de passe, et vous pouvez le générer ou le changer dans les paramètres.","en":"Keep the password in mind or write it somewhere safe. If you forget it, the recovery code gets you back into your account — it shows once when you first set the password, and you can generate or change it in settings."},"خوّي السلة":{"fr":"Vider le panier","en":"Empty cart"},"د.م.":{"fr":"DH","en":"MAD"},"دخول":{"fr":"Connexion","en":"Log in"},"دخول السلعة":{"fr":"Entrée de marchandise","en":"Stock entry"},"دخول سلعة":{"fr":"Entrée de marchandise","en":"Stock in"},"دخّل اسم الزبون ورقم الهاتف":{"fr":"Saisissez le nom du client et le téléphone","en":"Enter customer name and phone"},"دخّل اسم المصروف والمبلغ":{"fr":"Saisissez le nom de la dépense et le montant","en":"Enter expense name and amount"},"دخّل اسم المنتوج":{"fr":"Saisissez le nom du produit","en":"Enter product name"},"دخّل اسم المورد":{"fr":"Saisissez le nom du fournisseur","en":"Enter supplier name"},"دخّل الإيميل وكود الاسترجاع اللي حفظتي برا التلفون، ودير كلمة سر جديدة. الكود المستعمل غادي يوقف وغادي يتولّد واحد جديد في بلاصتو.":{"fr":"Saisissez l'e-mail et le code de récupération sauvegardé hors du téléphone, puis créez un nouveau mot de passe. Le code utilisé cessera et un nouveau sera généré à sa place.","en":"Enter the email and the recovery code you saved off the phone, then set a new password. The used code will stop and a new one will be generated instead."},"دخّل الاسم ورقم الهاتف":{"fr":"Saisissez le nom et le téléphone","en":"Enter name and phone"},"دخّل الرمز باش تفتح":{"fr":"Saisissez le code pour ouvrir","en":"Enter the code to unlock"},"دخّل الكمية":{"fr":"Saisissez la quantité","en":"Enter quantity"},"دخّل الكمية اللي دخلت":{"fr":"Saisissez la quantité reçue","en":"Enter the quantity received"},"دخّل المبلغ":{"fr":"Saisissez le montant","en":"Enter amount"},"دخّل ثمن الشراء":{"en":"Enter the purchase price","fr":"Saisissez le prix d'achat"},"دخّل ثمن الشراء والبيع":{"fr":"Saisissez les prix d'achat et de vente","en":"Enter buy and sell prices"},"دخّل رمز PIN الحالي باش تحيّد القفل. من بعد، أي واحد يقدر يفتح التطبيق ويشوف الفلوس والزبناء.":{"fr":"Saisissez votre PIN actuel pour retirer le verrouillage. Ensuite, n'importe qui pourra ouvrir l'app et voir l'argent et les clients.","en":"Enter your current PIN to remove the lock. After that, anyone can open the app and see money and customers."},"دخّل رمز PIN ديالك باش يبان الربح وثمن الشراء.":{"fr":"Saisissez votre PIN pour afficher le bénéfice et le prix d'achat.","en":"Enter your PIN to show profit and buy price."},"دخّل سلعة":{"en":"Add stock","fr":"Entrée de marchandise"},"دخّل مبلغ الدفعة":{"fr":"Saisissez le montant du paiement","en":"Enter payment amount"},"دراجات":{"fr":"Vélos","en":"Bicycles"},"درهم":{"fr":"DH","en":"MAD"},"درهم · مجموع عليك للموردين دابا:":{"fr":"DH · total dû aux fournisseurs :","en":"MAD · total owed to suppliers now:"},"درهم دين لـ":{"fr":"DH de dette envers","en":"MAD owed to"},"درهم دين لهاد المورد.":{"fr":"DH dus à ce fournisseur.","en":"MAD owed to this supplier."},"درهم للمورد":{"fr":"DH au fournisseur","en":"MAD to supplier"},"درهم من الكريدي. شكراً!":{"fr":"DH de crédit. Merci !","en":"MAD of credit. Thank you!"},"درهم نقداً للزبون":{"fr":"DH en espèces au client","en":"MAD cash to the customer"},"درهم نقداً للزبون.":{"fr":"DH en espèces au client.","en":"MAD cash to the customer."},"درهم — إلا بغيتي الباقي كريدي، رجع واختار «كريدي».":{"fr":"DH — si vous voulez le reste à crédit, revenez et choisissez « crédit ».","en":"MAD — if you want the rest on credit, go back and choose “credit”."},"درهم.":{"fr":"DH.","en":"MAD."},"درهم/سنة":{"fr":"DH/an","en":"MAD/year"},"درهم/شهر":{"fr":"DH/mois","en":"MAD/month"},"دروگري":{"fr":"Droguerie","en":"Hardware"},"دروگري (صباغة ومواد البناء)":{"fr":"Droguerie (peinture et matériaux de construction)","en":"Hardware store (paint and building materials)"},"دعم بالواتساب":{"fr":"Support WhatsApp","en":"WhatsApp support"},"دفاتر وورق":{"fr":"Cahiers et papier","en":"Notebooks and paper"},"دفعة":{"fr":"Paiement","en":"Payment"},"دفعة جزئية":{"en":"Partial payment","fr":"Paiement partiel"},"دفعة من":{"fr":"Paiement de","en":"Payment from"},"دقيق":{"en":"Flour","fr":"Farine"},"دقيقة وحدة ونوجدو حانوتك: الاسم، شكون نتا، وقفل اختياري. تقدر تبدّل كلشي من بعد من الإعدادات.":{"fr":"Une minute pour préparer votre boutique : le nom, qui vous êtes, et un verrouillage optionnel. Tout peut être changé ensuite dans les paramètres.","en":"One minute to set up your shop: name, who you are, and an optional lock. Everything can be changed later in settings."},"دير كلمة سر للحساب":{"en":"Set a password for the account","fr":"Définissez un mot de passe pour le compte"},"دير كلمة سر للحساب أولاً، عاد تقدر دير كود الاسترجاع.":{"en":"Set an account password first, then you can create a recovery code.","fr":"Définissez d'abord un mot de passe pour le compte, ensuite vous pourrez créer un code de récupération."},"دير كلمة سر للحساب أولاً، عاد دير كود الاسترجاع":{"fr":"Créez d'abord un mot de passe de compte, puis le code de récupération","en":"Set an account password first, then create the recovery code"},"دير كود استرجاع":{"fr":"Créer un code de récupération","en":"Create a recovery code"},"دير نسخة احتياطية دابا وخليها برا التلفون (واتساب عندك، إيميل، ولا حاسوب) — إلا ضاع التلفون، هي اللي غادي ترجع ليك معلومات الزبناء والكريدي.":{"fr":"Faites une sauvegarde maintenant et gardez-la hors du téléphone (votre WhatsApp, e-mail ou ordinateur) — si le téléphone est perdu, c'est elle qui restaurera les informations de vos clients et les crédits.","en":"Make a backup now and keep it off the phone (your WhatsApp, email, or computer) — if the phone is lost, it's what will restore your customer information and credit records."},"ديكور":{"en":"Decor","fr":"Décoration"},"راك في آخر نسخة":{"fr":"Vous avez la dernière version","en":"You're on the latest version"},"ربح":{"fr":"Bénéfice","en":"Profit"},"ربح آخر 7 أيام":{"fr":"Bénéfice des 7 derniers jours","en":"Profit, last 7 days"},"ربح باقي في الكريدي":{"fr":"Bénéfice encore en crédit","en":"Profit still in credit"},"ربح تخلّص (تقريبي)":{"fr":"Bénéfice encaissé (approximatif)","en":"Collected profit (approximate)"},"ربطة":{"fr":"Botte","en":"Bunch"},"رجعات السلة — كمّل البيعة":{"fr":"Panier repris — terminez la vente","en":"Cart resumed — finish the sale"},"رجعنا للحالة اللي كانت قبل آخر رجوع":{"en":"We've gone back to the state before the last undo","fr":"Nous sommes revenus à l'état avant la dernière annulation"},"رجعنا معلوماتك لنسخة":{"fr":"Vos données ont été restaurées à la version","en":"Your data was restored to version"},"رجعنا معلوماتك من النسخة الاحتياطية — الـPIN والحساب ديالك باقيين كيفما هما":{"fr":"Vos données ont été restaurées depuis la sauvegarde — votre PIN et compte restent tels quels","en":"Your data was restored from the backup — your PIN and account stay as they are"},"رجعنا معلوماتك من النسخة الاحتياطية، ولكن الـPIN والحساب ما لقيناهمش — عاود حط الـPIN من الإعدادات ← الأمان باش يبقى الحانوت مقفل":{"fr":"Vos données ont été restaurées, mais le PIN et le compte sont introuvables — remettez un PIN depuis Paramètres ← Sécurité pour garder la boutique verrouillée","en":"Your data was restored, but PIN and account weren't found — set a PIN again from Settings ← Security to keep the shop locked"},"رجعنا معلوماتك من نسخة احتياطية وما لقيناش الـPIN والحساب ديالك — عاود حط رمز PIN هنا باش يبقى الحانوت مقفل في هاد الجهاز.":{"fr":"Nous avons restauré vos données depuis une sauvegarde, mais nous n'avons pas trouvé votre PIN ni votre compte — définissez à nouveau un code PIN ici pour garder la boutique verrouillée sur cet appareil.","en":"We restored your data from a backup but couldn't find your PIN and account — set a PIN code again here to keep the shop locked on this device."},"رجوع":{"fr":"Retour","en":"Back"},"رجوع لطرق الدخول":{"fr":"Retour aux méthodes de connexion","en":"Back to sign-in methods"},"رجوع للدخول بالإيميل":{"fr":"Retour à la connexion par e-mail","en":"Back to email sign-in"},"رجّع نسخة":{"fr":"Restaurer une copie","en":"Restore a backup"},"رقم البيعة":{"fr":"Numéro de vente","en":"Sale number"},"رقم الفاتورة مثلاً":{"fr":"Numéro de facture, par exemple","en":"Invoice number, for example"},"رقم الهاتف":{"fr":"Numéro de téléphone","en":"Phone number"},"رقم الهاتف *":{"fr":"Numéro de téléphone *","en":"Phone number *"},"رقم الهاتف ما صحيحش":{"fr":"Numéro de téléphone invalide","en":"Phone number is not valid"},"رقم هاد الجهاز:":{"fr":"Numéro de cet appareil :","en":"This device number:"},"رمز PIN (4 أرقام)":{"fr":"PIN (4 chiffres)","en":"PIN (4 digits)"},"رمز PIN خاصو يكون 4 أرقام ولا خليه خاوي":{"fr":"Le PIN doit contenir 4 chiffres ou rester vide","en":"PIN must be 4 digits or left empty"},"رمز جديد من 4 أرقام *":{"fr":"Nouveau code à 4 chiffres *","en":"New 4-digit code *"},"رول":{"fr":"Rouleau","en":"Roll"},"زبون":{"fr":"client","en":"customer"},"زبون جديد":{"fr":"Nouveau client","en":"New customer"},"زبون كريدي. رقّي الخطة باش تزيد زبناء آخرين.":{"en":"credit customer. Upgrade your plan to add more customers.","fr":"client à crédit. Passez à un forfait supérieur pour ajouter d'autres clients."},"زبون و":{"fr":"client et","en":"customer and"},"زجاج وألمنيوم":{"fr":"Verre et aluminium","en":"Glass and aluminum"},"زوج":{"en":"Pair","fr":"Paire"},"زيت":{"fr":"Huile","en":"Oil"},"زيد":{"fr":"Ajouter","en":"Add"},"زيد «":{"fr":"Ajouter «","en":"Add «"},"زيد أول منتوج وغادي يتولد ليه QR خاص بيه.":{"fr":"Ajoutez votre premier produit et un QR propre à celui-ci sera généré.","en":"Add your first product and its own QR will be generated."},"زيد الزبناء ديال الكريدي باش يبقى كلشي مسجل ومحفوظ.":{"fr":"Ajoutez vos clients à crédit pour que tout reste enregistré et sauvegardé.","en":"Add your credit customers so everything stays recorded and saved."},"زيد السلعة":{"fr":"Ajouter les articles","en":"Add items"},"زيد السلعة في المخزون":{"fr":"Ajouter la marchandise au stock","en":"Add goods to stock"},"زيد تصويرة":{"fr":"Ajouter une photo","en":"Add a photo"},"زيد زبون":{"fr":"Ajouter un client","en":"Add a customer"},"زيد على الأقل منتوج واحد بالكمية":{"fr":"Ajoutez au moins un produit avec quantité","en":"Add at least one product with quantity"},"زيد منتوج":{"fr":"Ajouter un produit","en":"Add a product"},"زيد منتوج آخر":{"fr":"Ajouter un autre produit","en":"Add another product"},"زيوت وسوائل":{"en":"Oils and fluids","fr":"Huiles et liquides"},"سالات":{"fr":"Épuisé","en":"Out of stock"},"سالات السلعة":{"fr":"Stock épuisé","en":"Goods sold out"},"سالات — ضغط باش تزيد السلعة":{"fr":"Épuisé — appuyez pour réapprovisionner","en":"Out of stock — tap to restock"},"ساليت — حفظت الكود":{"fr":"Terminé — code sauvegardé","en":"Done — code saved"},"سباكة (بلومبري)":{"fr":"Plomberie","en":"Plumbing"},"سجل التعديلات":{"en":"Edit history","fr":"Historique des modifications"},"سجّل التخليص":{"fr":"Enregistrer le paiement","en":"Record payment"},"سجّل التعديل":{"fr":"Enregistrer l'ajustement","en":"Record adjustment"},"سجّل الدفعة":{"fr":"Enregistrer le paiement","en":"Record payment"},"سجّل الكراء، النقل والمصاريف باش يبان ليك الصافي الحقيقي.":{"en":"Record rent, transport and expenses to see your real net profit.","fr":"Enregistrez le loyer, le transport et les dépenses pour voir votre bénéfice net réel."},"سجّل المصروف":{"fr":"Enregistrer la dépense","en":"Record expense"},"سجّل دخول السلعة":{"fr":"Enregistrer l'entrée de marchandise","en":"Record stock-in"},"سجّل دفعة":{"fr":"Enregistrer un paiement","en":"Record a payment"},"سد":{"fr":"Fermer","en":"Close"},"سقي":{"fr":"Irrigation","en":"Irrigation"},"سكانّي QR ولا باركود المصنع، ولا قلب بالاسم ولا الكود":{"fr":"Scannez un QR ou un code-barres fabricant, ou cherchez par nom ou code","en":"Scan a QR or factory barcode, or search by name or code"},"سكانّي منتوج ولا اختارو من الفوق باش تبدا البيع.":{"fr":"Scannez un produit ou choisissez-le ci-dessus pour commencer la vente.","en":"Scan a product or choose one above to start selling."},"سكر":{"en":"Sugar","fr":"Sucre"},"سلة «":{"fr":"Panier «","en":"Cart «"},"سلة بلا اسم":{"fr":"Panier sans nom","en":"Unnamed basket"},"سلة معلّقة":{"fr":"Panier en attente","en":"Held cart"},"سميد":{"en":"Semolina","fr":"Semoule"},"شارك الملخص في واتساب":{"fr":"Partager le résumé sur WhatsApp","en":"Share summary on WhatsApp"},"شامبو":{"en":"Shampoo","fr":"Shampoing"},"شحال خلّص دابا؟":{"fr":"Combien a-t-il payé maintenant ?","en":"How much did they pay now?"},"شحال خلّص؟ (د.م.) *":{"fr":"Combien a-t-il payé ? (DH) *","en":"How much did they pay? (MAD) *"},"شحال خلّصتي المورد دابا؟":{"fr":"Combien avez-vous payé le fournisseur maintenant ?","en":"How much did you pay the supplier now?"},"شحال عطاك الزبون؟ (باش نحسبو الصرف)":{"fr":"Combien le client vous a-t-il donné ? (pour la monnaie)","en":"How much did the customer give you? (for change)"},"شحال غادي تخلّص دابا؟ (د.م.) *":{"fr":"Combien allez-vous payer maintenant ? (DH) *","en":"How much will you pay now? (MAD) *"},"شحال نقص (":{"fr":"Combien manque-t-il (","en":"How much is missing ("},"شراء":{"fr":"Achat","en":"Purchase"},"شراء جديد من المورد — الكمية غادي تزاد في المخزون وتتسجل في الأرشيف":{"fr":"Nouvel achat fournisseur — la quantité s'ajoutera au stock et sera archivée","en":"New supplier purchase — quantity will be added to stock and archived"},"شراء مخلّص":{"en":"Paid purchase","fr":"Achat payé"},"شراء مخلّص (خلّصتيه نهار الشراء)":{"fr":"Achat payé (payé le jour de l'achat)","en":"Paid purchase (paid on purchase day)"},"شراء من مورد وزيادة المخزون":{"en":"Buy from a supplier and add to stock","fr":"Achat auprès d'un fournisseur et ajout au stock"},"شريتي من عندو بـ":{"fr":"Vous lui avez acheté pour","en":"You bought from them for"},"شريط":{"fr":"Bande","en":"Strip"},"شغّل الكاميرا":{"fr":"Activer la caméra","en":"Start camera"},"شفّر ونزّل النسخة":{"fr":"Chiffrer et télécharger la copie","en":"Encrypt & download backup"},"شكراً على ثقتكم —":{"fr":"Merci de votre confiance —","en":"Thank you for your trust —"},"شنو دخل وشنو خرج":{"fr":"Ce qui est entré et ce qui est sorti","en":"What came in and what went out"},"شنو كتبيع؟":{"fr":"Que vendez-vous ?","en":"What do you sell?"},"شنو هو المصروف؟ *":{"fr":"Quelle est la dépense ? *","en":"What is the expense? *"},"شوف التحديث":{"fr":"Voir la mise à jour","en":"See update"},"شوف الخطط والترقية":{"fr":"Voir les formules et les options de mise à niveau","en":"See plans and upgrade"},"شوف الخطط وبدّل في أي وقت":{"fr":"Voir les formules et changer à tout moment","en":"See plans and switch anytime"},"صابون":{"fr":"Savon","en":"Soap"},"صاحب الحانوت":{"fr":"Propriétaire de la boutique","en":"Shop owner"},"صافي":{"fr":"Net","en":"Net"},"صباغة":{"fr":"Peinture","en":"Paint"},"صباغة ومواد البناء":{"fr":"Peinture et matériaux de construction","en":"Paint and building materials"},"صغير":{"en":"Small","fr":"Petit"},"صندوق":{"fr":"Caisse","en":"Cash register"},"صوتيات":{"en":"Audio","fr":"Audio"},"صيدلية وبارافارماسي":{"fr":"Pharmacie et parapharmacie","en":"Pharmacy & parapharmacy"},"صيفط واتساب":{"fr":"Envoyer sur WhatsApp","en":"Send on WhatsApp"},"ضغط باش تحدّث":{"fr":"appuyez pour mettre à jour","en":"tap to update"},"ضو وماء":{"fr":"Électricité et eau","en":"Electricity & water"},"ضياع":{"fr":"Perte","en":"Loss"},"طباعة ونسخ":{"fr":"Impression et copie","en":"Printing and copying"},"طبع":{"fr":"Imprimer","en":"Print"},"طبع الملصقات":{"en":"Print labels","fr":"Imprimer les étiquettes"},"طبع ملصقات الأثمنة والكودات":{"fr":"Imprimer les étiquettes de prix et les codes","en":"Print price labels and codes"},"طقم":{"fr":"Ensemble","en":"Set"},"عاود الرمز الجديد *":{"fr":"Répétez le nouveau code *","en":"Repeat new code *"},"عاود المحاولة":{"fr":"Réessayer","en":"Try again"},"عاود كلمة السر *":{"fr":"Répétez le mot de passe *","en":"Repeat password *"},"عاود كلمة السر الجديدة *":{"fr":"Répétez le nouveau mot de passe *","en":"Repeat new password *"},"عدد النسخ":{"fr":"Nombre de copies","en":"Number of copies"},"عدد النسخ — كتب الرقم نيشان":{"fr":"Nombre de copies — saisissez le nombre directement","en":"Number of copies — type the number directly"},"عسل":{"fr":"Miel","en":"Honey"},"عطور":{"fr":"Parfums","en":"Perfumes"},"عطور وعناية وماكياج":{"fr":"Parfums, soins et maquillage","en":"Perfumes, care and makeup"},"علبة":{"fr":"Boîte","en":"Box"},"عليك":{"fr":"Vous devez","en":"You owe"},"عليك لـ":{"fr":"Vous devez à","en":"You owe"},"عليك للموردين دابا":{"en":"You currently owe suppliers","fr":"Vous devez actuellement aux fournisseurs"},"عليه كريدي":{"fr":"Crédit en cours","en":"Outstanding credit"},"علّق السلة":{"fr":"Mettre le panier en attente","en":"Hold cart"},"علّق السلة — كمّلها من بعد":{"fr":"Mettre le panier en attente — terminer plus tard","en":"Hold cart — finish later"},"علّم على المنتوجات اللي بغيتي تطبع ليهم الملصقات.":{"fr":"Sélectionnez les produits pour lesquels vous voulez imprimer les étiquettes.","en":"Select the products you want to print labels for."},"عمليات البيع":{"fr":"Opérations de vente","en":"Sales operations"},"عملية":{"fr":"opération","en":"operation"},"عملية ·":{"fr":"opération ·","en":"operation ·"},"عملية بيع":{"fr":"vente","en":"sale"},"عملية)":{"fr":"opération)","en":"transaction)"},"عناية":{"en":"Care","fr":"Soins"},"عناية بالبشرة":{"fr":"Soins de la peau","en":"Skin care"},"عناية بالشعر":{"fr":"Soin des cheveux","en":"Hair care"},"عندك":{"fr":"Vous avez","en":"You have"},"عندك سلة خدامة دابا":{"fr":"Vous avez un panier en cours","en":"You have a cart in progress"},"غادي تتسجل في الأرشيف كدخول سلعة، ماشي تعديل صامت للكمية.":{"fr":"Ce sera enregistré dans l'historique comme une entrée de marchandise, pas comme une modification silencieuse de la quantité.","en":"It will be recorded in the archive as a stock entry, not a silent quantity change."},"غادي ترجع":{"fr":"Vous rendrez","en":"You will return"},"غادي ترجع لشاشة الدخول. المنتوجات والزبناء والفلوس غادي يبقاو محفوظين في هاد الجهاز.":{"fr":"Vous reviendrez à l'écran de connexion. Produits, clients et argent resteront sur cet appareil.","en":"You'll return to the sign-in screen. Products, customers and money stay on this device."},"غادي تنقص":{"fr":"Vous réduirez","en":"You will reduce"},"غادي توقف هاد البيعة دابا وتكملها من بعد. المخزون ما غاديش ينقص حتى تأكد البيعة.":{"fr":"Vous suspendrez cette vente pour la terminer plus tard. Le stock ne diminuera qu'à la confirmation.","en":"You'll pause this sale to finish later. Stock won't decrease until the sale is confirmed."},"غادي تولي خطتك هي":{"fr":"Votre formule deviendra","en":"Your plan will become"},"غادي يبقى على الزبون:":{"fr":"Le client devra encore :","en":"Customer will still owe:"},"غادي يبقى عليك":{"fr":"Il vous restera à payer","en":"You will still owe"},"غادي يتحذف «":{"fr":"« sera supprimé","en":"“ will be deleted"},"غادي يتحذف هاد المصروف من التقارير.":{"fr":"Cette dépense sera supprimée des rapports.","en":"This expense will be deleted from reports."},"غادي يتحل واتساب وتختار شكون تصيفط ليه (راسك، شريكك ولا المحاسب)":{"fr":"WhatsApp s'ouvrira et vous choisirez le destinataire (vous, votre associé ou le comptable)","en":"WhatsApp will open and you'll choose who to send to (yourself, partner or accountant)"},"غادي يتفعّل ملي يتوصل السيرفر المجاني (Supabase) بحساب صاحب التطبيق. دابا تقدر تدخل بالإيميل وكلمة السر — معلوماتك محفوظة في جهازك في جميع الحالات.":{"fr":"Sera activé quand le serveur gratuit (Supabase) sera relié au compte du propriétaire. Pour l'instant, connectez-vous par e-mail et mot de passe — vos données restent sur votre appareil dans tous les cas.","en":"Will activate once the free server (Supabase) is connected to the app owner's account. For now, sign in with email and password — your data stays on your device either way."},"غادي يتمسح كلشي من هاد الجهاز: المنتوجات، الزبناء، المبيعات، الحساب، الإعدادات، الكاش وService Worker. ما كاين حتى رجوع بلا نسخة احتياطية.":{"fr":"Tout sera effacé de cet appareil : produits, clients, ventes, compte, paramètres, cache et Service Worker. Aucun retour sans sauvegarde.","en":"Everything will be erased from this device: products, customers, sales, account, settings, cache and Service Worker. No way back without a backup."},"غادي يتمسحو البيانات التجريبية وتبدا بمنتوجاتك وزبنائك نتا.":{"fr":"Les données de démonstration seront effacées et vous commencerez avec vos produits et clients.","en":"Demo data will be erased and you'll start with your own products and customers."},"غادي يتمسحو المنتوجات، الزبناء، المبيعات وكل السجلات من هاد الجهاز. إلا ما عندكش نسخة احتياطية، ما غاديش تقدر ترجعهم.":{"fr":"Produits, clients, ventes et tous les enregistrements seront effacés de cet appareil. Sans sauvegarde, impossible de les récupérer.","en":"Products, customers, sales and all records will be erased from this device. Without a backup, you can't get them back."},"غادي ينقص":{"fr":"Diminuera","en":"Will decrease"},"غادي يولي بحال تطبيق عادي، بأيقونة في الشاشة الرئيسية وبلا متصفح.":{"fr":"Elle deviendra comme une application normale, avec une icône sur l'écran d'accueil et sans navigateur.","en":"It will become like a regular app, with an icon on the home screen and no browser."},"غرام":{"fr":"Gramme","en":"Gram"},"غير دابا مرة وحدة":{"fr":"juste cette fois","en":"just this once"},"فاتت الصلاحية":{"fr":"Expiré","en":"Expired"},"فاتورة رقم 118":{"fr":"Facture n° 118","en":"Invoice no. 118"},"فترة مختارة":{"fr":"Période choisie","en":"Selected period"},"فترة…":{"fr":"Période…","en":"Period…"},"فرامل":{"fr":"Freins","en":"Brakes"},"فعّل القفل":{"en":"Enable the lock","fr":"Activer le verrouillage"},"فعّل رمز PIN قبل ما يبان الربح":{"fr":"Activez un PIN avant d'afficher le bénéfice","en":"Enable a PIN before showing profit"},"فلاحة":{"fr":"Agriculture","en":"Agriculture"},"فواكه":{"en":"Fruits","fr":"Fruits"},"في":{"en":"in","fr":"dans"},"في التطبيق عندك":{"fr":"Dans l'app vous avez","en":"In the app you have"},"في المخزون:":{"en":"In stock:","fr":"En stock :"},"في بلاصة آمنة — إلا نسيتي كلمة السر، هو بوحدو اللي غادي يرجعك لحسابك. ما تشاركوش مع حتى واحد: اللي عندو الكود يقدر يبدّل كلمة السر ديالك.":{"fr":"en lieu sûr — si vous oubliez le mot de passe, lui seul vous ramènera à votre compte. Ne le partagez avec personne : qui a le code peut changer votre mot de passe.","en":"somewhere safe — if you forget the password, it's the only thing that gets you back into your account. Don't share it with anyone: whoever has the code can change your password."},"في كل":{"fr":"dans chaque","en":"in each"},"في هذه الفترة":{"fr":"dans cette période","en":"in this period"},"فيتامينات ومكملات":{"fr":"Vitamines et compléments","en":"Vitamins and supplements"},"فيه إرجاع":{"fr":"Contient un retour","en":"Includes a return"},"قارورة":{"fr":"Bouteille","en":"Bottle"},"قبل آخر رجوع":{"fr":"avant le dernier retour","en":"before the last restore"},"قبل التخفيض":{"fr":"Avant réduction","en":"Before discount"},"قربات تسالي":{"fr":"Bientôt épuisé","en":"Almost out of stock"},"قربات تسالي صلاحيتها":{"fr":"Expiration proche","en":"Expiring soon"},"قربات تسالي — بقات":{"fr":"Bientôt épuisé — il en reste","en":"Almost out — remaining"},"قريباً":{"fr":"Bientôt","en":"Soon"},"قطع غيار":{"fr":"Pièces de rechange","en":"Spare parts"},"قطع غيار إلكترونية":{"fr":"Pièces électroniques de rechange","en":"Electronic spare parts"},"قطع غيار سيارات":{"en":"Car spare parts","fr":"Pièces de rechange auto"},"قطع غيار وزيوت وإطارات":{"fr":"Pièces de rechange, huiles et pneus","en":"Spare parts, oils and tires"},"قطع محرك":{"fr":"Pièces de moteur","en":"Engine parts"},"قطعة":{"fr":"Pièce","en":"Piece"},"قفل PIN من 4 أرقام (اختياري)":{"fr":"Verrouillage PIN 4 chiffres (optionnel)","en":"4-digit PIN lock (optional)"},"قفل التطبيق":{"fr":"Verrouiller l'application","en":"Lock the app"},"قفل التطبيق بـ PIN":{"fr":"Verrouiller l'app par PIN","en":"Lock app with PIN"},"قلّب بالاسم ولا بالكود HNT-…":{"fr":"Rechercher par nom ou par code HNT-…","en":"Search by name or code HNT-…"},"قلّب بالاسم ولا رقم الهاتف…":{"fr":"Rechercher par nom ou numéro de téléphone…","en":"Search by name or phone number…"},"قلّب بالاسم، الكود HNT-… ولا باركود المصنع":{"fr":"Rechercher par nom, code HNT-… ou code-barres du fabricant","en":"Search by name, HNT-… code or manufacturer barcode"},"قلّب على تحديث دابا":{"fr":"Rechercher une mise à jour maintenant","en":"Check for an update now"},"قلّب على نوع المحل…":{"en":"Search shop type…","fr":"Rechercher un type de magasin…"},"قلّب: منتوج، زبون، مورد، كود…":{"fr":"Rechercher: produit, client, fournisseur, code…","en":"Search: product, customer, supplier, code…"},"قهوة":{"en":"Coffee","fr":"Café"},"قياس طباعة الوصل":{"fr":"Format d'impression du reçu","en":"Receipt print size"},"قيمة الإرجاع":{"fr":"Valeur du retour","en":"Return value"},"قيمة المخزون (بالشراء)":{"fr":"Valeur du stock (au prix d'achat)","en":"Stock value (at purchase price)"},"قيمة المخزون بالشراء":{"fr":"Valeur du stock à l'achat","en":"Stock value at cost"},"كابلات وشواحن":{"en":"Cables and chargers","fr":"Câbles et chargeurs"},"كامل":{"fr":"Complet","en":"Complete"},"كاينة نسخة جديدة":{"en":"A new version is available","fr":"Une nouvelle version est disponible"},"كاينة نسخة جديدة من حانوتي":{"fr":"Une nouvelle version de Hanouti est disponible","en":"A new version of Hanouti is available"},"كاينة نسخة جديدة:":{"en":"New version available:","fr":"Nouvelle version disponible :"},"كبير":{"fr":"Grand","en":"Large"},"كتب":{"fr":"Livres","en":"Books"},"كتب اسم الصنف":{"fr":"Écrivez le nom de la catégorie","en":"Type category name"},"كتب اسم الصنف، مثال: صيانة، إشهار…":{"fr":"Saisissez le nom de la catégorie, ex. : maintenance, publicité…","en":"Type the category name, e.g. maintenance, advertising…"},"كتب ولوازم مدرسية ومكتب":{"fr":"Livres et fournitures scolaires et de bureau","en":"Books and school and office supplies"},"كراء":{"fr":"Loyer","en":"Rent"},"كراء الحانوت (جزء)":{"fr":"Loyer de la boutique (partie)","en":"Shop rent (part)"},"كرتونة":{"en":"Carton","fr":"Carton"},"كريدي":{"fr":"Crédit","en":"Credit"},"كريدي جديد":{"fr":"Nouveau crédit","en":"New credit"},"كسكسو":{"fr":"Couscous","en":"Couscous"},"كل المبيعات والمشتريات والدفعات":{"fr":"Toutes les ventes, achats et paiements","en":"All sales, purchases and payments"},"كل حركة في الحانوت مسجلة بالتاريخ — ما كيضيع والو":{"fr":"Chaque mouvement de la boutique est daté — rien ne se perd","en":"Every shop movement is dated — nothing is lost"},"كل مزايا الاحترافية":{"fr":"Tous les avantages Professionnelle","en":"All Professional features"},"كلشي في بلاصة وحدة":{"en":"Everything in one place","fr":"Tout en un seul endroit"},"كلمة السر *":{"fr":"Mot de passe *","en":"Password *"},"كلمة السر الجديدة * (8 حروف على الأقل)":{"fr":"Nouveau mot de passe * (8 caractères minimum)","en":"New password * (at least 8 characters)"},"كلمة السر الجديدة خاصها 8 حروف على الأقل":{"fr":"Le nouveau mot de passe doit contenir au moins 8 caractères","en":"New password must be at least 8 characters"},"كلمة السر الحالية *":{"fr":"Mot de passe actuel *","en":"Current password *"},"كلمة السر الحالية غلط":{"fr":"Mot de passe actuel incorrect","en":"Current password is wrong"},"كلمة السر خاصها 8 حروف على الأقل":{"fr":"Le mot de passe doit contenir au moins 8 caractères","en":"Password must be at least 8 characters"},"كلمة السر غلط":{"fr":"Mot de passe incorrect","en":"Wrong password"},"كلمة سر الحساب":{"fr":"Mot de passe du compte","en":"Account password"},"كلمة سر الحساب *":{"fr":"Mot de passe du compte *","en":"Account password *"},"كلمة سر الحساب الحالية *":{"fr":"Mot de passe actuel du compte *","en":"Current account password *"},"كلمة سر الحساب غلط":{"fr":"Mot de passe du compte incorrect","en":"Account password is wrong"},"كلمة سر النسخة":{"fr":"Mot de passe de la copie","en":"Backup password"},"كلمة سر النسخة (8 حروف على الأقل) *":{"fr":"Mot de passe de la copie (8 caractères minimum) *","en":"Backup password (at least 8 characters) *"},"كلمتي السر ما متطابقينش":{"fr":"Les deux mots de passe ne correspondent pas","en":"The two passwords don't match"},"كمية الإرجاع — كتب الرقم نيشان":{"en":"Return quantity — type the number directly","fr":"Quantité retournée — saisissez le nombre directement"},"كمّل هاد السلة":{"en":"Complete this basket","fr":"Terminer ce panier"},"كنعرضو آخر 80 حركة — قلّب باش تلقى القديم.":{"fr":"Nous affichons les 80 derniers mouvements — recherchez pour trouver les anciens.","en":"We show the last 80 transactions — search to find older ones."},"كنقلّبو على النسخ النهارية…":{"fr":"Recherche des copies quotidiennes…","en":"Looking for daily copies…"},"كنقلّبو على تحديث…":{"fr":"Recherche d'une mise à jour…","en":"Checking for an update…"},"كهرباء":{"fr":"Électricité","en":"Electricity"},"كهرباء سيارات":{"fr":"Électricité automobile","en":"Auto electrical"},"كود الاسترجاع":{"fr":"Code de récupération","en":"Recovery code"},"كود الاسترجاع (إلا نسيتي كلمة السر)":{"fr":"Code de récupération (si mot de passe oublié)","en":"Recovery code (if password forgotten)"},"كود الاسترجاع *":{"fr":"Code de récupération *","en":"Recovery code *"},"كود الاسترجاع ديالك":{"fr":"Votre code de récupération","en":"Your recovery code"},"كود الاسترجاع غلط — تأكد منو وعاود المحاولة":{"fr":"Code de récupération incorrect — vérifiez et réessayez","en":"Recovery code is wrong — check it and try again"},"كيس":{"en":"Bag","fr":"Sac"},"كيستعمل غير للتواصل وواتساب — ما كيخرجش من تلفونك.":{"fr":"Utilisé seulement pour le contact et WhatsApp — ne quitte pas votre téléphone.","en":"Used only for contact and WhatsApp — never leaves your phone."},"كيلو":{"en":"Kilo","fr":"Kilo"},"لائحة الشراء":{"fr":"Liste des achats","en":"Purchase list"},"لائحة الشراء —":{"fr":"Liste d'achat —","en":"Shopping list —"},"لتر":{"fr":"Litre","en":"Liter"},"لحوم":{"fr":"Viandes","en":"Meat"},"لغة التطبيق":{"fr":"Langue de l'application","en":"App language"},"للتاجر اللي خدام كل نهار":{"fr":"Pour le commerçant qui travaille chaque jour","en":"For the trader who works every day"},"للحانوت الصغير اللي يالاه بدا":{"fr":"Pour la petite boutique qui débute","en":"For the small shop just starting"},"للمحلات اللي عندها فريق ولا فروع":{"fr":"Pour les magasins avec équipe ou branches","en":"For shops with a team or branches"},"لوازم أطفال":{"en":"Children's supplies","fr":"Articles pour enfants"},"لوازم مدرسية":{"fr":"Fournitures scolaires","en":"School supplies"},"لوازم مكتب":{"fr":"Fournitures de bureau","en":"Office supplies"},"ما اخترتي حتى منتوج":{"fr":"Aucun produit sélectionné","en":"No product selected"},"ما حفظتوش — ولّد كود جديد":{"fr":"Je ne l'ai pas sauvegardé — générer un nouveau code","en":"I didn't save it — generate a new code"},"ما درتي حتى وحدة":{"fr":"Vous n'en avez encore fait aucune","en":"You haven't made any yet"},"ما عليه والو":{"en":"Owes nothing","fr":"Il ne doit rien"},"ما عندكش رمز PIN مفعّل. إلا بيّنتي الربح دابا، أي واحد شد التلفون يقدر يشوف الربح وثمن الشراء بلا ما يسوّلك حتى واحد.":{"fr":"Vous n'avez pas de PIN activé. Si vous affichez le bénéfice maintenant, quiconque prend le téléphone pourra voir bénéfice et prix d'achat sans rien demander.","en":"You have no PIN enabled. If you show profit now, anyone who picks up the phone can see profit and buy prices without being asked anything."},"ما غاديش يتعاود لمنتوج آخر.":{"fr":"Ne sera jamais réutilisé pour un autre produit.","en":"Will never be reused for another product."},"ما قدرناش نحفظو الحالة الحالية قبل الرجوع — وقّفنا الرجوع":{"fr":"Impossible d'enregistrer l'état actuel avant la restauration — restauration annulée","en":"Couldn't save the current state before restoring — restore stopped"},"ما قدرناش نرجعو هاد السلة":{"fr":"Impossible de reprendre ce panier","en":"Couldn't resume this cart"},"ما قدرناش نشغلو الكاميرا — عطي الإذن ولا قلب بالاسم":{"fr":"Impossible de démarrer la caméra — donnez l'autorisation ou cherchez par nom","en":"Couldn't start camera — grant permission or search by name"},"ما قدرناش نفتحو هاد الملف — تأكد من كلمة السر ولا من الملف":{"fr":"Impossible d'ouvrir ce fichier — vérifiez le mot de passe ou le fichier","en":"Couldn't open this file — check the password or the file"},"ما قدرناش نقراو معلوماتك":{"fr":"Impossible de lire vos données","en":"Couldn't read your data"},"ما قدرناش نقلّبو على التحديث دابا — عاود المحاولة من بعد":{"fr":"Impossible de vérifier les mises à jour pour le moment — réessayez plus tard","en":"We couldn't check for updates right now — try again later"},"ما قدرناش ننسخوه — بقى ضاغط على الكود ونسخو بيدك":{"fr":"Impossible de le copier — maintenez le code et copiez-le à la main","en":"Couldn't copy it — long-press the code and copy it manually"},"ما قلبنا حتى مرة بعد":{"en":"Not checked yet","fr":"Pas encore vérifié"},"ما كاين حتى حساب في هاد الجهاز":{"fr":"Aucun compte sur cet appareil","en":"No account on this device"},"ما كاين حتى زبون":{"fr":"Aucun client","en":"No customers"},"ما كاين حتى فرق — الكمية مطابقة":{"fr":"Aucun écart — quantité conforme","en":"No difference — quantity matches"},"ما كاين حتى مصروف":{"fr":"Aucune dépense","en":"No expenses"},"ما كاين حتى منتوج":{"fr":"Aucun produit","en":"No products"},"ما كاين لا بيع لا مصاريف لا شراء فهاد الفترة، فالملخص خاوي وما كيتصيفطش.":{"fr":"Aucune vente, dépense ni achat sur cette période, le résumé est vide et ne sera pas envoyé.","en":"There are no sales, expenses or purchases in this period, so the summary is empty and won't be sent."},"ما كايناش في الخطة الأساسية (99 درهم/شهر). رقّي للاحترافية (199 درهم/شهر) باش تفتحها.":{"fr":"Non incluse dans le plan de base (99 DH/mois). Passez au plan professionnel (199 DH/mois) pour la débloquer.","en":"Not included in the Basic plan (99 MAD/month). Upgrade to Professional (199 MAD/month) to unlock it."},"ما كاينة حتى بيعة في هاد الفترة":{"fr":"Aucune vente sur cette période","en":"No sales in this period"},"ما كاينة حتى حركة فهاد الفترة":{"en":"No activity in this period","fr":"Aucun mouvement pendant cette période"},"ما كاينة حتى حركة فهاد الفترة.":{"fr":"Aucun mouvement sur cette période.","en":"No movements in this period."},"ما كاينة حتى نسخة نهارية بعد — أول وحدة غادي تدار اليوم.":{"fr":"Aucune sauvegarde quotidienne pour le moment — la première sera faite aujourd'hui.","en":"No daily backup yet — the first one will be made today."},"ما كاينش أنترنت دابا — عاود المحاولة ملي يرجع":{"fr":"Pas d'Internet pour le moment — réessayez quand la connexion reviendra","en":"No internet right now — try again when it comes back"},"ما لقينا حتى منتوج":{"fr":"Aucun produit trouvé","en":"No product found"},"ما لقينا حتى نوع بهاد الاسم — جرّب كلمة أخرى ولا اختار «أخرى».":{"fr":"Aucun type avec ce nom — essayez un autre mot ou choisissez « Autre ».","en":"No type with that name — try another word or choose «Other»."},"ما لقينا والو":{"fr":"Rien trouvé","en":"Nothing found"},"ما مديوراش":{"fr":"Non configurée","en":"Not set up"},"ما مسجلش":{"en":"Not registered","fr":"Non enregistré"},"ما مفعّلش":{"en":"Not enabled","fr":"Non activé"},"ما يمكنش تحذف زبون باقي عليه كريدي":{"fr":"Impossible de supprimer un client qui doit encore du crédit","en":"Can't delete a customer who still owes credit"},"ما يمكنش ترجع كثر من":{"fr":"Impossible de rendre plus que","en":"Can't return more than"},"مازال ما بعت والو":{"fr":"Vous n'avez encore rien vendu","en":"You haven't sold anything yet"},"ماكياج":{"fr":"Maquillage","en":"Makeup"},"مبيدات":{"fr":"Pesticides","en":"Pesticides"},"مبيعات آخر 7 أيام":{"en":"Sales of the last 7 days","fr":"Ventes des 7 derniers jours"},"مبيعات اليوم (":{"fr":"Ventes du jour (","en":"Today's sales ("},"متأكد بالصح؟":{"fr":"Vraiment sûr ?","en":"Really sure?"},"متر":{"fr":"Mètre","en":"Meter"},"متصل":{"fr":"En ligne","en":"Online"},"متوسط":{"fr":"Moyenne","en":"Average"},"مثال: الحاج عمر — غادي يرجع بالفلوس":{"fr":"Exemple: El Haj Omar — il reviendra avec l'argent","en":"Example: El Haj Omar — will come back with the money"},"مثال: الحاج محمد":{"fr":"Exemple: El Haj Mohamed","en":"Example: Haj Mohamed"},"مثال: حانوت النور":{"fr":"Ex. : Hanout Ennour","en":"E.g. Hanout Ennour"},"مثال: حمزة":{"en":"Example: Hamza","fr":"Exemple : Hamza"},"مثال: كراء، ضو، نقل…":{"fr":"Ex. : loyer, électricité, transport…","en":"E.g. rent, electricity, transport…"},"مثال: كيخلص كل جمعة":{"fr":"Exemple: paie chaque vendredi","en":"Example: pays every Friday"},"مجمدات":{"en":"Frozen foods","fr":"Produits surgelés"},"مجموع":{"fr":"total","en":"total"},"مجموع الشراء":{"fr":"Total des achats","en":"Purchase total"},"مجموع اللي باقي عند الزبناء:":{"fr":"Total restant chez les clients :","en":"Total still owed by customers:"},"مجموع المبيعات":{"fr":"Total des ventes","en":"Total sales"},"مجموع باقي عند الزبناء (كريدي)":{"fr":"Total restant chez les clients (crédit)","en":"Total owed by customers (credit)"},"مجموع عليك للموردين دابا":{"fr":"Total dû aux fournisseurs","en":"Total owed to suppliers now"},"مجموع عليك للموردين دابا (كل الديون)":{"fr":"Total que vous devez aux fournisseurs actuellement (toutes les dettes)","en":"Total you owe suppliers now (all debts)"},"محاولات كثيرة غلط — تسنّى":{"fr":"Trop de tentatives incorrectes — attendez","en":"Too many wrong attempts — wait"},"مخفي — غادي يبقى ثمن الشراء الحالي.":{"fr":"Masqué — le prix d'achat actuel sera conservé.","en":"Hidden — the current purchase price will be kept."},"مخلّص":{"en":"Paid","fr":"Payé"},"مخلّص كامل":{"fr":"Entièrement payé","en":"Paid in full"},"مديور":{"fr":"Effectué","en":"Done"},"مديورة":{"fr":"Effectuée","en":"Done"},"مرافقة في الإعداد والتدريب":{"fr":"Accompagnement installation et formation","en":"Setup & training support"},"مرة وحدة.":{"fr":"une seule fois.","en":"only once."},"مرحبا بيك في":{"fr":"Bienvenue dans","en":"Welcome to"},"مرحبا بيك في حانوتي":{"fr":"Bienvenue dans Hanouti","en":"Welcome to Hanouti"},"مرحبا بيك من جديد":{"fr":"Bon retour","en":"Welcome back"},"مزامنة بين 5 هواتف":{"fr":"Synchronisation entre 5 téléphones","en":"Sync across 5 phones"},"مزامنة بين الهواتف":{"fr":"Synchronisation entre téléphones","en":"Sync across phones"},"مزامنة بين جوج هواتف":{"fr":"Synchronisation entre deux téléphones","en":"Sync across two phones"},"مستلزمات طبية":{"fr":"Fournitures médicales","en":"Medical supplies"},"مسح":{"fr":"Effacer","en":"Clear"},"مسح كلشي والبداية من الصفر":{"fr":"Tout effacer et repartir de zéro","en":"Erase everything and start from scratch"},"مسح كلشي؟":{"fr":"Tout effacer ?","en":"Erase everything?"},"مشروبات":{"fr":"Boissons","en":"Drinks"},"مشفّرة بكلمة سر":{"fr":"chiffrée par mot de passe","en":"password-encrypted"},"مصاريف":{"fr":"Dépenses","en":"Expenses"},"مصروف":{"fr":"Dépense","en":"Expense"},"مصروف جديد":{"fr":"Nouvelle dépense","en":"New expense"},"مصروف:":{"fr":"Dépense :","en":"Expense:"},"معاينة (":{"fr":"Aperçu (","en":"Preview ("},"معجون":{"fr":"Pâte","en":"Paste"},"معلوماتك تبقى عندك — هنا كتحكم فيها":{"fr":"Vos données restent à vous — vous les contrôlez ici","en":"Your data stays yours — you control it here"},"معلوماتك غادي ترجع كيف كانت":{"fr":"Vos données reviendront comme avant","en":"Your data will go back to how it was"},"معلوماتك ومعلومات زبنائك كيبقاو غير في هاد التلفون. التطبيق كيخدم بلا أنترنت وما كيصيفط والو لأي بلاصة.":{"fr":"Vos données et celles de vos clients restent sur ce téléphone. L'app fonctionne hors ligne et n'envoie rien nulle part.","en":"Your data and your customers' data stay on this phone. The app works offline and sends nothing anywhere."},"معلوماتك ومعلومات زبنائك كيبقاو في تلفونك، والتطبيق كيخدم بلا أنترنت.":{"fr":"Vos données et celles de vos clients restent sur votre téléphone, et l'app fonctionne hors ligne.","en":"Your data and your customers' data stay on your phone, and the app works offline."},"مفعّل":{"fr":"Activé","en":"Enabled"},"مكتبة ووراقة":{"fr":"Librairie et papeterie","en":"Bookshop and stationery"},"ملابس":{"en":"Clothes","fr":"Vêtements"},"ملابس أطفال":{"fr":"Vêtements pour enfants","en":"Children's clothing"},"ملابس تقليدية":{"en":"Traditional clothing","fr":"Vêtements traditionnels"},"ملابس رجالية":{"fr":"Vêtements pour hommes","en":"Men's clothing"},"ملابس نسائية":{"en":"Women's clothing","fr":"Vêtements pour femmes"},"ملابس وأحذية":{"fr":"Vêtements et chaussures","en":"Clothing & shoes"},"ملابس وأحذية وحقائب":{"en":"Clothes, shoes and bags","fr":"Vêtements, chaussures et sacs"},"ملاحظة":{"fr":"Note","en":"Note"},"ملخص الأسبوع":{"fr":"Résumé de la semaine","en":"Week summary"},"ملخص الشهر":{"fr":"Résumé du mois","en":"Month summary"},"ملخص اليوم":{"fr":"Résumé du jour","en":"Today's summary"},"ملخص اليوم والأسبوع":{"fr":"Résumé du jour et de la semaine","en":"Day & week summary"},"ملخص هذه الفترة":{"fr":"Résumé de cette période","en":"Summary of this period"},"ملصق QR":{"fr":"Étiquette QR","en":"QR label"},"ملصق)":{"fr":"étiquette)","en":"label)"},"ملصقات QR":{"fr":"Étiquettes QR","en":"QR labels"},"ملي الربح مخفي، ما كيبان لا في الرئيسية لا في المنتوجات لا في البيع لا في التقارير ولا في ملخص اليوم/الأسبوع/الشهر. الإظهار كيطلب رمز PIN إلا كان مفعّل.":{"fr":"Quand le bénéfice est masqué, il n'apparaît ni à l'accueil, ni dans les produits, la vente, les rapports ou le résumé jour/semaine/mois. L'affichage demande le PIN s'il est activé.","en":"When profit is hidden, it shows nowhere: not home, products, selling, reports or day/week/month summary. Showing it asks for the PIN if enabled."},"ملي تكون نسخة جديدة غادي نعلموك هنا":{"fr":"Quand une nouvelle version sera disponible, nous vous préviendrons ici","en":"When a new version is available, we'll let you know here"},"ملي يتولّد الكود الجديد،":{"fr":"Quand le nouveau code sera généré,","en":"When the new code is generated,"},"من":{"fr":"De","en":"From"},"من «":{"fr":"de «","en":"from «"},"من الأفضل التصويرة تكون بمقاس":{"fr":"Il vaut mieux que la photo soit au format","en":"Best if the photo is sized"},"من بعد":{"fr":"Plus tard","en":"Later"},"من بعد الإعداد، دير نسخة احتياطية مشفّرة من «المزيد ← الإعدادات والأمان» وخليها برا التلفون — هي اللي كتحمي معلومات الزبناء والكريدي إلا ضاع التلفون.":{"fr":"Après la configuration, créez une sauvegarde chiffrée depuis « Plus ← Paramètres et sécurité » et gardez-la hors du téléphone — elle protège clients et crédit si le téléphone est perdu.","en":"After setup, make an encrypted backup from “More ← Settings & security” and keep it off the phone — it protects customer and credit data if the phone is lost."},"من كل معلوماتك في ملف واحد، وخليه عندك في بلاصة آمنة. إلا بدّلتي التلفون ولا ضاع، رجّعها بنفس كلمة السر. بلا كلمة السر حتى واحد ما يقدر يقرا الملف.":{"fr":"de toutes vos données dans un fichier, gardez-le en lieu sûr. Si vous changez de téléphone ou le perdez, restaurez avec le même mot de passe. Sans le mot de passe, personne ne peut lire le fichier.","en":"of all your data in one file, keep it somewhere safe. If you change or lose your phone, restore with the same password. Without the password, no one can read the file."},"منتوج":{"fr":"Produit","en":"Product"},"منتوج جديد":{"fr":"Nouveau produit","en":"New product"},"منتوج جديد — ما كاينش في اللائحة؟ زيدو هنا":{"fr":"Nouveau produit — pas dans la liste ? Ajoutez-le ici","en":"New product — not in the list? Add it here"},"منتوج في الحانوت · كل واحد عندو QR خاص بيه ما كيتعاودش":{"fr":"produits dans la boutique · chacun a son propre QR unique","en":"products in the shop · each has its own unique QR"},"منتوج في السلة":{"fr":"produit dans le panier","en":"product in cart"},"منتوج. رقّي الخطة باش تزيد منتوجات آخرين.":{"en":"product. Upgrade your plan to add more products.","fr":"produit. Passez à un forfait supérieur pour ajouter d'autres produits."},"منتوج،":{"fr":"produit,","en":"product,"},"منتوجات قربات تسالي":{"fr":"Produits bientôt épuisés","en":"Products running low"},"منتوجات قربات تسالي / صلاحيتها":{"fr":"Produits bientôt épuisés / périmés","en":"Products running low / expiring"},"منتوجات قربات صلاحيتها":{"fr":"Produits bientôt périmés","en":"Products expiring soon"},"منتوجات وزبناء بلا حدود":{"fr":"Produits et clients illimités","en":"Unlimited products & customers"},"منتوجات وزبناء تجريبيين باش تجرب كلشي، وتقدر تمسحهم من الإعدادات ملي تكون واجد.":{"fr":"Produits et clients de démonstration pour tout essayer, effaçables depuis les paramètres quand vous serez prêt.","en":"Demo products and customers to try everything, erasable from settings when you're ready."},"مواد البناء":{"fr":"Matériaux de construction","en":"Building materials"},"مواد غذائية":{"fr":"Produits alimentaires","en":"Food products"},"مواد غذائية ومشروبات":{"fr":"Produits alimentaires et boissons","en":"Food and drinks"},"موزع الأطلس — الدار البيضاء":{"en":"Atlas Distributor — Casablanca","fr":"Distributeur Atlas — Casablanca"},"نبّهني ملي تبقى":{"fr":"Prévenez-moi quand il reste","en":"Warn me when left"},"نزّل النسخة الجديدة":{"fr":"Télécharger la nouvelle version","en":"Download the new version"},"نزّل جداول كتتحل في Excel ولا Google Sheets: المنتوجات، الزبناء والكريدي، المبيعات، وديون الموردين.":{"fr":"Téléchargez des tableaux qui s'ouvrent dans Excel ou Google Sheets : produits, clients et crédit, ventes, et dettes fournisseurs.","en":"Download tables that open in Excel or Google Sheets: products, customers & credit, sales, and supplier debts."},"نزّل نسخة":{"fr":"Télécharger une copie","en":"Download a copy"},"نسخ احتياطي تلقائي مشفّر":{"fr":"Sauvegarde automatique chiffrée","en":"Automatic encrypted backup"},"نسخ احتياطي يدوي (ملف)":{"fr":"Sauvegarde manuelle (fichier)","en":"Manual backup (file)"},"نسخ الكود":{"fr":"Copier le code","en":"Copy code"},"نسخ نهارية محلية (آخر 7 أيام)":{"fr":"Copies quotidiennes locales (7 derniers jours)","en":"Local daily copies (last 7 days)"},"نسخة احتياطية مشفّرة":{"fr":"Sauvegarde chiffrée","en":"Encrypted backup"},"نسيت كلمة السر؟":{"fr":"Mot de passe oublié ?","en":"Forgot your password?"},"نظافة":{"fr":"Nettoyage","en":"Cleaning"},"نظافة شخصية":{"en":"Personal hygiene","fr":"Hygiène personnelle"},"نقداً":{"fr":"En espèces","en":"Cash"},"نقص":{"en":"Shortage","fr":"Manque"},"نقل":{"fr":"Transport","en":"Transport"},"نقل السلعة":{"en":"Transporting goods","fr":"Transport de marchandise"},"نهار":{"fr":"jour","en":"day"},"نوع آخر ما كاينش في القائمة":{"fr":"Autre type absent de la liste","en":"Another type not in the list"},"نوع المحل كيبدّل أصناف المنتوجات المقترحة ملي كتزيد منتوج جديد.":{"fr":"Le type de boutique change les catégories proposées quand vous ajoutez un produit.","en":"Shop type changes the suggested categories when you add a product."},"هاد الأسبوع":{"fr":"Cette semaine","en":"This week"},"هاد الباركود مسجل عند منتوج آخر":{"fr":"Ce code-barres est enregistré pour un autre produit","en":"This barcode is registered to another product"},"هاد الجهاز مربوط بحساب آخر — دخّل بنفس الإيميل اللي تسجلتي بيه أول مرة":{"fr":"Cet appareil est lié à un autre compte — connectez-vous avec l'e-mail utilisé la première fois","en":"This device is linked to another account — sign in with the email you first registered with"},"هاد الحساب ما عندوش كود استرجاع.":{"fr":"Ce compte n'a pas de code de récupération.","en":"This account has no recovery code."},"هاد الحساب ما عندوش كود استرجاع، فما نقدروش نبدّلو كلمة السر من هنا":{"fr":"Ce compte n'a pas de code de récupération, impossible de changer le mot de passe ici","en":"This account has no recovery code, so we can't change the password here"},"هاد السلة المعلّقة":{"fr":"Ce panier en attente","en":"This held cart"},"هاد السلة المعلّقة ما بقاتش":{"fr":"Ce panier en attente n'existe plus","en":"This held cart no longer exists"},"هاد الشهر":{"fr":"Ce mois-ci","en":"This month"},"هاد الشهر ·":{"fr":"Ce mois-ci ·","en":"This month ·"},"هاد الكود (":{"fr":"Ce code (","en":"This code ("},"هاد الكود خاص غير بهاد المنتوج، وما غاديش يتعاود لمنتوج آخر أبداً.":{"fr":"Ce code est propre à ce produit et ne sera jamais réutilisé pour un autre.","en":"This code belongs only to this product and will never be reused for another."},"هاد الكود كيبان":{"fr":"Ce code s'affiche","en":"This code is shown"},"هاد النسخة ما صالحاش للرجوع":{"fr":"Cette sauvegarde ne peut pas être restaurée","en":"This backup can't be restored"},"هاد النسخة مشفّرة. دخّل كلمة السر اللي درتي ملي نزّلتيها.":{"fr":"Cette copie est chiffrée. Saisissez le mot de passe créé lors du téléchargement.","en":"This backup is encrypted. Enter the password you set when downloading it."},"هادا هو الكود اللي غادي يرجعك لحسابك إلا نسيتي كلمة السر:":{"fr":"Voici le code qui vous ramènera à votre compte si vous oubliez le mot de passe :","en":"Here's the code that gets you back into your account if you forget the password:"},"هادي آخر فرصة — من بعد هاد التأكيد الجهاز غادي يرجع كيف أول مرة تفتح التطبيق.":{"fr":"Dernière chance — après cette confirmation, l'appareil reviendra comme à la première ouverture.","en":"Last chance — after this confirmation, the device goes back to first-open state."},"هادي كتمسح كلشي من هاد الجهاز نهائياً: قاعدة البيانات (IndexedDB)، التخزين المحلي، الكاش وتسجيل Service Worker، وكترجع بالتطبيق كيف أول مرة. دير نسخة احتياطية قبل إلا بغيتي ترجع معلوماتك.":{"fr":"Ceci efface tout définitivement de cet appareil : base de données (IndexedDB), stockage local, cache et Service Worker, et remet l'app comme au premier jour. Faites une sauvegarde avant si vous voulez récupérer vos données.","en":"This permanently erases everything from this device: database (IndexedDB), local storage, cache and Service Worker, and resets the app to day one. Back up first if you want your data back."},"هادي من مزايا الاحترافية":{"fr":"C'est un avantage de la formule Professionnelle","en":"This is a Professional plan feature"},"هادي نسخة قديمة بلا تشفير — من بعد الاسترجاع دير نسخة جديدة مشفّرة.":{"en":"This is an old unencrypted backup — after restoring, create a new encrypted backup.","fr":"C'est une ancienne sauvegarde sans chiffrement — après la restauration, créez une nouvelle sauvegarde chiffrée."},"هادي هي خطتك دابا":{"fr":"C'est votre formule actuelle","en":"This is your current plan"},"هدايا":{"en":"Gifts","fr":"Cadeaux"},"هواتف":{"fr":"Téléphones","en":"Phones"},"هواتف وأجهزة وإكسسوارات":{"en":"Phones, devices and accessories","fr":"Téléphones, appareils et accessoires"},"واتساب":{"en":"WhatsApp","fr":"WhatsApp"},"واي فاي":{"fr":"Wi-Fi","en":"Wi-Fi"},"وتبقى":{"fr":"et il reste","en":"and remaining"},"وترجع":{"fr":"et revenir","en":"and come back"},"وجدّ حانوتي وبدا":{"fr":"Préparer Hanouti et commencer","en":"Set up Hanouti and start"},"وجّه الكاميرا لملصق QR":{"fr":"Pointez la caméra vers l'étiquette QR","en":"Point camera at the QR label"},"وصل #":{"fr":"Reçu #","en":"Receipt #"},"وصل بيع":{"en":"Sales receipt","fr":"Reçu de vente"},"وصل بيع #":{"fr":"Reçu de vente #","en":"Sale receipt #"},"وصلتي لحد خطتك":{"en":"You've reached your plan limit","fr":"Vous avez atteint la limite de votre forfait"},"وصلتي لحد خطتك:":{"fr":"Vous avez atteint la limite de votre formule:","en":"You've reached your plan limit:"},"وقع مشكل في التشفير، عاود المحاولة":{"fr":"Problème de chiffrement, réessayez","en":"Encryption problem, try again"},"وقف السكان":{"fr":"Arrêter le scan","en":"Stop scanning"},"ولا":{"fr":"ou","en":"or"},"ولات خطتك:":{"fr":"Votre formule est maintenant :","en":"Your plan is now:"},"ولّد الكود":{"fr":"Générer le code","en":"Generate the code"},"ولّد كود جديد":{"fr":"Générer un nouveau code","en":"Generate a new code"},"وما غاديش يبقى صالح. الكود الجديد غادي يبان مرة وحدة — خاصك تحفظو برا التلفون.":{"fr":"et ne sera plus valide. Le nouveau code ne s'affichera qu'une fois — sauvegardez-le hors du téléphone.","en":"and will no longer be valid. The new code shows only once — save it off the phone."},"وما غاديش يتعاود يبان. كتبو في ورقة ولا صوّرو وخليه":{"fr":"et ne s'affichera plus. Écrivez-le sur papier ou photographiez-le et gardez-le","en":"and won't be shown again. Write it on paper or photograph it and keep it"},"يخدم بلا أنترنت":{"fr":"fonctionne hors ligne","en":"works offline"},"— اختار الزبون —":{"fr":"— Choisissez le client —","en":"— Choose customer —"},"— اختار المنتوج —":{"fr":"— Choisissez le produit —","en":"— Choose product —"},"— الحد":{"fr":"— limite","en":"— limit"},"— الفرق":{"fr":"— l'écart","en":"— difference"},"— المعلومات كتبقى عندك في تلفونك":{"fr":"— les données restent sur votre téléphone","en":"— data stays on your phone"},"— بقات":{"fr":"— il reste","en":"— remaining"},"— شنو واقع في الحانوت اليوم؟":{"fr":"— que se passe-t-il dans la boutique aujourd'hui ?","en":"— what's happening in the shop today?"},"— ضغط باش تحدّث":{"fr":"— touchez pour mettre à jour","en":"— tap to update"},"— في صفحة وحدة.":{"fr":"— sur une seule page.","en":"— on a single page."},"مبيعات اليوم":{"fr":"Ventes du jour","en":"Today's sales"},"عمليات":{"fr":"opérations","en":"operations"},"منتوجات":{"fr":"produits","en":"products"},"المداخيل":{"fr":"Recettes","en":"Revenue"},"تسكير النهار":{"fr":"Clôture du jour","en":"Day closing"},"خلّص المورد":{"fr":"Payer le fournisseur","en":"Pay the supplier"},"شنو واقع في الحانوت اليوم؟":{"fr":"Que se passe-t-il dans la boutique aujourd'hui ?","en":"What's happening in the shop today?"},"في الحانوت":{"fr":"dans la boutique","en":"in the shop"},"كل واحد عندو QR خاص بيه ما كيتعاودش":{"fr":"chacun a son propre QR, jamais réutilisé","en":"each has its own QR, never reused"},"الحد":{"fr":"le seuil","en":"the threshold"},"بيعة":{"fr":"Vente","en":"Sale"},"إرجاع من بيعة":{"fr":"Retour de la vente","en":"Return from sale"},"شراء من":{"fr":"Achat chez","en":"Purchase from"},"أحسن المنتوجات":{"fr":"Meilleurs produits","en":"Top products"},"كنعرضو آخر":{"fr":"Affichage des","en":"Showing the latest"},"حركة":{"fr":"mouvements","en":"movements"},"قلّب باش تلقى القديم.":{"fr":"cherchez pour trouver les anciens.","en":"search to find older ones."},"ما قدرناش نطبعو":{"fr":"Impossible d'imprimer","en":"Couldn't print"},"الطباعة ما خداماش في هاد النسخة — حدّث التطبيق ولا طبع من نسخة الويب":{"fr":"L'impression ne marche pas dans cette version — mettez l'app à jour ou imprimez depuis le web","en":"Printing doesn't work in this version — update the app or print from the web version"},"تنزّل الملف في التنزيلات":{"fr":"Fichier enregistré dans les téléchargements","en":"File saved to Downloads"},"ما قدرناش ننزّلو الملف":{"fr":"Impossible d'enregistrer le fichier","en":"Couldn't save the file"},"قطع":{"fr":"pièces","en":"pieces"},"عمليات بيع":{"fr":"ventes","en":"sales"},"البائع":{"fr":"Vendeur","en":"Seller"},"شحال نقص":{"fr":"Combien manque-t-il","en":"How much is missing"},"معاينة":{"fr":"Aperçu","en":"Preview"},"ملصق":{"fr":"étiquette","en":"label"},"ملصقات":{"fr":"étiquettes","en":"labels"},"شكراً على ثقتكم":{"fr":"Merci de votre confiance","en":"Thank you for your trust"},"رجع":{"fr":"Retourné","en":"Returned"},"الفرق":{"fr":"Différence","en":"Difference"},"تحديد فترة خاصة في التقارير":{"fr":"Période personnalisée dans les rapports","en":"Custom period in reports"},"تقارير كاملة (اليوم/الأسبوع/الشهر)":{"fr":"Rapports complets (jour/semaine/mois)","en":"Full reports (day/week/month)"},"هادي من مزايا خطة الأعمال":{"fr":"C'est un avantage de la formule Entreprise","en":"This is a Business plan feature"},"تقارير الشهر":{"fr":"Rapports du mois","en":"Month reports"},"الصلاحية:":{"fr":"Date d'expiration :","en":"Expiry:"},"كاينة غير في خطة الأعمال (349 درهم/شهر). رقّي ليها باش تفتحها.":{"fr":"disponible uniquement dans la formule Entreprise (349 DH/mois). Passez à cette formule pour la débloquer.","en":"is only available on the Business plan (349 MAD/month). Upgrade to unlock it."},"هاد المعلومات ديال حسابك نتا، وكتبقى محفوظة غير في هاد الجهاز دابا. ملي تتفعّل المزامنة بين الهواتف في الخطط الجاية، غادي تولي هي باش تدخل لحسابك من أي تلفون. كلمة السر وكود الاسترجاع كيتخزنو مشفّرين وما كيبانو حتى لشي حد. إلا نسيتي كلمة السر، الكود هو اللي غادي يرجعك لحسابك في هاد الجهاز — ما كاينش تبديل بالإيميل دابا حيت الحساب محلي. الكود كيبان مرة وحدة ملي كيتولّد، فخليه مكتوب برا التلفون.":{"fr":"Ces informations sont les vôtres et restent pour le moment uniquement sur cet appareil. Quand la synchronisation entre téléphones sera activée dans les formules à venir, elles serviront à vous connecter depuis n'importe quel téléphone. Le mot de passe et le code de récupération sont stockés chiffrés et ne sont visibles par personne. Si vous oubliez le mot de passe, le code est ce qui vous reconnectera sur cet appareil — il n'y a pas de réinitialisation par e-mail pour le moment car le compte est local. Le code ne s'affiche qu'une fois quand il est généré, gardez-le donc écrit hors du téléphone.","en":"This information is yours and stays only on this device for now. When phone-to-phone sync is enabled in upcoming plans, it will be how you sign in from any phone. The password and recovery code are stored encrypted and shown to no one. If you forget the password, the code is what gets you back into your account on this device — there is no email reset yet because the account is local. The code is shown only once when generated, so keep it written down off the phone."},"مظهر التطبيق":{"fr":"Apparence","en":"Appearance"},"اختار المظهر اللي بغيتي":{"fr":"Choisissez l'apparence que vous voulez","en":"Choose the appearance you want"},"فاتح":{"fr":"Clair","en":"Light"},"داكن":{"fr":"Sombre","en":"Dark"},"حسب التيليفون":{"fr":"Système","en":"System"},"وقت النسخة الاحتياطية الأسبوعية":{"fr":"Sauvegarde hebdomadaire","en":"Weekly backup time"},"دازت 7 أيام بلا نسخة احتياطية مشفّرة. نزّل وحدة وخليها برا التيليفون باش ما تضيعش معلومات الزبناء والكريدي.":{"fr":"7 jours sans sauvegarde chiffrée. Téléchargez-en une et gardez-la hors du téléphone pour ne pas perdre les informations des clients et du crédit.","en":"7 days without an encrypted backup. Download one and keep it off the phone so customer and credit information is not lost."},"ما درتي حتى نسخة احتياطية مشفّرة بعد. نزّل وحدة وخليها برا التيليفون باش ما تضيعش معلومات الزبناء والكريدي.":{"fr":"Vous n'avez pas encore fait de sauvegarde chiffrée. Téléchargez-en une et gardez-la hors du téléphone pour ne pas perdre les informations des clients et du crédit.","en":"You have not made an encrypted backup yet. Download one and keep it off the phone so customer and credit information is not lost."},"نزّل نسخة دابا":{"fr":"Télécharger maintenant","en":"Download now"},"ذكّرني بعد أسبوع":{"fr":"Me rappeler dans une semaine","en":"Remind me in a week"},"تقارير اليوم":{"fr": "Rapports du jour", "en": "Day reports"},"تقارير الأسبوع والشهر":{"fr": "Rapports semaine et mois", "en": "Week & month reports"},"كشف حساب الزبون بواتساب":{"fr": "Relevé client par WhatsApp", "en": "Customer statement via WhatsApp"},"تتبع الشيكات":{"fr": "Suivi des chèques", "en": "Cheque tracking"},"حسابات البائعين":{"fr": "Comptes vendeurs", "en": "Seller accounts"},"حد الكريدي (ملي يتزاد)":{"fr": "Limite de crédit (à venir)", "en": "Credit limit (when added)"},"حسابات البائعين: صاحب المحل + خدام واحد":{"fr": "Comptes vendeurs : propriétaire + 1 employé", "en": "Seller accounts: owner + 1 worker"},"تقارير اليوم والأسبوع والشهر":{"fr": "Rapports jour, semaine et mois", "en": "Day, week & month reports"},"تتبع الشيكات وتنبيه الاستحقاق":{"fr": "Suivi des chèques et alertes d’échéance", "en": "Cheque tracking & due alerts"},"حسابات البائعين: صاحب المحل + 4 خدامة كحد أقصى":{"fr": "Comptes vendeurs : propriétaire + 4 employés max", "en": "Seller accounts: owner + up to 4 workers"},"مزامنة بين 5 أجهزة (هاتف/طابليت/حاسوب)":{"fr": "Sync entre 5 appareils (téléphone/tablet/PCte)", "en": "Sync across 5 devices (phone/tablet/PC)"},"مزامنة بين جوج أجهزة (هاتف/طابليت/حاسوب)":{"fr": "Sync entre 2 appareils (téléphone/tablet/PCte)", "en": "Sync across 2 devices (phone/tablet/PC)"},"تصوير بون المورد وتحويلو لمنتوجات":{"fr": "Photo du bon fournisseur en produits", "en": "Supplier invoice photo to products"},"جدّد":{"fr": "Renouveler", "en": "Renew"},"فعّل":{"fr": "Activer", "en": "Activate"},"بواتساب":{"fr": "via WhatsApp", "en": "via WhatsApp"},"الثمن الشهري:":{"fr": "Prix mensuel :", "en": "Monthly price:"},"شهر":{"fr": "1 mois", "en": "1 month"},"3 اشهر":{"fr": "3 mois", "en": "3 months"},"6 اشهر":{"fr": "6 mois", "en": "6 months"},"سنة":{"fr": "1 an", "en": "1 year"},"درهم/3 اشهر":{"fr": "DH/3 mois", "en": "MAD/3 months"},"درهم/6 اشهر":{"fr": "DH/6 mois", "en": "MAD/6 months"},"شيكات قرب الاستحقاق ديالها":{"fr": "Chèques bientôt dus", "en": "Cheques due soon"},"شيك خديتيه":{"fr": "Chèque reçu", "en": "Cheque received"},"شيك عطيتيه":{"fr": "Chèque émis", "en": "Cheque given"},"الاستحقاق":{"fr": "Échéance", "en": "Due"},"فات التاريخ":{"fr": "En retard", "en": "Overdue"},"قرب":{"fr": "Bientôt", "en": "Soon"}};
const LANG_KEY = 'hanouti:lang';
/* العربية من الأول: لغة الهاتف ما كتبدّلش لغة التطبيق،
   غير اختيار صريح محفوظ من التاجر هو اللي كيبدّلها */
let LANG = (() => {
  try { const s = localStorage.getItem(LANG_KEY); if (['ar','fr','en'].includes(s)) return s; } catch {}
  return 'ar';
})();
const appName = () => LANG === 'ar' ? 'حانوتي' : 'Hanouti';
const langLocale = () => LANG === 'fr' ? 'fr-MA' : LANG === 'en' ? 'en-GB' : 'ar-MA';
let _printArabic = false;
const arabicPrint = (fn) => { _printArabic = true; try { return fn(); } finally { _printArabic = false; } };
/* الترجمة للجملة الكاملة فقط: إلا ما كانش النص كامل في القاموس
   كيبقى كيفما هو — حتى كلمة ما كتتبدل وسط جملة، وبيانات التاجر
   (أسماء المنتوجات والزبناء) ما كتتمسش أبداً. */
function translateText(s) {
  if (_printArabic || LANG === 'ar' || !s || !/[\u0600-\u06FF]/.test(s)) return s;
  const lead = /^\s/.test(s) ? ' ' : '', trail = /\s$/.test(s) ? ' ' : '';
  const collapsed = String(s).replace(/\s+/g, ' ').trim();
  if (I18N[collapsed] && I18N[collapsed][LANG]) return lead + I18N[collapsed][LANG] + trail;
  return s;
}
/* t(): ترجمة الجزء الثابت وقت التركيب — النصوص المركبة كتترجم
   طرف بطرف (label + عدد + اسم معدود) بدل انتظار تطابق السلسلة
   كاملة، وبيانات التاجر كتبقى خارج t() أبداً. */
function t(s) { return _printArabic ? s : translateText(s).trim(); }
const tn = (n, one, many) => t(Number(n) === 1 ? one : many);
/* تذييل الوصل كيتبع لغة التطبيق حتى في الطباعة */
const receiptThanks = () => LANG === 'fr' ? 'Merci de votre confiance' : LANG === 'en' ? 'Thank you for your trust' : 'شكراً على ثقتكم';
function translateDom(root) {
  if (LANG === 'ar' || !root || typeof document === 'undefined' ||
      !document.createTreeWalker || typeof NodeFilter === 'undefined') return;
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const nodes = []; let n;
  while ((n = walker.nextNode())) nodes.push(n);
  for (const node of nodes) {
    const p = node.parentElement;
    if (!p || !/[\u0600-\u06FF]/.test(node.nodeValue)) continue;
    /* بيانات التاجر ما كتترجمش: عناوين الصفوف (أسماء المنتوجات
       والزبناء والموردين) وأي عقدة معلّمة data-no-i18n. */
    if (p.closest && p.closest('script,style,textarea,#printRoot,[data-no-i18n],.row-title,.code-chip,.thumb-ph')) continue;
    const next = translateText(node.nodeValue);
    if (next !== node.nodeValue) node.nodeValue = next;
  }
  if (root.querySelectorAll) root.querySelectorAll('[placeholder],[title],[aria-label]').forEach(el => {
    if (el.closest && el.closest('#printRoot,[data-no-i18n]')) return;
    for (const a of ['placeholder','title','aria-label']) {
      const v = el.getAttribute && el.getAttribute(a);
      if (v && /[\u0600-\u06FF]/.test(v)) {
        const next = translateText(v).trim();
        if (next !== v) el.setAttribute(a, next);
      }
    }
  });
}
function applyLang() {
  if (typeof document === 'undefined') return;
  if (document.documentElement) {
    document.documentElement.lang = LANG;
    document.documentElement.dir = LANG === 'ar' ? 'rtl' : 'ltr';
  }
  document.title = LANG === 'fr' ? 'Hanouti — votre boutique en poche'
    : LANG === 'en' ? 'Hanouti — your shop in your pocket' : 'حانوتي — حانوتك في جيبك';
  const bn = $('.brand-name'); if (bn) bn.textContent = appName();
  const sn = $('.splash-name'); if (sn) sn.textContent = appName();
  const ss = $('.splash-sub');
  if (ss) ss.textContent = LANG === 'fr' ? 'Votre boutique en poche'
    : LANG === 'en' ? 'Your shop in your pocket' : 'حانوتك في جيبك';
  const lb = $('#lockBtn'); if (lb && lb.setAttribute) lb.setAttribute('aria-label', translateText('قفل التطبيق'));
  const nav = $('#bottomNav'); if (nav && nav.setAttribute) nav.setAttribute('aria-label', translateText('التنقل الرئيسي'));
  const nb = $('#netBadge'); if (nb && nb.setAttribute) nb.setAttribute('title', translateText('حالة الاتصال'));
  if (document.body) translateDom(document.body);
}
function setLang(l) {
  if (!['ar','fr','en'].includes(l)) return;
  LANG = l;
  try { localStorage.setItem(LANG_KEY, l); } catch {}
  applyLang();
  if (typeof updateNetBadge === 'function') updateNetBadge();
  if (typeof S !== 'undefined' && S) render();
}
const LANG_NAMES = {ar:'العربية', fr:'Français', en:'English'};
function openLanguageSheet() {
  openSheet('لغة التطبيق', `
    <p class="muted" style="margin:0 0 16px;line-height:1.8">اختار اللغة اللي بغيتي</p>
    <div class="lang-list">
      ${['ar','fr','en'].map(l => `
        <button class="lang-option ${LANG===l?'selected':''}" data-lang="${l}" aria-pressed="${LANG===l}">
          <span class="lang-name" lang="${l}">${LANG_NAMES[l]}</span>
          ${LANG===l ? `<span class="lang-check">${icon('check')}</span>` : ''}
        </button>`).join('')}
    </div>`, (root) => {
    $$('[data-lang]', root).forEach(b => b.onclick = () => { closeSheet(); setLang(b.dataset.lang); });
  });
}

/* ---------- المظهر: فاتح / داكن / حسب التيليفون ----------
   الاختيار محفوظ في الجهاز بوحدو (ماشي في النسخة الاحتياطية).
   «حسب التيليفون» هو الافتراضي وكيتبع تبديل نظام التيليفون مباشرة. */
const THEME_KEY = 'hanouti:theme';
const THEME_NAMES = {light:'فاتح', dark:'داكن', system:'حسب التيليفون'};
let THEME_PREF = (() => {
  try { const s = localStorage.getItem(THEME_KEY); if (['light','dark','system'].includes(s)) return s; } catch {}
  return 'system';
})();
function resolvedTheme() {
  if (THEME_PREF === 'dark' || THEME_PREF === 'light') return THEME_PREF;
  try { return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'; }
  catch { return 'light'; }
}
function applyTheme() {
  if (typeof document === 'undefined' || !document.documentElement) return;
  const resolved = resolvedTheme();
  document.documentElement.dataset.theme = resolved;
  document.documentElement.dataset.themePref = THEME_PREF;
  document.documentElement.style.colorScheme = resolved;
  const meta = document.querySelector && document.querySelector('meta[name="theme-color"]');
  if (meta && meta.setAttribute) meta.setAttribute('content', resolved === 'dark' ? '#0d1513' : '#084d47');
}
function setTheme(pref) {
  if (!['light','dark','system'].includes(pref)) return;
  THEME_PREF = pref;
  try { localStorage.setItem(THEME_KEY, pref); } catch {}
  applyTheme();
  if (typeof S !== 'undefined' && S) render();
}
function openThemeSheet() {
  openSheet('مظهر التطبيق', `
    <p class="muted" style="margin:0 0 16px;line-height:1.8">اختار المظهر اللي بغيتي</p>
    <div class="lang-list">
      ${['system','light','dark'].map(p => `
        <button class="lang-option ${THEME_PREF===p?'selected':''}" data-theme-pref="${p}" aria-pressed="${THEME_PREF===p}">
          <span class="mic theme-ic">${icon(p==='dark'?'moon':p==='light'?'sun':'phoneDev')}</span>
          <span class="lang-name">${t(THEME_NAMES[p])}</span>
          ${THEME_PREF===p ? `<span class="lang-check">${icon('check')}</span>` : ''}
        </button>`).join('')}
    </div>`, (root) => {
    $$('[data-theme-pref]', root).forEach(b => b.onclick = () => { closeSheet(); setTheme(b.dataset.themePref); });
  });
}
applyTheme();
if (typeof window !== 'undefined' && window.matchMedia) {
  const mq = window.matchMedia('(prefers-color-scheme: dark)');
  const onSystemTheme = () => { if (THEME_PREF === 'system') applyTheme(); };
  if (mq.addEventListener) mq.addEventListener('change', onSystemTheme);
  else if (mq.addListener) mq.addListener(onSystemTheme);
}

/* ---------- تذكير النسخة الاحتياطية: من الأسبوع للأسبوع ----------
   كيبان في الرئيسية إلا دازت 7 أيام بلا نسخة مشفّرة (ولا ما تدارت
   حتى وحدة). «ذكّرني بعد أسبوع» كيسكتو 7 أيام، وملي تدار نسخة
   كيبدا العد من جديد. التأجيل محفوظ في الجهاز بوحدو. */
const BACKUP_REMIND_KEY = 'hanouti:backup-remind-after';
function backupReminderDue(now = Date.now()) {
  if (typeof S === 'undefined' || !S || !S.meta || !S.meta.onboarded) return false;
  let snoozedUntil = 0;
  try { snoozedUntil = Number(localStorage.getItem(BACKUP_REMIND_KEY)) || 0; } catch {}
  if (now < snoozedUntil) return false;
  const last = S.settings && S.settings.lastBackupAt;
  return !last || now - last > 7 * DAY;
}
function snoozeBackupReminder() {
  try { localStorage.setItem(BACKUP_REMIND_KEY, String(Date.now() + 7 * DAY)); } catch {}
}

/* أي محتوى جديد كيترسم (بحث، أوراق، تنبيهات) كيترجم بوحدو */
if (typeof MutationObserver !== 'undefined' && typeof document !== 'undefined' && document.body) {
  let queued = false;
  new MutationObserver(() => {
    if (LANG === 'ar' || queued) return;
    queued = true;
    queueMicrotask(() => { queued = false; translateDom(document.body); });
  }).observe(document.body, {childList: true, subtree: true});
}

/* ---------- تحديث التطبيق ----------
   النسخة مكتوبة هنا وفي sw.js وفي بناء الأندرويد، وversion.json المنشور
   في الموقع الرسمي هو اللي كيقول شنو آخر نسخة. الفحص كيجيب غير هاد
   الملف الصغير — حتى معلومة من الحانوت ما كتخرج من التلفون. */
const APP_VERSION = {web: 106, apk: 106};
/* الرقم اللي كيشوفو التاجر (قرار حمزة seq791): 1.0 بلاصة 100؛
   الرقم الداخلي كيبقى كيتزاد باش التحديث يتعرف */
const APP_VERSION_LABEL = '1.5';
/* الرقم الداخلي -> اللي كيبان: 101 هي 1.0، 102 هي 1.1… (seq799) */
const versionLabel = (n) => n >= 101 ? '1.' + (n - 101) : String(n);
const UPDATE_BASE = 'https://chajiahamza.github.io/hanouti-app-muse/';
const LEGAL_BASE = UPDATE_BASE + 'legal/';
const UPDATE_MANIFEST_URL = UPDATE_BASE + 'version.json';
const UPDATE_PREFS_KEY = 'hanouti:update-prefs';
const UPDATE_AUTO_THROTTLE = 6 * 60 * 60 * 1000;
const isNativeApp = () => {
  const c = typeof window !== 'undefined' ? window.Capacitor : null;
  if (!c) return false;
  if (typeof c.isNativePlatform === 'function') return !!c.isNativePlatform();
  return !!(c.platform && c.platform !== 'web');
};
const currentAppVersion = () => isNativeApp() ? APP_VERSION.apk : APP_VERSION.web;
function updatePrefs() {
  try {
    const p = JSON.parse(localStorage.getItem(UPDATE_PREFS_KEY) || 'null');
    if (p && typeof p === 'object') return {auto: p.auto !== false,
      lastCheck: Number(p.lastCheck) || 0, lastAvailable: Number(p.lastAvailable) || 0,
      dismissed: Number(p.dismissed) || 0,
      snoozedVersion: Number(p.snoozedVersion) || 0, snoozedUntil: Number(p.snoozedUntil) || 0};
  } catch {}
  return {auto: true, lastCheck: 0, lastAvailable: 0, dismissed: 0, snoozedVersion: 0, snoozedUntil: 0};
}
function saveUpdatePrefs(p) { try { localStorage.setItem(UPDATE_PREFS_KEY, JSON.stringify(p)); } catch {} }
function parseUpdateManifest(m) {
  if (!m || typeof m !== 'object') return null;
  const web = Math.floor(Number(m.webVersion)), apk = Math.floor(Number(m.apkVersion));
  if (!(web > 0) || !(apk > 0)) return null;
  /* رابط التنزيل غير إلا تنشر بالصح تحت الموقع الرسمي؛ الخاوي يعني
     النسخة الجديدة موجودة ولكن ما كاينش تنزيل مباشر بعد (الملف الثنائي
     ما كيتنشرش مع ملفات الموقع) — ما نصيفطو حتى واحد لصفحة 404. */
  const apkUrl = (typeof m.apkUrl === 'string' && m.apkUrl.startsWith(UPDATE_BASE)
    && (m.apkUrl.endsWith('.apk') || m.apkUrl === UPDATE_BASE + 'download/')) ? m.apkUrl : '';
  return {webVersion: web, apkVersion: apk, apkUrl,
    apkUrlRaw: typeof m.apkUrl === 'string' ? m.apkUrl : '',
    sig: typeof m.sig === 'string' ? m.sig.slice(0, 200) : '',
    sig2: typeof m.sig2 === 'string' ? m.sig2.slice(0, 200) : '',
    apkSha256: (typeof m.apkSha256 === 'string' && /^[0-9a-f]{64}$/i.test(m.apkSha256.trim()))
      ? m.apkSha256.trim().toLowerCase() : '',
    /* النص الكامل كيبقى للتحقق من التوقيع، والعرض بوحدو اللي كيتقطع */
    notesFull: typeof m.notes === 'string' ? m.notes : '',
    notes: typeof m.notes === 'string' ? m.notes.slice(0, 300) : ''};
}
const manifestLatest = (m, native) => native ? m.apkVersion : m.webVersion;
/* SOLID — مسؤولية وحدة: دوال نقية صغيرة كتتعاود بلا ما تتبدل النتيجة */
const lockRemainingSec = (until, now = Date.now()) => Math.max(0, Math.ceil(((until || 0) - now) / 1000));
const lockMessage = (sec) => sec > 0 ? `محاولات كثيرة غلط — تسنّى ${sec} ثانية وعاود المحاولة` : '';
const activeRecords = (list) => (list || []).filter(r => !r.deleted && !r.deletedAt);
const recordById = (list, id) => (list || []).find(r => r.id === id);
const waUrl = (number, text) => 'https://wa.me/' + String(number || '').replace(/[^0-9]/g,'') + '?text=' + encodeURIComponent(text);
/* التحقق ECDSA في بلاصة وحدة (DIP): التفعيل والتحديث كيستعملو نفس الواجهة */
async function verifyEcdsa(publicKeyB64u, signature, data) {
  if (!crypto?.subtle) return false;
  try {
    const key = await crypto.subtle.importKey('raw', activationBytesFromB64u(publicKeyB64u),
      {name:'ECDSA', namedCurve:'P-256'}, false, ['verify']);
    return await crypto.subtle.verify({name:'ECDSA', hash:'SHA-256'}, key, signature, data);
  } catch { return false; }
}
const UPDATE_PUBLIC_KEY_B64 = 'BJ6nasQsBmjDl1yEpn1cqkMNFTWxfR6aZ2tPF5IQlz-shWo1ju5b2ndzdKOZ31Zu-gd1KBcYNeZPuBugR6eegGk';
const updateManifestCanonical = (m) => 'hanouti-update-v1|' + m.webVersion + '|' + m.apkVersion + '|' + (m.apkUrlRaw || '') + '|' + (m.notes || '');
/* v2 كيوقّع النص الكامل ديال notes وبصمة APK. sig ديال v1 كيبقى باش
   النسخ القديمة تقدر تقرا المانيفست، وv95 كيتحقق من v2 إلا كان. */
const updateManifestCanonicalV2 = (m) => 'hanouti-update-v2|' + m.webVersion + '|' + m.apkVersion + '|' +
  (m.apkUrlRaw || '') + '|' + (m.apkSha256 || '') + '|' + (m.notesFull ?? m.notes ?? '');
async function verifyUpdateManifest(m) {
  const raw = m && (m.sig2 || m.sig);
  if (!m || typeof raw !== 'string' || !raw) return false;
  let sig; try { sig = activationBytesFromB64u(raw); } catch { return false; }
  if (sig.length !== 64) return false;
  const canonical = m.sig2 ? updateManifestCanonicalV2(m) : updateManifestCanonical(m);
  return verifyEcdsa(UPDATE_PUBLIC_KEY_B64, sig, new TextEncoder().encode(canonical));
}
let updateState = {status: 'idle', latest: null, manifest: null, checking: false};
function syncUpdateStateFromPrefs() {
  const p = updatePrefs();
  if (updateState.status === 'idle' && p.lastAvailable > currentAppVersion()) {
    updateState = {...updateState, status: 'available', latest: p.lastAvailable};
  }
  return p;
}
async function checkForUpdate(manual = false) {
  if (updateState.checking) return updateState;
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    updateState = {...updateState, status: 'offline'};
    if (manual && UI.route === 'update') render();
    return updateState;
  }
  updateState = {...updateState, checking: true, status: 'checking'};
  if (manual && UI.route === 'update') render();
  try {
    const res = await fetch(UPDATE_MANIFEST_URL, {cache: 'no-store'});
    if (!res || !res.ok) throw new Error('http ' + (res && res.status));
    const manifest = parseUpdateManifest(await res.json());
    if (!manifest) throw new Error('bad manifest');
    /* تحديث بلا توقيع صحيح كيترفض: version.json موقّع بمفتاح تحديث
       خاص (ماشي مفتاح التفعيل اللي عند حمزة في التيليفون) */
    if (!(await verifyUpdateManifest(manifest))) throw new Error('bad manifest signature');
    const latest = manifestLatest(manifest, isNativeApp());
    const newer = latest > currentAppVersion();
    const p = updatePrefs();
    p.lastCheck = Date.now();
    p.lastAvailable = newer ? latest : 0;
    saveUpdatePrefs(p);
    updateState = {status: newer ? 'available' : 'uptodate', latest, manifest, checking: false};
    if (newer && !manual) showUpdateBanner(latest);
  } catch {
    updateState = {...updateState, checking: false,
      status: (typeof navigator !== 'undefined' && navigator.onLine === false) ? 'offline' : 'error'};
  }
  if (UI.route === 'update' || UI.route === 'more' || UI.route === 'home') render();
  return updateState;
}
function maybeAutoUpdateCheck() {
  const p = syncUpdateStateFromPrefs();
  if (!p.auto) return;
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return;
  if (Date.now() - p.lastCheck < UPDATE_AUTO_THROTTLE) return;
  checkForUpdate(false);
}
function hideUpdateBanner() { const b = $('#updateBanner'); if (b) b.remove(); }
/* إشعار التحديث كارط في الرئيسية فوق «مبيعات اليوم» بنفس شكل كارط
   النسخة الاحتياطية، ماشي شريط عائم. كيبان غير ملي كاينة نسخة جديدة،
   وإلا أجّلو المول كيرجع بعد 3 أيام، وملي يحدّث كيمشي حتى يجي جديد. */
const UPDATE_REMIND_MS = 3 * DAY;
function updateCardLatest(now = Date.now()) {
  const p = updatePrefs();
  const latest = Math.max(p.lastAvailable || 0,
    updateState.status === 'available' ? (updateState.latest || 0) : 0);
  if (!(latest > currentAppVersion())) return 0;
  if (p.snoozedVersion === latest && now < p.snoozedUntil) return 0;
  return latest;
}
function snoozeUpdateCard(latest, now = Date.now()) {
  const p = updatePrefs();
  p.dismissed = latest; p.snoozedVersion = latest;
  p.snoozedUntil = now + UPDATE_REMIND_MS;
  saveUpdatePrefs(p);
}
function updateCardHtml() {
  const latest = updateCardLatest();
  if (!latest) return '';
  return `<div class="card backup-reminder update-reminder">
      <div class="backup-reminder-head"><span class="mic">${icon('refresh')}</span>
        <b>${t('كاينة نسخة جديدة من حانوتي')}</b></div>
      <p class="muted small" style="line-height:1.8;margin:8px 0 12px">${t('النسخة')} <span class="num">${versionLabel(latest)}</span> — ${t('ضغط باش تحدّث')}، ${t('والمعلومات ديالك غادي تبقى كيفما هي')}</p>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
        <button class="btn btn-primary" id="updateNowBtn">${icon('download')} ${t('حدّث دابا')}</button>
        <button class="btn btn-ghost" id="updateSnoozeBtn">${icon('clock')} ${t('ذكّرني بعد 3 أيام')}</button>
      </div>
    </div>`;
}
function showUpdateBanner(latest) {
  /* الكارط في الرئيسية هو الإشعار؛ هنا غير كنعاودو الرسم إلا كنا فيها. */
  hideUpdateBanner();
  if (typeof UI !== 'undefined' && UI.route === 'home' && updateCardLatest()) render();
}
async function applyUpdate() {
  if (isNativeApp()) {
    const mf = updateState.manifest;
    const url = mf && mf.apkUrl;
    if (!url) {
      toast('النسخة الجديدة موجودة، ولكن رابط التنزيل المباشر ما زال ما تنشرش — تواصل معنا باش توصلك النسخة الجديدة', 'error');
      return;
    }
    /* بصمة APK الموقّعة في المانيفست خاصها تطابق اللي في صفحة التنزيل
       (ولا الملف نفسو إلا كان رابط .apk نيشان) قبل ما نعطيو الرابط للمثبّت */
    if (mf.apkSha256) {
      try {
        if (url.endsWith('.apk')) {
          const buf = await (await fetch(url, {cache:'no-store'})).arrayBuffer();
          const dig = await crypto.subtle.digest('SHA-256', buf);
          const hex = [...new Uint8Array(dig)].map(b=>b.toString(16).padStart(2,'0')).join('');
          if (hex !== mf.apkSha256) throw new Error('apk hash mismatch');
        } else {
          const page = await (await fetch(url, {cache:'no-store'})).text();
          if (!page.toLowerCase().includes(mf.apkSha256)) throw new Error('apk hash mismatch');
        }
      } catch {
        toast('ما قدرناش نتحققو من بصمة النسخة الجديدة — ما تنزّلهاش دابا وعاود المحاولة من بعد', 'error');
        return;
      }
    }
    const opened = window.open(url, '_system');
    if (!opened) location.href = url;
    return;
  }
  const reload = () => location.reload();
  if (navigator.serviceWorker && navigator.serviceWorker.getRegistration) {
    navigator.serviceWorker.getRegistration()
      .then(r => r && r.update()).catch(() => {}).finally(reload);
  } else reload();
}
function viewUpdate(el) {
  const p = syncUpdateStateFromPrefs();
  const cur = currentAppVersion();
  const st = updateState;
  const statusHtml = st.status === 'checking'
    ? `<span class="badge teal">${icon('refresh')} كنقلّبو على تحديث…</span>`
    : st.status === 'available'
    ? `<span class="badge amber">${icon('sparkle')} ${t('كاينة نسخة جديدة')}: <span class="num">${versionLabel(st.latest)}</span></span>`
    : st.status === 'uptodate'
    ? `<span class="badge green">${icon('check')} راك في آخر نسخة</span>`
    : st.status === 'offline'
    ? `<span class="badge grey">${icon('alert')} ما كاينش أنترنت دابا — عاود المحاولة ملي يرجع</span>`
    : st.status === 'error'
    ? `<span class="badge red">${icon('alert')} ما قدرناش نقلّبو على التحديث دابا — عاود المحاولة من بعد</span>`
    : '';
  el.innerHTML = `
    <div class="page-head"><div><div class="page-title">تحديث التطبيق</div>
      <div class="page-sub">${t('النسخة الحالية')} <span class="num">${versionLabel(cur)}</span></div></div></div>
    <div class="card update-card">
      <div class="update-version"><span class="uv-ic">${icon('refresh')}</span>
        <div><div class="uv-num num">${versionLabel(cur)}</div>
        <div class="tiny">النسخة الحالية</div></div>
        <span class="uv-status">${statusHtml}</span></div>
      ${st.status === 'available' ? `
      <button class="btn btn-amber btn-block" id="updApply">${icon('download')}
        ${isNativeApp() ? 'نزّل النسخة الجديدة' : 'حدّث دابا'}</button>
      <div class="hint" style="margin-top:10px">${isNativeApp()
        ? (st.manifest && !st.manifest.apkUrl
          ? 'النسخة الجديدة موجودة، ولكن رابط التنزيل المباشر ما زال ما تنشرش — تواصل معنا باش توصلك النسخة الجديدة'
          : 'أندرويد غادي يطلب منك تأكد التثبيت، والمعلومات ديالك غادي تبقى كيفما هي')
        : 'التحديث غادي يعاود يفتح التطبيق بالنسخة الجديدة، والمعلومات ديالك غادي تبقى كيفما هي'}</div>` : ''}
      <button class="btn ${st.status === 'available' ? 'btn-ghost' : 'btn-primary'} btn-block"
        id="updCheck" ${st.checking ? 'disabled' : ''} style="margin-top:12px">${icon('search')}
        ${st.checking ? 'كنقلّبو على تحديث…' : 'قلّب على تحديث دابا'}</button>
      <div class="tiny" style="margin-top:12px">${t('آخر مرة قلبنا')}:
        ${p.lastCheck ? `${fmtDate(p.lastCheck)} · ${fmtTime(p.lastCheck)}` : t('ما قلبنا حتى مرة بعد')}</div>
    </div>
    <div class="card">
      <div class="toggle-row">
        <div class="row-main"><b>التحديث التلقائي</b>
          <div class="tiny">ملي تكون نسخة جديدة غادي نعلموك هنا</div></div>
        <label class="switch"><input type="checkbox" id="updAuto" ${p.auto ? 'checked' : ''}
          aria-label="التحديث التلقائي"><span class="track"></span></label>
      </div>
    </div>
    <div class="info-box" style="margin-top:16px">${icon('shield')}
      <span>الفحص كيجيب غير رقم آخر نسخة من الموقع الرسمي — معلومات الحانوت والزبناء ما كتخرجش من تلفونك.</span></div>`;
  $('#updCheck', el).onclick = () => checkForUpdate(true);
  const applyBtn = $('#updApply', el);
  if (applyBtn) applyBtn.onclick = applyUpdate;
  $('#updAuto', el).onchange = (e) => {
    const prefs = updatePrefs(); prefs.auto = !!e.target.checked; saveUpdatePrefs(prefs);
    toast(prefs.auto ? 'التحديث التلقائي خدام' : 'التحديث التلقائي واقف');
  };
}
applyLang();



/* ---------- شنو كتبيع؟ أنواع المحلات واقتراحات الأصناف ----------
   الأصناف ماشي ثابتة في الكود: كل حانوت عندو لائحتو الخاصة
   (settings.categories) كتبدا خاوية، والمول كيزيد ويمسح كيفما بغى.
   اللي هنا غير اقتراحات على حساب نوع المحل، كتتعرض في فورم المنتوج
   والمول يختار منها اللي بغى — ما كتدخلش للائحتو حتى يختارها. */
const SHOP_TYPES = [
  {id:'general', icon:'store', desc:'كلشي في بلاصة وحدة', tint:'teal', label:'حانوت عام (شامل)', suggest:['مواد غذائية','مشروبات','نظافة','إلكترونيات','دروگري','ملابس','تجميل وعطور','أواني منزلية','مكتبة ووراقة','قطع غيار','خضر وفواكه','صيدلية وبارافارماسي','أخرى'], units:['قطعة','كيلو','لتر','علبة','كرتونة','كيس','حبة','زوج','متر','رول']},
  {id:'grocery', icon:'basket', desc:'مواد غذائية ومشروبات', tint:'green', label:'مواد غذائية', suggest:['مواد غذائية','ألبان','مشروبات','حلويات','خبز وحلويات','خضر وفواكه','لحوم','مجمدات','نظافة','أخرى'], units:['قطعة','كيلو','لتر','علبة','بلاطو','كرتونة','كيس','قارورة','حبة','غرام']},
  {id:'produce', icon:'carrot', desc:'خضر وفواكه طازجة', tint:'orange', label:'خضر وفواكه', suggest:['خضر','فواكه','أعشاب وتوابل','تمور ومكسرات','بيض','أخرى'], units:['كيلو','غرام','حبة','ربطة','صندوق','كيس','قطعة']},
  {id:'droguerie', icon:'paint', desc:'صباغة ومواد البناء', tint:'amber', label:'دروگري (صباغة ومواد البناء)', suggest:['صباغة','مواد البناء','كهرباء','سباكة (بلومبري)','حديد وأدوات','خشب','زجاج وألمنيوم','نظافة','أخرى'], units:['قطعة','لتر','كيلو','متر','رول','علبة','كيس','حبة']},
  {id:'electronics', icon:'phoneDev', desc:'هواتف وأجهزة وإكسسوارات', tint:'blue', label:'إلكترونيات وهواتف', suggest:['هواتف','إكسسوارات الهاتف','حواسيب','تلفزات','أجهزة منزلية كهربائية','صوتيات','كابلات وشواحن','قطع غيار إلكترونية','أخرى'], units:['قطعة','علبة','طقم','كرتونة']},
  {id:'clothing', icon:'shirt', desc:'ملابس وأحذية وحقائب', tint:'rose', label:'ملابس وأحذية', suggest:['ملابس رجالية','ملابس نسائية','ملابس أطفال','أحذية','حقائب','إكسسوارات','ملابس تقليدية','أخرى'], units:['قطعة','زوج','طقم','كرتونة']},
  {id:'beauty', icon:'sparkleBottle', desc:'عطور وعناية وماكياج', tint:'pink', label:'تجميل وعطور', suggest:['عطور','ماكياج','عناية بالبشرة','عناية بالشعر','نظافة شخصية','إكسسوارات تجميل','أخرى'], units:['قطعة','علبة','قارورة','طقم']},
  {id:'pharmacy', icon:'cross', desc:'أدوية وعناية صحية', tint:'mint', label:'صيدلية وبارافارماسي', suggest:['أدوية','مستلزمات طبية','عناية','تجميل','حفاظات','فيتامينات ومكملات','أخرى'], units:['علبة','قطعة','قارورة','شريط','كيس']},
  {id:'household', icon:'sofa', desc:'أواني وأثاث وديكور', tint:'sand', label:'أواني منزلية وأثاث', suggest:['أواني المطبخ','أثاث','ديكور','أغطية ومفروشات','إضاءة','تنظيم وتخزين','أخرى'], units:['قطعة','طقم','علبة','كرتونة']},
  {id:'stationery', icon:'book', desc:'كتب ولوازم مدرسية ومكتب', tint:'violet', label:'مكتبة ووراقة', suggest:['دفاتر وورق','أقلام','كتب','لوازم مدرسية','لوازم مكتب','طباعة ونسخ','هدايا','أخرى'], units:['قطعة','علبة','رول','طقم','كرتونة','حبة']},
  {id:'auto', icon:'wrench', desc:'قطع غيار وزيوت وإطارات', tint:'slate', label:'قطع غيار سيارات', suggest:['قطع محرك','فرامل','إطارات وبطاريات','زيوت وسوائل','كهرباء سيارات','إكسسوارات سيارات','أخرى'], units:['قطعة','طقم','لتر','علبة','زوج']},
  {id:'agriculture', icon:'leaf', desc:'بذور وأسمدة وأعلاف', tint:'lime', label:'فلاحة', suggest:['بذور','أسمدة','مبيدات','أعلاف','أدوات فلاحية','سقي','أخرى'], units:['كيلو','كيس','لتر','قطعة','غرام','علبة']},
  {id:'toys', icon:'toy', desc:'ألعاب ولوازم الأطفال', tint:'coral', label:'ألعاب وأطفال', suggest:['ألعاب','ألعاب تعليمية','لوازم أطفال','دراجات','أخرى'], units:['قطعة','علبة','طقم','زوج']},
  {id:'other', icon:'dots', desc:'نوع آخر ما كاينش في القائمة', tint:'grey', label:'أخرى', suggest:['أخرى'], units:['قطعة','كيلو','لتر','علبة','كيس','حبة','زوج','متر']},
];
const shopTypeById = (id) => SHOP_TYPES.find(t => t.id === id) || SHOP_TYPES[0];
const suggestedCategories = () => shopTypeById(typeof S !== 'undefined' && S && S.settings ? S.settings.shopType : 'general').suggest || [];
/* لائحة أصناف هاد الحانوت بوحدو — كتبدا خاوية عند حانوت جديد */
const shopCategories = () => (typeof S !== 'undefined' && S && S.settings && Array.isArray(S.settings.categories))
  ? S.settings.categories : [];
function addShopCategory(name) {
  const v = String(name || '').trim().slice(0, 60);
  if (!v || typeof S === 'undefined' || !S) return v;
  if (!Array.isArray(S.settings.categories)) S.settings.categories = [];
  if (!S.settings.categories.includes(v)) S.settings.categories.push(v);
  return v;
}
function removeShopCategory(name) {
  if (typeof S === 'undefined' || !S || !Array.isArray(S.settings.categories)) return;
  S.settings.categories = S.settings.categories.filter(c => c !== name);
}
const shopUnits = () => shopTypeById(typeof S !== 'undefined' && S && S.settings ? S.settings.shopType : 'general').units || ['قطعة'];
const shopTypeTrigger = (id, selected) => { const t = shopTypeById(selected); return `
  <button type="button" class="type-trigger" id="${id}" data-value="${t.id}" aria-haspopup="dialog">
    <span class="type-ic tint-${t.tint}">${icon(t.icon)}</span>
    <span class="type-trigger-main"><span class="type-trigger-name">${esc(t.label)}</span>
    <span class="type-trigger-desc">${esc(t.desc)}</span></span>
    <span class="type-trigger-chev">${icon('chevDown')}</span>
  </button>`; };
function openShopTypePicker(current, onPick) {
  const wrap = document.createElement('div');
  wrap.className = 'type-picker-backdrop';
  wrap.innerHTML = `<div class="type-picker" role="dialog" aria-modal="true" aria-label="شنو كتبيع؟">
    <div class="sheet-grip"></div>
    <div class="type-picker-head"><div><div class="sheet-title">شنو كتبيع؟</div>
      <div class="type-picker-sub">اختار نوع المحل — الأصناف والوحدات غادي يتبدلو على حسابو</div></div>
      <button class="sheet-close" data-close aria-label="سد">${icon('x')}</button></div>
    <div class="search-bar type-search">${icon('search')}
      <input id="typeSearch" placeholder="قلّب على نوع المحل…" autocomplete="off"></div>
    <div class="type-grid" id="typeGrid"></div>
    <div class="type-empty" id="typeEmpty" hidden>ما لقينا حتى نوع بهاد الاسم — جرّب كلمة أخرى ولا اختار «أخرى».</div>
  </div>`;
  document.body.appendChild(wrap);
  document.body.style.overflow = 'hidden';
  const grid = $('#typeGrid', wrap);
  const draw = (q='') => {
    const nq = norm(q);
    const list = SHOP_TYPES.filter(t => !nq || norm(t.label + ' ' + t.desc + ' ' + (t.suggest || []).join(' ')).includes(nq));
    grid.innerHTML = list.map((t,i) => `
      <button type="button" class="type-card ${t.id===current?'selected':''}" data-type="${t.id}"
        style="animation-delay:${Math.min(i*28,280)}ms" aria-pressed="${t.id===current}">
        ${t.id===current ? `<span class="type-check">${icon('check')}</span>` : ''}
        <span class="type-ic tint-${t.tint}">${icon(t.icon)}</span>
        <span class="type-card-name">${esc(t.label)}</span>
        <span class="type-card-desc">${esc(t.desc)}</span>
      </button>`).join('');
    $('#typeEmpty', wrap).hidden = list.length > 0;
    $$('[data-type]', grid).forEach(b => b.onclick = () => { close(); onPick(b.dataset.type); });
  };
  const close = () => { wrap.remove(); if (!$('#sheetRoot').innerHTML) document.body.style.overflow=''; document.removeEventListener('keydown', onKey); };
  const onKey = (e) => { if (e.key === 'Escape') close(); };
  document.addEventListener('keydown', onKey);
  wrap.addEventListener('click', e => { if (e.target === wrap || e.target.closest('[data-close]')) close(); });
  $('#typeSearch', wrap).oninput = (e) => draw(e.target.value);
  draw();
  const sel = $('.type-card.selected', grid); if (sel) sel.scrollIntoView({block:'center'});
}
function bindShopTypeTrigger(root, id) {
  const btn = $('#'+id, root); if (!btn) return;
  btn.onclick = () => openShopTypePicker(btn.dataset.value, (picked) => {
    btn.dataset.value = picked;
    const t = shopTypeById(picked);
    btn.innerHTML = `<span class="type-ic tint-${t.tint}">${icon(t.icon)}</span>
      <span class="type-trigger-main"><span class="type-trigger-name">${esc(t.label)}</span>
      <span class="type-trigger-desc">${esc(t.desc)}</span></span>
      <span class="type-trigger-chev">${icon('chevDown')}</span>`;
    btn.classList.remove('picked'); void btn.offsetWidth; btn.classList.add('picked');
  });
}

/* ---------- قاعدة البيانات: IndexedDB مع بديل localStorage ----------
   القراءة والكتابة موحّدة: إلا طاحت كتابة IndexedDB كنحطو القيمة في
   مفتاح بديل مميّز (hanouti-fallback:) وكنقراوه هو الأول ملي كاين،
   حيت هو آخر ما تكتب. ملي كتنجح كتابة IndexedDB كنمسحو البديل.
   المفتاح القديم hanouti: كيبقى غير لوضع localStorage الكامل
   (ملي IndexedDB ما كايناش أصلاً)، وما كنقراوهش فوق IndexedDB خدامة
   باش نسخة قديمة ما تغلبش على بيانات أحدث. */
const DB = {
  _db: null, _useLS: false, _getError: false,
  _lsKey(key) { return 'hanouti:' + key; },
  _fbKey(key) { return 'hanouti-fallback:' + key; },
  /* undefined = ما كاين والو/ما تقراش، باش نفرّقو على قيمة null محفوظة */
  _readLS(k) {
    try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : undefined; }
    catch { return undefined; }
  },
  open() {
    return new Promise((resolve) => {
      if (!('indexedDB' in window)) { this._useLS = true; return resolve(); }
      const req = indexedDB.open('hanouti-db', 1);
      req.onupgradeneeded = () => req.result.createObjectStore('kv');
      req.onsuccess = () => { this._db = req.result; resolve(); };
      req.onerror = () => { this._useLS = true; resolve(); };
      setTimeout(() => { if (!this._db && !this._useLS) { this._useLS = true; resolve(); } }, 2500);
    });
  },
  get(key) {
    /* _getError كيفرّق بين «ما كاين والو» و«القراءة طاحت»:
       الثانية ما خاصهاش تولّي ديمو وتمسح الحانوت */
    this._getError = false;
    if (this._useLS || !this._db) {
      /* البديل أولاً حتى هنا: يمكن تكون آخر كتابة طاحت من IndexedDB
         قبل ما يتبدل الوضع، وهي الأحدث */
      const fb = this._readLS(this._fbKey(key));
      if (fb !== undefined) return Promise.resolve(fb);
      try { const v = localStorage.getItem(this._lsKey(key)); return Promise.resolve(v ? JSON.parse(v) : null); }
      catch { this._getError = true; return Promise.resolve(null); }
    }
    /* كاين بديل؟ هو آخر كتابة، كيسبق IndexedDB */
    const fb = this._readLS(this._fbKey(key));
    if (fb !== undefined) return Promise.resolve(fb);
    return new Promise((resolve) => {
      let settled = false;
      const done = (v, err) => { if (settled) return; settled = true; this._getError = !!err; resolve(v); };
      const fail = () => {
        /* قراءة IndexedDB طاحت: جرّب البديل قبل ما نعلنو الخطأ */
        const fb2 = this._readLS(this._fbKey(key));
        if (fb2 !== undefined) done(fb2, false);
        else done(null, true);
      };
      try {
        const tx = this._db.transaction('kv', 'readonly');
        const req = tx.objectStore('kv').get(key);
        req.onsuccess = () => done(req.result ?? null, false);
        req.onerror = fail;
        tx.onerror = fail;
        tx.onabort = fail;
      } catch { fail(); }
    });
  },
  set(key, val) {
    if (this._useLS || !this._db) {
      try {
        localStorage.setItem(this._lsKey(key), JSON.stringify(val));
        try { localStorage.removeItem(this._fbKey(key)); } catch {}
        return Promise.resolve(true);
      }
      catch(e) { console.warn(e); return Promise.resolve(false); }
    }
    return new Promise((resolve) => {
      let settled = false;
      const done = (v) => { if (!settled) { settled = true; resolve(v); } };
      const fail = () => {
        try { localStorage.setItem(this._fbKey(key), JSON.stringify(val)); done(true); }
        catch { done(false); }
      };
      try {
        const tx = this._db.transaction('kv', 'readwrite');
        tx.objectStore('kv').put(val, key);
        tx.oncomplete = () => {
          try { localStorage.removeItem(this._fbKey(key)); } catch {}
          done(true);
        };
        tx.onerror = fail;
        tx.onabort = fail;
      } catch { fail(); }
    });
  }
};

/* ---------- الحالة ---------- */
let S = null; // state
const deviceId = () => S.meta.deviceId;
const stamp = (o) => { const now = Date.now(); o.updatedAt = now; o.deviceId = deviceId(); return o; };
const newRec = (o) => stamp(Object.assign({id: uid(), createdAt: Date.now()}, o));
/* ترتيب زمني: الأحدث لفوق. التاريخ بوحدو ما كافيّش — عمليات نفس النهار
   (المشتريات بتاريخ من خانة التاريخ = منتصف الليل) كتتفصل بوقت الإنشاء. */
const recOf = (x) => x.s || x.pu || x.a || x.p || x.r || x.e || x.sp || x;
const byNewest = (a, b) => {
  const ra = recOf(a), rb = recOf(b);
  return (b.date - a.date)
    || ((rb.createdAt || 0) - (ra.createdAt || 0))
    || ((rb.updatedAt || 0) - (ra.updatedAt || 0))
    || String(rb.id || '').localeCompare(String(ra.id || ''));
};
let saveTimer = null, lastSnapshotAt = 0, saveWarned = false;
/* Snapshot نهاري محلي في IndexedDB: آخر 7 أيام، والرجوع لأي واحد من الإعدادات.
   هادا ماشي نسخ خارج التيليفون — إلا ضاع التيليفون، الملف المشفّر هو الحل. */
const DAILY_SNAPSHOTS_KEY = 'daily-snapshots';
const PHOTO_STORE_KEY = 'photo-store';
const MAX_DAILY_SNAPSHOTS = 7;
/* التصاور كتتحفظ مرة وحدة في photo-store بمفتاح من محتواها،
   والنسخ كتشير ليها بـphotoRef — بلا ما تتكرر في كل نسخة.
   والأسرار (PIN، كلمة سر الحساب، الجلسة) ما كتدخلش للنسخ أصلاً. */
function photoKey(photo) {
  let h = 0x811c9dc5;
  for (let i = 0; i < photo.length; i++) { h ^= photo.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
  return 'ph-' + h.toString(36) + '-' + photo.length;
}
function snapshotCopy(state) {
  const copy = JSON.parse(JSON.stringify(state));
  const photos = {};
  if (copy.settings) {
    copy.settings.pinHash = null; copy.settings.pinSalt = null;
    copy.settings.pinFails = 0; copy.settings.pinLockedUntil = 0;
    copy.settings.accountPassHash = null; copy.settings.accountPassSalt = null;
    copy.settings.recoveryHash = null; copy.settings.recoverySalt = null;
    copy.settings.recoveryFails = 0; copy.settings.recoveryLockedUntil = 0;
    copy.settings.authFails = 0; copy.settings.authLockedUntil = 0;
    copy.settings.recoveryAckPending = false;
    copy.settings.authSession = null;
  }
  /* كود التفعيل ما كيتكررش في النسخ: بلاصتو الحالة + سجل أمان الجهاز */
  if (copy.meta?.activation) delete copy.meta.activation.code;
  for (const p of (copy.products || [])) {
    if (p && p.photo) { const k = photoKey(p.photo); photos[k] = p.photo; p.photo = null; p.photoRef = k; }
  }
  return {state: copy, photos};
}
function collectPhotoRefs(state, into = new Set()) {
  for (const p of (state?.products || [])) if (p?.photoRef) into.add(p.photoRef);
  return into;
}
function rehydratePhotos(state, store) {
  for (const p of (state?.products || [])) {
    if (!p) continue;
    if (!p.photo && p.photoRef) p.photo = (store && store[p.photoRef]) || null;
    delete p.photoRef;
  }
  return state;
}
/* الحالة المحفوظة في الجهاز بلا تصاور: photoRef بلاصة dataURL،
   والتصاور في photo-store. إلا فشل حفظ التصاور كنرجعو للشكل
   القديم كامل (التصاور داخل state) — ما كتضيع حتى تصويرة */
function stateForStorage(state) {
  const copy = JSON.parse(JSON.stringify(state));
  const photos = {};
  for (const pr of (copy.products || [])) {
    if (pr && pr.photo) { const k = photoKey(pr.photo); photos[k] = pr.photo; pr.photo = null; pr.photoRef = k; }
  }
  return {state: copy, photos};
}
let photoMigrationPending = false;
async function persistState() {
  const {state: stored, photos} = stateForStorage(S);
  if (Object.keys(photos).length) {
    const rawStore = await DB.get(PHOTO_STORE_KEY);
    const store = (rawStore && typeof rawStore === 'object') ? rawStore : {};
    Object.assign(store, photos);
    if (!(await DB.set(PHOTO_STORE_KEY, store))) {
      /* rollback: الشكل القديم كامل بلا ما نمسحو حتى تصويرة */
      return DB.set('state', S);
    }
  }
  const ok = await DB.set('state', stored);
  if (ok !== false && photoMigrationPending) {
    photoMigrationPending = false;
    S.meta.photoStoreMigrated = true;
    appendAudit('ترحيل التصاور', 'التصاور ولات في photo-store والحالة فيها غير مراجع');
    const again = stateForStorage(S);
    await DB.set('state', again.state);
    persistDeviceSecurity();
  }
  return ok;
}
/* الرجوع لنسخة قديمة ما كيرجعش الـPIN ولا الحساب ديال داك النهار:
   أمان هاد الجهاز كيبقى كيفما هو دابا، كيفما كيدير importBackup */
function preserveDeviceSettings(restored, current) {
  if (!restored || !current) return restored;
  const cs = current.settings || {}, rs = restored.settings;
  /* إعدادات وأمان هاد الجهاز ما كيتبدلوش بملف جاي من برا:
     PIN (مع عدّاد المحاولات والقفل المؤقت)، الحساب والجلسة، إخفاء الربح،
     الخطة، واسم الحانوت إلا كان الجهاز مهيّأ أصلاً (جهاز جديد كياخد اسم النسخة) */
  rs.pinHash = cs.pinHash ?? null; rs.pinSalt = cs.pinSalt ?? null;
  rs.pinFails = cs.pinFails || 0; rs.pinLockedUntil = cs.pinLockedUntil || 0;
  rs.accountEmail = cs.accountEmail || ''; rs.accountPhone = cs.accountPhone || '';
  rs.accountPassHash = cs.accountPassHash ?? null; rs.accountPassSalt = cs.accountPassSalt ?? null;
  rs.recoveryHash = cs.recoveryHash ?? null; rs.recoverySalt = cs.recoverySalt ?? null;
  rs.recoveryFails = cs.recoveryFails || 0; rs.recoveryLockedUntil = cs.recoveryLockedUntil || 0;
  rs.authFails = cs.authFails || 0; rs.authLockedUntil = cs.authLockedUntil || 0;
  rs.recoveryAckPending = !!cs.recoveryAckPending;
  rs.authSession = cs.authSession ?? null; rs.lastBackupAt = cs.lastBackupAt ?? null;
  rs.hideProfit = cs.hideProfit ?? true;
  /* وضع الخدام وصلاحياتو ديال هاد الجهاز: ملف مستورد ما يخرجش منو ولا يوسّعها */
  rs.workerMode = !!cs.workerMode;
  rs.activeWorkerId = cs.activeWorkerId || null;
  rs.workerPerms = normalizeWorkerPerms(cs.workerPerms);
  rs.currency = cs.currency || rs.currency;
  rs.receiptPrintSize = cs.receiptPrintSize || rs.receiptPrintSize;
  rs.securityResetNeeded = !!cs.securityResetNeeded;
  if (current.meta?.onboarded || (cs.shopName && cs.shopName !== 'حانوتي')) {
    rs.shopName = cs.shopName || rs.shopName;
    rs.shopType = shopTypeById(cs.shopType).id;
    rs.ownerName = cs.ownerName || '';
  }
  /* لائحة الخدامة الحالية كتبقى عبر الاسترجاع: ملف جاي من برا ما
     يبدّلش الخدامة ولا كلمات سرهم ولا صلاحياتهم */
  if (Array.isArray(current.workers) && current.workers.length)
    restored.workers = JSON.parse(JSON.stringify(current.workers));
  if (restored.meta && current.meta) {
    restored.meta.deviceId = current.meta.deviceId;
    restored.meta.shopCreatedAt = Math.min(
      ...[restored.meta.shopCreatedAt, current.meta.shopCreatedAt].filter(v=>Number(v)>0)) || null;
    restored.meta.maxSeenAt = Math.max(restored.meta.maxSeenAt || 0, current.meta.maxSeenAt || 0);
    restored.meta.plan = current.meta.plan;
    restored.meta.planSince = current.meta.planSince;
    restored.meta.activation = current.meta.activation || null;
    /* بداية التجربة ديال هاد الجهاز (أول تشغيل فيه)، ماشي ديال
       الـbackup: تاجر كيسترجع نسخة قديمة في جهاز جديد ما كيلقاش
       التجربة سالات من أول نهار (v98) */
    restored.meta.firstRunAt = current.meta.firstRunAt || null;
    restored.meta.trialStartedAt = current.meta.trialStartedAt || current.meta.firstRunAt || null;
  }
  return restored;
}
/* مفاتيح خطرة في أي JSON جاي من برا (نسخة احتياطية، تخزين مبدّل):
   __proto__/constructor/prototype كيتمسحو من كل مستوى قبل أي دمج
   (Object.assign/spread)، باش ما يتلوّثش Object.prototype */
function stripDangerousKeys(value, seen = new Set()) {
  if (!value || typeof value !== 'object' || seen.has(value)) return value;
  seen.add(value);
  for (const k of Object.keys(value)) {
    if (k === '__proto__' || k === 'constructor' || k === 'prototype') {
      delete value[k]; continue;
    }
    stripDangerousKeys(value[k], seen);
  }
  return value;
}
/* سجل التفعيل المحفوظ: غير الحقول المعروفة وبصيغ صالحة — الكود بنفسو
   كيتحفظ باش يتعاود التحقق من توقيعو في كل تشغيل (انظر verifyStoredActivation) */
function sanitizeActivation(act) {
  if (!act || typeof act !== 'object' || Array.isArray(act)) return null;
  if (!['basic','pro','business'].includes(act.plan)) return null;
  const out = {plan: act.plan,
    expiryAt: Number.isFinite(Number(act.expiryAt)) ? Number(act.expiryAt) : 0,
    serial: typeof act.serial === 'string' ? act.serial.slice(0, 32) : ''};
  if (typeof act.code === 'string' && /^HNT[12]-[A-Z2-7-]+$/i.test(act.code.trim()) && act.code.trim().length <= 220)
    out.code = act.code.trim().toUpperCase().replace(/\s+/g, '');
  if (act.legacyNoCode === true) out.legacyNoCode = true;
  return out;
}
/* أمان الجهاز كيتخزن بوحدو برا الحالة والنسخ: إلا رجع التطبيق تلقائياً
   من نسخة مجرّدة من الأسرار، الـPIN والحساب والجلسة كيرجعو من هنا
   عوض ما يتمسحو ويبقى الحانوت مفتوح بلا تفسير */
const DEVICE_SECURITY_KEY = 'device-security';
function deviceSecurityOf(state) {
  const st = (state && state.settings) || {};
  return {
    pinHash: st.pinHash ?? null, pinSalt: st.pinSalt ?? null,
    pinFails: st.pinFails || 0, pinLockedUntil: st.pinLockedUntil || 0,
    accountEmail: st.accountEmail || '', accountPhone: st.accountPhone || '',
    accountPassHash: st.accountPassHash ?? null, accountPassSalt: st.accountPassSalt ?? null,
    recoveryHash: st.recoveryHash ?? null, recoverySalt: st.recoverySalt ?? null,
    recoveryFails: st.recoveryFails || 0, recoveryLockedUntil: st.recoveryLockedUntil || 0,
    authFails: st.authFails || 0, authLockedUntil: st.authLockedUntil || 0,
    recoveryAckPending: !!st.recoveryAckPending,
    authSession: st.authSession ?? null, lastBackupAt: st.lastBackupAt ?? null,
    deviceId: state?.meta?.deviceId || null, shopId: state?.meta?.shopId || null,
    plan: state?.meta?.plan || null, planSince: state?.meta?.planSince || null, activation: state?.meta?.activation || null, trialStartedAt: state?.meta?.trialStartedAt || null, firstRunAt: state?.meta?.firstRunAt || null,
    shopCreatedAt: state?.meta?.shopCreatedAt || null,
    maxSeenAt: Math.max(state?.meta?.maxSeenAt || 0, Date.now()),
    auditHead: (state?.auditLog?.length ? state.auditLog[state.auditLog.length-1].hash : null),
    auditKey: DEVICE_AUDIT_KEY || null
  };
}
function applyDeviceSecurity(state, sec) {
  if (!state || !sec || typeof sec !== 'object') return false;
  stripDangerousKeys(sec);
  const rs = state.settings;
  /* سجل device-security غير موثوق: إلا كان خاوي من PIN والحالة فيها
     PIN، كنخليو اللي في الحالة — حذف PIN كيدوز غير بكلمة السر */
  if (sec.pinHash) { rs.pinHash = sec.pinHash; rs.pinSalt = sec.pinSalt ?? null; }
  rs.pinFails = Math.max(rs.pinFails || 0, sec.pinFails || 0);
  rs.pinLockedUntil = Math.max(rs.pinLockedUntil || 0, sec.pinLockedUntil || 0);
  if (sec.accountEmail) rs.accountEmail = sec.accountEmail;
  if (sec.accountPhone) rs.accountPhone = sec.accountPhone;
  rs.accountPassHash = sec.accountPassHash ?? null; rs.accountPassSalt = sec.accountPassSalt ?? null;
  rs.recoveryHash = sec.recoveryHash ?? null; rs.recoverySalt = sec.recoverySalt ?? null;
  rs.recoveryFails = sec.recoveryFails || 0; rs.recoveryLockedUntil = sec.recoveryLockedUntil || 0;
  rs.authFails = sec.authFails || 0; rs.authLockedUntil = sec.authLockedUntil || 0;
  rs.recoveryAckPending = !!sec.recoveryAckPending;
  rs.authSession = sec.authSession ?? null;
  if (sec.lastBackupAt) rs.lastBackupAt = sec.lastBackupAt;
  if (sec.deviceId) state.meta.deviceId = sec.deviceId;
  if (typeof sec.shopId === 'string' && /^shop-[a-z0-9-]{6,40}$/.test(sec.shopId)) state.meta.shopId = sec.shopId;
  /* الخطة والتفعيل من سجل أمان الجهاز حتى هما: حالة مبدّلة يدوياً
     (state فيها business مزوّرة) ما كتغلبش على السجل المنفصل */
  if (['basic','pro','business'].includes(sec.plan)) {
    state.meta.plan = sec.plan;
    state.meta.planSince = sec.planSince || state.meta.planSince;
    state.meta.activation = sanitizeActivation(sec.activation);
  }
  /* تاريخ إنشاء الحانوت وأقصى وقت مشوف من سجل الجهاز: مسح state
     (المبيعات والسجل) ما كيرجعش التجربة، حيت الدليل باقي هنا */
  if (Number(sec.shopCreatedAt) > 0)
    state.meta.shopCreatedAt = Math.min(...[state.meta.shopCreatedAt, sec.shopCreatedAt].filter(v=>Number(v)>0));
  state.meta.maxSeenAt = Math.max(state.meta.maxSeenAt || 0, Number(sec.maxSeenAt) || 0);
  if (typeof sec.auditKey === 'string' && /^[0-9a-f]{32,128}$/.test(sec.auditKey)) DEVICE_AUDIT_KEY = sec.auditKey;
  if (typeof sec.auditHead === 'string' && sec.auditHead) ANCHORED_AUDIT_HEAD = sec.auditHead;
  if (Number(sec.firstRunAt) > 0)
    state.meta.firstRunAt = Math.min(...[state.meta.firstRunAt, sec.firstRunAt].filter(v=>Number(v)>0));
  state.meta.trialStartedAt = clampTrialStart(state,
    [sec.trialStartedAt, state.meta.trialStartedAt]);
  AUDIT_TAMPERED = !verifyAuditChain(state.auditLog, ANCHORED_AUDIT_HEAD);
  return !!(sec.pinHash || sec.accountPassHash || sec.authSession);
}
async function persistDeviceSecurity() {
  if (!S) return;
  try { await DB.set(DEVICE_SECURITY_KEY, deviceSecurityOf(S)); } catch {}
}
function addDailySnapshot(list, state, now = Date.now()) {
  const day = toDateInput(now);
  const arr = Array.isArray(list) ? list.filter(x => x && x.day && x.state) : [];
  if (arr.some(x => x.day === day)) return arr.slice(0, MAX_DAILY_SNAPSHOTS);
  arr.unshift({day, at: now, state: JSON.parse(JSON.stringify(state))});
  return arr.sort((a,b) => b.day.localeCompare(a.day)).slice(0, MAX_DAILY_SNAPSHOTS);
}
let dailySnapshotDayChecked = null;
async function ensureDailySnapshot() {
  if (!S) return;
  /* الديمو قبل ما يبدا التاجر ما كيتصوّرش: نسخة النهار خاصها تكون حانوتو هو */
  if (S.meta.seeded && !S.meta.onboarded) return;
  const today = toDateInput(Date.now());
  if (dailySnapshotDayChecked === today) return;
  dailySnapshotDayChecked = today;
  try {
    let list = await DB.get(DAILY_SNAPSHOTS_KEY);
    if (DB._getError) { dailySnapshotDayChecked = null; return; }
    list = Array.isArray(list) ? list.filter(x => x && x.day && x.state) : [];
    /* النسخ القديمة فيها تصاور وأسرار: كنحوّلوهم للشكل الجديد مرة وحدة */
    const photos = {};
    list = list.map(e => {
      const c = snapshotCopy(e.state); Object.assign(photos, c.photos);
      return {day: e.day, at: e.at, state: c.state};
    });
    if (!list.some(e => e.day === today)) {
      const c = snapshotCopy(S); Object.assign(photos, c.photos);
      list.unshift({day: today, at: Date.now(), state: c.state});
    }
    list.sort((a,b) => b.day.localeCompare(a.day));
    list = list.slice(0, MAX_DAILY_SNAPSHOTS);
    /* التصاور أولاً: إلا ما تحفظاتش، ما نكتبوش نسخ كتشير لفراغ */
    const existingStore = await DB.get(PHOTO_STORE_KEY);
    const store = (existingStore && typeof existingStore === 'object') ? existingStore : {};
    Object.assign(store, photos);
    if (!(await DB.set(PHOTO_STORE_KEY, store))) {
      toast('تنبيه: ما قدرناش نحفظو النسخة النهارية — المساحة ضيقة. نزّل نسخة احتياطية', 'error');
      return;
    }
    let ok = await DB.set(DAILY_SNAPSHOTS_KEY, list);
    let dropped = 0;
    while (!ok && list.length > 1) { list = list.slice(0, -1); dropped++; ok = await DB.set(DAILY_SNAPSHOTS_KEY, list); }
    if (!ok) {
      toast('تنبيه: ما قدرناش نحفظو النسخة النهارية — المساحة ضيقة. نزّل نسخة احتياطية', 'error');
      return;
    }
    if (dropped) toast('المساحة ضيقة: نقصنا عدد النسخ النهارية المحفوظة', 'error');
    /* تنقية photo-store: غير التصاور اللي كتشير ليها نسخة باقية */
    const pre = await DB.get('pre-restore-state');
    const internal = await DB.get('state-snapshot');
    const refs = new Set();
    list.forEach(e => collectPhotoRefs(e.state, refs));
    if (pre) collectPhotoRefs(pre.state || pre, refs);
    if (internal) collectPhotoRefs(internal.state || internal, refs);
    /* الحالة الحية حتى هي: تصويرة مترحلة ولا جديدة اليوم ما كايناش
       في نسخة النهار، وبلا هاد السطر التنقية كتمسحها (seq782) */
    const curState = await DB.get('state');
    if (curState) collectPhotoRefs(curState, refs);
    collectPhotoRefs(stateForStorage(S).state, refs);
    const pruned = {};
    for (const k of refs) if (store[k]) pruned[k] = store[k];
    if (Object.keys(pruned).length !== Object.keys(store).length) await DB.set(PHOTO_STORE_KEY, pruned);
  } catch {}
}
async function restoreDailySnapshot(day) {
  if (!workerCan('backup')) { toast('الرجوع لنسخة بصلاحية النسخة الاحتياطية', 'error'); return false; }
  let snap = null;
  if (day === 'pre-restore') {
    const pre = await DB.get('pre-restore-state');
    if (pre) snap = pre.state ? pre : {day: 'pre-restore', at: Date.now(), state: pre};
  } else {
    const list = await DB.get(DAILY_SNAPSHOTS_KEY);
    snap = Array.isArray(list) ? list.find(x => x.day === day) : null;
  }
  if (!snap?.state) { toast('هاد النسخة ما صالحاش للرجوع', 'error'); return false; }
  const rawStore = await DB.get(PHOTO_STORE_KEY);
  const store = (rawStore && typeof rawStore === 'object') ? rawStore : {};
  const restored = normalizeState(JSON.parse(JSON.stringify(snap.state)));
  if (!restored) { toast('هاد النسخة ما صالحاش للرجوع', 'error'); return false; }
  rehydratePhotos(restored, store);
  preserveDeviceSettings(restored, S);
  /* كنحتافظو بالحالة الحالية قبل الرجوع (وحدة برك، كتتبدل كل مرة وكتبان في الإعدادات) */
  const cur = snapshotCopy(S);
  const merged = {...store, ...cur.photos};
  const list = await DB.get(DAILY_SNAPSHOTS_KEY);
  const internal = await DB.get('state-snapshot');
  const refs = new Set();
  (Array.isArray(list) ? list : []).forEach(e => collectPhotoRefs(e.state, refs));
  collectPhotoRefs(cur.state, refs);
  if (internal) collectPhotoRefs(internal.state || internal, refs);
  const pruned = {};
  for (const k of refs) if (merged[k]) pruned[k] = merged[k];
  await DB.set(PHOTO_STORE_KEY, pruned);
  const preOk = await DB.set('pre-restore-state', {day: 'pre-restore', at: Date.now(), state: cur.state});
  if (!preOk) { toast('ما قدرناش نحفظو الحالة الحالية قبل الرجوع — وقّفنا الرجوع', 'error'); return false; }
  S = restored;
  /* رجوع موثّق من الإعدادات: إعادة تثبيت آخر hash + سطر في السجل */
  ANCHORED_AUDIT_HEAD = S.auditLog?.length ? S.auditLog[S.auditLog.length-1].hash : null;
  AUDIT_TAMPERED = false;
  appendAudit('رجوع لنسخة نهارية', String(day));
  dailySnapshotDayChecked = toDateInput(Date.now());
  UI.cart = [];
  save(); render();
  toast(day === 'pre-restore' ? 'رجعنا للحالة اللي كانت قبل آخر رجوع' : 'رجعنا معلوماتك لنسخة ' + relDay(snap.at));
  return true;
}
const TAB_ID = 'tab-' + Math.random().toString(36).slice(2);
let tabChannel = null, tabWarnedAt = 0;
function warnOtherTab() {
  if (Date.now() - tabWarnedAt < 30000) return;
  tabWarnedAt = Date.now();
  if (typeof document === 'undefined' || !document.body) return;
  let bar = document.getElementById('tabWarnBar');
  if (!bar) {
    bar = document.createElement('div');
    bar.id = 'tabWarnBar';
    bar.style.cssText = 'position:fixed;top:0;left:0;right:0;z-index:9999;background:#7a2e1d;color:#fff;padding:12px 16px;font-weight:700;line-height:1.7;text-align:center';
    bar.innerHTML = 'تنبيه: التطبيق مفتوح في تبويب آخر وتسجّل فيه تغيير. حدّث هاد الصفحة قبل ما تكمل، باش ما يمحيش خدمتك خدمة التبويب الآخر. <button id="tabWarnReload" style="margin-inline-start:8px;padding:6px 16px;border-radius:10px;border:0;font-weight:900;cursor:pointer">حدّث دابا</button>';
    document.body.appendChild(bar);
    const rb = document.getElementById('tabWarnReload');
    if (rb) rb.onclick = () => location.reload();
  }
  bar.style.display = 'block';
}
function setupTabGuard() {
  try {
    if (typeof BroadcastChannel !== 'undefined') {
      tabChannel = new BroadcastChannel('hanouti-tabs');
      tabChannel.onmessage = (e) => { if (e.data && e.data.tab !== TAB_ID) warnOtherTab(); };
    }
  } catch {}
  window.addEventListener('storage', (e) => {
    if (e.key === 'hanouti:tab-save' && e.newValue && !e.newValue.startsWith(TAB_ID)) warnOtherTab();
  });
}
function announceTabSave() {
  try { if (tabChannel) tabChannel.postMessage({tab: TAB_ID, at: Date.now()}); } catch {}
  try { localStorage.setItem('hanouti:tab-save', TAB_ID + ':' + Date.now()); } catch {}
}
function save() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(async () => {
    S.meta.updatedAt = Date.now(); touchClock();
    /* سجل الأمان أولاً: إلا تسد التطبيق وسط الحفظ، الـPIN/الحساب
       الجداد كيكونو في السجل المنفصل وكيترجعو في التشغيل الجاي */
    await persistDeviceSecurity();
    const ok = await persistState();
    if (ok !== false) announceTabSave();
    if (ok === false && !saveWarned) {
      saveWarned = true;
      toast('تنبيه: ما قدرناش نحفظو في الجهاز — نزّل نسخة احتياطية دابا', 'error');
    }
    /* نسخة احتياطية داخلية كتدور كل 5 دقائق: إلا تضررات البيانات الرئيسية كنرجعو ليها */
    if (Date.now() - lastSnapshotAt > 5 * 60 * 1000) {
      lastSnapshotAt = Date.now();
      const c = snapshotCopy(S);
      const rawStore = await DB.get(PHOTO_STORE_KEY);
      const store = (rawStore && typeof rawStore === 'object') ? rawStore : {};
      Object.assign(store, c.photos);
      if (await DB.set(PHOTO_STORE_KEY, store)) await DB.set('state-snapshot', c.state);
    }
    ensureDailySnapshot();
  }, 60);
}
/* سجل تغييرات محلي بسلسلة هاش (hash-chain): كل مدخل مربوط باللي قبلو،
   فأي مسح ولا تبديل في الوسط كيبان في verifyAuditChain. كيدخل في
   النسخة الاحتياطية حيت جزء من الحالة، وآخر المداخل كيبانو في الإعدادات. */
const auditHashOf = (str) => { let h = 0x811c9dc5; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return h.toString(16).padStart(8, '0'); };
/* مفتاح HMAC ديال هاد الجهاز + آخر hash مثبّت في device-security:
   مسح السجل ولا ترجيعو لنسخة قديمة كيبان ملي كنقارنو مع المثبّت */
let DEVICE_AUDIT_KEY = '', ANCHORED_AUDIT_HEAD = null, AUDIT_TAMPERED = false;
function ensureAuditKey() {
  if (!DEVICE_AUDIT_KEY) {
    const b = new Uint8Array(32);
    if (crypto?.getRandomValues) crypto.getRandomValues(b);
    else for (let i=0;i<32;i++) b[i] = Math.floor(Math.random()*256);
    DEVICE_AUDIT_KEY = [...b].map(x=>x.toString(16).padStart(2,'0')).join('');
  }
  return DEVICE_AUDIT_KEY;
}
/* SHA-256 + HMAC متزامنين (appendAudit ما يقدرش يتسنى crypto.subtle) */
function sha256Bytes(msg) {
  const K=[0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2];
  let h=[0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19];
  const bytes=[...msg]; const bitLen=bytes.length*8;
  bytes.push(0x80); while (bytes.length%64!==56) bytes.push(0);
  for (let i=7;i>=0;i--) bytes.push(Math.floor(bitLen/Math.pow(2,i*8))%256);
  const rotr=(x,n)=>((x>>>n)|(x<<(32-n)))>>>0;
  for (let off=0;off<bytes.length;off+=64) {
    const w=new Array(64);
    for (let i=0;i<16;i++) w[i]=((bytes[off+i*4]<<24)|(bytes[off+i*4+1]<<16)|(bytes[off+i*4+2]<<8)|bytes[off+i*4+3])>>>0;
    for (let i=16;i<64;i++){const s0=rotr(w[i-15],7)^rotr(w[i-15],18)^(w[i-15]>>>3);
      const s1=rotr(w[i-2],17)^rotr(w[i-2],19)^(w[i-2]>>>10);
      w[i]=(w[i-16]+s0+w[i-7]+s1)>>>0;}
    let [a,b,c,d,e,f,g,hh]=h;
    for (let i=0;i<64;i++){const S1=rotr(e,6)^rotr(e,11)^rotr(e,25);
      const ch=((e&f)^(~e&g))>>>0; const t1=(hh+S1+ch+K[i]+w[i])>>>0;
      const S0=rotr(a,2)^rotr(a,13)^rotr(a,22);
      const maj=((a&b)^(a&c)^(b&c))>>>0; const t2=(S0+maj)>>>0;
      hh=g;g=f;f=e;e=(d+t1)>>>0;d=c;c=b;b=a;a=(t1+t2)>>>0;}
    h=[(h[0]+a)>>>0,(h[1]+b)>>>0,(h[2]+c)>>>0,(h[3]+d)>>>0,(h[4]+e)>>>0,(h[5]+f)>>>0,(h[6]+g)>>>0,(h[7]+hh)>>>0];
  }
  const out=[]; for (const x of h) for (let i=3;i>=0;i--) out.push((x>>>(i*8))&255);
  return out;
}
const hexToBytes = (hex) => { const o=[]; for (let i=0;i+1<hex.length;i+=2) o.push(parseInt(hex.slice(i,i+2),16)); return o; };
function hmacSha256Hex(keyHex, text) {
  let key = hexToBytes(keyHex);
  if (key.length > 64) key = sha256Bytes(key);
  while (key.length < 64) key.push(0);
  const msg = [...new TextEncoder().encode(text)];
  const inner = sha256Bytes(key.map(b=>b^0x36).concat(msg));
  return sha256Bytes(key.map(b=>b^0x5c).concat(inner))
    .map(b=>b.toString(16).padStart(2,'0')).join('');
}
const auditEntryHash = (a) => hmacSha256Hex(ensureAuditKey(),
  a.prev + '|' + a.at + '|' + a.type + '|' + a.detail + '|' + (a.actorId || '') + '|' + (a.actorName || ''));
function appendAudit(type, detail = '') {
  if (!S) return;
  if (!Array.isArray(S.auditLog)) S.auditLog = [];
  const prev = S.auditLog.length ? S.auditLog[S.auditLog.length - 1].hash : '0';
  const at = Date.now();
  const aw = (S.settings?.workerMode && S.settings?.activeWorkerId)
    ? (S.workers || []).find(w => w.id === S.settings.activeWorkerId) : null;
  const entry = {at, type: String(type).slice(0, 40), detail: String(detail).slice(0, 200), prev,
    actorId: aw ? aw.id : null, actorName: aw ? aw.name : (S.settings?.ownerName || 'صاحب الحانوت')};
  entry.hash = auditEntryHash(entry);
  S.auditLog.push(entry);
  if (S.auditLog.length > 500) S.auditLog = S.auditLog.slice(-500);
  ANCHORED_AUDIT_HEAD = entry.hash;
}
function verifyAuditChain(log = S?.auditLog, anchoredHead = ANCHORED_AUDIT_HEAD) {
  if (!Array.isArray(log)) return false;
  /* سجل خاوي والمثبّت فيه آخر hash = السجل تمسح ولا ترجّع */
  if (!log.length) return !anchoredHead || anchoredHead === '0';
  let prev = log[0].prev;
  for (const a of log) {
    if (a.prev !== prev) return false;
    const legacy = auditHashOf(a.prev + '|' + a.at + '|' + a.type + '|' + a.detail);
    if (a.hash !== legacy && a.hash !== auditEntryHash(a)) return false;
    prev = a.hash;
  }
  /* آخر hash مثبّت خاصو يكون في السلسلة: إلا ما كانش، السجل تقطع
     ولا ترجّع لورا (الاستيراد الموثّق كيعاود التثبيت بنفسو) */
  if (anchoredHead && anchoredHead !== '0' && !log.some(a => a.hash === anchoredHead)) return false;
  return true;
}
/* الساعة: أقصى وقت مشوف كيتخزن في state وفي device-security،
   وترجيع ساعة الهاتف لورا ما كيرجعش التجربة ولا كيفتح القفل */
function effectiveNow() {
  return Math.max(Date.now(), Number(S?.meta?.maxSeenAt) || 0);
}
function touchClock() {
  if (!S?.meta) return effectiveNow();
  S.meta.maxSeenAt = Math.max(Number(S.meta.maxSeenAt) || 0, Date.now());
  if (!S.meta.shopCreatedAt && S.meta.onboarded) S.meta.shopCreatedAt = S.meta.maxSeenAt;
  return S.meta.maxSeenAt;
}
const clockBehindSeen = () => (Number(S?.meta?.maxSeenAt) || 0) > Date.now() + 5 * 60 * 1000;
const isFutureDate = (ts, now = effectiveNow()) => Number(ts) > startOfDay(now) + DAY - 1;
function blankState() {
  return {
    version: 1,
    meta: { deviceId: 'dev-' + uid(), shopId: 'shop-' + uid(), seeded: false, onboarded: false, tourPending: false, tourDone: false, codeSeq: 0, usedCodes: [], saleSeq: 0, plan: 'basic', planSince: Date.now(), trialStartedAt: null, firstRunAt: null, shopCreatedAt: null, maxSeenAt: Date.now() },
    settings: { shopName: 'حانوتي', shopType: 'general', categories: [], ownerName: '', accountEmail: '', accountPhone: '', accountPassHash: null, accountPassSalt: null, recoveryHash: null, recoverySalt: null, recoveryFails: 0, recoveryLockedUntil: 0, recoveryAckPending: false, currency: 'د.م.', pinHash: null, pinSalt: null, hideProfit: true, authFails: 0, authLockedUntil: 0, workerMode: false, activeWorkerId: null, workerPerms: {sale:true, returns:false, stockIn:false, products:false, customers:true, payments:false, cheques:false, expenses:false, reports:false, backup:false, profit:false, settings:false}, receiptPrintSize: 'thermal80', lastBackupAt: null, pinFails: 0, pinLockedUntil: 0, authSession: null, securityResetNeeded: false },
    products: [], customers: [], sales: [], purchases: [], adjustments: [],
    payments: [], expenses: [], returns: [], supplierPayments: [], heldCarts: [], cheques: [], workers: [], auditLog: []
  };
}
/* تنقية أي حالة جاية من التخزين ولا من ملف نسخة: كنكمّلو الناقص وكنحيّدو الخطر */
function normalizeState(state) {
  if (!state || typeof state !== 'object' || !state.meta || typeof state.meta !== 'object') return null;
  stripDangerousKeys(state);
  const base = blankState();
  const out = Object.assign(base, state);
  out.meta = Object.assign(base.meta, state.meta);
  out.settings = Object.assign(base.settings, state.settings || {});
  out.settings.recoveryAckPending = !!out.settings.recoveryAckPending;
  out.settings.workerMode = !!out.settings.workerMode;
  out.settings.workerPerms = normalizeWorkerPerms(out.settings.workerPerms);
  if (typeof out.meta.shopId !== 'string' || !/^shop-[a-z0-9-]{6,40}$/.test(out.meta.shopId))
    out.meta.shopId = 'shop-' + uid();
  out.auditLog = (Array.isArray(out.auditLog) ? out.auditLog : [])
    .filter(a => a && typeof a === 'object')
    .map(a => ({at: Number(a.at) || 0, type: String(a.type || '').slice(0, 40),
      detail: String(a.detail || '').slice(0, 200), prev: String(a.prev || '').slice(0, 64),
      actorId: (typeof a.actorId === 'string' && /^[A-Za-z0-9_-]{1,64}$/.test(a.actorId)) ? a.actorId : null,
      actorName: String(a.actorName || '').slice(0, 80),
      hash: String(a.hash || '').slice(0, 64)})).slice(-500);
  for (const k of ['products','customers','sales','purchases','adjustments','payments','expenses','returns','supplierPayments','heldCarts','cheques','workers'])
    if (!Array.isArray(out[k])) out[k] = [];
  if (!Array.isArray(out.meta.usedCodes)) out.meta.usedCodes = [];
  /* الصور غير من الجهاز (data:image) — حتى رابط خارجي ما يدخلش من ملف مستورد */
  for (const p of out.products) {
    if (p && p.photo && !String(p.photo).startsWith('data:image/')) p.photo = null;
    if (p && p.barcode === undefined) p.barcode = '';
    if (p && p.expiry === undefined) p.expiry = null;
  }
  /* أمان الاستيراد: أي id جاي من ملف نسخة خاصو يكون صالح، وإلا كيتولّد جديد
     وكتتبدل المراجع ليه — id مزوّر فيه اقتباس ما يدخلش للـHTML أبداً */
  const ID_RE = /^[A-Za-z0-9_-]{1,64}$/;
  const CODE_RE = /^[A-Za-z0-9-]{1,32}$/;
  const NUM_FIELDS = ['buy','sell','qty','threshold','total','paid','subtotal','discount',
    'amount','delta','no','saleNo','returnedTotal','returnedQty','expiry','date','dueDate','createdAt','updatedAt'];
  const remapIds = (list) => {
    const map = new Map(), seen = new Set();
    const clean = list.filter(r => r && typeof r === 'object' && !Array.isArray(r));
    for (const r of clean) {
      const oldId = typeof r.id === 'string' ? r.id : null;
      if (!oldId || !ID_RE.test(oldId) || seen.has(oldId)) r.id = uid();
      seen.add(r.id);
      if (oldId && oldId !== r.id && !map.has(oldId)) map.set(oldId, r.id);
      for (const f of NUM_FIELDS) if (r[f] !== undefined && r[f] !== null)
        r[f] = Number.isFinite(Number(r[f])) ? Number(r[f]) : 0;
      if (Array.isArray(r.items)) for (const l of r.items) {
        if (!l || typeof l !== 'object') continue;
        for (const f of NUM_FIELDS) if (l[f] !== undefined && l[f] !== null)
          l[f] = Number.isFinite(Number(l[f])) ? Number(l[f]) : 0;
        if (l.code !== undefined && !CODE_RE.test(String(l.code))) l.code = '';
      }
    }
    return {clean, map};
  };
  const prodIds = remapIds(out.products); out.products = prodIds.clean;
  const custIds = remapIds(out.customers); out.customers = custIds.clean;
  const saleIds = remapIds(out.sales); out.sales = saleIds.clean;
  for (const k of ['purchases','adjustments','payments','expenses','returns','supplierPayments','heldCarts','cheques','workers'])
    out[k] = remapIds(out[k]).clean;
  /* الخدامة: مول المحل هو أدمن حانوتو — كيزيد الخدام وكلمة سرو هنا في التطبيق.
     كلمة السر كتتخزن غير hash+salt (PBKDF2)، عمرها ما كتتخزن بنصها */
  out.workers = out.workers.slice(0, 200).map(w => ({
    id: w.id, name: String(w.name || '').trim().slice(0, 80),
    phone: String(w.phone || '').trim().slice(0, 24),
    email: String(w.email || '').trim().toLowerCase().slice(0, 120),
    passHash: (typeof w.passHash === 'string' && /^pbkdf2\$\d{1,7}\$[0-9a-f]{64}$/.test(w.passHash)) ? w.passHash : null,
    passSalt: (typeof w.passSalt === 'string' && /^[A-Za-z0-9_-]{8,64}$/.test(w.passSalt)) ? w.passSalt : null,
    passFails: Math.min(100, Math.max(0, Number(w.passFails) || 0)),
    passLockedUntil: Math.max(0, Number(w.passLockedUntil) || 0),
    perms: normalizeWorkerPerms(w.perms),
    createdAt: Number(w.createdAt) || Date.now(), updatedAt: Number(w.updatedAt) || Date.now()
  })).filter(w => w.name);
  if (out.settings.activeWorkerId && !out.workers.some(w => w.id === out.settings.activeWorkerId))
    out.settings.activeWorkerId = null;
  const remapRef = (map, v) => (typeof v === 'string' && map.has(v)) ? map.get(v)
    : (typeof v === 'string' && ID_RE.test(v) ? v : null);
  for (const sale of out.sales) {
    sale.customerId = remapRef(custIds.map, sale.customerId);
    if (Array.isArray(sale.items)) for (const l of sale.items)
      if (l && typeof l === 'object') l.productId = remapRef(prodIds.map, l.productId);
  }
  for (const pu of out.purchases)
    if (Array.isArray(pu.items)) for (const l of pu.items)
      if (l && typeof l === 'object') l.productId = remapRef(prodIds.map, l.productId);
  for (const adj of out.adjustments) adj.productId = remapRef(prodIds.map, adj.productId);
  for (const pay of out.payments) pay.customerId = remapRef(custIds.map, pay.customerId);
  for (const ret of out.returns) {
    ret.saleId = remapRef(saleIds.map, ret.saleId);
    ret.customerId = remapRef(custIds.map, ret.customerId);
  }
  for (const h of out.heldCarts)
    if (Array.isArray(h.items)) for (const l of h.items)
      if (l && typeof l === 'object') l.productId = remapRef(prodIds.map, l.productId);
  /* أكواد المنتوجات والصور: غير صيغ آمنة */
  out.meta.usedCodes = out.meta.usedCodes.filter(c => typeof c === 'string' && CODE_RE.test(c));
  for (const p of out.products) {
    if (!CODE_RE.test(String(p.code || ''))) p.code = 'HNT-' + uid().toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,6).padEnd(6,'X');
    if (!out.meta.usedCodes.includes(p.code)) out.meta.usedCodes.push(p.code);
    if (p.photo && !/^data:image\/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$/.test(String(p.photo))) p.photo = null;
    if (p.photoRef !== undefined && !/^[A-Za-z0-9_-]{1,128}$/.test(String(p.photoRef))) delete p.photoRef;
  }
  if (!['basic','pro','business'].includes(out.meta.plan)) out.meta.plan = 'basic';
  out.meta.activation = sanitizeActivation(out.meta.activation);
  out.meta.shopCreatedAt = Number(out.meta.shopCreatedAt) > 1577836800000 ? Number(out.meta.shopCreatedAt) : null;
  out.meta.maxSeenAt = Math.max(Number(out.meta.maxSeenAt) || 0, 0);
  out.meta.firstRunAt = Number(out.meta.firstRunAt) > 1577836800000 ? Number(out.meta.firstRunAt) : null;
  out.meta.trialStartedAt = clampTrialStart(out, [out.meta.trialStartedAt]);
  if (!['thermal58','thermal80','a4'].includes(out.settings.receiptPrintSize)) out.settings.receiptPrintSize = 'thermal80';
  if (!SHOP_TYPES.some(t => t.id === out.settings.shopType)) out.settings.shopType = 'general';
  /* أصناف الحانوت: لائحة خاصة بيه. الحوانيت القديمة بلا لائحة محفوظة
     كنبداو ليها بأصناف منتوجاتها هي، ماشي باقتراحات النوع. */
  const hadCategories = !!(state.settings && Array.isArray(state.settings.categories));
  out.settings.categories = hadCategories
    ? [...new Set(state.settings.categories.map(c => String(c || '').trim().slice(0, 60)).filter(Boolean))].slice(0, 200)
    : [...new Set(out.products.map(p => String((p && p.category) || '').trim()).filter(Boolean))];
  for (const f of ['shopName','ownerName','accountEmail','accountPhone','currency'])
    out.settings[f] = String(out.settings[f] ?? '').slice(0, 120);
  /* اسم الحانوت ما فيهش رقم إصدار: «حانوت التجربة v73» كتبقى «حانوت التجربة» */
  const cleanShopName = out.settings.shopName.replace(/\s*[-–—]?\s*[\(\[]?\s*v\d+\s*[\)\]]?\s*$/i, '').trim();
  if (cleanShopName) out.settings.shopName = cleanShopName;
  /* السلات المعلّقة: تنقية من أي ملف مستورد — غير سطور صالحة بكمية موجبة */
  out.heldCarts = out.heldCarts
    .filter(h => h && typeof h === 'object' && Array.isArray(h.items))
    .map(h => ({...h, name: String(h.name || '').slice(0, 80),
      discountMode: ['amount','pct'].includes(h.discountMode) ? h.discountMode : 'amount',
      discountValue: String(h.discountValue ?? ''),
      items: h.items.filter(l => l && l.productId && Number(l.qty) > 0)
        .map(l => ({productId: String(l.productId), qty: round2(Number(l.qty)),
          name: String(l.name || '').slice(0, 120), sell: round2(Number(l.sell) || 0),
          unit: String(l.unit || '').slice(0, 30)}))}))
    .filter(h => h.items.length);
  out.cheques = out.cheques.filter(c=>c && Number(c.amount)>0).map(c=>({...c,
    direction: c.direction==='given' ? 'given' : 'received',
    status: ['pending','cashed','bounced'].includes(c.status) ? c.status : 'pending',
    person: String(c.person||'').slice(0,120), bank: String(c.bank||'').slice(0,80),
    note: String(c.note||'').slice(0,200), amount: round2(Number(c.amount)||0),
    dueDate: Number(c.dueDate)||Number(c.date)||Date.now(), date: Number(c.date)||Number(c.dueDate)||Date.now()}));
  /* الأثمنة والكميات والمبالغ ما تكونش سالبة، حتى إلا جات من ملف مستورد:
     ثمن بيع سالب ولا كمية سالبة كيخربو السلة والمخزون والكريدي */
  const nonNeg = (r, fields) => { for (const f of fields)
    if (r && r[f] !== undefined && r[f] !== null) r[f] = Math.max(0, Number(r[f]) || 0); };
  for (const p of out.products) nonNeg(p, ['buy','sell','qty','threshold']);
  for (const k of ['sales','purchases']) for (const r of out[k]) {
    nonNeg(r, ['total','paid','subtotal','discount','returnedTotal']);
    if (Array.isArray(r.items)) for (const l of r.items)
      if (l && typeof l === 'object') nonNeg(l, ['qty','buy','sell','returnedQty']);
  }
  for (const k of ['payments','expenses','returns','supplierPayments'])
    for (const r of out[k]) nonNeg(r, ['amount']);
  /* ترحيل آمن: المشتريات القديمة كانت مخلّصة كاملة، والمبيعات القديمة بلا تخفيض */
  for (const pu of out.purchases) if (pu && pu.paid === undefined) pu.paid = pu.total || 0;
  for (const sale of out.sales) if (sale) {
    if (sale.discount === undefined) sale.discount = 0;
    if (sale.subtotal === undefined) sale.subtotal = sale.total || 0;
  }
  return out;
}
/* كود فريد لكل منتوج — ما كيتعاودش أبداً حتى بعد الحذف */
function nextProductCode() {
  const alphabet = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  let code;
  do {
    S.meta.codeSeq += 1;
    let n = S.meta.codeSeq * 7919 + Math.floor(Math.random() * 500);
    let body = '';
    for (let i = 0; i < 6; i++) { body += alphabet[n % alphabet.length]; n = Math.floor(n / alphabet.length) + 13; }
    code = 'HNT-' + body;
  } while (S.meta.usedCodes.includes(code));
  S.meta.usedCodes.push(code);
  return code;
}

/* ---------- بيانات تجريبية مغربية ---------- */
function seedDemo() {
  const now = Date.now();
  const P = (name, category, buy, sell, qty, threshold, unit='قطعة', extra={}) =>
    newRec({code: nextProductCode(), name, category, buy, sell, qty, threshold, unit, photo: null,
      barcode: extra.barcode || '', expiry: extra.expiryDays ? startOfDay(now) + extra.expiryDays * DAY : null,
      deleted: false});
  S.products = [
    P('زيت عافية 5 لتر','مواد غذائية',62,75,14,5,'قطعة',{barcode:'6111242100017'}),
    P('سكر سنيدة 2 كيلو','مواد غذائية',11.5,14,40,10),
    P('أتاي سلطان 500غ','مواد غذائية',28,36,9,6),
    P('سميد رقيق 5 كيلو','مواد غذائية',34,42,18,6),
    P('دقيق أبيض 10 كيلو','مواد غذائية',48,58,7,5),
    P('قهوة مطحونة 250غ','مواد غذائية',19,26,22,8),
    P('حليب UHT 1 لتر','ألبان',8.2,10.5,3,12,'قطعة',{barcode:'6111035001234', expiryDays:3}),
    P('تمر المجهول 1 كيلو','مواد غذائية',55,72,11,4),
    P('عسل حر 500غ','مواد غذائية',95,130,5,3),
    P('معجون طماطم 800غ','مواد غذائية',12,16,26,8),
    P('صابون الطاووس','نظافة',3.4,5,60,15),
    P('شامبو 400مل','نظافة',16,24,13,6),
    P('كسكسو 1 كيلو','مواد غذائية',13,17.5,30,10),
    P('بيض بلدي (بلاطو 30)','ألبان',38,46,6,4,'بلاطو',{expiryDays:6})
  ];
  S.settings.categories = [...new Set(S.products.map(p => p.category))];
  const C = (name, phone, note='') => newRec({name, phone, note, deleted:false});
  S.customers = [
    C('الحاج عمر بناني','0612345678','كيخلص كل جمعة'),
    C('فاطمة الزهراء العلوي','0661987654'),
    C('يوسف الرامي','0670456123','صاحب مقهى النور'),
    C('خديجة مرابط','0655112233')
  ];
  const byName = (n) => S.products.find(p => p.name.startsWith(n));
  const mkSale = (daysAgo, hour, items, opts={}) => {
    const date = startOfDay(now) - daysAgo * DAY + hour * 3600000 + Math.floor(Math.random()*40)*60000;
    const lines = items.map(([n,q]) => { const p = byName(n);
      return {productId:p.id, code:p.code, name:p.name, qty:q, buy:p.buy, sell:p.sell, returnedQty:0}; });
    const total = round2(lines.reduce((a,l)=>a+l.qty*l.sell,0));
    const paid = opts.paid !== undefined ? opts.paid : total;
    S.meta.saleSeq += 1;
    return newRec({no:S.meta.saleSeq, date, items:lines, total, paid,
      customerId: opts.customerId || null, type: paid >= total ? 'cash' : 'credit',
      seller: currentSellerName(), returnedTotal: 0});
  };
  S.sales = [
    mkSale(6,10,[['سكر',2],['أتاي',1]]),
    mkSale(6,17,[['زيت',1],['سميد',1]]),
    mkSale(5,9,[['حليب',4],['بيض',1]]),
    mkSale(5,18,[['قهوة',2],['سكر',1]], {customerId:S.customers[2].id, paid:20}),
    mkSale(4,11,[['تمر',1],['عسل',1]]),
    mkSale(4,16,[['دقيق',1],['كسكسو',2],['معجون',2]]),
    mkSale(3,10,[['زيت',2]], {customerId:S.customers[0].id, paid:50}),
    mkSale(3,19,[['شامبو',1],['صابون',4]]),
    mkSale(2,9,[['سميد',2],['سكر',3]]),
    mkSale(2,15,[['أتاي',2],['قهوة',1]], {customerId:S.customers[1].id, paid:0}),
    mkSale(1,10,[['زيت',1],['حليب',6],['بيض',1]]),
    mkSale(1,17,[['كسكسو',3],['معجون',3]]),
    mkSale(0,9,[['سكر',2],['أتاي',1],['قهوة',1]]),
    mkSale(0,11,[['تمر',2]], {customerId:S.customers[3].id, paid:44}),
    mkSale(0,12,[['زيت',1],['سميد',1],['صابون',2]])
  ].sort((a,b)=>a.date-b.date);
  S.payments = [
    newRec({customerId:S.customers[2].id, amount:20, date:startOfDay(now)-2*DAY+12*3600000, note:'دفعة جزئية'}),
    newRec({customerId:S.customers[0].id, amount:40, date:startOfDay(now)-1*DAY+13*3600000, note:''})
  ];
  const purItems = [['زيت',20],['سكر',50],['حليب',24]].map(([n,q])=>{const p=byName(n);
    return {productId:p.id, code:p.code, name:p.name, qty:q, buy:p.buy};});
  const purTotal = round2(purItems.reduce((a,l)=>a+l.qty*l.buy,0));
  S.purchases = [ newRec({supplier:'موزع الأطلس — الدار البيضاء', date:startOfDay(now)-3*DAY+8*3600000,
    items:purItems, total: purTotal, paid: round2(purTotal - 300), note:'فاتورة رقم 118'}) ];
  S.adjustments = [ newRec({productId:byName('حليب').id, code:byName('حليب').code, name:byName('حليب').name,
    delta:-2, reason:'تالف', note:'جوج علب تنفخو', date:startOfDay(now)-1*DAY+20*3600000}) ];
  S.expenses = [
    newRec({label:'كراء الحانوت (جزء)', amount:900, date:startOfDay(now)-5*DAY, category:'كراء'}),
    newRec({label:'نقل السلعة', amount:120, date:startOfDay(now)-3*DAY, category:'نقل'}),
    newRec({label:'أكياس وتغليف', amount:45, date:startOfDay(now)-1*DAY, category:'مصاريف'})
  ];
  S.meta.seeded = true;
}

/* ---------- حسابات ---------- */
const activeProducts = () => activeRecords(S.products);
const activeCustomers = () => activeRecords(S.customers);
/* حدود الخطط كتتطبق بالصح. اللي عندو أكثر من قبل ما كيتمسح ليه والو —
   غير الزيادة كتوقف حتى يرقّي الخطة. */
const PLAN_LIMITS = {basic:{products:50, customers:50, workers:0, devices:1}, pro:{products:100, customers:100, workers:1, devices:2}, business:{workers:4, devices:5}};
const PLAN_FEATURES = {basic:{}, pro:{weekReports:1, statement:1, csv:1, heldCarts:1}, business:{weekReports:1, statement:1, cheques:1, monthReports:1, fullReports:1, csv:1, heldCarts:1, customPeriod:1}};
/* تجربة 14 يوم من خلق الحانوت بعد الحساب: مزايا الخطة العليا كاملة،
   ومن بعد ما تسالي كيتقفل البيع والمنتوجات حتى يتفعّل كود — البيانات
   كتبقى كاملة. حانوت فيه بيانات بلا بداية تجربة صالحة كيتعتبر سالات. */
const TRIAL_DAYS = 14;
/* بداية التجربة ما كتتقبلش في المستقبل، وما كتكونش من بعد أقدم دليل
   على الخدمة (أول بيعة ولا أول سطر في السجل): اللي بدّل التاريخ في
   التخزين باش يرجّع التجربة، كيتقيّد بأقدم دليل موجود. كيتطبق على
   الحالة وسجل device-security بجوج (clampTrialStart في كل بلاصة). */
function validTrialStart(v, now = Date.now()) {
  const n = Number(v);
  return (Number.isFinite(n) && n > 1577836800000 && n <= now) ? n : null;
}
function earliestShopEvidence(state) {
  const dates = [];
  for (const s of state?.sales || []) {
    const d = Number(s?.date);
    if (Number.isFinite(d) && d > 1577836800000) dates.push(d);
  }
  for (const a of state?.auditLog || []) {
    const d = Number(a?.at);
    if (Number.isFinite(d) && d > 1577836800000) dates.push(d);
  }
  if (state?.meta?.onboarded && Number(state.meta.shopCreatedAt) > 1577836800000)
    dates.push(Number(state.meta.shopCreatedAt));
  return dates.length ? Math.min(...dates) : null;
}
function clampTrialStart(state, candidates, now = Date.now()) {
  /* بداية التجربة هي الأقدم بين المرشحين الصالحين وكل دليل على
     الخدمة: أول تشغيل في الجهاز، إنشاء الحانوت، أقدم بيعة وأقدم
     سطر في الأوديت — اللي بدّل trialStartedAt في التخزين باش
     يرجّع التجربة كيتقيّد بأقدم دليل. الـanchor ديال الأوديت
     وحماية الساعة maxSeenAt باقيين فوق هاد الحد. */
  const valid = (candidates || []).map(v => validTrialStart(v, now)).filter(Boolean);
  if (!valid.length) return null;
  let start = Math.min(...valid);
  const evidence = earliestShopEvidence(state);
  if (evidence && evidence <= now) start = Math.min(start, evidence);
  const firstRun = validTrialStart(state?.meta?.firstRunAt, now);
  if (firstRun) start = Math.min(start, firstRun);
  const shopCreated = validTrialStart(state?.meta?.shopCreatedAt, now);
  if (shopCreated) start = Math.min(start, shopCreated);
  return start;
}
const shopHasData = (state) =>
  !!((state?.sales || []).length || (state?.auditLog || []).length);
const effectiveTrialStart = (now = effectiveNow()) =>
  clampTrialStart(S, [S?.meta?.trialStartedAt || S?.meta?.firstRunAt], now);
const trialEndAt = (now = effectiveNow()) => {
  const start = effectiveTrialStart(now);
  return start ? start + TRIAL_DAYS * DAY : null;
};
const trialActive = (now = effectiveNow()) => !!trialEndAt(now) && now < trialEndAt(now);
const trialDaysLeft = (now = effectiveNow()) => trialActive(now) ? Math.ceil((trialEndAt(now) - now) / DAY) : 0;
/* بداية تجربة ولا بيعة في المستقبل بالنسبة لساعة الهاتف: ما نساليوش
   التجربة على هاد الأساس، كنقولو لصاحب الحانوت يشيّك تاريخ الهاتف */
const clockFutureWarning = () => {
  const start = Number(S?.meta?.trialStartedAt) || 0;
  const futureSale = (S?.sales || []).some(x => Number(x?.date) > Date.now() + DAY);
  return start > Date.now() + 5 * 60 * 1000 || futureSale || clockBehindSeen();
};
/* التفعيل الصالح هو غير اللي تعاود التحقق من توقيع الكود ديالو في
   هاد الجلسة (verifyStoredActivation) — سجل مكتوب يدوياً بـexpiryAt
   في المستقبل بلا كود موقّع ما كيفتح حتى حاجة، حتى من بعد التجربة */
const hasValidActivation = (now = effectiveNow()) => {
  const act = S?.meta?.activation;
  return !!(act?.expiryAt && act.expiryAt > now &&
    activationVerifiedKey &&
    activationVerifiedKey === activationKeyOf(act));
};
const trialEnded = (now = effectiveNow()) => {
  if (hasValidActivation(now)) return false;
  /* سلسلة سجل مقطوعة ولا مرجوعة = التجربة سالات (حتى يتفعّل كود) */
  if (AUDIT_TAMPERED && S?.meta?.onboarded) return true;
  /* ساعة الهاتف مرجوعة لورا على بداية التجربة: ما نساليوهاش،
     غير كنحذّرو يشيّك التاريخ (clockFutureWarning في الرئيسية) */
  if (Number(S?.meta?.trialStartedAt) > Date.now() + 5 * 60 * 1000 &&
      !(Number(S?.meta?.maxSeenAt) >= Number(S?.meta?.trialStartedAt))) return false;
  /* حانوت فيه بيانات (بيعة ولا سجل) بلا بداية تجربة صالحة — محذوفة
     ولا في المستقبل — التجربة سالات، ماشي «ما كاينش تجربة» */
  if (!effectiveTrialStart(now))
    return shopHasData(S) && !(S.meta.seeded && !S.meta.onboarded);
  return now >= trialEndAt(now);
};
/* الاشتراك المدفوع سالا = التطبيق مقفل على مول المحل والخدام بجوج
   حتى يتجدّد (v97): الخدام ما كيشوف ما كيدير حتى حاجة، بحال مول
   المحل نيشان. التجربة السالية حتى هي قفل (trialEnded). */
const subscriptionExpired = (now = effectiveNow()) => {
  const act = S?.meta?.activation;
  return !!(act?.expiryAt && act.expiryAt <= now && !hasValidActivation(now) && !trialActive(now));
};
const subscriptionLocked = (now = effectiveNow()) => trialEnded(now) || subscriptionExpired(now);
const effectivePlanId = () => trialActive() ? 'business' : (S?.meta?.plan || 'basic');
function trialBannerHtml() {
  if (clockFutureWarning()) return `<div class="card trial-banner"><span class="mic">${icon('alert')}</span>
    <div class="row-main"><b>شيّك تاريخ وساعة الهاتف</b>
    <div class="tiny muted">كاين تاريخ في المستقبل بالنسبة لساعة الهاتف — صحّح التاريخ باش تبقى التجربة والتقارير مضبوطين.</div></div></div>`;
  if (!trialActive()) return '';
  const left = trialDaysLeft();
  const label = left <= 1 ? t('اليوم آخر يوم فالتجربة المجانية')
    : left === 2 ? t('باقي ليك') + ' <span class="num">2</span> ' + t('أيام فالتجربة المجانية')
    : t('باقي ليك') + ' <span class="num">' + left + '</span> ' + t('أيام فالتجربة المجانية');
  return `<div class="card trial-banner"><span class="mic">${icon('crown')}</span>
    <div class="row-main"><b>${label}</b>
    <div class="tiny muted">${t('خدام دابا بمزايا خطة الأعمال كاملة.')}</div></div>
    <button class="btn btn-amber btn-sm" data-go="plans">${t('الاشتراك')}</button></div>`;
}
const planFeature = (f) => !!(PLAN_FEATURES[effectivePlanId()] || {})[f];
/* رسالة الترقية: ورقة سفلية بنفس هوية التطبيق (أخضر غامق/رمل/ذهبي،
   Cairo، أيقونة تاج) — ماشي رسالة عشوائية. فيها مقارنة صغيرة بين
   الخطة الحالية والخطة اللي غادي تفتح الميزة، وزر واتساب نيشان. */
const PLAN_META = {basic:{id:'basic', name:'الأساسية', price:99},
  pro:{id:'pro', name:'الاحترافية', price:199},
  business:{id:'business', name:'الأعمال', price:349}};
function upgradeDialog({need='pro', title, body, currentLine, targetLine}) {
  const cur = PLAN_META[effectivePlanId()] || PLAN_META.basic;
  const tgt = PLAN_META[need] || PLAN_META.pro;
  openSheet(title, `
    <div class="upgrade-hero">
      <span class="upgrade-ic">${icon('crown')}</span>
      <div class="upgrade-title">${esc(title)}</div>
      <p class="upgrade-body">${body}</p>
    </div>
    <div class="upgrade-compare">
      <div class="upgrade-card">
        <span class="upgrade-tag">${t('خطتك دابا')}</span>
        <div class="upgrade-plan">${esc(t(cur.name))}</div>
        <div class="upgrade-price"><span class="num">${cur.price}</span> ${t('درهم/شهر')}</div>
        <div class="upgrade-line no">${icon('x')}<span>${esc(currentLine)}</span></div>
      </div>
      <span class="upgrade-arrow">${icon('chevDown')}</span>
      <div class="upgrade-card target">
        <span class="upgrade-tag gold">${icon('crown')} ${t('إلا رقّيتي')}</span>
        <div class="upgrade-plan">${esc(t(tgt.name))}</div>
        <div class="upgrade-price"><span class="num">${tgt.price}</span> ${t('درهم/شهر')}</div>
        <div class="upgrade-line yes">${icon('check')}<span>${esc(targetLine)}</span></div>
      </div>
    </div>
    <a class="btn btn-amber btn-block upgrade-cta" target="_blank" rel="noopener"
       href="${planWhatsAppUrl(tgt, 1)}">${icon('whatsapp')} ${t('فعّل')} ${esc(t(tgt.name))} ${t('بواتساب')} <span class="plan-wa-price"><span class="num">${tgt.price}</span> ${t('درهم/شهر')}</span></a>
    <div class="upgrade-actions">
      <button class="btn btn-primary" id="upPlans">${icon('crown')} ${t('شوف الخطط كاملة')}</button>
      <button class="btn btn-ghost" id="upLater">${t('من بعد')}</button>
    </div>
    <div class="upgrade-note">${icon('shield')}<span>${t('الخلاص بواتساب، وكود التفعيل كيوصلك من بعد الخلاص. منتوجاتك وبياناتك كيبقاو كيفما هما.')}</span></div>`,
    (root) => {
      $('#upPlans', root).onclick = () => { closeSheet(); go('plans'); };
      $('#upLater', root).onclick = () => closeSheet();
    });
}
async function planFeatureDialog(what, need='pro') {
  const biz = need === 'business';
  upgradeDialog({need,
    title: t(biz ? 'هادي من مزايا خطة الأعمال' : 'هادي من مزايا الاحترافية'),
    body: `${esc(t(what))} ${t(biz ? 'كاينة غير في خطة الأعمال. رقّي ليها باش تفتحها.' : 'ما كايناش في خطتك الحالية. رقّي للاحترافية باش تفتحها.')}`,
    currentLine: t(what) + ' — ' + t('مقفلة'),
    targetLine: t(what) + ' — ' + t('مفتوحة')});
}
function planLimit(kind) {
  const lim = PLAN_LIMITS[effectivePlanId()];
  return lim ? lim[kind] : Infinity;
}
function canAddToPlan(kind, activeCount, unit, plural) {
  const max = planLimit(kind);
  if (activeCount >= max)
    return {ok:false, kind, error:`وصلتي لحد خطتك: ${max} ${unit}. رقّي الخطة باش تزيد ${plural} آخرين.`};
  return {ok:true};
}
const canAddProduct = () => canAddToPlan('products', activeProducts().length, 'منتوج', 'منتوجات');
async function planLimitDialog(error, kind) {
  const cur = S?.meta?.plan || 'basic';
  const need = cur === 'basic' ? 'pro' : 'business';
  const isProd = kind !== 'customers';
  const curMax = PLAN_LIMITS[cur]?.[isProd ? 'products' : 'customers'];
  const tgtMax = PLAN_LIMITS[need]?.[isProd ? 'products' : 'customers'];
  const unit = isProd ? 'منتوج' : 'زبون كريدي';
  upgradeDialog({need, title: t('وصلتي لحد خطتك'),
    body: esc(error) + ' ' + t('البيع والخدمة كيبقاو خدامين عادي — غير الزيادة كتوقف حتى ترقّي.'),
    currentLine: t('حتى') + ' ' + curMax + ' ' + t(unit),
    targetLine: tgtMax ? t('حتى') + ' ' + tgtMax + ' ' + t(unit) : t(unit) + ' ' + t('بلا حدود')});
}
const canAddCustomer = () => canAddToPlan('customers', activeCustomers().length, 'زبون كريدي', 'زبناء');
/* حد الخدامة بالخطة (v97): الأساسية حتى خدام، الاحترافية مول المحل +
   خدام واحد (تيليفون ثاني)، الأعمال مول المحل + 4 خدامة كحد أقصى
   (تيليفون المحل + 4 هواتف زايدة). اللي فوق الحد من قبل ما كيتمسحوش،
   غير الزيادة كتوقف. */
const canAddWorker = () => canAddToPlan('workers', (S.workers || []).length, 'خدام', 'خدامة');
/* بلايص الأجهزة (v97): الحد على مجموع الأجهزة بأي خلطة — هاتف ولا
   طابليت. الاحترافية جوج أجهزة في المجموع، الأعمال 5. إلا مول المحل
   شاد جوج بلايص (هاتف + طابليت) ما كتبقى حتى بلاصة لجهاز الخدام
   حتى يحيّد حسابو من واحد فيهم. العدّ الحقيقي بين الأجهزة كيتفعّل
   مع السيرفر (Supabase)؛ محلياً كنفرضو حد الخدامة وكنوضحو القاعدة. */
const deviceSlotsUsed = (ownerDevices, workerDevices) =>
  Math.max(0, ownerDevices || 0) + Math.max(0, workerDevices || 0);
const canAddDeviceSlot = (ownerDevices, workerDevices) =>
  deviceSlotsUsed(ownerDevices, workerDevices) < planLimit('devices');
function workerLimitDialog() {
  const eff = effectivePlanId();
  if (eff === 'business') {
    confirmDialog({title:'وصلتي لحد خطة الأعمال', confirmText:'فهمت',
      body:'خطة الأعمال فيها مول المحل + <b>4 خدامة</b> كحد أقصى (تيليفون المحل + 4 هواتف زايدة)، وما يمكنش تفوتهم. الخدامة اللي عندك دابا باقيين كيفما هما — غير الزيادة واقفة.'});
    return;
  }
  upgradeDialog({need: eff === 'basic' ? 'pro' : 'business', title: t('وصلتي لحد خطتك'),
    body: (eff === 'basic'
      ? 'الأساسية فيها تيليفون واحد ديال مول المحل، بلا خدامة. الاحترافية كتزيد خدام واحد في تيليفون ثاني، والأعمال حتى 4 خدامة.'
      : 'الاحترافية فيها مول المحل + خدام واحد. الأعمال كتوصّل حتى مول المحل + 4 خدامة (تيليفون المحل + 4 هواتف زايدة).')
      + ' الخدامة اللي عندك دابا باقيين — غير الزيادة كتوقف حتى ترقّي.',
    currentLine: eff === 'basic' ? 'بلا خدامة' : 'مول المحل + خدام واحد',
    targetLine: eff === 'basic' ? 'مول المحل + خدام واحد' : 'مول المحل + 4 خدامة'});
}
const productById = (id) => recordById(S.products, id);
const customerById = (id) => recordById(S.customers, id);
const saleNet = (s) => Math.max(0, round2(s.total - (s.returnedTotal || 0)));
const saleOutstanding = (s) => Math.max(0, round2(saleNet(s) - s.paid));
/* الرجيع: نقص الكريدي هو غير اللي باقي بالصح على ديك البيعة من بعد
   ما تخلّص عند البيعة والأداءات المخصصة ليها؛ الباقي كيترجع كاش */
const returnDebtReduced = (amount, saleNetBefore, paid, paymentsForSale) =>
  round2(Math.min(amount, Math.max(0, saleNetBefore - (paid || 0) - (paymentsForSale || 0))));
function paymentsAllocatedToSale(sale) {
  if (!sale?.customerId) return 0;
  let pool = round2((S.payments || [])
    .filter(p=>p.customerId===sale.customerId && !isFutureDate(p.date))
    .reduce((a,p)=>a+p.amount,0));
  const mine = [...S.sales].filter(x=>x.customerId===sale.customerId)
    .sort((a,b)=>(a.date-b.date)||String(a.id).localeCompare(String(b.id)));
  for (const x of mine) {
    const due = Math.max(0, round2(saleNet(x) - (x.paid || 0)));
    const alloc = Math.min(pool, due);
    if (x.id === sale.id) return alloc;
    pool = round2(pool - alloc);
    if (pool <= 0) return 0;
  }
  return 0;
}
const saleSubtotal = (s) => s.subtotal !== undefined ? s.subtotal : round2(s.total + (s.discount || 0));
const saleProfit = (s) => {
  const gross = s.items.reduce((a,l)=>a + (l.sell - l.buy) * (l.qty - (l.returnedQty||0)), 0);
  const sub = saleSubtotal(s);
  const remainGross = s.items.reduce((a,l)=>a + l.sell * (l.qty - (l.returnedQty||0)), 0);
  const discShare = sub > 0 ? (s.discount || 0) * (remainGross / sub) : 0;
  return round2(gross - discShare);
};
/* تاريخ الصلاحية: شحال بقى من نهار */
const expiryDaysLeft = (p) => p.expiry ? Math.round((startOfDay(p.expiry) - startOfDay(Date.now())) / DAY) : null;
const expiryBadge = (p) => {
  const d = expiryDaysLeft(p);
  if (d === null) return '';
  if (d < 0) return '<span class="badge red">فاتت الصلاحية</span>';
  if (d === 0) return '<span class="badge red">الصلاحية اليوم</span>';
  if (d <= 7) return `<span class="badge amber">${t('الصلاحية في')} ${d} ${tn(d,'نهار','أيام')}</span>`;
  if (d <= 30) return `<span class="badge grey">${t('الصلاحية في')} ${d} ${tn(d,'نهار','أيام')}</span>`;
  return '';
};
const expiringSoon = () => activeProducts()
  .filter(p => { const d = expiryDaysLeft(p); return d !== null && d <= 30 && p.qty > 0; })
  .sort((a,b) => expiryDaysLeft(a) - expiryDaysLeft(b));
/* ديون الموردين: الشراء يقدر يتخلص جزئياً والباقي يبقى دين */
const purchaseOutstanding = (pu) => Math.max(0, round2(pu.total - (pu.paid ?? pu.total)));
function supplierBalances() {
  const map = {};
  for (const pu of S.purchases) {
    const name = (pu.supplier || '').trim(); if (!name) continue;
    map[name] = map[name] || {supplier:name, total:0, paid:0, lastDate:0};
    map[name].total = round2(map[name].total + pu.total);
    map[name].paid = round2(map[name].paid + (pu.paid ?? pu.total));
    map[name].lastDate = Math.max(map[name].lastDate, pu.date);
  }
  for (const sp of (S.supplierPayments || []).filter(x=>!isFutureDate(x.date))) {
    const name = (sp.supplier || '').trim(); if (!name) continue;
    map[name] = map[name] || {supplier:name, total:0, paid:0, lastDate:0};
    map[name].paid = round2(map[name].paid + sp.amount);
    map[name].lastDate = Math.max(map[name].lastDate, sp.date);
  }
  return Object.values(map).map(x => ({...x, balance: Math.max(0, round2(x.total - x.paid))}))
    .sort((a,b) => b.balance - a.balance);
}
const totalSupplierDebt = () => round2(supplierBalances().reduce((a,x)=>a+x.balance,0));
/* البحث بأي كود: QR ديالنا ولا باركود المصنع */
const findByAnyCode = (raw) => {
  const code = String(raw || '').trim().toUpperCase();
  if (!code) return null;
  return activeProducts().find(x => x.code === code || (x.barcode && x.barcode === code)) || null;
};
const productMatches = (p, q) => !q || norm(p.name).includes(norm(q)) ||
  norm(p.code).includes(norm(q)) || (p.barcode && p.barcode.includes(String(q).trim()));
function customerBalance(cid) {
  const owed = S.sales.filter(s=>s.customerId===cid).reduce((a,s)=>a+saleOutstanding(s),0);
  /* دفعة بتاريخ في المستقبل ما كتنقصش الكريدي حتى يوصل نهارها */
  const paid = S.payments.filter(p=>p.customerId===cid && !isFutureDate(p.date)).reduce((a,p)=>a+p.amount,0);
  return round2(owed - paid);
}
const totalOutstanding = () => round2(activeCustomers().reduce((a,c)=>a+Math.max(0,customerBalance(c.id)),0));
const lowStock = () => activeProducts().filter(p => p.qty <= p.threshold).sort((a,b)=>a.qty-b.qty);
const salesOn = (dayStart) => S.sales.filter(s => startOfDay(s.date) === dayStart);
const dayRevenue = (dayStart) => round2(salesOn(dayStart).reduce((a,s)=>a+saleNet(s),0));
function periodStats(from, to) {
  const sales = S.sales.filter(s => s.date >= from && s.date < to);
  const revenue = round2(sales.reduce((a,s)=>a+saleNet(s),0));
  const profit = round2(sales.reduce((a,s)=>a+saleProfit(s),0));
  /* المدفوع عند البيعة كيتحسب على المجموع الأصلي، والاسترجاع النقدي كيتنقص مرة وحدة في refunds.
   (قبل: min(paid, saleNet) كان كينقص الاسترجاع من المدفوع، ومن بعد refunds كتنقصو ثاني مرة.) */
  const paidAtSale = sales.reduce((a,s)=>a+Math.min(s.paid, s.total),0);
  const payList = S.payments.filter(p=>p.date>=from && p.date<to && !isFutureDate(p.date));
  const payments = payList.reduce((a,p)=>a+p.amount,0);
  const retList = S.returns.filter(r=>r.date>=from && r.date<to);
  const refunds = retList.reduce((a,r)=>a+(r.cashRefund||0),0);
  const collected = round2(paidAtSale + payments - refunds);
  const creditProfit = round2(sales.reduce((a,s)=>{
    const net = saleNet(s); if (!net) return a;
    return a + saleProfit(s) * (saleOutstanding(s) / net);
  },0));
  const expList = S.expenses.filter(e=>e.date>=from && e.date<to && !isFutureDate(e.date));
  const expenses = round2(expList.reduce((a,e)=>a+e.amount,0));
  /* تعريف واحد للصافي النقدي في كل الشاشات (الرئيسية/التقارير/ملخص الفترة/الطبع/واتساب):
     الصافي النقدي = اللي تخلّص − المصاريف − تخليص ديون الموردين − الشراء المخلّص.
     الربح بوحدو وما كيدخلش في هاد الحساب. */
  const supPayList = (S.supplierPayments||[]).filter(x=>x.date>=from && x.date<to && !isFutureDate(x.date));
  const supplierPayments = round2(supPayList.reduce((a,x)=>a+x.amount,0));
  const purList = S.purchases.filter(x=>x.date>=from && x.date<to && !isFutureDate(x.date));
  const purchasesPaid = round2(purList.reduce((a,x)=>a+(x.paid ?? x.total),0));
  const supplierOut = round2(supplierPayments + purchasesPaid);
  const cashOut = round2(expenses + supplierOut);
  const netCash = round2(collected - cashOut);
  const topMap = {};
  sales.forEach(s => s.items.forEach(l => {
    const q = l.qty - (l.returnedQty||0); if (q <= 0) return;
    topMap[l.name] = topMap[l.name] || {name:l.name, qty:0, revenue:0, profit:0};
    const dFactor = saleSubtotal(s) > 0 ? s.total / saleSubtotal(s) : 1;
    topMap[l.name].qty += q; topMap[l.name].revenue += q*l.sell*dFactor; topMap[l.name].profit += q*(l.sell*dFactor-l.buy);
  }));
  const top = Object.values(topMap).sort((a,b)=>b.revenue-a.revenue).slice(0,6);
  const movementCount = sales.length + payList.length + retList.length + expList.length + supPayList.length + purList.length;
  return {sales, count:sales.length, revenue, profit, collected, refunds: round2(refunds),
    movementCount, hasMovement: movementCount > 0,
    collectedProfit: round2(profit - creditProfit), creditProfit, expenses,
    supplierPayments, purchasesPaid, supplierOut, cashOut, netCash, net: netCash, top};
}

/* ---------- QR ---------- */
function qrSvg(text, size=160) {
  try {
    const qr = qrcode(0, 'M');
    qr.addData(text); qr.make();
    const n = qr.getModuleCount(), quiet = 4, cell = size / (n + quiet * 2), off = quiet * cell;
    let rects = '';
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++)
      if (qr.isDark(r,c)) rects += `<rect x="${(off + c*cell).toFixed(1)}" y="${(off + r*cell).toFixed(1)}" width="${(cell+0.6).toFixed(1)}" height="${(cell+0.6).toFixed(1)}"/>`;
    return `<svg viewBox="0 0 ${size} ${size}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="QR ${esc(text)}"><rect width="${size}" height="${size}" fill="#fff"/><g fill="#05332f">${rects}</g></svg>`;
  } catch { return `<div class="tiny">${esc(text)}</div>`; }
}

/* ---------- توست / ورقة / تأكيد ---------- */
function toast(msg, type='ok') {
  /* رسالة وحدة في كل مرة: الجديدة كتحيّد اللي قبلها باش ما يتكدّسوش */
  const root = $('#toastRoot');
  if (root) root.innerHTML = '';
  const el = document.createElement('div');
  el.className = 'toast' + (type==='error' ? ' error' : '');
  el.innerHTML = `${icon(type==='error' ? 'alert' : 'check')}<span>${esc(msg)}</span>`;
  (root || $('#toastRoot')).appendChild(el);
  setTimeout(() => { el.style.opacity='0'; el.style.transition='opacity .3s'; setTimeout(()=>el.remove(), 320); }, 2900);
}
let sheetCleanup = null, sheetLocked = false, sheetHistoryPushed = false, suppressPop = false;
function openSheet(title, bodyHtml, onMount, opts = {}) {
  closeSheet(true, {keepHistory: true});
  /* مدخل في تاريخ المتصفح باش زر الرجوع في Android يسد الشيت
     بدل ما يخرج من التطبيق */
  if (!sheetHistoryPushed) {
    try { history.pushState({hanoutiSheet: 1}, '', location.href); sheetHistoryPushed = true; } catch {}
  }
  sheetLocked = !!opts.locked;
  const root = $('#sheetRoot');
  root.innerHTML = `<div class="sheet-backdrop" id="sheetBackdrop">
    <div class="sheet" role="dialog" aria-modal="true" aria-label="${esc(title)}">
      <div class="sheet-grip"></div>
      <div class="sheet-head"><div class="sheet-title">${esc(title)}</div>
      ${sheetLocked ? '' : `<button class="sheet-close" id="sheetClose" aria-label="سد">${icon('x')}</button>`}</div>
      <div id="sheetBody">${bodyHtml}</div>
    </div></div>`;
  document.body.style.overflow = 'hidden';
  const closeBtn = $('#sheetClose'); if (closeBtn) closeBtn.onclick = () => closeSheet();
  $('#sheetBackdrop').addEventListener('click', (e) => { if (e.target.id === 'sheetBackdrop') closeSheet(); });
  if (onMount) sheetCleanup = onMount($('#sheetBody')) || null;
}
function closeSheet(force = false, opts = {}) {
  if (sheetLocked && !force) return;
  sheetLocked = false;
  if (sheetHistoryPushed && !opts.fromPop && !opts.keepHistory) {
    sheetHistoryPushed = false; suppressPop = true;
    try { history.back(); } catch { suppressPop = false; }
  }
  if (sheetCleanup) { try { sheetCleanup(); } catch{} sheetCleanup = null; }
  $('#sheetRoot').innerHTML = '';
  document.body.style.overflow = '';
}
function confirmDialog({title, body, confirmText='تأكيد', danger=false}) {
  return new Promise((resolve) => {
    openSheet(title, `
      <p class="muted" style="margin:0 0 20px;line-height:1.8">${body}</p>
      <div style="display:flex;gap:10px">
        <button class="btn ${danger?'btn-danger':'btn-primary'}" id="cfYes" style="flex:1">${esc(confirmText)}</button>
        <button class="btn btn-ghost" id="cfNo" style="flex:1">رجوع</button>
      </div>`, (root) => {
      $('#cfYes', root).onclick = () => { closeSheet(); resolve(true); };
      $('#cfNo', root).onclick = () => { closeSheet(); resolve(false); };
    });
  });
}
const emptyState = (ic, title, sub, btnHtml='') => `
  <div class="empty"><div class="eic">${icon(ic)}</div><h3>${esc(title)}</h3><p>${esc(sub)}</p>${btnHtml}</div>`;

/* ---------- التنقل ---------- */
const UI = { route:'home', params:{}, productQ:'', productCat:'الكل', productSort:'newest',
  customerQ:'', archiveQ:'', archiveType:'all', reportPeriod:'month', cart:[], labelSel:{},
  discountMode:'amount', discountValue:'', productLimit:50 };
const NAV = [
  {route:'home', label:'الرئيسية', ic:'home'},
  {route:'products', label:'المنتوجات', ic:'box'},
  {route:'sell', label:'بيع / سكان', ic:'scan', center:true},
  {route:'customers', label:'الزبناء', ic:'users'},
  {route:'more', label:'المزيد', ic:'more'}
];
const NAV_PARENT = {purchase:'more', adjust:'more', reports:'more', archive:'more',
  labels:'more', plans:'more', settings:'more', update:'more', product:'products', customer:'customers'};
function renderNav() {
  const active = NAV_PARENT[UI.route] || UI.route;
  const low = new Set([...lowStock(), ...expiringSoon()].map(p=>p.id)).size;
  const held = (S.heldCarts || []).length;
  $('#bottomNav').innerHTML = NAV.map(n => n.center
    ? `<button class="nav-center" data-route="${n.route}" aria-label="${esc(n.label)}${held ? ` — ${held} سلة معلّقة` : ''}">
         <span class="scan-fab">${icon(n.ic)}</span><span>${n.label}</span>
         ${held ? `<span class="nav-badge held-badge num">${held}</span>` : ''}</button>`
    : `<button class="nav-item ${active===n.route?'active':''}" data-route="${n.route}">
         ${icon(n.ic)}<span>${n.label}</span>
         ${n.route==='products' && low ? `<span class="nav-badge num">${low}</span>` : ''}
       </button>`).join('');
  $$('#bottomNav [data-route]').forEach(b => b.onclick = () => go(b.dataset.route));
}
/* ---------- بقاء نفس الصفحة بعد التحديث ----------
   الصفحة الحالية في الـhash (#/products?cat=…) باش التحديث والرجوع/التقدم
   يبقاو في نفس البلاصة، وآخر صفحة محفوظة محلياً لإعادة فتح التطبيق بلا hash.
   الأوراق المنبثقة (تفاصيل منتوج/زبون…) ما كترجعش — غير الصفحة وحالة الفلاتر. */
const ROUTES = ['home','products','sell','customers','more','purchase','adjust',
  'reports','archive','labels','cheques','plans','settings','update','workers','changelog'];
const LAST_ROUTE_KEY = 'hanouti:last-route';
const CART_KEY = 'hanouti:cart-session';
let restoreScrollY = null;
function routeHash(route = UI.route) {
  const q = new URLSearchParams();
  if (route === 'products') {
    if (UI.productQ) q.set('q', UI.productQ);
    if (UI.productCat && UI.productCat !== 'الكل') q.set('cat', UI.productCat);
    if (UI.productSort && UI.productSort !== 'newest') q.set('sort', UI.productSort);
  } else if (route === 'customers') {
    if (UI.customerQ) q.set('q', UI.customerQ);
  } else if (route === 'archive') {
    if (UI.archiveQ) q.set('q', UI.archiveQ);
    if (UI.archiveType && UI.archiveType !== 'all') q.set('type', UI.archiveType);
  } else if (route === 'reports') {
    if (UI.reportPeriod && UI.reportPeriod !== 'month') q.set('period', UI.reportPeriod);
    if (UI.reportFrom) q.set('from', UI.reportFrom);
    if (UI.reportTo) q.set('to', UI.reportTo);
  }
  const qs = q.toString();
  return '#/' + route + (qs ? '?' + qs : '');
}
function parseRouteHash(hash) {
  const m = String(hash || '').match(/^#\/(\w+)(?:\?(.*))?$/);
  if (!m || !ROUTES.includes(m[1])) return null;
  const q = new URLSearchParams(m[2] || '');
  return {route: m[1], q};
}
function applyRouteHash(hash) {
  const parsed = parseRouteHash(hash);
  if (!parsed) return false;
  const {route, q} = parsed;
  UI.route = route; UI.params = {};
  if (route === 'products') {
    UI.productQ = q.get('q') || '';
    UI.productCat = q.get('cat') || 'الكل';
    UI.productSort = PRODUCT_SORTS.some(s => s.id === q.get('sort')) ? q.get('sort') : 'newest';
  } else if (route === 'customers') UI.customerQ = q.get('q') || '';
  else if (route === 'archive') {
    UI.archiveQ = q.get('q') || '';
    UI.archiveType = q.get('type') || 'all';
  } else if (route === 'reports') {
    UI.reportPeriod = q.get('period') || 'month';
    UI.reportFrom = q.get('from') || UI.reportFrom;
    UI.reportTo = q.get('to') || UI.reportTo;
  }
  return true;
}
function saveLastRoute() {
  try { localStorage.setItem(LAST_ROUTE_KEY, routeHash()); } catch {}
}
function syncRouteHash() {
  /* تبديل فلتر/بحث: كنحدّثو الـhash بلا ما نعمّرو تاريخ الرجوع */
  try { history.replaceState(null, '', routeHash()); } catch {}
  saveLastRoute();
}
function saveScroll() {
  try { sessionStorage.setItem('hanouti:scroll:' + UI.route, String(window.scrollY || 0)); } catch {}
}
function savedScroll(route) {
  try { return Number(sessionStorage.getItem('hanouti:scroll:' + route)) || 0; } catch { return 0; }
}
function persistCart() {
  try {
    sessionStorage.setItem(CART_KEY, JSON.stringify({
      cart: UI.cart, discountMode: UI.discountMode, discountValue: UI.discountValue}));
  } catch {}
}
function restoreCart() {
  try {
    const raw = JSON.parse(sessionStorage.getItem(CART_KEY) || 'null');
    if (!raw || !Array.isArray(raw.cart)) return;
    UI.cart = raw.cart.filter(l => l && productById(l.productId) && !productById(l.productId).deleted
      && Number(l.qty) > 0 && productById(l.productId).qty > 0)
      .map(l => ({productId: l.productId,
        qty: Math.min(round2(Number(l.qty)), productById(l.productId).qty)}));
    if (['amount','pct'].includes(raw.discountMode)) UI.discountMode = raw.discountMode;
    UI.discountValue = Number.isFinite(Number(raw.discountValue)) && Number(raw.discountValue) > 0
      ? String(Number(raw.discountValue)) : '';
  } catch {}
}
function restoreRouteOnLoad() {
  /* الـhash أولاً (تحديث/رابط)، وإلا آخر صفحة محفوظة (إعادة فتح التطبيق) */
  if (applyRouteHash(location.hash)) { restoreScrollY = savedScroll(UI.route); return; }
  let last = null;
  try { last = localStorage.getItem(LAST_ROUTE_KEY); } catch {}
  if (last && applyRouteHash(last)) {
    restoreScrollY = savedScroll(UI.route);
    try { history.replaceState(null, '', routeHash()); } catch {}
  }
}
window.addEventListener('popstate', () => {
  if (suppressPop) { suppressPop = false; return; }
  if (!$('#sheetRoot').innerHTML) return;
  if (sheetLocked) {
    try { history.pushState({hanoutiSheet: 1}, '', location.href); } catch {}
    return;
  }
  sheetHistoryPushed = false;
  closeSheet(false, {fromPop: true});
});
window.addEventListener('hashchange', () => {
  /* الرجوع/التقدم في المتصفح: كنرجعو للصفحة وموضع التمرير ديالها */
  saveScroll();
  if (!applyRouteHash(location.hash)) return;
  closeSheet();
  restoreScrollY = savedScroll(UI.route);
  saveLastRoute();
  render();
});
let scrollSaveTimer = null;
window.addEventListener('scroll', () => {
  clearTimeout(scrollSaveTimer);
  scrollSaveTimer = setTimeout(saveScroll, 150);
}, {passive: true});
function go(route, params={}) {
  saveScroll();
  UI.route = ROUTES.includes(route) ? route : 'home'; UI.params = params;
  try { history.pushState(null, '', routeHash()); } catch {}
  saveLastRoute();
  window.scrollTo({top:0});
  render();
}
let installPromptEvent = null;
window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); installPromptEvent = e; });
function activationCodeField(id, withIcon = true) {
  return `<div class="code-field">${withIcon ? icon('key') : ''}<input id="${id}" type="text" dir="ltr" autocomplete="off" autocapitalize="characters" autocorrect="off" spellcheck="false" enterkeyhint="done" placeholder="HNT2-XXXX-XXXX-…"></div>`;
}
function viewTrialEnded(el) {
  const expired = subscriptionExpired();
  el.innerHTML = `
    <div class="card trial-ended">
      <span class="upgrade-ic">${icon('crown')}</span>
      <div class="page-title" style="text-align:center">${expired ? 'سالات مدة الاشتراك' : t('انتهت مدة التجربة')}</div>
      <p class="muted" style="line-height:1.9;text-align:center">${expired
        ? 'سلا الاشتراك ديالك. التطبيق مقفل على مول المحل والخدامة بجوج حتى يتجدّد الاشتراك، ولكن البيانات كاملة وباقية كيفما هي — ما تمسح والو.'
        : 'سالات 14 يوم ديال التجربة المجانية. البيع والمنتوجات مقفلين حتى تفعّل خطتك، ولكن بياناتك كاملة وباقية كيفما هي — ما تمسح والو.'}</p>
      <div class="field activation-field"><label>عندي كود تفعيل</label>
        ${activationCodeField('trialActivationCode')}</div>
      <button class="btn btn-amber btn-block" id="trialActivateBtn">${icon('check')} فعّل الكود</button>
      <a class="btn btn-primary btn-block" target="_blank" rel="noopener" style="margin-top:10px"
        href="${planWhatsAppUrl(PLANS[0], 1)}">${icon('whatsapp')} ${t('فعّل خطتك بواتساب')}</a>
      ${workerCan('backup') ? `<button class="btn btn-ghost btn-block" id="trialBackupBtn" style="margin-top:10px">${icon('download')} ${t('نزّل نسخة احتياطية')}</button>
      <div class="tiny muted" style="text-align:center;margin-top:10px">تقدر تنزّل بياناتك كاملة حتى إلا ما خلصتيش دابا.</div>` : ''}
      ${S.settings.workerMode ? `<button class="btn btn-ghost btn-block" id="lockedWorkerSignOut" style="margin-top:10px">${icon('logout')} تسجيل الخروج</button>` : ''}
    </div>`;
  const tb = $('#trialBackupBtn', el); if (tb) tb.onclick = () => exportBackup();
  const lws = $('#lockedWorkerSignOut', el); if (lws) lws.onclick = () => signOutWorker();
  $('#trialActivateBtn', el).onclick = async () => {
    const code = $('#trialActivationCode', el).value;
    const res = await verifyActivationCode(code);
    if (!res) { toast('هاد الكود ما صحيحش، تأكد منو وعاود', 'error'); return; }
    if (Date.now() > res.expiryAt) { toast('هاد الكود سالات الصلاحية ديالو', 'error'); return; }
    S.meta.plan = res.plan; S.meta.planSince = Date.now();
    S.meta.activation = {plan: res.plan, expiryAt: res.expiryAt, serial: res.serial,
      code: String(code).trim().toUpperCase().replace(/\s+/g, '')};
    activationVerifiedKey = activationKeyOf(S.meta.activation);
    save(); render();
    showActivationReceipt(res);
  };
}
function render() {
  enforceActivationExpiry();
  const workerBlocked = {reports:'reports', archive:'reports', customers:'customers', cheques:'cheques', purchase:'stockIn', adjust:'stockIn', labels:'products', settings:'settings', plans:'settings', update:'settings', workers:'settings', changelog:'reports'};
  if (workerBlocked[UI.route] && !workerCan(workerBlocked[UI.route])) {
    UI.route = 'home';
    setTimeout(() => toast('هاد البلاصة مخفية على الخدام — صاحب الحانوت كيتحكم فيها من الإعدادات', 'error'), 60);
  }
  const viewEl = $('#view');
  viewEl.dataset.route = UI.route;
  viewEl.style.animation = 'none'; void viewEl.offsetWidth; viewEl.style.animation = '';
  $('#shopNameLabel').textContent = (!S.settings.shopName || S.settings.shopName === 'حانوتي')
    ? appName() : S.settings.shopName;
  $('#lockBtn').hidden = !S.settings.pinHash;
  $('#lockBtn').innerHTML = icon('lock');
  renderNav();
  const views = {home:viewHome, products:viewProducts, sell:viewSell, customers:viewCustomers,
    more:viewMore, purchase:viewPurchase, adjust:viewAdjust, reports:viewReports,
    archive:viewArchive, labels:viewLabels, cheques:viewCheques, plans:viewPlans, settings:viewSettings, update:viewUpdate, workers:viewWorkers, changelog:viewChangelog};
  if (subscriptionLocked()) viewTrialEnded($('#view'));
  else (views[UI.route] || viewHome)($('#view'));
  translateDom(document.body);
  animateNumbers($('#view'));
  bindSelectableCards($('#view'));
  persistCart();
  if (restoreScrollY !== null) {
    const y = restoreScrollY; restoreScrollY = null;
    (window.requestAnimationFrame || ((f)=>f()))(() => window.scrollTo({top: y}));
  }
}

/* ---------- الرئيسية ---------- */
function viewHome(el) {
  const today = startOfDay(Date.now());
  const st = periodStats(today, today + DAY);
  const low = lowStock();
  const expiring = expiringSoon();
  const supplierDebt = totalSupplierDebt();
  const owed = totalOutstanding();
  const days = [...Array(7)].map((_,i) => today - (6-i)*DAY);
  const revs = days.map(dayRevenue);
  const maxRev = Math.max(...revs, 1);
  const recent = [...S.sales].sort(byNewest).slice(0,5);
  const hide = profitHidden();
  el.innerHTML = `
    <div class="page-head"><div>
      <div class="page-title">${t('السلام')}${LANG==='ar'?'،':','} <span data-no-i18n>${esc(S.settings.ownerName || t('أستاذ'))}</span></div>
      <div class="page-sub">${dayName(Date.now())} ${fmtDate(Date.now())} — ${t('شنو واقع في الحانوت اليوم؟')}</div>
    </div></div>

    ${installPromptEvent && !window.matchMedia('(display-mode: standalone)').matches ? `
    <div class="install-banner"><img src="icons/icon-192.png" alt="حانوتي">
      <div class="row-main"><b>ثبّت حانوتي في تلفونك</b>
        <div class="tiny" style="color:#bfe3da">غادي يولي بحال تطبيق عادي، بأيقونة في الشاشة الرئيسية وبلا متصفح.</div></div>
      <button class="btn btn-amber btn-sm" id="installBtn">ثبّت</button></div>` : ''}


    ${trialBannerHtml()}
    ${backupReminderDue() ? `
    <div class="card backup-reminder">
      <div class="backup-reminder-head"><span class="mic">${icon('shield')}</span>
        <b>${t('وقت النسخة الاحتياطية الأسبوعية')}</b></div>
      <p class="muted small" style="line-height:1.8;margin:8px 0 12px">${t(S.settings.lastBackupAt
        ? 'دازت 7 أيام بلا نسخة احتياطية مشفّرة. نزّل وحدة وخليها برا التيليفون باش ما تضيعش معلومات الزبناء والكريدي.'
        : 'ما درتي حتى نسخة احتياطية مشفّرة بعد. نزّل وحدة وخليها برا التيليفون باش ما تضيعش معلومات الزبناء والكريدي.')}</p>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
        <button class="btn btn-primary" id="backupNowBtn">${icon('download')} ${t('نزّل نسخة دابا')}</button>
        <button class="btn btn-ghost" id="backupSnoozeBtn">${icon('clock')} ${t('ذكّرني بعد أسبوع')}</button>
      </div>
    </div>` : ''}

    ${updateCardHtml()}
    <div class="card hero-card">
      <div class="hero-label">${t('مبيعات اليوم')} (${st.count} ${tn(st.count,'عملية','عمليات')})</div>
      <div class="hero-amount">${animMoney(st.revenue,'homeRev')}</div>
      <div class="hero-row">
        <div class="hero-stat"><div class="k">الربح ديال اليوم</div>
          <div class="v">${hide ? '••••••' : animMoney(st.profit,'homeProfit')}
            <button class="eye-btn" id="eyeBtn" aria-label="إظهار أو إخفاء الربح">${icon(hide?'eyeOff':'eye')}</button></div></div>
        <div class="hero-stat"><div class="k">تخلّص في الصندوق</div>
          <div class="v">${animMoney(st.collected,'homeCollected')}</div></div>
      </div>
    </div>

    <div class="section-title">إجراءات سريعة</div>
    <div class="quick-grid">
      <button class="quick-btn primary" data-go="sell"><span class="qic">${icon('scan')}</span>بيع بالسكان</button>
      <button class="quick-btn" data-go="purchase"><span class="qic">${icon('truck')}</span>دخّل سلعة</button>
      <button class="quick-btn amber-q" data-go="customers"><span class="qic">${icon('wallet')}</span>الكريدي</button>
      <button class="quick-btn" data-go="reports"><span class="qic">${icon('chart')}</span>الفلوس</button>
    </div>

    <div class="grid-2" style="margin-top:14px">
      <div class="stat-card"><div class="stat-ic amber">${icon('clock')}</div>
        <div class="stat-k">باقي عند الزبناء (كريدي)</div><div class="stat-v">${animMoney(owed,'homeOwed')}</div></div>
      <div class="stat-card"><div class="stat-ic ${low.length?'red':'green'}">${icon('alert')}</div>
        <div class="stat-k">منتوجات قربات تسالي</div><div class="stat-v">${animNum(low.length,'homeLow')}</div></div>
      <div class="stat-card"><div class="stat-ic teal">${icon('boxes')}</div>
        <div class="stat-k">قيمة المخزون (بالشراء)</div>
        <div class="stat-v">${pMoney(round2(activeProducts().reduce((a,p)=>a+p.qty*p.buy,0)))}</div></div>
      <div class="stat-card"><div class="stat-ic green">${icon('trend')}</div>
        <div class="stat-k">ربح آخر 7 أيام</div>
        <div class="stat-v">${hide ? '••••••' : animMoney(periodStats(today-6*DAY, today+DAY).profit,'homeProfit7')}</div></div>
      <button class="stat-card" data-go="purchase" style="text-align:start;font:inherit;cursor:pointer">
        <div class="stat-ic ${supplierDebt>0?'amber':'green'}">${icon('truck')}</div>
        <div class="stat-k">عليك للموردين دابا</div><div class="stat-v">${animMoney(supplierDebt,'homeSupplier')}</div></button>
      <button class="stat-card" data-go="products" style="text-align:start;font:inherit;cursor:pointer">
        <div class="stat-ic ${expiring.length?'red':'green'}">${icon('calendar')}</div>
        <div class="stat-k">قربات تسالي صلاحيتها</div>
        <div class="stat-v">${animNum(expiring.length,'homeExpiring')}</div></button>
    </div>
    <button class="btn btn-ghost btn-block" id="dayCloseBtn" style="margin-top:14px">${icon('receipt')} ملخص اليوم</button>

    <div class="section-title">${icon('chart')} مبيعات آخر 7 أيام</div>
    <div class="card"><div class="chart">
      ${days.map((d,i)=>`<div class="chart-col">
        <div class="chart-val num">${revs[i] ? fmt(revs[i]) : ''}</div>
        <div class="chart-bar ${i===6?'today':''}" style="height:${Math.max(3, revs[i]/maxRev*82)}px"></div>
        <div class="chart-day">${i===6 ? 'اليوم' : dayName(d).slice(0,7)}</div></div>`).join('')}
    </div></div>

    ${planFeature('cheques') && workerCan('cheques') && chequeDueSoon().length ? `<div class="section-title">${icon('wallet')} شيكات قرب الاستحقاق ديالها</div>
      <div class="list">${chequeDueSoon().slice(0,4).map(c=>`
        <button class="row-item" data-go="cheques"><span class="thumb-ph">${icon('wallet')}</span>
          <span class="row-main"><span class="row-title" data-no-i18n>${esc(c.person)}</span>
          <span class="row-sub">${c.direction==='received'?'شيك خديتيه':'شيك عطيتيه'} · الاستحقاق ${fmtDateShort(c.dueDate)}</span></span>
          <span class="row-end"><span class="row-amount">${money(c.amount)}</span>
          <div>${c.dueDate < today ? '<span class="badge red">فات التاريخ</span>' : '<span class="badge amber">قرب</span>'}</div></span>
        </button>`).join('')}</div>` : ''}
    ${expiring.length ? `<div class="section-title">${icon('calendar')} قربات تسالي صلاحيتها</div>
      <div class="list">${expiring.slice(0,4).map(p=>`
        <button class="row-item" data-product="${esc(p.id)}">${thumbHtml(p)}
          <span class="row-main"><span class="row-title" data-no-i18n>${esc(p.name)}</span>
          <span class="row-sub">${t('عندك')} <b class="num">${fmt(p.qty)}</b> ${esc(t(p.unit))} · ${t('الصلاحية:')} ${fmtDateShort(p.expiry)}</span></span>
          ${expiryBadge(p)}
        </button>`).join('')}</div>` : ''}

    ${low.length ? `<div class="section-title restock-head">${icon('alert')}<span class="section-title-text">خاصك تجيب هاد السلعة</span>
      <span class="spacer"></span>
      <a class="link-btn" target="_blank" rel="noopener"
        href="https://wa.me/?text=${encodeURIComponent(lowStockListText())}">${icon('whatsapp')} لائحة الشراء</a>
      <button class="link-btn" data-go="purchase">دخّل سلعة</button></div>
      <div class="list">${low.slice(0,4).map(p=>`
        <div class="row-item low-row">
          <button class="row-open" data-product="${esc(p.id)}">${thumbHtml(p)}
            <span class="row-main"><span class="row-title" data-no-i18n>${esc(p.name)}</span>
            <span class="row-sub">${t('بقات')} <b class="num">${fmt(p.qty)}</b> ${esc(t(p.unit))} — ${t('الحد')} <span class="num">${fmt(p.threshold)}</span></span></span>
            <span class="badge ${p.qty<=0?'red':'amber'}">${p.qty<=0?'سالات':'قربات تسالي'}</span>
          </button>
          <button class="btn btn-amber btn-sm add-stock-btn" data-addstock="${esc(p.id)}">${icon('plus')} زيد</button>
        </div>`).join('')}</div>` : ''}

    <div class="section-title">${icon('receipt')} آخر المبيعات
      <span class="spacer"></span><button class="link-btn" data-go="archive">الأرشيف كامل</button></div>
    ${recent.length ? `<div class="list">${recent.map(s=>saleRow(s)).join('')}</div>`
      : `<div class="card">${emptyState('cart','مازال ما بعت والو','أول عملية بيع غادي تبان هنا.',
          `<button class="btn btn-primary" data-go="sell">${icon('scan')} بدا البيع</button>`)}</div>`}
  `;
  $('#eyeBtn', el).onclick = () => toggleHideProfit();
  const ib = $('#installBtn', el);
  if (ib) ib.onclick = async () => { installPromptEvent.prompt();
    const choice = await installPromptEvent.userChoice.catch(()=>null);
    if (choice?.outcome === 'accepted') { installPromptEvent = null; render(); } };
  const bb = $('#backupNowBtn', el); if (bb) bb.onclick = () => exportBackup();
  const bs = $('#backupSnoozeBtn', el); if (bs) bs.onclick = () => { snoozeBackupReminder(); render(); };
  const un = $('#updateNowBtn', el);
  if (un) un.onclick = () => { if (updateState.manifest) applyUpdate(); else { go('update'); checkForUpdate(true); } };
  const us = $('#updateSnoozeBtn', el);
  if (us) us.onclick = () => { snoozeUpdateCard(updateCardLatest()); render(); };
  bindGo(el);
  $('#dayCloseBtn', el).onclick = () => openDayClose();
  $$('[data-product]', el).forEach(b => b.onclick = () => openProductDetail(b.dataset.product));
  $$('[data-addstock]', el).forEach(b => b.onclick = () => openQuickStockIn(productById(b.dataset.addstock)));
  $$('[data-sale]', el).forEach(b => b.onclick = () => openSaleDetail(b.dataset.sale));
}
function lowStockListText() {
  const lines = lowStock().map(p =>
    `• ${p.name} — بقات ${fmt(p.qty)} ${p.unit}، خاصنا نجيبو ${fmt(Math.max(p.threshold * 2 - p.qty, p.threshold))} ${p.unit}`);
  return [`لائحة الشراء — ${S.settings.shopName} (${fmtDateShort(Date.now())})`, ...lines].join('\n');
}
function bindGo(root) { $$('[data-go]', root).forEach(b => b.onclick = () => go(b.dataset.go)); }
/* بطاقات الأرقام: الضغط عليها كيختارها بإطار ورفعة خفيفة (بلا تحديد أزرق للنص)،
   والضغط على وحدة أخرى كيحيّد الاختيار من اللي قبلها في نفس المجموعة. */
function toggleSelectedCard(card, siblings) {
  const was = card.classList.contains('selected');
  siblings.forEach(c => { c.classList.remove('selected'); c.setAttribute('aria-pressed', 'false'); });
  if (!was) { card.classList.add('selected'); card.setAttribute('aria-pressed', 'true'); }
  return !was;
}
const SELECTABLE_CARD = '.stat-card, .hero-stat, .plan-card';
function selectableCardFrom(target) {
  if (!target || !target.closest) return null;
  if (target.closest('button, a, input, select, textarea, label, [contenteditable]')) return null;
  const card = target.closest(SELECTABLE_CARD);
  if (!card || card.tagName === 'BUTTON') return null;
  if (card.closest('.sheet, .auth-card, .pdoc, #printArea')) return null;
  if (card.querySelector && card.querySelector('input, select, textarea')) return null;
  return card;
}
function prepareSelectableCards(root) {
  if (!root || !root.querySelectorAll) return;
  root.querySelectorAll(SELECTABLE_CARD).forEach(card => {
    if (!selectableCardFrom(card) || card.dataset.selectable) return;
    card.dataset.selectable = '1';
    card.setAttribute('role', 'button');
    card.setAttribute('tabindex', '0');
    if (!card.hasAttribute('aria-pressed')) card.setAttribute('aria-pressed', 'false');
  });
}
function pickSelectableCard(card) {
  prepareSelectableCards(card.parentElement || card);
  if (!card.dataset.selectable) { card.dataset.selectable='1'; card.setAttribute('role','button'); card.setAttribute('tabindex','0'); }
  const group = card.parentElement
    ? [...card.parentElement.querySelectorAll(SELECTABLE_CARD)].filter(c => selectableCardFrom(c))
    : [card];
  toggleSelectedCard(card, group.length ? group : [card]);
}
/* تفويض على document: الاختيار كيبقى خدام بعد أي إعادة رسم (تبديل الفترة، بحث، تنقل) */
let selectableDelegated = false;
function bindSelectableCards(root) {
  prepareSelectableCards(root);
  if (selectableDelegated || typeof document === 'undefined' || !document.addEventListener) return;
  selectableDelegated = true;
  document.addEventListener('click', (e) => {
    const card = selectableCardFrom(e.target);
    if (card) pickSelectableCard(card);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const card = selectableCardFrom(e.target);
    if (card && e.target === card) { e.preventDefault(); pickSelectableCard(card); }
  });
}
function thumbHtml(p) {
  return p.photo ? `<img class="thumb" src="${esc(p.photo)}" alt="${esc(p.name)}">`
    : `<span class="thumb-ph">${esc(initials(p.name))}</span>`;
}
function saleRow(s) {
  const c = s.customerId ? customerById(s.customerId) : null;
  const out = saleOutstanding(s);
  return `<button class="row-item" data-sale="${esc(s.id)}">
    <span class="thumb-ph">${icon('receipt')}</span>
    <span class="row-main"><span class="row-title">${t('بيعة')} #<span class="num">${s.no}</span>
      ${s.returnedTotal ? `<span class="badge grey">${t('فيه إرجاع')}</span>` : ''}</span>
    <span class="row-sub">${relDay(s.date)} · ${fmtTime(s.date)}${c ? ' · <span data-no-i18n>' + esc(c.name) + '</span>' : ' · ' + t('نقداً')}
      · ${s.items.reduce((a,l)=>a+l.qty,0)} ${tn(s.items.reduce((a,l)=>a+l.qty,0),'منتوج','منتوجات')}</span></span>
    <span class="row-end"><span class="row-amount">${money(saleNet(s))}</span>
    ${out > 0 ? `<div><span class="badge amber">${t('باقي')} ${money(out)}</span></div>` : ''}</span>
  </button>`;
}

/* ---------- المنتوجات ---------- */
/* ترتيب المنتوجات: الافتراضي «الحديثة أولاً» (آخر سلعة تزادت الفوق) */
const PRODUCT_SORTS = [
  {id:'newest', label:'الترتيب: الحديثة أولاً'},
  {id:'oldest', label:'الترتيب: القديمة أولاً'},
  {id:'name', label:'الترتيب: الاسم'},
  {id:'qty', label:'الترتيب: الكمية (القليل أولاً)'},
  {id:'expiry', label:'الترتيب: الصلاحية (القريبة أولاً)'},
];
const productSortLabel = () => (PRODUCT_SORTS.find(s => s.id === UI.productSort) || PRODUCT_SORTS[0]).label;
function openProductSortSheet(el) {
  openSheet('الترتيب', `
    <div class="sort-options" role="listbox" aria-label="الترتيب">
      ${PRODUCT_SORTS.map(s => `
      <button type="button" class="sort-option ${UI.productSort===s.id?'selected':''}" data-sort="${s.id}"
        role="option" aria-selected="${UI.productSort===s.id}">
        <span class="sort-option-label">${esc(t(s.label))}</span>
        <span class="sort-check">${UI.productSort===s.id ? icon('check') : ''}</span>
      </button>`).join('')}
    </div>`, (root) => {
    $$('[data-sort]', root).forEach(b => b.onclick = () => {
      UI.productSort = b.dataset.sort; syncRouteHash(); closeSheet(); viewProducts(el);
      translateDom(el);
    });
  });
}
function viewProducts(el) {
  const cats = ['الكل', ...new Set(activeProducts().map(p=>p.category).filter(Boolean))];
  let list = activeProducts().filter(p =>
    (UI.productCat==='الكل' || p.category===UI.productCat) && productMatches(p, UI.productQ));
  const sorters = {newest:(a,b)=>((b.createdAt||0)-(a.createdAt||0)) || ((b.updatedAt||0)-(a.updatedAt||0)),
    oldest:(a,b)=>((a.createdAt||0)-(b.createdAt||0)) || ((a.updatedAt||0)-(b.updatedAt||0)),
    name:(a,b)=>a.name.localeCompare(b.name,'ar'), qty:(a,b)=>a.qty-b.qty,
    expiry:(a,b)=>(a.expiry||Infinity)-(b.expiry||Infinity)};
  list.sort(sorters[UI.productSort] || sorters.newest);
  el.innerHTML = `
    <div class="page-head"><div><div class="page-title">المنتوجات</div>
      <div class="page-sub"><span class="num">${activeProducts().length}</span> ${tn(activeProducts().length,'منتوج','منتوجات')} ${t('في الحانوت')} · ${t('كل واحد عندو QR خاص بيه ما كيتعاودش')}</div></div></div>
    <div class="search-bar">${icon('search')}
      <input id="pq" type="search" placeholder="قلّب بالاسم، الكود HNT-… ولا باركود المصنع" value="${esc(UI.productQ)}"></div>
    <div class="chips">${cats.map(c=>`<button class="chip ${UI.productCat===c?'active':''}" data-cat="${esc(c)}">${esc(c)}</button>`).join('')}</div>
    <div class="toolbar">
      <button type="button" class="sort-btn" id="psortBtn" aria-haspopup="dialog">
        <span>${esc(t(productSortLabel()))}</span><span class="chev">${icon('chevDown')}</span>
      </button>
      <button class="btn btn-ghost btn-sm" id="labelsBtn">${icon('printer')} الملصقات</button>
    </div>
    <div style="height:14px"></div>
    ${list.length ? `<div class="list" id="productList">${list.slice(0, UI.productLimit || 50).map(p=>`
      <div class="row-item">
        <button class="row-open" data-product="${esc(p.id)}">${thumbHtml(p)}
          <span class="row-main">
            <span class="row-title" data-no-i18n>${esc(p.name)}</span>
            <span class="row-sub"><span class="code-chip">${esc(p.code)}</span> · ${t('شراء')} ${pMoney(p.buy)} · ${t('ربح')} ${pMoney(p.sell-p.buy,'pos')} ${expiryBadge(p)}</span>
          </span>
          <span class="row-end"><span class="row-amount">${money(p.sell)}</span>
            <div>${p.qty<=0 ? '<span class="badge red">سالات</span>'
              : p.qty<=p.threshold ? `<span class="badge amber">${t('بقات')} ${fmt(p.qty)} ${esc(t(p.unit))}</span>`
              : `<span class="badge teal">${fmt(p.qty)} ${esc(t(p.unit))}</span>`}</div></span>
        </button>
        ${p.qty<=p.threshold ? `<button class="btn btn-amber btn-sm add-stock-btn" data-addstock="${esc(p.id)}">${icon('plus')} زيد</button>` : ''}
      </div>`).join('')}</div>
      ${list.length > (UI.productLimit || 50) ? `<div id="productMore" class="card" style="text-align:center;padding:14px">
        <button class="btn btn-ghost" id="productMoreBtn">بين المزيد (${fmt(list.length - (UI.productLimit || 50))} باقيين)</button></div>` : ''}`
    : `<div class="card">${emptyState('box','ما كاين حتى منتوج','زيد أول منتوج وغادي يتولد ليه QR خاص بيه.',
        workerCan('products') ? `<button class="btn btn-primary" id="addFirst">${icon('plus')} زيد منتوج</button>` : '')}</div>`}
    ${workerCan('products') ? `<button class="fab" id="addProduct">${icon('plus')} منتوج جديد</button>` : ''}`;
  const pq = $('#pq', el);
  let pqTimer = null;
  pq.oninput = () => {
    const val = pq.value;
    clearTimeout(pqTimer);
    /* تأخير 120ms: الكتابة السريعة ما تعاودش بناء اللائحة مع كل حرف */
    pqTimer = setTimeout(() => {
      if (UI.productQ === val) return;
      UI.productQ = val; UI.productLimit = 50; syncRouteHash();
      const pos = pq.selectionStart; viewProducts(el);
      const nq = $('#pq', el); nq.focus(); nq.setSelectionRange(pos,pos);
    }, 120);
  };
  $$('[data-cat]', el).forEach(b => b.onclick = () => { UI.productCat = b.dataset.cat; UI.productLimit = 50; syncRouteHash(); viewProducts(el); });
  const moreBtn = $('#productMoreBtn', el);
  if (moreBtn) {
    const loadMore = () => { UI.productLimit = (UI.productLimit || 50) + 50; viewProducts(el); };
    moreBtn.onclick = loadMore;
    if (typeof IntersectionObserver !== 'undefined') {
      const io = new IntersectionObserver((es) => {
        if (es.some(e => e.isIntersecting)) { io.disconnect(); loadMore(); }
      }, {rootMargin:'400px'});
      io.observe(moreBtn);
    }
  }
  $('#psortBtn', el).onclick = () => { openProductSortSheet(el); translateDom($('#sheetRoot')); };
  const addProductBtn = $('#addProduct', el);
  if (addProductBtn) addProductBtn.onclick = () => openProductForm();
  const af = $('#addFirst', el); if (af) af.onclick = () => openProductForm();
  $('#labelsBtn', el).onclick = () => go('labels');
  $$('[data-product]', el).forEach(b => b.onclick = () => openProductDetail(b.dataset.product));
  $$('[data-addstock]', el).forEach(b => b.onclick = () => openQuickStockIn(productById(b.dataset.addstock)));
}

function compressPhoto(file) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const side = Math.min(img.width, img.height);
      const max = 480, out = Math.min(max, side);
      const cv = document.createElement('canvas');
      cv.width = out; cv.height = out;
      cv.getContext('2d').drawImage(img, (img.width-side)/2, (img.height-side)/2, side, side, 0, 0, out, out);
      URL.revokeObjectURL(img.src);
      resolve(cv.toDataURL('image/jpeg', 0.78));
    };
    img.onerror = () => resolve(null);
    img.src = URL.createObjectURL(file);
  });
}

/* ---------- زيد السلعة لمنتوج موجود (دخول سريع مسجل) ---------- */
function quickStockIn(productId, {qty, buy, supplier='', paid, date, note=''} = {}) {
  if (!workerCan('stockIn')) return {error:'هاد البلاصة مخفية على الخدام — دخول السلعة بصلاحية دخول السلعة'};
  if (date && isFutureDate(date)) return {error:'التاريخ ما يمكنش يكون في المستقبل — شيّك تاريخ الهاتف'};
  const p = productById(productId);
  if (!p || p.deleted) return {error:'المنتوج ما كاينش'};
  const q = parseFloat(String(qty).replace(',', '.'));
  if (!(q > 0)) return {error:'دخّل الكمية اللي دخلت'};
  const b = buy === undefined || buy === '' || buy === null ? p.buy : parseFloat(buy);
  if (!(b >= 0)) return {error:'دخّل ثمن الشراء'};
  const sup = String(supplier || '').trim();
  const total = round2(q * b);
  let paidAmt = paid === undefined || paid === '' || paid === null ? total : parseFloat(paid);
  if (isNaN(paidAmt)) paidAmt = total;
  paidAmt = Math.min(total, Math.max(0, round2(paidAmt)));
  if (!sup) paidAmt = total; // بلا مورد ما كاينش دين يتتبع
  const item = {productId:p.id, code:p.code, name:p.name, qty:round2(q), buy:round2(b)};
  p.qty = round2(p.qty + q); p.buy = round2(b); stamp(p);
  const purchase = newRec({supplier:sup, date: date || Date.now(), items:[item],
    total, paid:paidAmt, note:String(note||'').trim(), ...currentActor()});
  S.purchases.push(purchase);
  appendAudit('دخول سلعة', p.name + ' +' + fmt(q) + (sup ? ' من ' + sup : ''));
  save();
  return {ok:true, purchase, product:p};
}
function openQuickStockIn(p, onDone) {
  if (!p) return;
  if (!workerCan('stockIn')) return toast('دخول السلعة بصلاحية دخول السلعة — صاحب الحانوت كيتحكم فيها من الخدامة', 'error');
  const suppliers = [...new Set(S.purchases.map(x=>x.supplier).filter(Boolean))];
  const hidden = profitHidden();
  openSheet('زيد السلعة', `
    <div style="display:flex;gap:12px;align-items:center;margin-bottom:16px">
      ${thumbHtml(p)}
      <div style="flex:1;min-width:0">
        <div style="font-weight:900;font-size:1.05rem">${esc(p.name)}</div>
        <div class="muted small"><span class="code-chip">${esc(p.code)}</span> · عندك دابا <b class="num">${fmt(p.qty)}</b> ${esc(p.unit)}${p.qty<=0?' · <span class="badge red">سالات</span>':''}</div>
      </div>
    </div>
    <div class="field-row">
      <div class="field"><label>الكمية اللي دخلت (${esc(p.unit)}) *</label>
        <input class="input num" id="qsQty" type="number" inputmode="decimal" min="0" step="any" placeholder="0"></div>
      ${hidden
        ? `<div class="field"><label>ثمن الشراء</label>
             <div class="info-box" style="margin:0">${icon('lock')}<span>مخفي — غادي يبقى ثمن الشراء الحالي.</span></div></div>`
        : `<div class="field"><label>ثمن الشراء للوحدة (د.م.)</label>
             <input class="input num" id="qsBuy" type="number" inputmode="decimal" min="0" step="0.01" value="${p.buy}"></div>`}
    </div>
    <div class="field-row">
      <div class="field"><label>المورد (اختياري)</label>
        <input class="input" id="qsSupplier" list="qsSuppliers" placeholder="اسم المورد">
        <datalist id="qsSuppliers">${suppliers.map(x=>`<option value="${esc(x)}">`).join('')}</datalist></div>
      <div class="field"><label>التاريخ</label>
        <input class="input" id="qsDate" type="date" max="${toDateInput(Date.now())}" value="${toDateInput(Date.now())}"></div>
    </div>
    <div class="total-line grand"><span>مجموع الشراء</span><span id="qsTotal">${money(0)}</span></div>
    <div class="field" style="margin-top:10px"><label>شحال خلّصتي المورد دابا؟</label>
      <input class="input num" id="qsPaid" type="number" inputmode="decimal" min="0" step="any" placeholder="كامل">
      <div class="hint" id="qsHint">إلا خليتيه خاوي، غادي يتحسب مخلّص كامل. بلا مورد ما كيتسجل حتى دين.</div></div>
    <button class="btn btn-amber btn-block" id="qsSave">${icon('truck')} زيد السلعة في المخزون</button>
    <div class="hint" style="text-align:center;margin-top:8px">غادي تتسجل في الأرشيف كدخول سلعة، ماشي تعديل صامت للكمية.</div>
  `, (root) => {
    const upd = () => {
      const q = parseFloat($('#qsQty',root).value) || 0;
      const b = hidden ? p.buy : (parseFloat($('#qsBuy',root).value) || 0);
      const total = round2(q * b);
      $('#qsTotal',root).innerHTML = pMoney(total);
      const paidRaw = parseFloat($('#qsPaid',root).value);
      const sup = $('#qsSupplier',root).value.trim();
      $('#qsHint',root).innerHTML = (!sup)
        ? 'بلا مورد ما كيتسجل حتى دين — غادي يتحسب مخلّص كامل.'
        : (!isNaN(paidRaw) && paidRaw < total)
          ? `غادي يبقى عليك <b class="num">${pFmt(total - Math.max(0,paidRaw))}</b> درهم دين لـ${esc(sup)}.`
          : 'إلا خليتيه خاوي، غادي يتحسب مخلّص كامل.';
    };
    ['qsQty','qsPaid','qsSupplier', ...(hidden?[]:['qsBuy'])].forEach(id => $('#'+id,root).oninput = upd);
    upd();
    setTimeout(() => $('#qsQty',root)?.focus(), 60);
    $('#qsSave',root).onclick = () => {
      const r = quickStockIn(p.id, {
        qty: $('#qsQty',root).value,
        buy: hidden ? undefined : $('#qsBuy',root).value,
        supplier: $('#qsSupplier',root).value,
        paid: $('#qsPaid',root).value,
        date: fromDateInput($('#qsDate',root).value || toDateInput(Date.now())),
      });
      if (r.error) return toast(r.error, 'error');
      closeSheet(); render();
      toast(`تزادت السلعة — ولات عندك ${fmt(p.qty)} ${p.unit} من «${p.name}»`);
      if (onDone) onDone();
    };
  });
}

function openProductForm(existing=null, opts={}) {
  if (subscriptionLocked()) { render(); return; }
  if (!workerCan('products')) {
    toast('المنتوجات مخفية على الخدام — صاحب الحانوت كيتحكم فيها من الإعدادات', 'error');
    return;
  }
  if (!existing) { const lim = canAddProduct(); if (!lim.ok) { planLimitDialog(lim.error, lim.kind); return; } }
  const p = existing || {name: opts.prefillName || '', category: '', buy:'', sell:'', qty:'', threshold:5, unit:shopUnits()[0], photo:null, barcode:'', expiry:null};
  /* أصناف هاد الحانوت بوحدو (+ صنف المنتوج الحالي إلا كان كيتعدّل)،
     والاقتراحات على حساب النوع بوحدها: ما كتدخل للائحة حتى يختارها المول */
  const ownCats = [...new Set([...shopCategories(), ...(p.category ? [p.category] : [])])];
  const suggestCats = suggestedCategories().filter(c => !ownCats.includes(c));
  const hideBuy = profitHidden() && !!existing;
  let photo = p.photo;
  openSheet(existing ? 'تعديل المنتوج' : 'منتوج جديد', `
    <div class="field"><label>تصويرة المنتوج</label>
      <div class="photo-pick">
        <span id="photoPrev">${photo ? `<img src="${esc(photo)}" alt="">` : `<span class="thumb-ph">${icon('image')}</span>`}</span>
        <div>
          <label class="btn btn-ghost btn-sm" for="photoInput">${icon('camera')} ${photo?'بدّل التصويرة':'زيد تصويرة'}</label>
          <input type="file" id="photoInput" accept="image/*" capture="environment" hidden>
          <div class="hint">من الأفضل التصويرة تكون بمقاس <span class="num">1:1</span> (مربعة) باش تبان مزيان.</div>
        </div>
      </div></div>
    <div class="field"><label>الاسم *</label>
      <input class="input" id="fName" value="${esc(p.name)}" placeholder="مثال: اسم المنتوج"></div>
    <div class="field-row">
      <div class="field"><label>الصنف</label>
        <input type="hidden" id="fCat" value="${esc(p.category)}">
        <button type="button" class="picker-btn" id="fCatBtn"><span id="fCatLabel">${esc(p.category || t('اختار الصنف'))}</span>${icon('chev')}</button>
        <div class="picker-panel" id="catPanel" hidden>
          <input class="input" id="fCatCustom" placeholder="ولا كتب صنفك هنا">
          <div class="cat-group-label">أصنافك</div>
          <div class="suggest-chips" id="catChips">${ownCats.length ? ownCats.map(c=>`<span class="cat-chip-wrap"><button type="button" class="suggest-chip ${c===p.category?'active':''}" data-cat="${esc(c)}">${esc(c)}</button><button type="button" class="cat-chip-del" data-del-cat="${esc(c)}" aria-label="مسح ${esc(c)}">${icon('x')}</button></span>`).join('')
            : `<div class="hint" style="margin:0">ما عندك حتى صنف بعد — كتب صنفك هنا ولا اختار من الاقتراحات.</div>`}</div>
          ${suggestCats.length ? `<div class="cat-group-label">اقتراحات على حساب نوع الحانوت</div>
          <div class="suggest-chips" id="catSuggest">${suggestCats.map(c=>`<button type="button" class="suggest-chip" data-suggest-cat="${esc(c)}">${esc(c)}</button>`).join('')}</div>` : ''}
        </div></div>
      <div class="field"><label>الوحدة</label>
        <input type="hidden" id="fUnit" value="${esc(p.unit || shopUnits()[0])}">
        <button type="button" class="picker-btn" id="fUnitBtn"><span id="fUnitLabel">${esc(p.unit || shopUnits()[0])}</span>${icon('chev')}</button>
        <div class="picker-panel" id="unitPanel" hidden>
          <div class="suggest-chips" id="unitChips">${[...new Set([p.unit, ...shopUnits()])].filter(Boolean)
            .map(u=>`<button type="button" class="suggest-chip ${p.unit===u?'active':''}" data-unit="${esc(u)}">${esc(u)}</button>`).join('')}</div>
        </div></div>
    </div>
    <div class="field-row">
      ${hideBuy
        ? `<div class="field"><label>ثمن الشراء</label>
             <div class="info-box" style="margin:0">${icon('lock')}<span>•••••• مخفي — غادي يبقى كيفما هو.</span></div></div>`
        : `<div class="field"><label>ثمن الشراء (د.م.) *</label>
        <input class="input num" id="fBuy" type="number" inputmode="decimal" min="0" step="0.01" value="${p.buy}"></div>`}
      <div class="field"><label>ثمن البيع (د.م.) *</label>
        <input class="input num" id="fSell" type="number" inputmode="decimal" min="0" step="0.01" value="${p.sell}"></div>
    </div>
    <div id="priceWarn"></div>
    <div class="field-row">
      <div class="field"><label>${existing ? 'الكمية الحالية' : 'الكمية اللي عندك دابا'}</label>
        <input class="input num" id="fQty" type="number" inputmode="decimal" min="0" step="any" value="${p.qty}"
          ${existing ? 'readonly style="cursor:pointer" title="ضغط باش تزيد السلعة"' : ''}>
        ${existing ? `<button type="button" class="btn btn-amber btn-sm btn-block" id="fAddStock" style="margin-top:8px">${icon('truck')} زيد السلعة</button>
        <div class="hint">سالات ولا قربات؟ ضغط على الكمية ولا على «زيد السلعة» ودخّل اللي جاك — بلا ما تعاود تخلق المنتوج.</div>` : ''}</div>
      <div class="field"><label>نبّهني ملي تبقى</label>
        <input class="input num" id="fThr" type="number" inputmode="decimal" min="0" step="any" value="${p.threshold}">
        <div class="hint">إلا وصلات الكمية لهاد الحد، غادي يطلع ليك تنبيه.</div></div>
    </div>
    <div class="field-row">
      <div class="field"><label>باركود المصنع (EAN)</label>
        <input class="input num" id="fBarcode" inputmode="numeric" dir="ltr" style="text-align:left"
          value="${esc(p.barcode||'')}" placeholder="6111xxxxxxxxx">
        <div class="hint">إلا كان على المنتوج باركود مطبوع، دخّلو هنا والسكان غادي يعرفو مباشرة بلا ملصق.</div></div>
      <div class="field"><label>تاريخ الصلاحية</label>
        <input class="input" id="fExpiry" type="date" value="${p.expiry ? toDateInput(p.expiry) : ''}">
        <div class="hint">اختياري — غادي ننبّهوك ملي تقرب تسالي.</div></div>
    </div>
    ${existing ? `<div class="info-box">${icon('qr')}<span>الكود ديال هاد المنتوج هو <span class="code-chip">${esc(p.code)}</span> — ثابت وما كيتبدلش، والملصقات اللي طبعتي كيبقاو خدامين.</span></div>` : ''}
    <button class="btn btn-primary btn-block" id="saveProduct">${icon('check')} ${existing?'حفظ التعديلات':'زيد المنتوج'}</button>
  `, (root) => {
    const warn = () => {
      const buy = hideBuy ? existing.buy : parseFloat($('#fBuy',root).value), sell = parseFloat($('#fSell',root).value);
      $('#priceWarn',root).innerHTML = (buy > 0 && sell > 0 && sell < buy)
        ? `<div class="warn-box">${icon('alert')}<span>انتبه: ثمن البيع قل من ثمن الشراء — غادي تخسر <b>${pMoney(buy-sell)}</b> في كل ${esc($('#fUnit',root).value)}.</span></div>`
        : (buy > 0 && sell > buy)
        ? `<div class="info-box">${icon('trend')}<span>الربح في كل وحدة: <b>${pMoney(sell-buy)}</b>${profitHidden()?'':` (${fmt((sell-buy)/buy*100)}%)`}</span></div>` : '';
    };
    const togglePanel=(btn,panel)=>{ const open=panel.hidden;
      ['#catPanel','#unitPanel'].forEach(id=>$(id,root).hidden=true);
      ['#fCatBtn','#fUnitBtn'].forEach(id=>$(id,root).classList.remove('open'));
      panel.hidden=!open; btn.classList.toggle('open',open); };
    $('#fCatBtn',root).onclick=()=>togglePanel($('#fCatBtn',root),$('#catPanel',root));
    $('#fUnitBtn',root).onclick=()=>togglePanel($('#fUnitBtn',root),$('#unitPanel',root));
    const setCat=(v)=>{ $('#fCat',root).value=v; $('#fCatLabel',root).textContent=v || t('اختار الصنف');
      $$('#catChips .suggest-chip',root).forEach(x=>x.classList.toggle('active',x.dataset.cat===v)); };
    $$('#catChips [data-cat]',root).forEach(b=>b.onclick=()=>{ setCat(b.dataset.cat);
      $('#catPanel',root).hidden=true; $('#fCatBtn',root).classList.remove('open'); });
    /* مسح صنف من لائحة الحانوت: المنتوجات اللي عندها هاد الصنف كيبقاو كيفما هما */
    $$('#catChips [data-del-cat]',root).forEach(b=>b.onclick=()=>{
      removeShopCategory(b.dataset.delCat); save();
      b.closest('.cat-chip-wrap')?.remove();
      if ($('#fCat',root).value === b.dataset.delCat) setCat('');
    });
    /* اختيار اقتراح كيدخّلو للائحة الحانوت، ويقدر يمسحو من بعد بـ× */
    $$('#catSuggest [data-suggest-cat]',root).forEach(b=>b.onclick=()=>{
      addShopCategory(b.dataset.suggestCat); save(); setCat(b.dataset.suggestCat);
      $('#catPanel',root).hidden=true; $('#fCatBtn',root).classList.remove('open');
    });
    $('#fCatCustom',root).oninput=(e)=>{ const v=e.target.value.trim(); if(v) setCat(v); };
    $$('#unitChips [data-unit]',root).forEach(b=>b.onclick=()=>{ $('#fUnit',root).value=b.dataset.unit;
      $('#fUnitLabel',root).textContent=b.dataset.unit;
      $$('#unitChips .suggest-chip',root).forEach(x=>x.classList.toggle('active',x===b));
      $('#unitPanel',root).hidden=true; $('#fUnitBtn',root).classList.remove('open'); warn(); });
    if (!hideBuy) $('#fBuy',root).oninput = warn; $('#fSell',root).oninput = warn; warn();
    $('#photoInput',root).onchange = async (e) => {
      const f = e.target.files[0]; if (!f) return;
      photo = await compressPhoto(f);
      $('#photoPrev',root).innerHTML = photo ? `<img src="${esc(photo)}" alt="">` : '';
    };
    const saveEdits = (silent=false) => {
      const name = $('#fName',root).value.trim();
      const buy = hideBuy ? existing.buy : parseFloat($('#fBuy',root).value), sell = parseFloat($('#fSell',root).value);
      if (!name) { toast('دخّل اسم المنتوج', 'error'); return false; }
      if (!(buy >= 0) || !(sell > 0)) { toast('دخّل ثمن الشراء والبيع', 'error'); return false; }
      const barcode = $('#fBarcode',root).value.replace(/\D/g,'');
      if (barcode && (barcode.length < 8 || barcode.length > 14)) {
        toast('باركود المصنع خاصو يكون بين 8 و14 رقم', 'error'); return false; }
      if (barcode && activeProducts().some(x => x.barcode === barcode && x.id !== existing?.id)) {
        toast('هاد الباركود مسجل عند منتوج آخر', 'error'); return false; }
      const expiryVal = $('#fExpiry',root).value;
      const category = addShopCategory($('#fCat',root).value.trim() || 'أخرى');
      const data = {name, category, unit: $('#fUnit',root).value,
        buy: round2(buy), sell: round2(sell), threshold: Math.max(0, parseFloat($('#fThr',root).value)||0), photo,
        barcode, expiry: expiryVal ? fromDateInput(expiryVal) : null};
      if (existing) {
        const oldSell = existing.sell;
        Object.assign(existing, data); stamp(existing);
        appendAudit(oldSell !== existing.sell ? 'تبديل ثمن' : 'تعديل منتوج', existing.name + (oldSell !== existing.sell ? ' ' + oldSell + ' ← ' + existing.sell : ''));
        if (!silent) toast('تبدّل المنتوج');
      } else {
        const lim = canAddProduct();
        if (!lim.ok) { toast(lim.error, 'error'); return false; }
        const np = newRec({...data, code: nextProductCode(),
          qty: Math.max(0, parseFloat($('#fQty',root).value)||0), deleted:false});
        S.products.push(np); appendAudit('زيادة منتوج', np.name);
        toast(`تزاد «${name}» بالكود ${np.code}`);
      }
      save();
      if (!silent) { closeSheet(); render(); }
      return existing ? existing.id : S.products[S.products.length-1].id;
    };
    $('#saveProduct',root).onclick = () => {
      const savedId = saveEdits();
      if (savedId && opts.onSaved) opts.onSaved(savedId);
    };
    if (existing) {
      const goAdd = () => { if (saveEdits(true)) openQuickStockIn(existing, () => openProductDetail(existing.id)); };
      $('#fAddStock',root).onclick = goAdd;
      $('#fQty',root).onclick = goAdd;
    }
  });
}
/* آخر حركات المنتوج: الأحدث لفوق. خاص كل حركة تحمل وقت إنشاء السجل الأصلي،
   وإلا حركات نفس النهار (شراء بتاريخ منتصف الليل) كتبقى بترتيب الإدخال. */
function productMovements(id) {
  return [
    ...S.purchases.flatMap(pu => pu.items.filter(l=>l.productId===id)
      .map(l=>({date:pu.date, createdAt:pu.createdAt, updatedAt:pu.updatedAt, id:pu.id,
        txt:`دخول سلعة${pu.supplier ? ' من ' + pu.supplier : ''}`, delta:'+'+fmt(l.qty), cls:'pos'}))),
    ...S.adjustments.filter(a=>a.productId===id)
      .map(a=>({date:a.date, createdAt:a.createdAt, updatedAt:a.updatedAt, id:a.id,
        txt:`${a.reason}${a.note?' — '+a.note:''}`, delta:(a.delta>0?'+':'')+fmt(a.delta), cls:a.delta>=0?'pos':'neg'})),
    ...S.sales.flatMap(s => s.items.filter(l=>l.productId===id)
      .map(l=>({date:s.date, createdAt:s.createdAt, updatedAt:s.updatedAt, id:s.id,
        txt:`بيع #${s.no}`, delta:'-'+fmt(l.qty-(l.returnedQty||0)), cls:'neg'})))
  ].sort(byNewest).slice(0,8);
}
function openProductDetail(id) {
  const p = productById(id); if (!p) return;
  const sold = S.sales.reduce((a,s)=>a+s.items.filter(l=>l.productId===id)
    .reduce((x,l)=>x+l.qty-(l.returnedQty||0),0),0);
  const history = productMovements(id);
  openSheet(p.name, `
    <div style="display:flex;gap:14px;align-items:center;margin-bottom:16px">
      ${p.photo ? `<img class="thumb" style="width:74px;height:74px;border-radius:18px" src="${esc(p.photo)}" alt="">`
                : `<span class="thumb-ph" style="width:74px;height:74px;border-radius:18px;font-size:1.7rem">${esc(initials(p.name))}</span>`}
      <div>
        <div style="font-weight:900;font-size:1.15rem">${esc(p.name)}</div>
        <div class="muted small">${esc(p.category)} · <span class="code-chip">${esc(p.code)}</span></div>
        <div style="margin-top:5px">${p.qty<=0?'<span class="badge red">سالات السلعة</span>'
          : p.qty<=p.threshold?`<span class="badge amber">${t('قربات تسالي — بقات')} ${fmt(p.qty)}</span>`
          : `<span class="badge green">في المخزون: ${fmt(p.qty)} ${esc(p.unit)}</span>`}</div>
      </div>
    </div>
    <div class="card" style="box-shadow:none">
      <div class="kv"><span class="k">ثمن الشراء</span><span class="v">${pMoney(p.buy)}</span></div>
      <div class="kv"><span class="k">ثمن البيع</span><span class="v">${money(p.sell)}</span></div>
      <div class="kv"><span class="k">الربح في الوحدة</span><span class="v ${p.sell>=p.buy?'pos':'neg'}">${pMoney(p.sell-p.buy)}</span></div>
      <div class="kv"><span class="k">قيمة المخزون بالشراء</span><span class="v">${pMoney(p.qty*p.buy)}</span></div>
      <div class="kv"><span class="k">تباع منو حتى دابا</span><span class="v num">${fmt(sold)} ${esc(p.unit)}</span></div>
      ${p.barcode ? `<div class="kv"><span class="k">باركود المصنع</span><span class="v num">${esc(p.barcode)}</span></div>` : ''}
      ${p.expiry ? `<div class="kv"><span class="k">تاريخ الصلاحية</span><span class="v">${fmtDateShort(p.expiry)} ${expiryBadge(p)}</span></div>` : ''}
    </div>
    <div class="card" style="box-shadow:none;margin-top:12px;text-align:center">
      <div style="width:150px;margin:0 auto">${qrSvg(p.code,150)}</div>
      <div class="code-chip" style="margin-top:8px;display:inline-block">${esc(p.code)}</div>
      <div class="tiny" style="margin-top:6px">هاد الكود خاص غير بهاد المنتوج، وما غاديش يتعاود لمنتوج آخر أبداً.</div>
    </div>
    ${history.length ? `<div class="section-title">آخر الحركات</div>
      <div class="card" style="box-shadow:none">${history.map(h=>`
        <div class="kv"><span class="k">${esc(h.txt)}<div class="tiny">${relDay(h.date)}</div></span>
        <span class="v num ${h.cls}">${h.delta}</span></div>`).join('')}</div>` : ''}
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:18px">
      <button class="btn btn-amber" id="pdAddStock">${icon('truck')} زيد السلعة</button>
      <button class="btn btn-primary" id="pdSell">${icon('scan')} بيع</button>
      ${workerCan('products') ? `<button class="btn btn-ghost" id="pdEdit">${icon('edit')} تعديل</button>` : ''}
      <button class="btn btn-ghost" id="pdLabel">${icon('printer')} ملصق QR</button>
      ${workerCan('products') ? `<button class="btn btn-danger" id="pdDelete" style="grid-column:1/-1">${icon('trash')} حذف</button>` : ''}
    </div>
  `, (root) => {
    const pdEdit = $('#pdEdit',root);
    if (pdEdit) pdEdit.onclick = () => openProductForm(p);
    $('#pdAddStock',root).onclick = () => openQuickStockIn(p, () => openProductDetail(p.id));
    $('#pdSell',root).onclick = () => {
      if (p.qty <= 0) return openQuickStockIn(p, () => openProductDetail(p.id));
      addToCart(p.id, 1); closeSheet(); go('sell');
    };
    $('#pdLabel',root).onclick = () => { UI.labelSel = {[p.id]: 6}; closeSheet(); go('labels'); };
    const pdDelete = $('#pdDelete',root);
    if (pdDelete) pdDelete.onclick = async () => {
      const ok = await confirmDialog({title:'حذف المنتوج؟', danger:true, confirmText:'أييه، حذف',
        body:`غادي يتحذف «${esc(p.name)}» من القائمة، ولكن المبيعات القديمة غادي تبقى مسجلة، والكود <b>${esc(p.code)}</b> ما غاديش يتعاود لمنتوج آخر.`});
      if (!ok) return;
      p.deleted = true; stamp(p); appendAudit('حذف منتوج', p.name); save(); closeSheet(); render(); toast('تحذف المنتوج');
    };
  });
}

/* ---------- البيع ---------- */
function addToCart(productId, qty=1) {
  const p = productById(productId); if (!p || p.deleted) return;
  qty = Number(qty); if (!(qty > 0) || !Number.isFinite(qty)) return;
  const line = UI.cart.find(l => l.productId === productId);
  const next = (line ? line.qty : 0) + qty;
  if (next > p.qty) { toast(`بقات غير ${fmt(p.qty)} ${p.unit} من «${p.name}»`, 'error'); if (!line && p.qty<=0) return; }
  if (line) line.qty = Math.min(next, Math.max(p.qty, line.qty));
  else UI.cart.push({productId, qty: Math.min(qty, Math.max(p.qty, qty))});
  if (navigator.vibrate) navigator.vibrate(35);
}
function setCartQty(productId, val) {
  const p = productById(productId); const l = UI.cart.find(x=>x.productId===productId);
  if (!p || !l) return false;
  const q = parseFloat(String(val).replace(',', '.'));
  if (isNaN(q)) return false;
  if (q <= 0) { UI.cart = UI.cart.filter(x=>x!==l); return true; }
  if (q > p.qty) { toast(`بقات غير ${fmt(p.qty)} ${p.unit} من «${p.name}»`, 'error'); l.qty = p.qty; return true; }
  l.qty = round2(q); return true;
}
const cartSubtotal = () => round2(UI.cart.reduce((a,l)=>a + l.qty * productById(l.productId).sell, 0));
const cartDiscount = () => {
  /* التخفيض صلاحية: خدام بلا صلاحية الربح ما يقدرش يدير تخفيض،
     حتى إلا تبدلات السلة في التخزين */
  if (!workerCan('profit')) return 0;
  const sub = cartSubtotal(), v = parseFloat(UI.discountValue) || 0;
  if (v <= 0) return 0;
  return round2(Math.min(sub, UI.discountMode === 'pct' ? sub * Math.min(v,100) / 100 : v));
};
const cartTotal = () => round2(cartSubtotal() - cartDiscount());

/* ---------- السلات المعلّقة ----------
   بيعة وقفات في النص: كنعلّقو السلة بالاسم والوقت، والمخزون ما كينقصش
   حتى تكمل البيعة بالصح. كتبقى في الحالة (نسخة احتياطية + نسخ نهارية). */
const heldCartsList = () => [...(S.heldCarts || [])]
  .sort((a,b) => ((b.createdAt || 0) - (a.createdAt || 0))
    || String(b.id || '').localeCompare(String(a.id || '')));
function heldCartTotals(h) {
  const subtotal = round2((h.items || []).reduce((a,l) => {
    const p = productById(l.productId);
    return a + l.qty * (p && !p.deleted ? p.sell : (l.sell || 0));
  }, 0));
  const v = parseFloat(h.discountValue) || 0;
  const discount = v <= 0 ? 0
    : round2(Math.min(subtotal, h.discountMode === 'pct' ? subtotal * Math.min(v,100) / 100 : v));
  return {count: round2((h.items || []).reduce((a,l) => a + l.qty, 0)),
    lines: (h.items || []).length, subtotal, discount, total: round2(subtotal - discount)};
}
function heldCartIssues(h) {
  const issues = [];
  for (const l of (h.items || [])) {
    const p = productById(l.productId);
    if (!p || p.deleted) issues.push(`«${l.name || 'منتوج'}» ما بقاش في المنتوجات`);
    else if (p.qty <= 0) issues.push(`«${p.name}» سالات من المخزون`);
    else if (l.qty > p.qty) issues.push(`بقات غير ${fmt(p.qty)} ${p.unit} من «${p.name}»`);
    else if (l.sell && p.sell !== l.sell) issues.push(`ثمن «${p.name}» تبدّل من ${fmt(l.sell)} ل ${fmt(p.sell)} د.م.`);
  }
  return issues;
}
function holdCurrentCart(name='') {
  if (!UI.cart.length) return null;
  const items = UI.cart.map(l => { const p = productById(l.productId);
    return {productId: p.id, qty: l.qty, name: p.name, sell: p.sell, unit: p.unit || ''}; });
  const rec = newRec({name: String(name || '').trim().slice(0, 80), items,
    discountMode: UI.discountMode, discountValue: UI.discountValue});
  if (!Array.isArray(S.heldCarts)) S.heldCarts = [];
  S.heldCarts.push(rec);
  UI.cart = []; UI.discountValue = ''; UI.discountMode = 'amount';
  save(); persistCart();
  return rec;
}
function resumeHeldCart(id, opts={}) {
  const h = (S.heldCarts || []).find(x => x.id === id);
  if (!h) return {ok:false, error:'هاد السلة المعلّقة ما بقاتش'};
  if (UI.cart.length && !opts.replace) return {ok:false, needsConfirm:true, held:h};
  const warnings = heldCartIssues(h);
  const cart = [];
  for (const l of h.items) {
    const p = productById(l.productId);
    if (!p || p.deleted || p.qty <= 0) continue;
    cart.push({productId: p.id, qty: Math.min(l.qty, p.qty)});
  }
  /* إلا حتى منتوج ما متاح، السلة كتبقى معلّقة حتى ترجع السلعة */
  if (!cart.length) return {ok:false, warnings, held:h,
    error:'حتى منتوج من هاد السلة ما متاح دابا — بقات معلّقة'};
  S.heldCarts = S.heldCarts.filter(x => x !== h);
  UI.cart = cart;
  UI.discountMode = ['amount','pct'].includes(h.discountMode) ? h.discountMode : 'amount';
  UI.discountValue = h.discountValue ?? '';
  save(); persistCart();
  return {ok:true, warnings, held:h};
}
function deleteHeldCart(id) {
  const before = (S.heldCarts || []).length;
  S.heldCarts = (S.heldCarts || []).filter(x => x.id !== id);
  if (S.heldCarts.length === before) return false;
  save();
  return true;
}
function openHoldCartSheet(el) {
  if (!planFeature('heldCarts')) return planFeatureDialog('السلات المعلّقة');
  if (!UI.cart.length) return;
  const count = UI.cart.reduce((a,l) => a + l.qty, 0);
  openSheet('علّق السلة', `
    <p class="muted" style="margin:0 0 14px;line-height:1.8">غادي توقف هاد البيعة دابا وتكملها من بعد.
      المخزون ما غاديش ينقص حتى تأكد البيعة.</p>
    <div class="card" style="box-shadow:none;text-align:center;padding:16px">
      <div class="muted"><span class="num">${fmt(count)}</span> منتوج في السلة</div>
      <div style="font-size:1.7rem;font-weight:900;color:var(--teal-950)">${money(cartTotal())}</div>
    </div>
    <div class="field" style="margin-top:16px"><label>اسم الزبون ولا ملاحظة (اختياري)</label>
      <input class="input" id="heldName" type="text" maxlength="80" placeholder="مثال: الحاج عمر — غادي يرجع بالفلوس">
      <div class="hint">باش تعرف كل سلة معلّقة ديال من ملي ترجع ليها.</div></div>
    <button class="btn btn-amber btn-block" id="confirmHold">${icon('pause')} علّق السلة</button>
  `, (root) => {
    $('#heldName', root).focus();
    $('#confirmHold', root).onclick = () => {
      const rec = holdCurrentCart($('#heldName', root).value);
      closeSheet();
      renderCart(el); renderHeldCarts(el); renderNav();
      toast(rec && rec.name ? `تعلّقات سلة «${rec.name}»` : 'تعلّقات السلة — غادي تلقاها لتحت');
    };
  });
}
function renderHeldCarts(el) {
  const box = $('#heldBox', el); if (!box) return;
  const list = heldCartsList();
  if (!list.length) { box.innerHTML = ''; return; }
  box.innerHTML = `
    <div class="section-title">${icon('clock')} السلات المعلّقة
      <span class="badge amber"><span class="num">${list.length}</span></span></div>
    <div class="list">${list.map(h => { const t = heldCartTotals(h); const issues = heldCartIssues(h); return `
      <div class="stat-card held-card">
        <div class="held-top">
          <div class="held-name">${h.name ? esc(h.name) : 'سلة بلا اسم'}</div>
          <div class="held-total">${money(t.total)}</div>
        </div>
        <div class="row-sub">${relDay(h.createdAt)} · ${fmtTime(h.createdAt)} ·
          <span class="num">${fmt(t.count)}</span> منتوج${t.discount > 0 ? ` · تخفيض ${money(t.discount)}` : ''}</div>
        <div class="held-items">${h.items.map(l => `${esc(l.name || productById(l.productId)?.name || 'منتوج')} ×<span class="num">${fmt(l.qty)}</span>`).join('، ')}</div>
        ${issues.length ? `<div class="warn-box" style="margin:10px 0 0">${icon('alert')}<span>${issues.map(esc).join(' · ')}</span></div>` : ''}
        <div class="held-actions">
          <button class="btn btn-primary btn-sm" data-resume-held="${esc(h.id)}" style="flex:1">${icon('undo')} كمّل هاد السلة</button>
          <button class="btn btn-ghost btn-sm" data-delete-held="${esc(h.id)}">${icon('trash')} حذف</button>
        </div>
      </div>`; }).join('')}</div>`;
  bindSelectableCards(box);
  $$('[data-resume-held]', box).forEach(b => b.onclick = async () => {
    if (UI.cart.length) {
      const ok = await confirmDialog({title:'عندك سلة خدامة دابا',
        body:'إلا كمّلتي السلة المعلّقة، السلة اللي خدامة دابا غادي تتبدل بيها. علّق الحالية أولاً إلا بغيتي تحتافظ بيها.',
        confirmText:'بدّلها بالمعلّقة'});
      if (!ok) return;
    }
    const r = resumeHeldCart(b.dataset.resumeHeld, {replace:true});
    if (!r.ok) { toast(r.error || 'ما قدرناش نرجعو هاد السلة', 'error'); renderHeldCarts(el); return; }
    renderCart(el); renderHeldCarts(el); renderNav();
    $('#cartBox', el)?.scrollIntoView({behavior:'smooth', block:'start'});
    toast(r.warnings.length ? r.warnings.join(' · ') : 'رجعات السلة — كمّل البيعة', r.warnings.length ? 'error' : 'ok');
  });
  $$('[data-delete-held]', box).forEach(b => b.onclick = async () => {
    const h = (S.heldCarts || []).find(x => x.id === b.dataset.deleteHeld);
    const ok = await confirmDialog({title:'حذف السلة المعلّقة؟', danger:true, confirmText:'أييه، حذف',
      body:`غادي تحذف ${h && h.name ? `سلة «${esc(h.name)}»` : 'هاد السلة المعلّقة'} نهائياً، والمخزون ما غاديش يتبدل.`});
    if (!ok) return;
    deleteHeldCart(b.dataset.deleteHeld);
    renderHeldCarts(el); renderNav();
    toast('تحذفات السلة المعلّقة');
  });
}

function viewSell(el) {
  el.innerHTML = `
    <div class="page-head"><div><div class="page-title">بيع / سكان</div>
      <div class="page-sub">سكانّي QR ولا باركود المصنع، ولا قلب بالاسم ولا الكود</div></div></div>
    <div class="scan-box" id="scanBox">
      <div class="scan-frame"><div class="scan-line"></div></div>
      <div style="position:relative;z-index:2;font-weight:700">وجّه الكاميرا لملصق QR</div>
      <button class="btn btn-amber" id="scanBtn" style="position:relative;z-index:2">${icon('camera')} شغّل الكاميرا</button>
    </div>
    <div style="height:14px"></div>
    <div class="search-bar">${icon('search')}
      <input id="sellQ" type="search" placeholder="اسم المنتوج ولا الكود HNT-…" autocomplete="off"></div>
    <div id="sellResults" style="margin-top:12px"></div>
    <div id="cartBox"></div>
    <div id="heldBox"></div>`;
  renderSellResults(el, '');
  renderCart(el);
  renderHeldCarts(el);
  const q = $('#sellQ', el);
  q.oninput = () => renderSellResults(el, q.value);
  q.onkeydown = (e) => {
    if (e.key !== 'Enter') return;
    const p = findByAnyCode(q.value);
    if (p && p.qty <= 0) { q.value=''; openQuickStockIn(p, () => { renderSellResults(el,''); renderCart(el); }); }
    else if (p) { addToCart(p.id); q.value=''; renderSellResults(el,''); renderCart(el); toast(`تزاد «${p.name}»`); }
  };
  $('#scanBtn', el).onclick = () => startScanner(el);
}
function renderSellResults(el, query) {
  const box = $('#sellResults', el); if (!box) return;
  const list = activeProducts().filter(p => productMatches(p, query)).slice(0, 12);
  box.innerHTML = list.length ? `<div class="pick-grid">${list.map(p=>`
    <button class="pick-item ${p.qty<=0?'out':''}" data-add="${esc(p.id)}">
      <div class="pn">${esc(p.name)}</div>
      <div class="pp">${money(p.sell)}</div>
      <div class="tiny">${p.qty<=0?t('سالات — ضغط باش تزيد السلعة'):`${t('بقات')} ${fmt(p.qty)} ${esc(t(p.unit))}`} · <span class="code-chip">${esc(p.code)}</span></div>
    </button>`).join('')}</div>`
    : `<div class="card">${emptyState('search','ما لقينا والو','جرّب اسم آخر ولا زيد المنتوج من صفحة المنتوجات.')}</div>`;
  $$('[data-add]', box).forEach(b => b.onclick = () => {
    const p = productById(b.dataset.add);
    if (p.qty <= 0) return openQuickStockIn(p, () => { renderSellResults(el, query); renderCart(el); });
    addToCart(p.id); renderCart(el); toast(`تزاد «${p.name}» في السلة`);
  });
}
function renderCart(el) {
  const box = $('#cartBox', el); if (!box) return;
  if (!UI.cart.length) {
    box.innerHTML = `<div class="section-title">${icon('cart')} السلة</div>
      <div class="card">${emptyState('cart','السلة خاوية','سكانّي منتوج ولا اختارو من الفوق باش تبدا البيع.')}</div>`;
    return;
  }
  const subtotal = cartSubtotal(), discount = cartDiscount(), total = cartTotal();
  const profit = round2(UI.cart.reduce((a,l)=>{const p=productById(l.productId);return a+(p.sell-p.buy)*l.qty;},0) - discount);
  box.innerHTML = `
    <div class="section-title">${icon('cart')} السلة
      <span class="badge teal">${UI.cart.reduce((a,l)=>a+l.qty,0)} منتوج</span>
      <span class="spacer"></span><button class="link-btn" id="clearCart">خوّي السلة</button></div>
    <div class="card">
      ${UI.cart.map(l => { const p = productById(l.productId); return `
      <div class="cart-line">
        <div class="cart-top">${thumbHtml(p)}
          <div class="cart-name">${esc(p.name)}</div>
          <div class="cart-total">${money(p.sell*l.qty)}</div>
        </div>
        <div class="cart-bottom">
          <div class="cart-unit">${money(p.sell)} <span class="cart-x">×</span> <span class="num">${fmt(l.qty)}</span>${p.unit?` <span class="cart-unit-name">${esc(p.unit)}</span>`:''}</div>
          <div class="qty-ctrl">
            <button data-dec="${esc(p.id)}" aria-label="نقص">−</button>
            <input class="q q-input num" data-qty="${esc(p.id)}" type="number" inputmode="decimal" min="0" step="any" value="${l.qty}" aria-label="الكمية — كتب الرقم نيشان">
            <button data-inc="${esc(p.id)}" aria-label="زيد">+</button>
          </div>
        </div>
      </div>`; }).join('')}
      ${workerCan('profit') ? `<div class="field-row" style="margin-top:14px;align-items:end">
        <div class="field" style="margin:0"><label>تخفيض للزبون (اختياري)</label>
          <input class="input num" id="discountVal" type="number" inputmode="decimal" min="0" step="any"
            placeholder="0" value="${esc(UI.discountValue)}"></div>
        <div class="field" style="margin:0"><div class="seg" id="discountMode">
          <button data-dmode="amount" class="${UI.discountMode==='amount'?'active':''}">درهم</button>
          <button data-dmode="pct" class="${UI.discountMode==='pct'?'active':''}">%</button>
        </div></div>
      </div>` : ''}
      ${discount > 0 ? `<div class="total-line"><span>المجموع قبل التخفيض</span><span>${money(subtotal)}</span></div>
      <div class="total-line"><span>التخفيض</span><span class="neg">− ${money(discount)}</span></div>` : ''}
      <div class="total-line"><span>الربح في هاد البيعة</span><span class="${profit>=0?'pos':'neg'}">${pMoney(profit)}</span></div>
      <div class="total-line grand"><span>المجموع</span><span>${money(total)}</span></div>
      <button class="btn btn-ghost btn-block" id="holdCart" style="margin-top:14px">${icon('pause')} علّق السلة — كمّلها من بعد</button>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:10px">
        <button class="btn btn-primary" id="payCash">${icon('cash')} نقداً</button>
        <button class="btn btn-amber" id="payCredit">${icon('wallet')} كريدي</button>
      </div>
    </div>`;
  $$('[data-inc]', box).forEach(b => b.onclick = () => { addToCart(b.dataset.inc); renderCart(el); });
  $$('[data-qty]', box).forEach(inp => {
    inp.onfocus = () => inp.select();
    inp.onchange = () => { setCartQty(inp.dataset.qty, inp.value); renderCart(el); };
    inp.onkeydown = (e) => { if (e.key === 'Enter') inp.blur(); };
  });
  $$('[data-dec]', box).forEach(b => b.onclick = () => {
    const l = UI.cart.find(x=>x.productId===b.dataset.dec);
    l.qty -= 1; if (l.qty <= 0) UI.cart = UI.cart.filter(x=>x!==l);
    renderCart(el);
  });
  $('#clearCart', box).onclick = () => { UI.cart = []; UI.discountValue=''; renderCart(el); };
  const dv = $('#discountVal', box);
  if (dv) dv.onchange = () => { UI.discountValue = dv.value; renderCart(el); };
  $$('#discountMode button', box).forEach(b => b.onclick = () => {
    UI.discountMode = b.dataset.dmode; renderCart(el); });
  $('#holdCart', box).onclick = () => openHoldCartSheet(el);
  $('#payCash', box).onclick = () => checkout('cash');
  $('#payCredit', box).onclick = () => checkout('credit');
}
function loadZxing() {
  if (window.ZXing?.BrowserMultiFormatReader) return Promise.resolve(window.ZXing);
  return new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = 'vendor/zxing.min.js';
    s.onload = () => window.ZXing?.BrowserMultiFormatReader ? resolve(window.ZXing) : reject(new Error('zxing'));
    s.onerror = () => reject(new Error('zxing load'));
    document.head.appendChild(s);
  });
}
async function startScanner(el) {
  const box = $('#scanBox', el);
  if (!navigator.mediaDevices?.getUserMedia) {
    toast('الكاميرا/السكان ما متاحش في هاد المتصفح — قلب بالاسم ولا الكود', 'error');
    $('#sellQ', el)?.focus();
    return;
  }
  let stream;
  try {
    stream = await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'}, width:{ideal:1280}, height:{ideal:720}}});
  } catch { toast('ما قدرناش نشغلو الكاميرا — عطي الإذن ولا قلب بالاسم', 'error'); $('#sellQ', el)?.focus(); return; }
  box.innerHTML = `<video id="scanVideo" playsinline muted></video>
    <div class="scan-frame"><div class="scan-line"></div></div>
    <button class="btn btn-ghost btn-sm" id="scanStop" style="position:relative;z-index:2">وقف السكان</button>`;
  const video = $('#scanVideo', box);
  video.srcObject = stream; await video.play().catch(()=>{});
  let alive = true, lastCode = '', lastAt = 0, reader = null;
  let scanTimer = null, bdActive = false;
  const clearScanTimer = () => { if (scanTimer) { clearTimeout(scanTimer); scanTimer = null; } };
  const stopTracks = () => stream.getTracks().forEach(t=>t.stop());
  const stop = () => { alive = false; bdActive = false; clearScanTimer(); try { reader?.stopContinuousDecode?.(); reader?.reset?.(); } catch {} stopTracks(); if (UI.route==='sell') viewSell(el); };
  $('#scanStop', box).onclick = stop;
  const onCode = (rawIn) => {
    const raw = String(rawIn||'').trim().toUpperCase();
    if (!raw) return;
    clearScanTimer();
    if (raw === lastCode && Date.now() - lastAt <= 1800) return;
    lastCode = raw; lastAt = Date.now();
    if (navigator.vibrate) navigator.vibrate(60);
    const p = findByAnyCode(raw);
    if (p && p.qty <= 0) { stop(); openQuickStockIn(p); }
    else if (p) { addToCart(p.id); renderCart(el); toast(`تزاد «${p.name}»`); }
    else toast(`هاد الكود (${raw}) ما معروفش — زيدو كباركود في صفحة المنتوج`, 'error');
  };
  let zxingStarted = false;
  const startZxing = async () => {
  if (zxingStarted || !alive) return;
  zxingStarted = true;
  clearScanTimer();
  // WebView / Safari / BarcodeDetector failure — decode with vendored ZXing (QR + EAN + Code128/39)
  try {
    const ZX = await loadZxing();
    if (!alive) { stopTracks(); return; }
    const hints = new Map();
    hints.set(ZX.DecodeHintType.POSSIBLE_FORMATS, [ZX.BarcodeFormat.QR_CODE, ZX.BarcodeFormat.EAN_13, ZX.BarcodeFormat.EAN_8, ZX.BarcodeFormat.CODE_128, ZX.BarcodeFormat.CODE_39, ZX.BarcodeFormat.UPC_A, ZX.BarcodeFormat.UPC_E]);
    hints.set(ZX.DecodeHintType.TRY_HARDER, true);
    reader = new ZX.BrowserMultiFormatReader(hints, 200);
    await reader.decodeFromVideoElementContinuously(video, (result) => {
      if (!alive || UI.route !== 'sell') { try { reader.stopContinuousDecode?.(); } catch {} stopTracks(); return; }
      if (result) onCode(result.getText ? result.getText() : result.text);
    });
  } catch {
    if (alive) { stopTracks(); toast('السكان بالكاميرا ما خدمش هنا — قلب بالاسم ولا الكود', 'error'); viewSell(el); $('#sellQ', el)?.focus(); }
  }
  };
  if ('BarcodeDetector' in window) {
    try {
      const supported = typeof BarcodeDetector.getSupportedFormats === 'function'
        ? await BarcodeDetector.getSupportedFormats() : [];
      if (!supported.includes('qr_code')) throw new Error('qr_code unsupported');
      const formats = ['qr_code','ean_13','ean_8','code_128','code_39'].filter(f => supported.includes(f));
      const detector = new BarcodeDetector({formats});
      bdActive = true;
      const loop = async () => {
        if (!alive || !bdActive || UI.route !== 'sell') { clearScanTimer(); if (UI.route !== 'sell') stopTracks(); return; }
        try {
          const codes = await detector.detect(video);
          if (!bdActive) return;
          for (const c of codes) onCode(c.rawValue);
        } catch { clearScanTimer(); if (alive && UI.route === 'sell') startZxing(); return; }
        if (alive && bdActive) setTimeout(loop, 220);
      };
      // BarcodeDetector يقدر يبقى خدام بلا ما يقرا والو: إلا دازو 8 ثواني بلا كود، وقّف loop ورجع لـZXing
      scanTimer = setTimeout(() => {
        scanTimer = null;
        if (!alive || UI.route !== 'sell') return;
        bdActive = false;
        startZxing();
      }, 8000);
      loop();
      return;
    } catch { /* constructor / formats failure: fall through to ZXing */ }
  }
  startZxing();
}
function checkout(type) {
  if (subscriptionLocked()) { render(); return; }
  if (!UI.cart.length) return;
  const total = cartTotal();
  if (type === 'cash') {
    openSheet('بيع نقداً', `
      <div class="card" style="box-shadow:none;text-align:center;padding:22px">
        <div class="muted">المجموع اللي غادي يتخلص</div>
        <div style="font-size:2.2rem;font-weight:900;color:var(--teal-950)">${money(total)}</div>
      </div>
      <div class="field" style="margin-top:16px"><label>شحال عطاك الزبون؟ (باش نحسبو الصرف)</label>
        <input class="input num" id="given" type="number" inputmode="decimal" min="0" step="any" placeholder="${fmt(total)}">
        <div class="hint" id="changeHint"></div></div>
      <button class="btn btn-primary btn-block" id="confirmSale">${icon('check')} أكّد البيعة</button>
    `, (root) => {
      $('#given',root).oninput = (e) => {
        const g = parseFloat(e.target.value);
        $('#changeHint',root).innerHTML = g >= total
          ? `الصرف اللي ترجع: <b class="num">${fmt(g-total)}</b> درهم`
          : g > 0 ? `<span class="neg">باقي <b class="num">${fmt(total-g)}</b> درهم — إلا بغيتي الباقي كريدي، رجع واختار «كريدي».</span>` : '';
      };
      $('#confirmSale',root).onclick = () => completeSale({type:'cash', paid:total, customerId:null});
    });
  } else {
    const customers = activeCustomers();
    openSheet('بيع بالكريدي', `
      <div class="warn-box">${icon('wallet')}<span>الكريدي خاصو زبون معروف بالاسم والهاتف، باش يبقى حقك محفوظ.</span></div>
      <div class="field"><label>الزبون *</label>
        <select class="input" id="crCustomer">
          <option value="">— اختار الزبون —</option>
          ${customers.map(c=>`<option value="${esc(c.id)}">${esc(c.name)}${c.phone?' · '+esc(c.phone):''} (عليه ${fmt(Math.max(0,customerBalance(c.id)))} د.م.)</option>`).join('')}
          <option value="__new">+ زبون جديد…</option>
        </select></div>
      <div id="newCustomerFields" hidden>
        <div class="field"><label>اسم الزبون الجديد *</label><input class="input" id="ncName" placeholder="الاسم الكامل"></div>
        <div class="field"><label>رقم الهاتف *</label><input class="input num" id="ncPhone" type="tel" inputmode="tel" placeholder="06xxxxxxxx"></div>
      </div>
      <div class="field-row">
        <div class="field"><label>المجموع</label><input class="input num" value="${fmt(total)}" disabled></div>
        <div class="field"><label>شحال خلّص دابا؟</label>
          <input class="input num" id="crPaid" type="number" inputmode="decimal" min="0" max="${total}" step="any" value="0"></div>
      </div>
      <div class="info-box">${icon('info')}<span id="crRemain"></span></div>
      <button class="btn btn-amber btn-block" id="confirmCredit">${icon('check')} أكّد البيعة بالكريدي</button>
    `, (root) => {
      const upd = () => {
        const paid = Math.min(total, Math.max(0, parseFloat($('#crPaid',root).value)||0));
        $('#crRemain',root).innerHTML = `غادي يبقى على الزبون: <b class="num">${fmt(total-paid)}</b> درهم.`;
        $('#newCustomerFields',root).hidden = $('#crCustomer',root).value !== '__new';
      };
      $('#crCustomer',root).onchange = () => {
        upd();
        if ($('#crCustomer',root).value === '__new') {
          const lim = canAddCustomer();
          if (!lim.ok) planLimitDialog(lim.error, lim.kind);
        }
      };
      $('#crPaid',root).oninput = upd; upd();
      $('#confirmCredit',root).onclick = () => {
        let cid = $('#crCustomer',root).value;
        if (cid === '__new') {
          const name = $('#ncName',root).value.trim(), phone = $('#ncPhone',root).value.trim();
          if (!name || !phone) return toast('دخّل اسم الزبون ورقم الهاتف', 'error');
          const lim = canAddCustomer();
          if (!lim.ok) { planLimitDialog(lim.error, lim.kind); return; }
          const nc = newRec({name, phone, note:'', deleted:false});
          S.customers.push(nc); cid = nc.id;
        }
        if (!cid) return toast('اختار الزبون أولاً', 'error');
        const paid = Math.min(total, Math.max(0, parseFloat($('#crPaid',root).value)||0));
        completeSale({type: paid>=total?'cash':'credit', paid, customerId:cid});
      };
    });
  }
}
function completeSale({type, paid, customerId}) {
  if (type === 'credit' && !workerCan('customers'))
    return toast('البيع بالكريدي بصلاحية الزبناء والكريدي', 'error');
  /* إعادة تحقق وقت الإتمام: السلة تقدر تكون مبدّلة في التخزين، فالثمن
     كيتاخد من المنتوج، والكمية موجبة وما تفوتش المخزون، والخلاص محصور */
  const items = [];
  for (const l of UI.cart) {
    const p = productById(l.productId);
    if (!p || p.deleted || !(Number(l.qty) > 0) || !(p.qty > 0) || !(p.sell >= 0)) continue;
    items.push({productId:p.id, code:p.code, name:p.name,
      qty: Math.min(round2(Number(l.qty)), p.qty), buy: Math.max(0, p.buy || 0),
      sell: p.sell, returnedQty:0});
  }
  if (!items.length) { toast('السلة ما صالحاش — راجع المنتوجات والكميات', 'error'); return; }
  if (type !== 'cash' && type !== 'credit') type = 'cash';
  if (customerId && !customerById(customerId)) customerId = null;
  if (type === 'credit' && !customerId) { toast('الكريدي خاصو زبون معروف', 'error'); return; }
  items.forEach(l => { const p = productById(l.productId); p.qty = round2(p.qty - l.qty); stamp(p); });
  S.meta.saleSeq += 1;
  const subtotal = round2(items.reduce((a,l)=>a+l.qty*l.sell,0));
  const discount = cartDiscount();
  const saleTotal = round2(subtotal - discount);
  const sale = newRec({no:S.meta.saleSeq, date:Date.now(), items, subtotal, discount,
    total: saleTotal, paid: Math.min(saleTotal, Math.max(0, round2(Number(paid) || 0))),
    customerId, type, seller: currentSellerName(), sellerId: currentActor().actorId,
    ...currentActor(), returnedTotal:0});
  S.sales.push(sale);
  appendAudit('بيعة', '#' + sale.no + ' · ' + fmt(saleTotal) + ' درهم');
  if (discount > 0) appendAudit('تخفيض', 'بيعة #' + sale.no + ' · −' + fmt(discount) + ' درهم');
  UI.cart = []; UI.discountValue = '';
  save(); closeSheet();
  toast(`تسجلات البيعة #${sale.no}`);
  openReceipt(sale.id);
  if (UI.route === 'sell') render();
}
function openReceipt(saleId) {
  const s = S.sales.find(x=>x.id===saleId); if (!s) return;
  const c = s.customerId ? customerById(s.customerId) : null;
  openSheet('الوصل', `
    <div class="receipt">
      <div class="receipt-head">
        <img class="receipt-logo" src="icons/icon.svg" alt="">
        <div style="font-weight:900;font-size:1.2rem">${esc(S.settings.shopName)}</div>
        <div class="tiny">وصل بيع #<span class="num">${s.no}</span> · ${fmtDate(s.date)} · ${fmtTime(s.date)}</div>
        ${c ? `<div class="small muted">الزبون: ${esc(c.name)}</div>` : ''}
      </div>
      ${s.items.map(l=>`<div class="kv"><span class="k">${esc(l.name)}
          <span class="tiny num">×${fmt(l.qty-(l.returnedQty||0))}</span></span>
        <span class="v">${money(l.sell*(l.qty-(l.returnedQty||0)))}</span></div>`).join('')}
      ${s.discount > 0 ? `<div class="total-line"><span>قبل التخفيض</span><span>${money(saleSubtotal(s))}</span></div>
      <div class="total-line"><span>التخفيض</span><span class="neg">− ${money(s.discount)}</span></div>` : ''}
      <div class="total-line grand"><span>المجموع</span><span>${money(saleNet(s))}</span></div>
      <div class="total-line"><span>تخلّص</span><span>${money(Math.min(s.paid, saleNet(s)))}</span></div>
      ${saleOutstanding(s)>0 ? `<div class="total-line"><span>باقي (كريدي)</span><span class="amber">${money(saleOutstanding(s))}</span></div>` : ''}
      <div class="tiny" style="text-align:center;margin-top:12px">${receiptThanks()} — <span data-no-i18n>${esc(S.settings.shopName)}</span></div>
    </div>
    <div class="field" style="margin-top:18px"><label>قياس طباعة الوصل</label>
      <div class="seg" id="rcSize">
        <button data-rcsize="thermal58" class="${receiptPrintSize()==='thermal58'?'active':''}">حرارية 58mm</button>
        <button data-rcsize="thermal80" class="${receiptPrintSize()==='thermal80'?'active':''}">حرارية 80mm</button>
        <button data-rcsize="a4" class="${receiptPrintSize()==='a4'?'active':''}">A4 / PDF</button>
      </div>
      <div class="hint">اختار على حساب عرض الورق ديال الطابعة (58 ولا 80mm) — الورقة غادي تخرج بنفس القياس، حتى إلا حفظتي PDF. الاختيار كيتحفظ للمرة الجاية.</div></div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:14px">
      <button class="btn btn-ghost" id="rcPrint">${icon('printer')} طبع</button>
      ${c?.phone ? `<a class="btn btn-primary" target="_blank" rel="noopener"
        href="https://wa.me/${waNumber(c.phone)}?text=${encodeURIComponent(receiptText(s))}">${icon('whatsapp')} صيفط واتساب</a>`
        : `<button class="btn btn-primary" id="rcDone">${icon('check')} صافي</button>`}
    </div>
  `, (root) => {
    $$('#rcSize button',root).forEach(b=>b.onclick=()=>{
      S.settings.receiptPrintSize = b.dataset.rcsize; save();
      $$('#rcSize button',root).forEach(x=>x.classList.toggle('active', x===b));
    });
    $('#rcPrint',root).onclick = () => printHtml(arabicPrint(() => receiptPrintHtml(s)), 'receipt-' + receiptPrintSize());
    const done = $('#rcDone',root); if (done) done.onclick = closeSheet;
  });
}
const waNumber = (phone) => {
  let d = String(phone).replace(/\D/g,'');
  if (d.startsWith('00')) d = d.slice(2);
  if (d.startsWith('0')) d = '212' + d.slice(1);
  return d;
};
function receiptText(s) {
  const lines = s.items.map(l=>`• ${l.name} ×${fmt(l.qty-(l.returnedQty||0))} = ${fmt(l.sell*(l.qty-(l.returnedQty||0)))} درهم`);
  return [`وصل بيع #${s.no} — ${S.settings.shopName}`, ...lines,
    ...(s.discount > 0 ? [`التخفيض: −${fmt(s.discount)} درهم`] : []),
    `المجموع: ${fmt(saleNet(s))} درهم`,
    saleOutstanding(s)>0 ? `باقي: ${fmt(saleOutstanding(s))} درهم` : 'تخلّص كامل. شكراً!'].join('\n');
}
const receiptPrintSize = () => {
  const v = S && S.settings && S.settings.receiptPrintSize;
  if (v === 'a4' || v === 'thermal58') return v;
  return 'thermal80'; // 'thermal' القديمة وأي قيمة أخرى = 80mm
};
function printHtml(html, kind) {
  /* قياس الورقة على حساب الاختيار: حراري 58/80mm بطول الوصل نفسه
     (بلا بياض زايد)، والباقي A4. صيغة الطول التلقائي ما صالحاش
     والمتصفح كيطيّحها ويرجع لـA4 — داكشي علاش الطول صريح هنا،
     وكنتجاوزو حتى قواعد الصفحات المسماة في styles.css. */
  const thermal = (kind === 'receipt-thermal58' || kind === 'labels-thermal58') ? {w:58, margin:3, page:'receipt58'}
    : (kind === 'receipt-thermal80' || kind === 'receipt' || kind === 'labels-thermal80') ? {w:80, margin:4, page:'receipt'}
    : null;
  const rootEl = $('#printRoot');
  rootEl.innerHTML = html;
  let paper = null;
  if (thermal) {
    // قياس طول الوصل بالصح: كنبينوه مؤقتاً برا الشاشة بنفس العرض
    const prev = rootEl.getAttribute('style') || '';
    rootEl.setAttribute('style', 'display:block;position:absolute;left:-9999px;top:0;width:' + thermal.w + 'mm');
    const doc = rootEl.querySelector('.pdoc, .label-sheet') || rootEl;
    const contentMm = doc.offsetHeight * 25.4 / 96;
    rootEl.setAttribute('style', prev);
    const h = Math.max(60, Math.ceil(contentMm + thermal.margin * 2 + 2));
    paper = {widthMm:thermal.w, heightMm:h};
  }
  let ps = document.getElementById('pageStyle');
  if (!ps) { ps = document.createElement('style'); ps.id = 'pageStyle'; document.head.appendChild(ps); }
  ps.textContent = paper
    ? '@page{size:' + paper.widthMm + 'mm ' + paper.heightMm + 'mm;margin:' + thermal.margin + 'mm}'
      + '@page ' + thermal.page + '{size:' + paper.widthMm + 'mm ' + paper.heightMm + 'mm;margin:' + thermal.margin + 'mm}'
    : '@page{size:A4;margin:12mm}';
  const nativePrint = window.Capacitor && Capacitor.Plugins && Capacitor.Plugins.Print;
  if (isNativeApp() && nativePrint) {
    setTimeout(() => {
      try { Promise.resolve(nativePrint.print(paper ? {...paper, kind} : {kind: kind || 'a4'})).catch(() => toast(t('ما قدرناش نطبعو'), 'error')); }
      catch { toast(t('ما قدرناش نطبعو'), 'error'); }
    }, 60);
  } else if (isNativeApp()) {
    toast(t('الطباعة ما خداماش في هاد النسخة — حدّث التطبيق ولا طبع من نسخة الويب'), 'error');
  } else setTimeout(() => window.print(), 60);
}
/* وثائق مطبوعة مصممة: ترويسة بالشعار، جداول واضحة، مجاميع مبرزة */
const pMoneyCell = (n, cls='') => `<td class="val ${cls}"><bdi class="money-unit"><span class="num">${fmt(n)}</span> <small>درهم</small></bdi></td>`;
function printHeader(metaHtml) {
  return `<div class="pdoc-head">
    <img class="pdoc-logo" src="icons/icon.svg" alt="">
    <div class="pdoc-brand">${esc(S.settings.shopName)}<small>حانوتي — حانوتك في جيبك</small></div>
    <div class="pdoc-head-meta">${metaHtml}</div></div>`;
}
/* ملخص الفترة: العنوان والحساب كيتبعو الفترة المختارة في التقارير
   (اليوم/الأسبوع/الشهر/هذه الفترة)، ومن الرئيسية الافتراضي هو ملخص اليوم. */
function summaryInfo(key='today') {
  const today = startOfDay(Date.now());
  let from, to, title, suffix, profitLabel, movement;
  switch (key) {
    case 'week':
      from = today - 6*DAY; to = today + DAY;
      title = 'ملخص الأسبوع'; suffix = 'هاد الأسبوع';
      profitLabel = 'الربح ديال الأسبوع'; movement = 'حركة الأسبوع'; break;
    case 'month': {
      const d = new Date();
      from = new Date(d.getFullYear(), d.getMonth(), 1).getTime(); to = today + DAY;
      title = 'ملخص الشهر'; suffix = 'هاد الشهر';
      profitLabel = 'الربح ديال الشهر'; movement = 'حركة الشهر'; break;
    }
    case 'custom':
      from = UI.reportFrom ? fromDateInput(UI.reportFrom) - 12*3600000 : today - 29*DAY;
      to = UI.reportTo ? fromDateInput(UI.reportTo) + 12*3600000 : today + DAY;
      title = 'ملخص هذه الفترة'; suffix = 'في هذه الفترة';
      profitLabel = 'الربح في هذه الفترة'; movement = 'حركة الفترة'; break;
    default:
      key = 'today'; from = today; to = today + DAY;
      title = 'ملخص اليوم'; suffix = 'اليوم';
      profitLabel = 'الربح ديال اليوم'; movement = 'حركة اليوم';
  }
  const fromDisp = key === 'custom' && UI.reportFrom ? fromDateInput(UI.reportFrom) : from;
  const toDisp = key === 'custom' && UI.reportTo ? fromDateInput(UI.reportTo) : to - DAY;
  const rangeText = key === 'today'
    ? `${dayName(Date.now())} ${fmtDate(Date.now())}`
    : `${key === 'week' ? 'آخر 7 أيام · ' : key === 'month' ? 'هاد الشهر · ' : ''}من ${fmtDateShort(fromDisp)} إلى ${fmtDateShort(toDisp)}`;
  return {key, from, to, title, suffix, profitLabel, movement, rangeText};
}
function dayClosePrintHtml(key='today') {
  const d = dayCloseData(key), st = d.st, info = d.info, net = d.netCash;
  const row = (lbl, v, cls='', trCls='') =>
    `<tr class="${trCls}"><td class="lbl">${lbl}</td>${pMoneyCell(v, cls)}</tr>`;
  return `<div class="pdoc" dir="rtl">
    ${printHeader(`<b>${info.title}</b><br>${info.rangeText}`)}
    <div class="pdoc-title">${info.title}</div>
    <p class="pdoc-sub">${d.empty ? 'ما كاينة حتى حركة فهاد الفترة.' : `شنو دخل وشنو خرج ${info.suffix} في ${esc(S.settings.shopName)} — في صفحة وحدة.`}</p>
    <div class="pdoc-hero"><span class="k">الصافي النقدي ${info.suffix}<small>اللي تخلّص − المصاريف − تخليص الموردين − الشراء المخلّص</small></span>
      <span class="v ${net<0?'neg':''}"><bdi class="money-unit"><span class="num">${fmt(net)}</span> <small>درهم</small></bdi></span></div>
    <div class="pdoc-sec">${info.movement}</div>
    <table class="pdoc-table">
      <tr><td class="lbl">عمليات البيع ${info.suffix}</td><td class="val"><span class="num">${st.count}</span> <small>عملية</small></td></tr>
      ${row('مجموع المبيعات', st.revenue)}
      ${row('تخلّص في الصندوق (نقداً + دفعات كريدي)', d.cashIn, 'pos', 'hl')}
      ${row(`كريدي جديد ${info.suffix} (باقي عند الزبناء)`, d.creditNew)}
      ${row(`المصاريف ${info.suffix}`, st.expenses, 'neg')}
      ${row(`تخليص ديون الموردين ${info.suffix}`, d.supplierPaid, 'neg')}
      ${row(`شراء مخلّص ${info.suffix} (تخلّص مع الشراء)`, d.purchasesPaid, 'neg')}
      ${row(`الصافي النقدي ${info.suffix}`, net, '', 'grand')}
      ${profitHidden() ? '' : row(info.profitLabel, st.profit, st.profit>=0?'pos':'neg', 'hl')}
    </table>
    <div class="pdoc-sec">الأرصدة دابا</div>
    <div class="pdoc-cards">
      <div class="pdoc-card"><div class="k">باقي عند الزبناء (كريدي)</div>
        <div class="v"><bdi class="money-unit"><span class="num">${fmt(totalOutstanding())}</span> <small>درهم</small></bdi></div></div>
      <div class="pdoc-card"><div class="k">مجموع عليك للموردين دابا</div>
        <div class="v"><bdi class="money-unit"><span class="num">${fmt(totalSupplierDebt())}</span> <small>درهم</small></bdi></div></div>
      <div class="pdoc-card"><div class="k">منتوجات قربات تسالي</div>
        <div class="v"><span class="num">${lowStock().length}</span> <small>منتوج</small></div></div>
      <div class="pdoc-card"><div class="k">منتوجات قربات صلاحيتها</div>
        <div class="v"><span class="num">${expiringSoon().length}</span> <small>منتوج</small></div></div>
    </div>
    <div class="pdoc-foot"><span>تطبع بـ<b>حانوتي</b> — المعلومات كتبقى عندك في تلفونك</span>
      <span class="num">${fmtDateShort(Date.now())}</span></div>
  </div>`;
}
function receiptPrintHtml(s, size) {
  size = size || receiptPrintSize();
  const c = s.customerId ? customerById(s.customerId) : null;
  const lines = s.items.map(l => { const q = l.qty - (l.returnedQty||0); return `<tr>
      <td class="lbl" style="color:var(--ink);font-weight:700"><span class="receipt-item-name">${esc(l.name)}</span></td>
      <td class="qty num">×${fmt(q)}</td>${pMoneyCell(l.sell*q)}</tr>`; }).join('');
  return `<div class="pdoc pdoc-receipt ${size==='a4'?'pdoc-receipt-a4':size==='thermal58'?'pdoc-receipt-thermal pdoc-receipt-58':'pdoc-receipt-thermal pdoc-receipt-80'}" dir="rtl">
    ${printHeader(`وصل بيع <b>#${s.no}</b><br>${fmtDate(s.date)} · ${fmtTime(s.date)}${c ? `<br>الزبون: ${esc(c.name)}` : ''}`)}
    <table class="pdoc-table" style="margin-top:14px"><colgroup><col class="c-name"><col class="c-qty"><col class="c-val"></colgroup>
      <tr><th>المنتوج</th><th class="qty">الكمية</th><th class="val">المجموع</th></tr>
      ${lines}
      ${s.discount > 0 ? `<tr><td class="lbl" colspan="2">قبل التخفيض</td>${pMoneyCell(saleSubtotal(s))}</tr>
      <tr><td class="lbl" colspan="2">التخفيض</td><td class="val neg">− <bdi class="money-unit"><span class="num">${fmt(s.discount)}</span> <small>درهم</small></bdi></td></tr>` : ''}
      <tr class="grand"><td class="lbl" colspan="2">المجموع</td>${pMoneyCell(saleNet(s))}</tr>
      <tr><td class="lbl" colspan="2">تخلّص</td>${pMoneyCell(Math.min(s.paid, saleNet(s)))}</tr>
      ${saleOutstanding(s)>0 ? `<tr class="hl"><td class="lbl" colspan="2">باقي (كريدي)</td>${pMoneyCell(saleOutstanding(s), 'amber')}</tr>` : ''}
    </table>
    <div class="pdoc-foot"><span>${receiptThanks()} — <b>${esc(S.settings.shopName)}</b></span>
      <span>وصل #<span class="num">${s.no}</span> · تطبع بحانوتي</span></div>
  </div>`;
}

/* ---------- الزبناء والكريدي ---------- */
function viewCustomers(el) {
  const list = activeCustomers()
    .filter(c => !UI.customerQ || norm(c.name).includes(norm(UI.customerQ)) || c.phone.includes(UI.customerQ))
    .map(c => ({c, bal: customerBalance(c.id)}))
    .sort((a,b) => b.bal - a.bal);
  el.innerHTML = `
    <div class="page-head"><div><div class="page-title">الزبناء والكريدي</div>
      <div class="page-sub">مجموع اللي باقي عند الزبناء: <b class="amber">${money(totalOutstanding())}</b></div></div></div>
    <div class="search-bar">${icon('search')}
      <input id="cq" type="search" placeholder="قلّب بالاسم ولا رقم الهاتف…" value="${esc(UI.customerQ)}"></div>
    <div style="height:14px"></div>
    ${list.length ? `<div class="list">${list.map(({c,bal})=>`
      <button class="row-item" data-customer="${esc(c.id)}">
        <span class="avatar ${avatarCls(c.name)}">${esc(initials(c.name))}</span>
        <span class="row-main"><span class="row-title" data-no-i18n>${esc(c.name)}</span>
          <span class="row-sub"><span class="num">${esc(c.phone||'بلا هاتف')}</span>${c.note?' · '+esc(c.note):''}</span></span>
        <span class="row-end">${bal > 0
          ? `<span class="row-amount amber">${money(bal)}</span><div><span class="badge amber">عليه كريدي</span></div>`
          : `<span class="badge green">مخلّص</span>`}</span>
      </button>`).join('')}</div>`
    : `<div class="card">${emptyState('users','ما كاين حتى زبون','زيد الزبناء ديال الكريدي باش يبقى كلشي مسجل ومحفوظ.',
        `<button class="btn btn-primary" id="addFirstC">${icon('plus')} زيد زبون</button>`)}</div>`}
    <button class="fab" id="addCustomer">${icon('plus')} زبون جديد</button>`;
  const cq = $('#cq', el);
  cq.oninput = () => { UI.customerQ = cq.value; syncRouteHash(); const pos = cq.selectionStart; viewCustomers(el);
    const nq = $('#cq', el); nq.focus(); nq.setSelectionRange(pos,pos); };
  $('#addCustomer', el).onclick = () => openCustomerForm();
  const af = $('#addFirstC', el); if (af) af.onclick = () => openCustomerForm();
  $$('[data-customer]', el).forEach(b => b.onclick = () => openCustomerDetail(b.dataset.customer));
}
function openCustomerForm(existing=null) {
  if (!workerCan('customers')) return toast('الزبناء بصلاحية الزبناء والكريدي — صاحب الحانوت كيتحكم فيها من الخدامة', 'error');
  if (!existing) { const lim = canAddCustomer(); if (!lim.ok) { planLimitDialog(lim.error, lim.kind); return; } }
  const c = existing || {name:'', phone:'', note:''};
  openSheet(existing ? 'تعديل الزبون' : 'زبون جديد', `
    <div class="field"><label>الاسم الكامل *</label><input class="input" id="cName" value="${esc(c.name)}"></div>
    <div class="field"><label>رقم الهاتف *</label>
      <input class="input num" id="cPhone" type="tel" inputmode="tel" value="${esc(c.phone)}" placeholder="06xxxxxxxx">
      <div class="hint">كيستعمل غير للتواصل وواتساب — ما كيخرجش من تلفونك.</div></div>
    <div class="field"><label>ملاحظة</label><input class="input" id="cNote" value="${esc(c.note)}" placeholder="مثال: كيخلص كل جمعة"></div>
    <button class="btn btn-primary btn-block" id="saveCustomer">${icon('check')} حفظ</button>
  `, (root) => {
    $('#saveCustomer',root).onclick = () => {
      const name = $('#cName',root).value.trim(), phone = $('#cPhone',root).value.trim();
      if (!name || !phone) return toast('دخّل الاسم ورقم الهاتف', 'error');
      if (existing) { Object.assign(existing, {name, phone, note:$('#cNote',root).value.trim()}); stamp(existing); }
      else {
        const lim = canAddCustomer();
        if (!lim.ok) return toast(lim.error, 'error');
        S.customers.push(newRec({name, phone, note:$('#cNote',root).value.trim(), deleted:false}));
      }
      save(); closeSheet(); render(); toast('تحفظ الزبون');
    };
  });
}
function customerStatementText(c) {
  const shop = (S.settings.shopName || '').trim();
  const sales = S.sales.filter(s=>s.customerId===c.id).sort((a,b)=>a.date-b.date);
  const payments = S.payments.filter(p=>p.customerId===c.id).sort((a,b)=>a.date-b.date);
  const returns = S.returns.filter(r=>r.customerId===c.id).sort((a,b)=>a.date-b.date);
  const total = round2(sales.reduce((a,s)=>a+saleNet(s),0));
  const paidAtSale = round2(sales.reduce((a,s)=>a+Math.min(s.paid, saleNet(s)),0));
  const paidLater = round2(payments.reduce((a,p)=>a+p.amount,0));
  const bal = Math.max(0, customerBalance(c.id));
  const lines = [`السلام ${c.name}، هادا كشف الحساب ديالك${shop && shop!=='حانوتي' ? ' عند ' + shop : ''}:`, ''];
  if (sales.length) {
    lines.push('المشتريات:');
    for (const s of sales) lines.push(`- ${fmtDateShort(s.date)}: ${s.items.map(l=>l.name+' ×'+fmt(l.qty)).join('، ')} — ${fmt(saleNet(s))} درهم${saleOutstanding(s)>0 ? ' (باقي منها ' + fmt(saleOutstanding(s)) + ')' : ' (مخلّصة)'}`);
  }
  if (payments.length) {
    lines.push('', 'الدفعات:');
    for (const p of payments) lines.push(`- ${fmtDateShort(p.date)}: خلّصتي ${fmt(p.amount)} درهم`);
  }
  if (returns.length) {
    lines.push('', 'الإرجاعات:');
    for (const r of returns) lines.push(`- ${fmtDateShort(r.date)}: إرجاع ${fmt(r.amount)} درهم`);
  }
  lines.push('', `مجموع المشتريات: ${fmt(total)} درهم`,
    `مجموع ما تخلّص: ${fmt(round2(paidAtSale + paidLater))} درهم`,
    bal > 0 ? `الباقي عليك: ${fmt(bal)} درهم` : 'ما باقي عليك والو، الحساب مخلّص. شكراً!');
  return lines.join('\n');
}
function openCustomerDetail(id) {
  const c = customerById(id); if (!c) return;
  const bal = customerBalance(id);
  const senderName = (S.settings.ownerName||'').trim() || (S.settings.shopName && S.settings.shopName!=='حانوتي' ? S.settings.shopName : '');
  const events = [
    ...S.sales.filter(s=>s.customerId===id).map(s=>({date:s.date, kind:'sale', s})),
    ...S.payments.filter(p=>p.customerId===id).map(p=>({date:p.date, kind:'payment', p})),
    ...S.returns.filter(r=>r.customerId===id).map(r=>({date:r.date, kind:'return', r}))
  ].sort(byNewest);
  openSheet(c.name, `
    <div style="display:flex;gap:14px;align-items:center;margin-bottom:16px">
      <span class="avatar ${avatarCls(c.name)}" style="width:64px;height:64px;font-size:1.5rem">${esc(initials(c.name))}</span>
      <div><div style="font-weight:900;font-size:1.18rem">${esc(c.name)}</div>
        <div class="muted small num">${esc(c.phone)}</div>
        ${c.note?`<div class="tiny">${esc(c.note)}</div>`:''}</div>
    </div>
    <div class="card ${bal>0?'':''}" style="box-shadow:none;text-align:center;padding:18px;${bal>0?'background:var(--amber-100);border-color:var(--sand-300)':''}">
      <div class="muted small">${bal>0?'باقي عليه':'ما عليه والو'}</div>
      <div style="font-size:2rem;font-weight:900;color:${bal>0?'var(--amber-600)':'var(--green)'}">${money(Math.max(0,bal))}</div>
    </div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:16px 0">
      ${workerCan('payments') ? `<button class="btn btn-primary" id="cdPay" ${bal<=0?'disabled':''}>${icon('cash')} سجّل دفعة</button>` : ''}
      ${c.phone ? `<a class="btn btn-ghost" target="_blank" rel="noopener"
        href="https://wa.me/${waNumber(c.phone)}?text=${encodeURIComponent(bal>0
          ? `السلام ${c.name}${senderName?`، معاك ${senderName}`:''}. باقي عندك ${fmt(bal)} درهم من الكريدي. شكراً!`
          : `السلام ${c.name}${senderName?`، معاك ${senderName}`:''}.`)}">${icon('whatsapp')} واتساب</a>`
        : `<button class="btn btn-ghost" disabled>${icon('whatsapp')} واتساب</button>`}
      <button class="btn btn-ghost" id="cdEdit">${icon('edit')} تعديل</button>
      <button class="btn btn-danger" id="cdDelete">${icon('trash')} حذف</button>
    </div>
    ${c.phone && planFeature('statement') ? `<a class="btn btn-amber btn-block" target="_blank" rel="noopener" style="margin-bottom:16px"
      href="https://wa.me/${waNumber(c.phone)}?text=${encodeURIComponent(customerStatementText(c))}">${icon('whatsapp')} صيفط كشف الحساب بواتساب</a>`
      : `<button class="btn btn-amber btn-block" id="cdStatement" style="margin-bottom:16px">${icon('whatsapp')} صيفط كشف الحساب بواتساب</button>`}
    <div class="section-title">السجل</div>
    ${events.length ? `<div class="card" style="box-shadow:none">${events.map(e=>{
      if (e.kind==='sale') return `<div class="kv"><span class="k">بيع #<span class="num">${e.s.no}</span>
        <div class="tiny">${relDay(e.date)} · ${e.s.items.map(l=>esc(l.name)).join('، ')}</div></span>
        <span class="v">${money(saleNet(e.s))}${saleOutstanding(e.s)>0?`<div class="tiny amber">باقي ${money(saleOutstanding(e.s))}</div>`:''}</span></div>`;
      if (e.kind==='payment') return `<div class="kv"><span class="k">دفعة${e.p.note?' — '+esc(e.p.note):''}
        <div class="tiny">${relDay(e.date)} · ${fmtDateShort(e.date)}</div></span>
        <span class="v pos">− ${money(e.p.amount)}</span></div>`;
      return `<div class="kv"><span class="k">إرجاع سلعة<div class="tiny">${relDay(e.date)}</div></span>
        <span class="v pos">− ${money(e.r.amount)}</span></div>`;
    }).join('')}</div>`
    : `<div class="card" style="box-shadow:none">${emptyState('clipboard','السجل خاوي','المبيعات والدفعات ديال هاد الزبون غادي يبانو هنا.')}</div>`}
  `, (root) => {
    const cdPayBtn = $('#cdPay',root); if (cdPayBtn) cdPayBtn.onclick = () => openPaymentForm(c);
    const stBtn = $('#cdStatement',root);
    if (stBtn) stBtn.onclick = () => !c.phone ? toast('زيد رقم هاتف الزبون أولاً', 'error') : planFeatureDialog('كشف حساب الزبون بواتساب');
    $('#cdEdit',root).onclick = () => openCustomerForm(c);
    $('#cdDelete',root).onclick = async () => {
      if (bal > 0) return toast('ما يمكنش تحذف زبون باقي عليه كريدي', 'error');
      const ok = await confirmDialog({title:'حذف الزبون؟', danger:true, confirmText:'أييه، حذف',
        body:`غادي يتحذف «${esc(c.name)}» من القائمة، والسجل القديم غادي يبقى محفوظ في الأرشيف.`});
      if (!ok) return;
      c.deleted = true; stamp(c); save(); closeSheet(); render(); toast('تحذف الزبون');
    };
  });
}
function openPaymentForm(c) {
  if (!workerCan('payments')) return toast('الدفعات بصلاحية الدفعات وتخليص الدين — صاحب الحانوت كيتحكم فيها من الخدامة', 'error');
  const bal = Math.max(0, customerBalance(c.id));
  openSheet('تسجيل دفعة', `
    <div class="info-box">${icon('wallet')}<span>«${esc(c.name)}» باقي عليه <b class="num">${fmt(bal)}</b> درهم.</span></div>
    <div class="field"><label>شحال خلّص؟ (د.م.) *</label>
      <input class="input num" id="payAmount" type="number" inputmode="decimal" min="0" step="any" value="${bal}"></div>
    <div class="field"><label>التاريخ</label>
      <input class="input" id="payDate" type="date" max="${toDateInput(Date.now())}" value="${toDateInput(Date.now())}"></div>
    <div class="field"><label>ملاحظة</label><input class="input" id="payNote" placeholder="اختياري"></div>
    <button class="btn btn-primary btn-block" id="savePayment">${icon('check')} سجّل الدفعة</button>
  `, (root) => {
    $('#savePayment',root).onclick = () => {
      const amount = parseFloat($('#payAmount',root).value);
      if (!(amount > 0)) return toast('دخّل مبلغ الدفعة', 'error');
      const payDate = fromDateInput($('#payDate',root).value || toDateInput(Date.now()));
      if (isFutureDate(payDate)) return toast('التاريخ ما يمكنش يكون في المستقبل — شيّك تاريخ الهاتف', 'error');
      S.payments.push(newRec({customerId:c.id, amount:round2(amount),
        date: payDate, note: $('#payNote',root).value.trim(), ...currentActor()}));
      appendAudit('دفعة كريدي', c.name + ' · ' + fmt(amount) + ' درهم');
      save(); toast(`تسجلات دفعة ${fmt(amount)} درهم`);
      openCustomerDetail(c.id); render();
    };
  });
}

/* ---------- تفاصيل بيعة + الإرجاع ---------- */
function openSaleDetail(id) {
  const s = S.sales.find(x=>x.id===id); if (!s) return;
  const c = s.customerId ? customerById(s.customerId) : null;
  const canReturn = workerCan('returns') && s.items.some(l => l.qty - (l.returnedQty||0) > 0);
  openSheet(`${t('بيعة')} #${s.no}`, `
    <div class="muted small" style="margin-bottom:14px">${fmtDate(s.date)} · ${fmtTime(s.date)}
      · ${t('البائع')}: <span data-no-i18n>${esc(s.seller||'—')}</span> · ${t(s.type==='credit'?'كريدي':'نقداً')}${c?' · <span data-no-i18n>'+esc(c.name)+'</span>':''}</div>
    <div class="card" style="box-shadow:none">
      ${s.items.map(l=>`<div class="kv"><span class="k">${esc(l.name)}
          <span class="tiny num">×${fmt(l.qty)}${l.returnedQty?` (${t('رجع')} ${fmt(l.returnedQty)})`:''}</span>
          <div class="tiny">${t('شراء')} ${pMoney(l.buy)} · ${t('بيع')} ${money(l.sell)} ${t('(أثمنة نهار البيعة)')}</div></span>
        <span class="v">${money(l.sell*(l.qty-(l.returnedQty||0)))}</span></div>`).join('')}
      ${s.discount > 0 ? `<div class="total-line"><span>التخفيض</span><span class="neg">− ${money(s.discount)}</span></div>` : ''}
      <div class="total-line grand"><span>المجموع الصافي</span><span>${money(saleNet(s))}</span></div>
      <div class="total-line"><span>تخلّص عند البيعة</span><span>${money(Math.min(s.paid, saleNet(s)))}</span></div>
      ${saleOutstanding(s)>0?`<div class="total-line"><span>باقي</span><span class="amber">${money(saleOutstanding(s))}</span></div>`:''}
      <div class="total-line"><span>الربح</span><span class="pos">${pMoney(saleProfit(s))}</span></div>
    </div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:18px">
      <button class="btn btn-ghost" id="sdReceipt">${icon('receipt')} الوصل</button>
      <button class="btn btn-amber" id="sdReturn" ${canReturn?'':'disabled'}>${icon('undo')} إرجاع سلعة</button>
    </div>
  `, (root) => {
    $('#sdReceipt',root).onclick = () => openReceipt(s.id);
    $('#sdReturn',root).onclick = () => openReturnForm(s);
  });
}
function openReturnForm(s) {
  if (!workerCan('returns')) return toast('إرجاع السلعة بصلاحية الإرجاع — صاحب الحانوت كيتحكم فيها من الخدامة', 'error');
  const rows = s.items.map((l,i) => ({l, i, max: l.qty - (l.returnedQty||0)})).filter(r=>r.max>0);
  openSheet('إرجاع سلعة', `
    <div class="info-box">${icon('undo')}<span>اختار شحال رجّع الزبون من كل منتوج. السلعة غادي ترجع للمخزون، والفلوس/الكريدي غادي يتصححو بوحدهم.</span></div>
    ${rows.map(({l,i,max})=>`
      <div class="check-row">
        <div class="row-main"><div class="row-title wrap-title">${esc(l.name)}</div>
          <div class="row-sub nowrap-sub">تباع <span class="num">${fmt(l.qty)}</span> بـ ${money(l.sell)}</div></div>
        <div class="qty-ctrl">
          <button data-rdec="${i}">−</button><input class="q q-input num" id="rq-${i}" data-rqty="${i}" data-max="${max}" type="number" inputmode="decimal" min="0" step="any" value="0" aria-label="كمية الإرجاع — كتب الرقم نيشان">
          <button data-rinc="${i}" data-max="${max}">+</button>
        </div>
      </div>`).join('')}
    <div class="total-line grand"><span>قيمة الإرجاع</span><span id="retTotal">${money(0)}</span></div>
    <div class="tiny" id="retExplain" style="margin-bottom:14px"></div>
    <button class="btn btn-amber btn-block" id="confirmReturn">${icon('check')} أكّد الإرجاع</button>
  `, (root) => {
    const qtys = {};
    const upd = () => {
      const gross = rows.reduce((a,{l,i})=>a+(qtys[i]||0)*l.sell,0);
      const factor = saleSubtotal(s) > 0 ? s.total / saleSubtotal(s) : 1;
      const amount = round2(gross * factor);
      $('#retTotal',root).innerHTML = money(amount);
      const debtPart = returnDebtReduced(amount, saleNet(s), s.paid, paymentsAllocatedToSale(s));
      $('#retExplain',root).textContent = amount > 0
        ? (debtPart > 0
          ? `غادي ينقص ${fmt(debtPart)} درهم من الكريدي${amount>debtPart?` وترجع ${fmt(amount-debtPart)} درهم نقداً للزبون`:''}.`
          : `غادي ترجع ${fmt(amount)} درهم نقداً للزبون.`)
        : '';
      return amount;
    };
    $$('[data-rinc]',root).forEach(b=>b.onclick=()=>{const i=b.dataset.rinc;
      qtys[i]=Math.min(parseFloat(b.dataset.max),(qtys[i]||0)+1); $('#rq-'+i,root).value=qtys[i]; upd();});
    $$('[data-rdec]',root).forEach(b=>b.onclick=()=>{const i=b.dataset.rdec;
      qtys[i]=Math.max(0,(qtys[i]||0)-1); $('#rq-'+i,root).value=qtys[i]; upd();});
    $$('[data-rqty]',root).forEach(inp=>{ const i=inp.dataset.rqty, max=parseFloat(inp.dataset.max);
      inp.onfocus=()=>inp.select();
      inp.onchange=()=>{ let q=parseFloat(String(inp.value).replace(',','.'));
        if(isNaN(q)||q<0) q=0;
        if(q>max){ toast(`ما يمكنش ترجع كثر من ${fmt(max)}`, 'error'); q=max; }
        qtys[i]=round2(q); inp.value=qtys[i]; upd(); };
      inp.onkeydown=(e)=>{ if(e.key==='Enter') inp.blur(); }; });
    $('#confirmReturn',root).onclick = () => {
      const amount = upd();
      if (!(amount > 0)) return toast('اختار على الأقل منتوج واحد', 'error');
      const lines = [];
      rows.forEach(({l,i}) => { const q = qtys[i]||0; if (!q) return;
        l.returnedQty = (l.returnedQty||0) + q;
        const p = productById(l.productId); if (p) { p.qty = round2(p.qty + q); stamp(p); }
        lines.push({productId:l.productId, name:l.name, qty:q, sell:l.sell});
      });
      const debtReduced = returnDebtReduced(amount, saleNet(s), s.paid, paymentsAllocatedToSale(s));
      s.returnedTotal = round2((s.returnedTotal||0) + amount); stamp(s);
      S.returns.push(newRec({saleId:s.id, saleNo:s.no, customerId:s.customerId, date:Date.now(),
        items:lines, amount, debtReduced, cashRefund: round2(amount - debtReduced), ...currentActor()}));
      appendAudit('إرجاع', 'بيعة #' + s.no + ' · ' + fmt(amount) + ' درهم');
      save(); closeSheet(); render();
      toast(`تسجّل الإرجاع: ${fmt(amount)} درهم`);
    };
  });
}


/* ---------- الشيكات (خطة الأعمال) ---------- */
const chequeDueSoon = () => (S.cheques||[]).filter(c=>c.status==='pending' && c.dueDate <= startOfDay(Date.now()) + 7*DAY)
  .sort((a,b)=>a.dueDate-b.dueDate);
function viewCheques(el) {
  if (!planFeature('cheques')) {
    el.innerHTML = `<div class="page-head"><div><div class="page-title">الشيكات</div></div></div>
      <div class="card">${emptyState('wallet','تتبع الشيكات من مزايا خطة الأعمال','الشيكات اللي خديتي واللي عطيتي، بتاريخ الاستحقاق وتنبيه قبل ما يوصل.',
        `<button class="btn btn-amber" id="chUpgrade">${icon('crown')} شوف الخطط والترقية</button>`)}</div>`;
    $('#chUpgrade',el).onclick = () => go('plans');
    return;
  }
  const list = [...(S.cheques||[])].sort((a,b)=>(a.status==='pending'?0:1)-(b.status==='pending'?0:1) || a.dueDate-b.dueDate);
  const pend = list.filter(c=>c.status==='pending');
  const sum = (dir) => round2(pend.filter(c=>c.direction===dir).reduce((a,c)=>a+c.amount,0));
  const statusBadge = (c) => c.status==='cashed' ? '<span class="badge green">تخلّص</span>'
    : c.status==='bounced' ? '<span class="badge red">رجع بلا خلاص</span>'
    : c.dueDate < startOfDay(Date.now()) ? '<span class="badge red">فات تاريخ الاستحقاق</span>'
    : c.dueDate <= startOfDay(Date.now()) + 7*DAY ? '<span class="badge amber">قرب الاستحقاق</span>'
    : '<span class="badge teal">كيستنى</span>';
  el.innerHTML = `
    <div class="page-head"><div><div class="page-title">الشيكات</div>
      <div class="page-sub">اللي خديتي واللي عطيتي — بتاريخ الاستحقاق والحالة</div></div></div>
    <div class="grid-2">
      <div class="stat-card"><div class="stat-ic green">${icon('cash')}</div>
        <div class="stat-k">شيكات غادي تاخد (كيستناو)</div><div class="stat-v">${money(sum('received'))}</div></div>
      <div class="stat-card"><div class="stat-ic amber">${icon('wallet')}</div>
        <div class="stat-k">شيكات غادي تعطي (كيستناو)</div><div class="stat-v">${money(sum('given'))}</div></div>
    </div>
    <div style="height:14px"></div>
    ${list.length ? `<div class="list">${list.map(c=>`
      <button class="row-item" data-cheque="${esc(c.id)}">
        <span class="thumb-ph">${icon('wallet')}</span>
        <span class="row-main"><span class="row-title" data-no-i18n>${esc(c.person)}</span>
          <span class="row-sub">${c.direction==='received'?'شيك خديتيه':'شيك عطيتيه'} · الاستحقاق ${fmtDateShort(c.dueDate)}${c.bank?' · '+esc(c.bank):''}${c.note?' · '+esc(c.note):''}</span></span>
        <span class="row-end"><span class="row-amount ${c.direction==='received'?'pos':'neg'}">${money(c.amount)}</span>
        <div>${statusBadge(c)}</div></span>
      </button>`).join('')}</div>`
    : `<div class="card">${emptyState('wallet','ما كاين حتى شيك','زيد أول شيك خديتيه ولا عطيتيه، وغادي نذكّروك قبل الاستحقاق.')}</div>`}
    <button class="fab" id="addCheque">${icon('plus')} شيك جديد</button>`;
  $('#addCheque',el).onclick = () => openChequeForm();
  $$('[data-cheque]',el).forEach(b=>b.onclick=()=>openChequeForm((S.cheques||[]).find(c=>c.id===b.dataset.cheque)));
}
function openChequeForm(existing=null) {
  const c = existing || {direction:'received', person:'', amount:'', dueDate:Date.now()+30*DAY, bank:'', note:'', status:'pending'};
  openSheet(existing ? 'تعديل الشيك' : 'شيك جديد', `
    <div class="field"><label>النوع</label>
      <div class="seg" id="chDir">
        <button data-dir="received" class="${c.direction==='received'?'active':''}">خديتو (غادي نخلّص بيه)</button>
        <button data-dir="given" class="${c.direction==='given'?'active':''}">عطيتو (غادي يتخلّص مني)</button>
      </div></div>
    <div class="field"><label>الشخص / الشركة *</label><input class="input" id="chPerson" value="${esc(c.person)}" placeholder="اسم الزبون ولا المورد"></div>
    <div class="field-row">
      <div class="field"><label>المبلغ (د.م.) *</label><input class="input num" id="chAmount" type="number" inputmode="decimal" min="0" step="any" value="${c.amount}"></div>
      <div class="field"><label>تاريخ الاستحقاق *</label><input class="input" id="chDue" type="date" value="${toDateInput(c.dueDate)}"></div>
    </div>
    <div class="field"><label>البنك</label><input class="input" id="chBank" value="${esc(c.bank||'')}" placeholder="اختياري"></div>
    <div class="field"><label>الحالة</label>
      <div class="seg" id="chStatus">
        <button data-status="pending" class="${c.status==='pending'?'active':''}">كيستنى</button>
        <button data-status="cashed" class="${c.status==='cashed'?'active':''}">تخلّص</button>
        <button data-status="bounced" class="${c.status==='bounced'?'active':''}">رجع بلا خلاص</button>
      </div></div>
    <div class="field"><label>ملاحظة</label><input class="input" id="chNote" value="${esc(c.note||'')}" placeholder="اختياري"></div>
    <button class="btn btn-primary btn-block" id="chSave">${icon('check')} حفظ الشيك</button>
    ${existing ? `<button class="btn btn-danger btn-block" id="chDelete" style="margin-top:10px">${icon('trash')} حذف الشيك</button>` : ''}
  `, (root) => {
    let dir = c.direction, status = c.status;
    $$('#chDir button',root).forEach(b=>b.onclick=()=>{dir=b.dataset.dir; $$('#chDir button',root).forEach(x=>x.classList.toggle('active',x===b));});
    $$('#chStatus button',root).forEach(b=>b.onclick=()=>{status=b.dataset.status; $$('#chStatus button',root).forEach(x=>x.classList.toggle('active',x===b));});
    $('#chSave',root).onclick = () => {
      const person = $('#chPerson',root).value.trim();
      const amount = parseFloat($('#chAmount',root).value);
      const due = $('#chDue',root).value;
      if (!person) return toast('دخّل الشخص ولا الشركة', 'error');
      if (!(amount > 0)) return toast('دخّل مبلغ الشيك', 'error');
      if (!due) return toast('دخّل تاريخ الاستحقاق', 'error');
      const data = {direction:dir, person, amount:round2(amount), dueDate:fromDateInput(due),
        bank:$('#chBank',root).value.trim(), note:$('#chNote',root).value.trim(), status};
      if (existing) { Object.assign(existing, data); stamp(existing); }
      else { if (!Array.isArray(S.cheques)) S.cheques = []; S.cheques.push(newRec({...data, date:Date.now()})); }
      save(); closeSheet(); render(); toast('تحفظ الشيك');
    };
    const del = $('#chDelete',root);
    if (del) del.onclick = async () => {
      const ok = await confirmDialog({title:'حذف الشيك؟', danger:true, confirmText:'أييه، حذف', body:'غادي يتحذف هاد الشيك من اللائحة والأرشيف.'});
      if (!ok) return;
      S.cheques = (S.cheques||[]).filter(x=>x.id!==existing.id);
      save(); closeSheet(); render(); toast('تحذف الشيك');
    };
  });
}

/* ---------- المزيد ---------- */
function viewMore(el) {
  const plan = PLANS.find(p=>p.id===S.meta.plan);
  const item = (route, ic, title, sub, badge='') => `
    <button class="menu-item" data-go="${route}"><span class="mic">${icon(ic)}</span>
      <span>${title}<div class="tiny">${sub}</div></span>${badge}
      <span class="chev">${icon('chev')}</span></button>`;
  const effPlan = PLANS.find(p=>p.id===effectivePlanId()) || plan;
  const trialLeft = trialDaysLeft();
  const trialLine = !trialActive() ? ''
    : trialLeft <= 1 ? t('اليوم آخر يوم فالتجربة المجانية')
    : t('باقي ليك') + ' <span class="num">' + trialLeft + '</span> ' + t('أيام فالتجربة المجانية');
  const prodCount = activeProducts().length;
  const lowCount = lowStock().length;
  const creditTxt = trialActive() ? '••••••' : fmt(totalOutstanding());
  const statV = (txt, cls='') =>
    `<span class="profile-stat-v num ${cls}${String(txt).length > 7 ? ' long' : ''}">${txt}</span>`;
  const ownerInitial = (S.settings.ownerName || S.settings.shopName || 'ح').trim().charAt(0) || 'ح';
  el.innerHTML = `
    <button class="card profile-card" data-go="settings">
      <span class="profile-head">
        <span class="profile-ic"><span class="profile-initial" data-no-i18n>${esc(ownerInitial)}</span></span>
        <span class="row-main">
          <span class="profile-owner" data-no-i18n>${esc(S.settings.ownerName || t('أستاذ'))}</span>
          <span class="profile-shop" data-no-i18n>${esc(S.settings.shopName)}</span>
          <span class="profile-meta"><span class="profile-plan">${icon('crown')}<span>${t('خطة')}</span> <span>${esc(t(effPlan.name))}</span></span>${trialLine ? `<span class="profile-trial">${trialLine}</span>` : ''}</span>
        </span>
        <span class="chev">${icon('chev')}</span>
      </span>
      <span class="profile-stats">
        <span class="profile-stat">${statV(prodCount)}<span class="profile-stat-k">${tn(prodCount,'سلعة','سلع')}</span></span>
        <span class="profile-stat">${statV(lowCount,'low')}<span class="profile-stat-k">${t('قريبين يساليو')}</span></span>
        <span class="profile-stat">${statV(creditTxt)}<span class="profile-stat-k">${t('كريدي')}${trialActive() ? '' : ' · د.م'}</span></span>
      </span>
    </button>
    <div class="page-head"><div><div class="page-title">المزيد</div>
      <div class="page-sub"><span data-no-i18n>${esc(S.settings.shopName)}</span> · <span>${t('خطة')}</span> <span>${esc(t(effPlan.name))}</span></div></div></div>
    ${S.settings.workerMode ? `<div class="card trial-banner"><span class="mic">${icon('users')}</span>
      <div class="row-main"><b>وضع الخدام مفعّل</b>
      <div class="tiny muted">اللي مخفي عليك صاحب الحانوت هو اللي قررو من الإعدادات.</div></div>
      <button class="btn btn-amber btn-sm" id="exitWorkerBtn">تسجيل الخروج</button></div>` : ''}
    <div class="menu-list">
      ${item('purchase','truck','دخول السلعة','شراء من مورد وزيادة المخزون')}
      ${item('adjust','scale','الجرد والتعديلات','تالف، ضياع، تصحيح الجرد — كلشي مسجل')}
      ${item('reports','chart','الفلوس والتقارير','المداخيل، الربح، المصاريف وأحسن المنتوجات')}
      ${item('archive','archive','الأرشيف','كل المبيعات والمشتريات والدفعات')}
      ${item('labels','printer','ملصقات QR','طبع ملصقات الأثمنة والكودات')}
      ${item('cheques','wallet','الشيكات','اللي خديتي واللي عطيتي — الاستحقاق والحالة',
        planFeature('cheques') && chequeDueSoon().length ? `<span class="badge amber">${chequeDueSoon().length} قربو</span>` : '')}
    </div>
    <div style="height:14px"></div>
    <div class="menu-list">
      ${item('plans','crown','الاشتراك',`<span>${t('الخطة الحالية:')}</span> <span>${esc(t(effPlan.name))}</span> — <span class="num">${effPlan.price}</span> <span>درهم/شهر</span>`)}
      ${item('settings','gear','الإعدادات والأمان','اسم الحانوت، قفل PIN، النسخ الاحتياطي')}
      ${item('workers','users','الخدامة','زيد خدام، صلاحياتهم ونشاطهم')}
      ${item('changelog','shield','سجل التغييرات','تغييرات صاحب الحانوت والخدامة بجوج')}
      ${item('update','refresh','تحديث التطبيق',
        `<span>النسخة</span> <span class="num">${versionLabel(currentAppVersion())}</span> · <span>${updatePrefs().auto ? 'التحديث التلقائي خدام' : 'التحديث التلقائي واقف'}</span>`,
        updateState.status === 'available' || updatePrefs().lastAvailable > currentAppVersion()
          ? '<span class="badge amber">كاينة نسخة جديدة</span>' : '')}
      <a class="menu-item" href="${WHATSAPP_CHANNEL_URL}" target="_blank" rel="noopener"><span class="mic">${icon('whatsapp')}</span>
        <span>قناة واتساب<div class="tiny">آخر تحديثات التطبيق وأخبارو</div></span>
        <span class="chev">${icon('chev')}</span></a>
      <button class="menu-item" id="moreLang"><span class="mic">${icon('globe')}</span>
        <span>لغة التطبيق<div class="tiny">${LANG_NAMES[LANG]}</div></span>
        <span class="chev">${icon('chev')}</span></button>
      <button class="menu-item" id="moreTheme"><span class="mic">${icon(THEME_PREF==='dark'?'moon':THEME_PREF==='light'?'sun':'phoneDev')}</span>
        <span>${t('مظهر التطبيق')}<div class="tiny">${t(THEME_NAMES[THEME_PREF])}</div></span>
        <span class="chev">${icon('chev')}</span></button>
    </div>
    <div style="height:14px"></div>
    <div class="menu-list">
      <a class="menu-item" href="${LEGAL_BASE}privacy.html" target="_blank" rel="noopener"><span class="mic">${icon('shield')}</span>
        <span>سياسة الخصوصية<div class="tiny">شنو كيتجمع، فين كيتخزن، وحقوقك</div></span>
        <span class="chev">${icon('chev')}</span></a>
      <a class="menu-item" href="${LEGAL_BASE}terms.html" target="_blank" rel="noopener"><span class="mic">${icon('receipt')}</span>
        <span>شروط الاستخدام<div class="tiny">الخطط، التجربة، والتفعيل بلا رسوم مخفية</div></span>
        <span class="chev">${icon('chev')}</span></a>
      <a class="menu-item" href="${LEGAL_BASE}cookies.html" target="_blank" rel="noopener"><span class="mic">${icon('info')}</span>
        <span>الكوكيز والتخزين المحلي<div class="tiny">بلا كوكيز تتبع ولا إعلانات</div></span>
        <span class="chev">${icon('chev')}</span></a>
      <a class="menu-item" href="${LEGAL_BASE}delete-account.html" target="_blank" rel="noopener"><span class="mic">${icon('trash')}</span>
        <span>حذف الحساب والبيانات<div class="tiny">كيفاش تمسح حسابك ومعلوماتك نهائياً</div></span>
        <span class="chev">${icon('chev')}</span></a>
    </div>
    <p class="tiny" style="text-align:center;line-height:1.9;margin-top:14px">حانوتي — المغرب · التواصل والدعم عبر واتساب من داخل التطبيق</p>
    `;
  bindGo(el);
  const langBtn = $('#moreLang', el);
  if (langBtn) langBtn.onclick = openLanguageSheet;
  const themeBtn = $('#moreTheme', el);
  if (themeBtn) themeBtn.onclick = openThemeSheet;
  const exitW = $('#exitWorkerBtn', el);
  if (exitW) exitW.onclick = () => signOutWorker();
}


/* ---------- اختيار منتوج (نفس ديزاين لائحة المنتوجات) ---------- */
function productPickBtnHtml(prod) {
  if (!prod) return `<span class="picker-empty">${icon('box')}<span>— اختار المنتوج —</span></span><span class="chev">${icon('chev')}</span>`;
  return `${thumbHtml(prod)}
    <span class="row-main"><span class="row-title" data-no-i18n>${esc(prod.name)}</span>
      <span class="row-sub"><span class="code-chip">${esc(prod.code)}</span> · ${t('عندك')} <span class="num">${fmt(prod.qty)}</span> ${esc(t(prod.unit))}</span></span>
    <span class="chev">${icon('chev')}</span>`;
}
function openProductPicker(currentId, onPick) {
  const rowHtml = (prod) => `
    <button class="row-item ${prod.id===currentId?'selected':''}" data-pick="${esc(prod.id)}">${thumbHtml(prod)}
      <span class="row-main"><span class="row-title" data-no-i18n>${esc(prod.name)}</span>
        <span class="row-sub"><span class="code-chip">${esc(prod.code)}</span> · ${t('شراء')} ${pMoney(prod.buy)} · ${t('ربح')} ${pMoney(prod.sell-prod.buy,'pos')}</span></span>
      <span class="row-end"><span class="row-amount">${money(prod.sell)}</span>
        <div>${prod.qty<=0 ? '<span class="badge red">سالات</span>'
          : prod.qty<=prod.threshold ? `<span class="badge amber">${t('بقات')} ${fmt(prod.qty)} ${esc(t(prod.unit))}</span>`
          : `<span class="badge teal">${fmt(prod.qty)} ${esc(t(prod.unit))}</span>`}</div></span>
      ${prod.id===currentId ? `<span class="pick-check">${icon('check')}</span>` : ''}
    </button>`;
  openSheet('اختار المنتوج', `
    <div class="search-bar">${icon('search')}
      <input id="pickQ" type="search" placeholder="قلّب بالاسم ولا بالكود HNT-…"></div>
    <button class="btn btn-amber btn-block" id="pickNew" style="margin:12px 0">${icon('plus')} منتوج جديد — ما كاينش في اللائحة؟ زيدو هنا</button>
    <div class="list picker-list" id="pickList"></div>`, (root) => {
    const createNew = (name='') => openProductForm(null, {
      prefillName: name.trim(),
      onSaved: (id) => onPick(id)});
    $('#pickNew', root).onclick = () => createNew($('#pickQ', root).value);
    const draw = (q='') => {
      const list = activeProducts().filter(x => productMatches(x, q))
        .sort((a,b)=>a.name.localeCompare(b.name,'ar'));
      $('#pickList', root).innerHTML = list.length ? list.map(rowHtml).join('')
        : `<div class="card">${emptyState('box','ما لقينا حتى منتوج','تقدر تزيدو دابا كمنتوج جديد وغادي يتختار مباشرة.',
            q.trim() ? `<button class="btn btn-primary" id="pickCreate">${icon('plus')} زيد «${esc(q.trim())}» كمنتوج جديد</button>` : '')}</div>`;
      $$('[data-pick]', root).forEach(b => b.onclick = () => { closeSheet(); onPick(b.dataset.pick); });
      const pc = $('#pickCreate', root);
      if (pc) pc.onclick = () => createNew(q);
    };
    draw();
    $('#pickQ', root).oninput = (e) => draw(e.target.value);
  });
}

/* ---------- دخول السلعة ---------- */
function purchaseRemainHint(total) {
  const v = parseFloat(UI.purchasePaid);
  if (isNaN(v) || v >= total) return 'إلا خليتيه خاوي، غادي يتحسب مخلّص كامل.';
  return `غادي يبقى عليك <b class="num">${pFmt(Math.max(0, total - Math.max(0,v)))}</b> درهم دين لهاد المورد.`;
}
function openSupplierPayment(supplier) {
  if (!workerCan('payments')) return toast('تخليص المورد بصلاحية الدفعات — صاحب الحانوت كيتحكم فيها من الخدامة', 'error');
  const bal = supplierBalances().find(x => x.supplier === supplier);
  if (!bal || bal.balance <= 0) return;
  openSheet('تخليص المورد', `
    <div class="info-box">${icon('truck')}<span>عليك لـ <b>${esc(supplier)}</b> مجموع <b class="num">${fmt(bal.balance)}</b> درهم.</span></div>
    <div class="field"><label>شحال غادي تخلّص دابا؟ (د.م.) *</label>
      <input class="input num" id="spAmount" type="number" inputmode="decimal" min="0" max="${bal.balance}" step="any" value="${bal.balance}"></div>
    <div class="field"><label>ملاحظة</label><input class="input" id="spNote" placeholder="اختياري — نقداً، تحويل…"></div>
    <button class="btn btn-primary btn-block" id="spSave">${icon('check')} سجّل التخليص</button>
  `, (root) => {
    $('#spSave',root).onclick = () => {
      const amount = Math.min(bal.balance, Math.max(0, parseFloat($('#spAmount',root).value) || 0));
      if (!(amount > 0)) return toast('دخّل المبلغ', 'error');
      S.supplierPayments.push(newRec({supplier, amount: round2(amount),
        note: $('#spNote',root).value.trim(), date: Date.now(), ...currentActor()}));
      appendAudit('تخليص مورد', supplier + ' · ' + fmt(amount) + ' درهم');
      save(); closeSheet(); render();
      toast(amount >= bal.balance ? `تخلّص ${supplier} كامل` : `تسجّل تخليص ${fmt(amount)} درهم`);
    };
  });
}
function viewPurchase(el) {
  const rows = UI.purchaseRows || (UI.purchaseRows = [{productId:'', qty:'', buy:''}]);
  const total = round2(rows.reduce((a,r)=>a+(parseFloat(r.qty)||0)*((parseFloat(r.buy)||0) || (productById(r.productId)?.buy||0)),0));
  el.innerHTML = `
    <div class="page-head"><div><div class="page-title">دخول السلعة</div>
      <div class="page-sub">شراء جديد من المورد — الكمية غادي تزاد في المخزون وتتسجل في الأرشيف</div></div></div>
    <div class="card">
      <div class="field"><label>المورد *</label>
        <input class="input" id="puSupplier" placeholder="اسم المورد ولا الشركة" value="${esc(UI.purchaseSupplier||'')}"></div>
      <div class="field"><label>التاريخ</label>
        <input class="input" id="puDate" type="date" max="${toDateInput(Date.now())}" value="${UI.purchaseDate || toDateInput(Date.now())}"></div>
      <div class="section-title" style="margin-top:6px">السلعة اللي دخلت</div>
      <div id="puRows">
      ${rows.map((r,i)=>`
        <div style="border:1.5px solid var(--line);border-radius:14px;padding:12px;margin-bottom:10px;background:var(--sand-50)">
          <div class="field" style="margin-bottom:10px"><label>المنتوج</label>
            <button type="button" class="picker-btn" data-pu-product="${i}">${productPickBtnHtml(productById(r.productId))}</button></div>
          <div class="field-row">
            <div class="field" style="margin:0"><label>الكمية</label>
              <input class="input num" data-pu-qty="${i}" type="number" inputmode="decimal" min="0" step="any" value="${r.qty}"></div>
            ${profitHidden()
              ? `<div class="field" style="margin:0"><label>ثمن الشراء للوحدة</label>
                   <div class="info-box" style="margin:0">${icon('lock')}<span>•••••• مخفي</span></div></div>`
              : `<div class="field" style="margin:0"><label>ثمن الشراء للوحدة</label>
              <input class="input num" data-pu-buy="${i}" type="number" inputmode="decimal" min="0" step="0.01" value="${r.buy}"></div>`}
          </div>
          ${rows.length>1?`<button class="link-btn neg" data-pu-del="${i}" style="margin-top:8px">حذف هاد السطر</button>`:''}
        </div>`).join('')}
      </div>
      <button class="btn btn-ghost btn-block" id="puAdd">${icon('plus')} زيد منتوج آخر</button>
      <div class="total-line grand"><span>مجموع الشراء</span><span>${pMoney(total)}</span></div>
      <div class="field" style="margin-top:10px"><label>شحال خلّصتي المورد دابا؟</label>
        <input class="input num" id="puPaid" type="number" inputmode="decimal" min="0" step="any"
          placeholder="${profitHidden() ? 'كامل' : fmt(total) + ' (كامل)'}" value="${esc(UI.purchasePaid||'')}">
        <div class="hint" id="puRemainHint">${purchaseRemainHint(total)}</div></div>
      <div class="field" style="margin-top:10px"><label>ملاحظة</label>
        <input class="input" id="puNote" placeholder="رقم الفاتورة مثلاً" value="${esc(UI.purchaseNote||'')}"></div>
      <button class="btn btn-primary btn-block" id="puSave">${icon('check')} سجّل دخول السلعة</button>
    </div>
    ${supplierBalances().length ? `<div class="section-title">${icon('truck')} الموردين وديونهم</div>
      <div class="list">${supplierBalances().map(x=>`
        <div class="row-item"><span class="thumb-ph">${icon('truck')}</span>
          <span class="row-main"><span class="row-title" data-no-i18n>${esc(x.supplier)}</span>
          <span class="row-sub">${t('شريتي من عندو بـ')} ${money(x.total)} · ${t('خلّصتي')} ${money(x.paid)}</span></span>
          <span class="row-end">${x.balance > 0
            ? `<span class="badge amber">${t('عليك')} ${money(x.balance)}</span>
               <div><button class="link-btn" data-pay-supplier="${esc(x.supplier)}">${t('خلّص المورد')}</button></div>`
            : '<span class="badge green">مخلّص كامل</span>'}</span>
        </div>`).join('')}</div>` : ''}
    ${S.purchases.length ? `<div class="section-title">آخر المشتريات</div>
      <div class="list">${[...S.purchases].sort(byNewest).slice(0,5).map(pu=>`
        <div class="row-item"><span class="thumb-ph">${icon('truck')}</span>
          <span class="row-main"><span class="row-title" data-no-i18n>${pu.supplier ? esc(pu.supplier) : t('بلا مورد')}</span>
          <span class="row-sub">${relDay(pu.date)} · ${pu.items.map(l=>esc(l.name)+' ×'+fmt(l.qty)).join('، ')}</span></span>
          <span class="row-end"><span class="row-amount">${money(pu.total)}</span>
          ${purchaseOutstanding(pu) > 0 ? `<div><span class="badge amber">باقي ${money(purchaseOutstanding(pu))}</span></div>` : ''}</span></div>`).join('')}</div>` : ''}`;
  const sync = () => {
    UI.purchaseSupplier = $('#puSupplier',el).value;
    UI.purchasePaid = $('#puPaid',el).value;
    UI.purchaseDate = $('#puDate',el).value;
    UI.purchaseNote = $('#puNote',el).value;
    rows.forEach((r,i) => {
      r.qty = $(`[data-pu-qty="${i}"]`,el).value;
      const buyInp = $(`[data-pu-buy="${i}"]`,el);
      if (buyInp) r.buy = buyInp.value;
    });
  };
  $$('[data-pu-product]',el).forEach(btn => btn.onclick = () => {
    sync(); const i = +btn.dataset.puProduct;
    openProductPicker(rows[i].productId, (id) => {
      rows[i].productId = id;
      const p = productById(id);
      if (p && !rows[i].buy && !profitHidden()) rows[i].buy = p.buy;
      viewPurchase(el);
    });
  });
  $$('[data-pu-qty],[data-pu-buy]',el).forEach(inp => inp.onchange = () => { sync(); viewPurchase(el); });
  $('#puPaid',el).oninput = () => {
    UI.purchasePaid = $('#puPaid',el).value;
    $('#puRemainHint',el).innerHTML = purchaseRemainHint(total);
  };
  $$('[data-pay-supplier]',el).forEach(b => b.onclick = () => openSupplierPayment(b.dataset.paySupplier));
  $$('[data-pu-del]',el).forEach(b => b.onclick = () => { sync(); rows.splice(+b.dataset.puDel,1); viewPurchase(el); });
  $('#puAdd',el).onclick = () => { sync(); rows.push({productId:'',qty:'',buy:''}); viewPurchase(el); };
  $('#puSave',el).onclick = () => {
    if (!workerCan('stockIn')) return toast('دخول السلعة بصلاحية دخول السلعة', 'error');
    sync();
    const supplier = UI.purchaseSupplier.trim();
    if (!supplier) return toast('دخّل اسم المورد', 'error');
    if (rows.some(r => r.productId && parseFloat(r.qty) > 0 && !profitHidden()
        && r.buy !== '' && r.buy != null && !(parseFloat(r.buy) >= 0)))
      return toast('ثمن الشراء ما يمكنش يكون سالب', 'error');
    const items = rows.filter(r=>r.productId && parseFloat(r.qty)>0
      && productById(r.productId) && !productById(r.productId).deleted).map(r=>{
      const p = productById(r.productId);
      const buyIn = parseFloat(r.buy);
      return {productId:p.id, code:p.code, name:p.name, qty:round2(parseFloat(r.qty)),
        buy: round2(profitHidden() ? p.buy : (buyIn >= 0 && r.buy !== '' ? buyIn : p.buy))};
    });
    if (!items.length) return toast('زيد على الأقل منتوج واحد بالكمية', 'error');
    items.forEach(l => { const p = productById(l.productId);
      p.qty = round2(p.qty + l.qty); p.buy = l.buy; stamp(p); });
    const purTotal = round2(items.reduce((a,l)=>a+l.qty*l.buy,0));
    const paidRaw = parseFloat(UI.purchasePaid);
    const paid = isNaN(paidRaw) ? purTotal : Math.min(purTotal, Math.max(0, round2(paidRaw)));
    const purDate = fromDateInput(UI.purchaseDate || toDateInput(Date.now()));
    if (isFutureDate(purDate)) return toast('التاريخ ما يمكنش يكون في المستقبل — شيّك تاريخ الهاتف', 'error');
    S.purchases.push(newRec({supplier, date: purDate,
      items, total: purTotal, paid, note: UI.purchaseNote.trim(), ...currentActor()}));
    appendAudit('دخول سلعة', supplier + ' · ' + fmt(purTotal) + ' درهم');
    UI.purchaseRows = [{productId:'',qty:'',buy:''}]; UI.purchaseSupplier=''; UI.purchaseNote=''; UI.purchasePaid='';
    save(); toast(paid < purTotal
      ? `تسجّل دخول السلعة — باقي عليك ${fmt(purTotal-paid)} درهم للمورد`
      : 'تسجّل دخول السلعة وتزاد المخزون'); render();
  };
}

/* ---------- الجرد والتعديلات ---------- */
function viewAdjust(el) {
  el.innerHTML = `
    <div class="page-head"><div><div class="page-title">الجرد والتعديلات</div>
      <div class="page-sub">الكمية ما كتبدلش في السر — كل تعديل عندو سبب وكيتسجل</div></div></div>
    <div class="card">
      <div class="field"><label>المنتوج *</label>
        <button type="button" class="picker-btn" id="adjProduct">${productPickBtnHtml(productById(UI.adjProductId))}</button></div>
      <div class="field"><label>السبب *</label>
        <div class="seg" id="adjReason">
          <button data-reason="جرد" class="active">جرد</button>
          <button data-reason="تالف">تالف</button>
          <button data-reason="ضياع">ضياع</button>
          <button data-reason="أخرى">أخرى</button>
        </div></div>
      <div class="field"><label id="adjQtyLabel">الكمية الحقيقية اللي لقيتي في الجرد *</label>
        <input class="input num" id="adjQty" type="number" inputmode="decimal" min="0" step="any">
        <div class="hint" id="adjHint"></div></div>
      <div class="field"><label>ملاحظة</label><input class="input" id="adjNote" placeholder="اختياري"></div>
      <button class="btn btn-primary btn-block" id="adjSave">${icon('check')} سجّل التعديل</button>
    </div>
    ${S.adjustments.length ? `<div class="section-title">سجل التعديلات</div>
      <div class="list">${[...S.adjustments].sort(byNewest).slice(0,10).map(a=>`
        <div class="row-item"><span class="thumb-ph">${icon('scale')}</span>
          <span class="row-main"><span class="row-title"><span data-no-i18n>${esc(a.name)}</span> <span class="badge grey">${esc(t(a.reason))}</span></span>
          <span class="row-sub">${relDay(a.date)}${a.note?' · '+esc(a.note):''}</span></span>
          <span class="row-amount num ${a.delta>=0?'pos':'neg'}">${a.delta>0?'+':''}${fmt(a.delta)}</span></div>`).join('')}</div>` : ''}`;
  let reason = 'جرد';
  const updHint = () => {
    const p = productById(UI.adjProductId);
    const q = parseFloat($('#adjQty',el).value);
    $('#adjQtyLabel',el).textContent = reason === 'جرد'
      ? t('الكمية الحقيقية اللي لقيتي في الجرد *') : `${t('شحال نقص')} (${t(reason)})؟ *`;
    $('#adjHint',el).innerHTML = p && q >= 0
      ? (reason === 'جرد'
        ? `${t('في التطبيق عندك')} <b class="num">${fmt(p.qty)}</b> — ${t('الفرق')} <b class="num">${fmt(q-p.qty)}</b> ${esc(t(p.unit))}.`
        : `${t('غادي تنقص')} <b class="num">${fmt(q)}</b> ${t('وتبقى')} <b class="num">${fmt(p.qty-q)}</b> ${esc(t(p.unit))}.`)
      : '';
  };
  $$('#adjReason button',el).forEach(b => b.onclick = () => {
    reason = b.dataset.reason;
    $$('#adjReason button',el).forEach(x=>x.classList.toggle('active', x===b));
    updHint();
  });
  $('#adjProduct',el).onclick = () => openProductPicker(UI.adjProductId, (id) => {
    UI.adjProductId = id;
    $('#adjProduct',el).innerHTML = productPickBtnHtml(productById(id));
    updHint();
  });
  $('#adjQty',el).oninput = updHint;
  $('#adjSave',el).onclick = () => {
    const p = productById(UI.adjProductId);
    const q = parseFloat($('#adjQty',el).value);
    if (!p) return toast('اختار المنتوج', 'error');
    if (!(q >= 0)) return toast('دخّل الكمية', 'error');
    const delta = reason === 'جرد' ? round2(q - p.qty) : -Math.abs(q);
    if (delta === 0) return toast('ما كاين حتى فرق — الكمية مطابقة');
    if (p.qty + delta < 0) return toast('الكمية ما يمكنش تولي سالبة', 'error');
    p.qty = round2(p.qty + delta); stamp(p);
    S.adjustments.push(newRec({productId:p.id, code:p.code, name:p.name, delta, reason,
      note: $('#adjNote',el).value.trim(), date: Date.now(), ...currentActor()}));
    appendAudit('جرد', p.name + ' ' + (delta > 0 ? '+' : '') + fmt(delta) + ' · ' + reason);
    save(); toast('تسجّل التعديل'); render();
  };
}

/* ---------- الفلوس والتقارير ---------- */
function reportRange() {
  const today = startOfDay(Date.now());
  switch (UI.reportPeriod) {
    case 'today': return [today, today + DAY, 'اليوم'];
    case 'week': return [today - 6*DAY, today + DAY, 'آخر 7 أيام'];
    case 'custom': {
      const from = UI.reportFrom ? fromDateInput(UI.reportFrom) - 12*3600000 : today - 29*DAY;
      const to = UI.reportTo ? fromDateInput(UI.reportTo) + 12*3600000 : today + DAY;
      return [from, to, 'فترة مختارة'];
    }
    default: { const d = new Date(); return [new Date(d.getFullYear(), d.getMonth(), 1).getTime(), today + DAY, 'هاد الشهر']; }
  }
}
function viewReports(el) {
  if (UI.reportPeriod==='week' && !planFeature('weekReports')) UI.reportPeriod = 'today';
  if (UI.reportPeriod==='month' && !planFeature('monthReports')) UI.reportPeriod = planFeature('weekReports') ? 'week' : 'today';
  if (UI.reportPeriod==='custom' && !planFeature('customPeriod')) UI.reportPeriod = planFeature('monthReports') ? 'month' : planFeature('weekReports') ? 'week' : 'today';
  const [from, to, label] = reportRange();
  const st = periodStats(from, to);
  const expenses = S.expenses.filter(e=>e.date>=from && e.date<to).sort(byNewest);
  const maxTop = Math.max(...st.top.map(t=>t.revenue), 1);
  el.innerHTML = `
    <div class="page-head"><div><div class="page-title">الفلوس والتقارير</div>
      <div class="page-sub">${t(label)} · ${st.count} ${tn(st.count,'عملية بيع','عمليات بيع')}</div></div></div>
    <div class="seg" id="periodSeg">
      ${[['today','اليوم'],['week','7 أيام'],['month','الشهر'],['custom','فترة…']]
        .map(([v,l])=>`<button data-period="${v}" class="${UI.reportPeriod===v?'active':''}">${l}</button>`).join('')}
    </div>
    ${UI.reportPeriod==='custom' ? `<div class="field-row" style="margin-top:12px">
      <div class="field" style="margin:0"><label>من</label>
        <input class="input" type="date" id="repFrom" value="${UI.reportFrom||toDateInput(Date.now()-29*DAY)}"></div>
      <div class="field" style="margin:0"><label>إلى</label>
        <input class="input" type="date" id="repTo" value="${UI.reportTo||toDateInput(Date.now())}"></div></div>` : ''}
    <div style="height:16px"></div>
    <div class="card hero-card">
      <div class="hero-label">${t('المداخيل')} (${t(label)})</div>
      <div class="hero-amount">${animMoney(st.revenue,'repRev')}</div>
      <div class="hero-row">
        <div class="hero-stat"><div class="k">تخلّص فعلاً</div><div class="v">${animMoney(st.collected,'repCollected')}</div></div>
        <div class="hero-stat"><div class="k">باقي كريدي عند الزبناء</div><div class="v">${animMoney(totalOutstanding(),'repOwed')}</div></div>
      </div>
    </div>
    <div class="grid-2" style="margin-top:14px">
      <div class="stat-card"><div class="stat-ic green">${icon('trend')}</div>
        <div class="stat-k">الربح الكامل</div><div class="stat-v">${pMoney(st.profit)}</div></div>
      <div class="stat-card"><div class="stat-ic teal">${icon('cash')}</div>
        <div class="stat-k">ربح تخلّص (تقريبي)</div><div class="stat-v">${pMoney(st.collectedProfit)}</div></div>
      <div class="stat-card"><div class="stat-ic amber">${icon('clock')}</div>
        <div class="stat-k">ربح باقي في الكريدي</div><div class="stat-v">${pMoney(st.creditProfit)}</div></div>
      <div class="stat-card"><div class="stat-ic red">${icon('wallet')}</div>
        <div class="stat-k">المصاريف</div><div class="stat-v">${money(st.expenses)}</div></div>
    </div>
    <div class="card" style="margin-top:14px">
      <div class="kv"><span class="k">تخلّص فعلاً (دخل للصندوق)</span>
        <span class="v pos">${money(st.collected)}</span></div>
      <div class="kv"><span class="k">المصاريف</span>
        <span class="v neg">${money(st.expenses)}</span></div>
      <div class="kv"><span class="k">تخليص ديون الموردين</span>
        <span class="v neg">${money(st.supplierPayments)}</span></div>
      <div class="kv"><span class="k">شراء مخلّص (خلّصتيه نهار الشراء)</span>
        <span class="v neg">${money(st.purchasesPaid)}</span></div>
      <div class="total-line grand"><span>الصافي النقدي (اللي بقى في الصندوق)</span>
        <span class="${st.netCash>=0?'pos':'neg'}">${animMoney(st.netCash,'repNet')}</span></div>
      <div class="kv"><span class="k">مجموع عليك للموردين دابا (كل الديون)</span>
        <span class="v ${totalSupplierDebt()>0?'amber':''}">${money(totalSupplierDebt())}</span></div>
      <div class="tiny">الصافي النقدي = اللي تخلّص − المصاريف − تخليص ديون الموردين − الشراء المخلّص،
        وهو نفس الحساب ديال ملخص الفترة المختارة لتحت. الربح بوحدو: كيتحسب بأثمنة الشراء والبيع نهار كل بيعة،
        وما كيدخلش في الصافي النقدي.</div>
    </div>
    <button class="btn btn-ghost btn-block" id="repDayClose" style="margin-top:14px">${icon('receipt')} ${t('تسكير النهار')}</button>
    <div class="section-title">${icon('sparkle')} ${t('أحسن المنتوجات')} (${t(label)})</div>
    ${st.top.length ? `<div class="card">${st.top.map(t=>`
      <div style="padding:8px 0">
        <div style="display:flex;justify-content:space-between;gap:10px;font-weight:700">
          <span>${esc(t.name)} <span class="tiny num">×${fmt(t.qty)}</span></span>
          <span>${money(t.revenue)} <span class="tiny pos">${translateText('ربح')} ${pMoney(t.profit)}</span></span></div>
        <div class="progress" style="margin-top:6px"><div style="width:${t.revenue/maxTop*100}%"></div></div>
      </div>`).join('')}</div>`
    : `<div class="card">${emptyState('chart','ما كاينة حتى بيعة في هاد الفترة','بدّل الفترة ولا بدا البيع من زر السكان.')}</div>`}
    <div class="section-title">${icon('wallet')} المصاريف
      <span class="spacer"></span>${workerCan('expenses') ? '<button class="link-btn" id="addExpense">+ مصروف جديد</button>' : ''}</div>
    ${expenses.length ? `<div class="list">${expenses.map(e=>`
      <div class="row-item"><span class="thumb-ph">${icon('wallet')}</span>
        <span class="row-main"><span class="row-title" data-no-i18n>${esc(e.label)}</span>
        <span class="row-sub">${esc(e.category||'مصاريف')} · ${relDay(e.date)}</span></span>
        <span class="row-amount neg">− ${money(e.amount)}</span>
        <button class="link-btn neg" data-del-exp="${esc(e.id)}" aria-label="حذف المصروف">${icon('trash')}</button>
      </div>`).join('')}</div>`
    : `<div class="card">${emptyState('wallet','ما كاين حتى مصروف','سجّل الكراء، النقل والمصاريف باش يبان ليك الصافي الحقيقي.')}</div>`}`;
  $$('#periodSeg button',el).forEach(b=>b.onclick=()=>{ if (b.dataset.period==='custom' && !planFeature('customPeriod')) return planFeatureDialog('تحديد فترة خاصة في التقارير','business'); if (b.dataset.period==='week' && !planFeature('weekReports')) return planFeatureDialog('تقارير الأسبوع'); if (b.dataset.period==='month' && !planFeature('monthReports')) return planFeatureDialog('تقارير الشهر','business'); UI.reportPeriod=b.dataset.period; syncRouteHash(); viewReports(el);});
  const rf = $('#repFrom',el), rt = $('#repTo',el);
  if (rf) rf.onchange = () => { UI.reportFrom = rf.value; syncRouteHash(); viewReports(el); };
  if (rt) rt.onchange = () => { UI.reportTo = rt.value; syncRouteHash(); viewReports(el); };
  animateNumbers(el);
  bindSelectableCards(el);
  const addExpBtn = $('#addExpense',el); if (addExpBtn) addExpBtn.onclick = () => openExpenseForm();
  $('#repDayClose',el).onclick = () => openDayClose(UI.reportPeriod);
  $$('[data-del-exp]',el).forEach(b=>b.onclick=async()=>{
    const ok = await confirmDialog({title:'حذف المصروف؟', danger:true, confirmText:'حذف',
      body:'غادي يتحذف هاد المصروف من التقارير.'});
    if (!ok) return;
    S.expenses = S.expenses.filter(e=>e.id!==b.dataset.delExp);
    save(); render(); toast('تحذف المصروف');
  });
}
function openExpenseForm() {
  if (!workerCan('expenses')) return toast('المصاريف بصلاحية المصاريف — صاحب الحانوت كيتحكم فيها من الخدامة', 'error');
  openSheet('مصروف جديد', `
    <div class="field"><label>شنو هو المصروف؟ *</label><input class="input" id="exLabel" placeholder="مثال: كراء، ضو، نقل…"></div>
    <div class="field"><label>المبلغ (د.م.) *</label>
      <input class="input num" id="exAmount" type="number" inputmode="decimal" min="0" step="any"></div>
    <div class="field"><label>الصنف</label>
      <div class="chips" id="exCats" style="flex-wrap:wrap;overflow:visible">
        ${['كراء','نقل','ضو وماء','واي فاي','أجور','مصاريف','أخرى'].map(c=>
          `<button type="button" class="chip ${c==='أخرى'?'active':''}" data-ex-cat="${esc(c)}">${esc(c)}</button>`).join('')}
      </div></div>
    <div class="field" id="exCustomWrap"><label>اسم الصنف *</label>
      <input class="input" id="exCustom" placeholder="كتب اسم الصنف، مثال: صيانة، إشهار…"></div>
    <div class="field"><label>التاريخ</label><input class="input" id="exDate" type="date" max="${toDateInput(Date.now())}" value="${toDateInput(Date.now())}"></div>
    <button class="btn btn-primary btn-block" id="saveExpense">${icon('check')} سجّل المصروف</button>
  `, (root) => {
    let cat = 'أخرى';
    $$('#exCats .chip',root).forEach(b => b.onclick = () => {
      cat = b.dataset.exCat;
      $$('#exCats .chip',root).forEach(x=>x.classList.toggle('active', x===b));
      $('#exCustomWrap',root).hidden = cat !== 'أخرى';
      if (cat === 'أخرى') $('#exCustom',root).focus();
    });
    $('#saveExpense',root).onclick = () => {
      const label = $('#exLabel',root).value.trim();
      const amount = parseFloat($('#exAmount',root).value);
      if (!label || !(amount > 0)) return toast('دخّل اسم المصروف والمبلغ', 'error');
      const category = cat === 'أخرى' ? $('#exCustom',root).value.trim() : cat;
      if (!category) return toast('كتب اسم الصنف', 'error');
      const exDate = fromDateInput($('#exDate',root).value || toDateInput(Date.now()));
      if (isFutureDate(exDate)) return toast('التاريخ ما يمكنش يكون في المستقبل — شيّك تاريخ الهاتف', 'error');
      S.expenses.push(newRec({label, amount:round2(amount), category,
        date: exDate, ...currentActor()}));
      appendAudit('مصروف', label + ' · ' + fmt(amount) + ' درهم');
      save(); closeSheet(); render(); toast('تسجّل المصروف');
    };
  });
}

/* ---------- ملخص اليوم/الأسبوع/الشهر/هذه الفترة ---------- */
function dayCloseData(key='today') {
  const info = summaryInfo(key);
  const st = periodStats(info.from, info.to);
  const creditNew = round2(S.sales.filter(x => x.date >= info.from && x.date < info.to)
    .reduce((a,x) => a + saleOutstanding(x), 0));
  return {info, st, creditNew, empty: !st.hasMovement, supplierPaid: st.supplierPayments, purchasesPaid: st.purchasesPaid,
    supplierPaidToday: st.supplierPayments, purchasesToday: st.purchasesPaid,
    cashIn: st.collected, cashOut: st.cashOut, netCash: st.netCash};
}
function dayCloseText(key='today') {
  const d = dayCloseData(key), st = d.st, info = d.info;
  return [`${info.title} — ${S.settings.shopName} (${info.rangeText})`,
    ...(d.empty ? ['ما كاينة حتى حركة فهاد الفترة.'] : []),
    `المبيعات: ${st.count} عملية · ${fmt(st.revenue)} درهم`,
    `تخلّص في الصندوق: ${fmt(d.cashIn)} درهم`,
    `كريدي جديد ${info.suffix}: ${fmt(d.creditNew)} درهم`,
    `المصاريف ${info.suffix}: ${fmt(st.expenses)} درهم`,
    `تخليص ديون الموردين ${info.suffix}: ${fmt(d.supplierPaid)} درهم`,
    `شراء مخلّص ${info.suffix}: ${fmt(d.purchasesPaid)} درهم`,
    `الصافي النقدي ${info.suffix}: ${fmt(d.netCash)} درهم`,
    ...(profitHidden() ? [] : [`${info.profitLabel}: ${fmt(st.profit)} درهم`]),
    `باقي عند الزبناء: ${fmt(totalOutstanding())} درهم · مجموع عليك للموردين دابا: ${fmt(totalSupplierDebt())} درهم`].join('\n');
}
function openDayClose(key='today') {
  const d = dayCloseData(key), st = d.st, info = d.info;
  const kv = (k,v,cls='') => `<div class="kv"><span class="k">${k}</span><span class="v ${cls}">${money(v)}</span></div>`;
  openSheet(info.title, `
    <div class="muted small" style="margin-bottom:14px">${info.rangeText} · ${esc(S.settings.shopName)}</div>
    ${d.empty ? `<div class="card" style="box-shadow:none;margin-bottom:12px;text-align:center">
      <b>ما كاينة حتى حركة فهاد الفترة</b>
      <div class="muted small" style="margin-top:6px;line-height:1.7">ما كاين لا بيع لا مصاريف لا شراء فهاد الفترة، فالملخص خاوي وما كيتصيفطش.</div></div>` : ''}
    <div class="card" style="box-shadow:none">
      <div class="kv"><span class="k">عمليات البيع ${info.suffix}</span><span class="v num">${st.count}</span></div>
      ${kv('مجموع المبيعات', st.revenue)}
      ${kv('تخلّص في الصندوق (نقداً + دفعات كريدي)', d.cashIn, 'pos')}
      ${kv(`كريدي جديد ${info.suffix} (باقي عند الزبناء)`, d.creditNew)}
      ${kv(`المصاريف ${info.suffix}`, st.expenses, 'neg')}
      ${kv(`تخليص ديون الموردين ${info.suffix}`, d.supplierPaid, 'neg')}
      ${kv(`شراء مخلّص ${info.suffix} (تخلّص مع الشراء)`, d.purchasesPaid, 'neg')}
      <div class="total-line grand"><span>الصافي النقدي ${info.suffix}</span>
        <span class="${d.netCash>=0?'pos':'neg'}">${money(d.netCash)}</span></div>
      ${profitHidden() ? `<div class="kv"><span class="k">${info.profitLabel}</span><span class="v">••••••</span></div>` : kv(info.profitLabel, st.profit, st.profit>=0?'pos':'neg')}
    </div>
    <div class="card" style="box-shadow:none;margin-top:12px">
      ${kv('مجموع باقي عند الزبناء (كريدي)', totalOutstanding())}
      ${kv('مجموع عليك للموردين دابا (كل الديون)', totalSupplierDebt())}
      <div class="kv"><span class="k">منتوجات قربات تسالي / صلاحيتها</span>
        <span class="v num">${lowStock().length} / ${expiringSoon().length}</span></div>
    </div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:18px">
      <button class="btn btn-ghost" id="dcPrint" ${d.empty?'disabled':''}>${icon('printer')} طبع</button>
      ${d.empty ? `<button class="btn btn-primary" disabled>${icon('whatsapp')} شارك الملخص في واتساب</button>`
        : `<a class="btn btn-primary" target="_blank" rel="noopener"
        href="https://wa.me/?text=${encodeURIComponent(dayCloseText(key))}">${icon('whatsapp')} شارك الملخص في واتساب</a>`}
    </div>
    <div class="muted small" style="margin-top:10px;text-align:center;line-height:1.7">غادي يتحل واتساب وتختار شكون تصيفط ليه (راسك، شريكك ولا المحاسب)</div>`, (root) => {
    $('#dcPrint',root).onclick = () => printHtml(arabicPrint(() => dayClosePrintHtml(key)), 'receipt-thermal58');
  });
}

/* ---------- تصدير CSV (يتحل في Excel) ---------- */
/* حماية من حقن الصيغ: نص كيبدا بـ = + - @ (ولو بعد مسافات/طاب) يقدر
   يتنفذ كصيغة في Excel، خصوصاً إلا جاي من نسخة مستوردة. كنسبقوه
   بعلامة اقتباس مفردة باش يبقى نص. الأرقام الحقيقية كتبقى أرقام. */
const csvCell = (v) => {
  if (typeof v === 'number') return '"' + String(v) + '"';
  let s = String(v ?? '');
  if (/^[\s\t\r]*[=+\-@]/.test(s)) s = "'" + s;
  return '"' + s.replace(/"/g,'""') + '"';
};
/* داخل التطبيق، تنزيل blob ما كيخدمش في WebView: الملف كيتصيفط
   لبلوجن Files الأصلي وكيتحفظ في التنزيلات، بلا زر ساكت. */
/* كيرجع المسار الحقيقي اللي تحفّظ فيه الملف (البلوجن كيعطيه)،
   أو null إلا ما كانش بلوجن Files (نسخة قديمة ديال التطبيق).
   إلا فشل الحفظ كيرمي الخطأ — ما كاينش نجاح بلا تأكيد. */
async function nativeSaveFile(name, text, mime) {
  const plugin = window.Capacitor && Capacitor.Plugins && Capacitor.Plugins.Files;
  if (!isNativeApp() || !plugin) return null;
  const bytes = new TextEncoder().encode(text);
  let bin = '';
  for (let i = 0; i < bytes.length; i += 0x8000)
    bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
  const res = await plugin.save({name, mime, dataBase64: btoa(bin)});
  return (res && res.path) || ('Downloads/Hanouti/' + name);
}
async function downloadCsv(name, rows) {
  const text = '\uFEFF' + rows.map(r => r.map(csvCell).join(';')).join('\r\n');
  if (isNativeApp()) {
    try {
      const path = await nativeSaveFile(name, text, 'text/csv');
      if (path) return toast(t('تنزّل الملف في') + ' ' + path);
      return toast(t('هاد النسخة ديال التطبيق قديمة وما فيهاش حفظ الملفات — حدّث التطبيق'), 'error');
    } catch (e) {
      return toast(t('ما قدرناش نحفظو الملف') + (e && e.message ? ': ' + e.message : ''), 'error');
    }
  }
  const blob = new Blob([text], {type:'text/csv;charset=utf-8'});
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = name; a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href), 4000);
  toast('تنزّل الملف — كيتحل في Excel');
}
function exportCsv(kind) {
  const stamp = toDateInput(Date.now());
  if (kind === 'products') downloadCsv(`hanouti-products-${stamp}.csv`, [
    ['الكود','باركود المصنع','الاسم','الصنف','الوحدة','ثمن الشراء','ثمن البيع','الكمية','حد التنبيه','تاريخ الصلاحية'],
    ...activeProducts().map(p=>[p.code,p.barcode||'',p.name,p.category,p.unit,profitHidden()?'••••':p.buy,p.sell,p.qty,p.threshold,
      p.expiry?toDateInput(p.expiry):''])]);
  else if (kind === 'customers') downloadCsv(`hanouti-customers-${stamp}.csv`, [
    ['الاسم','الهاتف','ملاحظة','باقي عليه (درهم)'],
    ...activeCustomers().map(c=>[c.name,c.phone,c.note||'',Math.max(0,customerBalance(c.id))])]);
  else if (kind === 'sales') downloadCsv(`hanouti-sales-${stamp}.csv`, [
    ['رقم البيعة','التاريخ','الزبون','النوع','قبل التخفيض','التخفيض','المجموع','تخلّص','باقي','الربح'],
    ...[...S.sales].sort((a,b)=>a.date-b.date).map(x=>[x.no,fmtDateShort(x.date),
      x.customerId?(customerById(x.customerId)?.name||''):'',x.type==='credit'?'كريدي':'نقداً',
      saleSubtotal(x),x.discount||0,saleNet(x),Math.min(x.paid,saleNet(x)),saleOutstanding(x),profitHidden()?'••••':saleProfit(x)])]);
  else if (kind === 'suppliers') downloadCsv(`hanouti-suppliers-${stamp}.csv`, [
    ['المورد','مجموع الشراء','المخلّص للمورد','باقي عليك (درهم)'],
    ...supplierBalances().map(x=>[x.supplier,x.total,x.paid,x.balance])]);
}

/* ---------- الأرشيف ---------- */
function archiveEvents() {
  return [
    ...S.sales.map(s=>({date:s.date, type:'sale', s,
      search:`بيع ${s.no} ${s.items.map(l=>l.name+' '+l.code).join(' ')} ${s.customerId?(customerById(s.customerId)?.name||''):''}`})),
    ...S.purchases.map(pu=>({date:pu.date, type:'purchase', pu,
      search:`شراء ${pu.supplier} ${pu.items.map(l=>l.name).join(' ')}`})),
    ...S.adjustments.map(a=>({date:a.date, type:'adjust', a, search:`${a.reason} ${a.name} ${a.code}`})),
    ...S.payments.map(p=>({date:p.date, type:'payment', p,
      search:`دفعة ${customerById(p.customerId)?.name||''}`})),
    ...S.returns.map(r=>({date:r.date, type:'return', r, search:`إرجاع ${r.items.map(l=>l.name).join(' ')}`})),
    ...S.expenses.map(e=>({date:e.date, type:'expense', e, search:`مصروف ${e.label} ${e.category}`})),
    ...(S.supplierPayments||[]).map(sp=>({date:sp.date, type:'supplierPayment', sp,
      search:`تخليص مورد ${sp.supplier}`})),
    ...(S.cheques||[]).map(c=>({date:c.date||c.dueDate, type:'cheque', c,
      search:`شيك ${c.person} ${c.bank||''}`}))
  ].sort(byNewest);
}
function viewArchive(el) {
  const types = [['all','الكل'],['sale','المبيعات'],['purchase','المشتريات'],['payment','الدفعات'],['supplierPayment','تخليص الموردين'],
    ['return','الإرجاع'],['adjust','الجرد'],['expense','المصاريف'],['cheque','الشيكات']];
  const events = archiveEvents().filter(e =>
    (UI.archiveType==='all' || e.type===UI.archiveType) &&
    (!UI.archiveQ || norm(e.search).includes(norm(UI.archiveQ))));
  const row = (e) => {
    const when = `${relDay(e.date)} · ${fmtTime(e.date)}`;
    if (e.type==='sale') return saleRow(e.s);
    if (e.type==='purchase') return `<div class="row-item"><span class="thumb-ph">${icon('truck')}</span>
      <span class="row-main"><span class="row-title">${e.pu.supplier ? t('شراء من') + ' <span data-no-i18n>' + esc(e.pu.supplier) + '</span>' : t('شراء') + ' ' + t('(بلا مورد)')}</span>
      <span class="row-sub">${when} · ${e.pu.items.map(l=>esc(l.name)+' ×'+fmt(l.qty)).join('، ')}</span></span>
      <span class="row-end"><span class="row-amount">${money(e.pu.total)}</span>
      ${purchaseOutstanding(e.pu) > 0 ? `<div><span class="badge amber">باقي ${money(purchaseOutstanding(e.pu))}</span></div>` : ''}</span></div>`;
    if (e.type==='adjust') return `<div class="row-item"><span class="thumb-ph">${icon('scale')}</span>
      <span class="row-main"><span class="row-title">${esc(t(e.a.reason))} — <span data-no-i18n>${esc(e.a.name)}</span></span>
      <span class="row-sub">${when}${e.a.note?' · '+esc(e.a.note):''}</span></span>
      <span class="row-amount num ${e.a.delta>=0?'pos':'neg'}">${e.a.delta>0?'+':''}${fmt(e.a.delta)}</span></div>`;
    if (e.type==='payment') return `<div class="row-item"><span class="thumb-ph">${icon('cash')}</span>
      <span class="row-main"><span class="row-title">${t('دفعة من')} <span data-no-i18n>${esc(customerById(e.p.customerId)?.name || t('زبون'))}</span></span>
      <span class="row-sub">${when}${e.p.note?' · '+esc(e.p.note):''}</span></span>
      <span class="row-amount pos">+ ${money(e.p.amount)}</span></div>`;
    if (e.type==='supplierPayment') return `<div class="row-item"><span class="thumb-ph">${icon('truck')}</span>
      <span class="row-main"><span class="row-title">${t('تخليص المورد:')} <span data-no-i18n>${esc(e.sp.supplier)}</span></span>
      <span class="row-sub">${when}${e.sp.note?' · '+esc(e.sp.note):''}</span></span>
      <span class="row-amount neg">− ${money(e.sp.amount)}</span></div>`;
    if (e.type==='return') return `<div class="row-item"><span class="thumb-ph">${icon('undo')}</span>
      <span class="row-main"><span class="row-title">${t('إرجاع من بيعة')} #<span class="num">${e.r.saleNo}</span></span>
      <span class="row-sub">${when} · ${e.r.items.map(l=>esc(l.name)+' ×'+fmt(l.qty)).join('، ')}</span></span>
      <span class="row-amount neg">− ${money(e.r.amount)}</span></div>`;
    if (e.type==='cheque') return `<div class="row-item"><span class="thumb-ph">${icon('wallet')}</span>
      <span class="row-main"><span class="row-title">${e.c.direction==='received'?'شيك خديتيه من':'شيك عطيتيه لـ'} <span data-no-i18n>${esc(e.c.person)}</span></span>
      <span class="row-sub">${when} · الاستحقاق ${fmtDateShort(e.c.dueDate)} · ${e.c.status==='cashed'?'تخلّص':e.c.status==='bounced'?'رجع بلا خلاص':'كيستنى'}</span></span>
      <span class="row-amount ${e.c.direction==='received'?'pos':'neg'}">${money(e.c.amount)}</span></div>`;
    return `<div class="row-item"><span class="thumb-ph">${icon('wallet')}</span>
      <span class="row-main"><span class="row-title">${t('مصروف:')} <span data-no-i18n>${esc(e.e.label)}</span></span>
      <span class="row-sub">${when} · ${esc(e.e.category||'')}</span></span>
      <span class="row-amount neg">− ${money(e.e.amount)}</span></div>`;
  };
  el.innerHTML = `
    <div class="page-head"><div><div class="page-title">الأرشيف</div>
      <div class="page-sub">كل حركة في الحانوت مسجلة بالتاريخ — ما كيضيع والو</div></div></div>
    <div class="search-bar">${icon('search')}
      <input id="aq" type="search" placeholder="قلّب: منتوج، زبون، مورد، كود…" value="${esc(UI.archiveQ)}"></div>
    <div class="chips">${types.map(([v,l])=>`<button class="chip ${UI.archiveType===v?'active':''}" data-atype="${v}">${l}</button>`).join('')}</div>
    <div style="height:12px"></div>
    ${events.length ? `<div class="list">${events.slice(0,80).map(row).join('')}</div>
      ${events.length>80?`<p class="tiny" style="text-align:center;margin-top:12px">${t('كنعرضو آخر')} 80 ${t('حركة')} — ${t('قلّب باش تلقى القديم.')}</p>`:''}`
    : `<div class="card">${emptyState('archive','ما لقينا والو','جرّب كلمة أخرى ولا بدّل نوع الحركة.')}</div>`}`;
  const aq = $('#aq', el);
  aq.oninput = () => { UI.archiveQ = aq.value; syncRouteHash(); const pos = aq.selectionStart; viewArchive(el);
    const nq = $('#aq', el); nq.focus(); nq.setSelectionRange(pos,pos); };
  $$('[data-atype]',el).forEach(b=>b.onclick=()=>{UI.archiveType=b.dataset.atype; syncRouteHash(); viewArchive(el);});
  $$('[data-sale]',el).forEach(b=>b.onclick=()=>openSaleDetail(b.dataset.sale));
}

/* ---------- ملصقات QR ---------- */
function viewLabels(el) {
  const size = UI.labelSize || 'm';
  const paper = UI.labelPaper || (receiptPrintSize() === 'a4' ? 'a4' : receiptPrintSize());
  const selected = activeProducts().filter(p => UI.labelSel[p.id] > 0);
  const labelHtml = (p) => `<div class="qr-label">${qrSvg(p.code, 140)}
    <div class="ql-name">${esc(p.name)}</div>
    <div class="ql-price">${money(p.sell)}</div>
    <div class="ql-code">${esc(p.code)}</div></div>`;
  el.innerHTML = `
    <div class="page-head"><div><div class="page-title">ملصقات QR</div>
      <div class="page-sub">اختار المنتوجات وعدد النسخ، وطبع الملصقات على الرفوف</div></div></div>
    <div class="warn-box">${icon('alert')}<span>الثمن اللي في الملصق يقدر يولي قديم إلا بدّلتي الأثمنة من بعد — الكود QR كيبقى صحيح ديما، والثمن الحقيقي هو اللي في التطبيق.</span></div>
    <div class="field"><label>قياس الورقة</label>
      <div class="seg" id="labelPaper">
        ${[['a4','A4'],['thermal58','حراري 58'],['thermal80','حراري 80']].map(([v,l])=>
          `<button data-lpaper="${v}" class="${paper===v?'active':''}">${l}</button>`).join('')}
      </div></div>
    <div class="field"><label>حجم الملصق</label>
      <div class="seg" id="labelSize">
        ${[['s','صغير'],['m','متوسط'],['l','كبير']].map(([v,l])=>
          `<button data-lsize="${v}" class="${size===v?'active':''}">${l}</button>`).join('')}
      </div></div>
    <div class="card">
      ${activeProducts().map(p=>`
      <div class="check-row">
        <div class="check-top">
          <input type="checkbox" data-label-check="${esc(p.id)}" ${UI.labelSel[p.id]>0?'checked':''} aria-label="اختيار ${esc(p.name)}">
          ${thumbHtml(p)}
          <div class="row-main"><div class="row-title" data-no-i18n>${esc(p.name)}</div>
            <div class="row-sub"><span class="code-chip">${esc(p.code)}</span> · ${money(p.sell)}</div></div>
        </div>
        <div class="check-bottom">
          <span class="muted small">عدد النسخ</span>
          <div class="qty-ctrl">
            <button data-label-dec="${esc(p.id)}">−</button>
            <input class="q q-input num" data-label-qty="${esc(p.id)}" type="number" inputmode="numeric" min="0" max="60" step="1" value="${UI.labelSel[p.id]||0}" aria-label="عدد النسخ — كتب الرقم نيشان">
            <button data-label-inc="${esc(p.id)}">+</button>
          </div>
        </div>
      </div>`).join('')}
    </div>
    <div class="section-title">${icon('qr')} ${t('معاينة')} (${selected.reduce((a,p)=>a+UI.labelSel[p.id],0)} ${tn(selected.reduce((a,p)=>a+UI.labelSel[p.id],0),'ملصق','ملصقات')})</div>
    ${selected.length
      ? `<div class="label-sheet size-${size}">${selected.map(p=>`<div class="qr-label-wrap">${labelHtml(p)}<span class="label-count num">×${UI.labelSel[p.id]}</span></div>`).join('')}</div>
         <button class="btn btn-primary btn-block labels-print-btn" id="printLabels">${icon('printer')} طبع الملصقات</button>`
      : `<div class="card">${emptyState('qr','ما اخترتي حتى منتوج','علّم على المنتوجات اللي بغيتي تطبع ليهم الملصقات.')}</div>`}`;
  $$('#labelSize button',el).forEach(b=>b.onclick=()=>{UI.labelSize=b.dataset.lsize; viewLabels(el);});
  $$('#labelPaper button',el).forEach(b=>b.onclick=()=>{UI.labelPaper=b.dataset.lpaper; viewLabels(el);});
  $$('[data-label-check]',el).forEach(cb=>cb.onchange=()=>{
    UI.labelSel[cb.dataset.labelCheck] = cb.checked ? (UI.labelSel[cb.dataset.labelCheck]||6) : 0;
    viewLabels(el);
  });
  $$('[data-label-inc]',el).forEach(b=>b.onclick=()=>{
    const id=b.dataset.labelInc; UI.labelSel[id]=Math.min(60,(UI.labelSel[id]||0)+1); viewLabels(el);});
  $$('[data-label-dec]',el).forEach(b=>b.onclick=()=>{
    const id=b.dataset.labelDec; UI.labelSel[id]=Math.max(0,(UI.labelSel[id]||0)-1); viewLabels(el);});
  $$('[data-label-qty]',el).forEach(inp=>{ inp.onfocus=()=>inp.select();
    inp.onchange=()=>{ let q=parseInt(inp.value,10); if(isNaN(q)||q<0)q=0; if(q>60){toast('الحد الأقصى 60 نسخة','error');q=60;}
      UI.labelSel[inp.dataset.labelQty]=q; viewLabels(el); };
    inp.onkeydown=(e)=>{ if(e.key==='Enter') inp.blur(); }; });
  const pb = $('#printLabels',el);
  if (pb) pb.onclick = () => printHtml(
    `<div class="label-sheet print-labels size-${size} paper-${paper}">${selected.flatMap(p=>Array(UI.labelSel[p.id]).fill(labelHtml(p))).join('')}</div>`,
    paper === 'thermal58' ? 'labels-thermal58' : paper === 'thermal80' ? 'labels-thermal80' : 'labels-a4');
}

/* ---------- الاشتراكات ---------- */
const PLANS = [
  {id:'basic', name:'الأساسية', price:99, tagline:'للحانوت الصغير اللي يالاه بدا',
   feats:[['حتى 50 منتوج',1],['حتى 50 زبون كريدي',1],['تيليفون واحد',1],
     ['البيع بالسكان وملصقات QR',1],['تقارير اليوم',1],['ملخص اليوم',1],
     ['نسخ احتياطي يدوي (ملف)',1],
     ['تقارير الأسبوع والشهر',0],['كشف حساب الزبون بواتساب',0],['تتبع الشيكات',0],['تحديد فترة خاصة في التقارير',0],['تصدير Excel (CSV)',0],['السلات المعلّقة',0],['حسابات البائعين',0],
     ['مزامنة بين الهواتف',0]]},
  {id:'pro', name:'الاحترافية', price:199, tagline:'للتاجر اللي خدام كل نهار', featured:true,
   feats:[['حتى 100 منتوج',1],['حتى 100 زبون كريدي',1],
     ['تقارير اليوم والأسبوع',1],['تقارير الشهر',0],['تحديد فترة خاصة في التقارير',0],['تصدير Excel (CSV)',1],['السلات المعلّقة',1],
     ['كشف حساب الزبون بواتساب',1],['تتبع الشيكات',0],['حد الكريدي (ملي يتزاد)',1],['تنبيهات نقص السلعة والصلاحية',1],
     ['حسابات البائعين: صاحب المحل + خدام واحد','soon'],['مزامنة بين جوج أجهزة (هاتف/طابليت/حاسوب)','soon'],['نسخ احتياطي تلقائي مشفّر','soon'],['دعم بالواتساب',1]]},
  {id:'business', name:'الأعمال', price:349, tagline:'للمحلات اللي عندها فريق ولا فروع',
   feats:[['كل مزايا الاحترافية',1],['تقارير اليوم والأسبوع والشهر',1],['تتبع الشيكات وتنبيه الاستحقاق',1],['يخدم بلا أنترنت',1],['تحديد فترة خاصة في التقارير',1],['منتوجات وزبناء بلا حدود',1],
     ['مزامنة بين 5 أجهزة (هاتف/طابليت/حاسوب)','soon'],['حسابات البائعين: صاحب المحل + 4 خدامة كحد أقصى','soon'],
     ['تقارير لكل فرع وبائع','soon'],
     ['تصوير بون المورد وتحويلو لمنتوجات','soon'],['نسخ احتياطي تلقائي مشفّر','soon'],
     ['أولوية في الدعم',1],['مرافقة في الإعداد والتدريب',1]]}
];
/* ---------- كود التفعيل ----------
   المفتاح العام ديال حمزة بوحدو هنا؛ المفتاح السرّي في لوحة الأدمن في تيليفونو.
   الكود: HNT1- + base32(payload + توقيع ECDSA P-256) — بلا المفتاح السرّي ما كيتزوّرش. */
const ACTIVATION_PUBLIC_KEY_B64 = 'BPPZGySw0U-V3tBtDBEllB5OqundqGxuoinVcl9YgQC-B9nu7TIAo06iBX2a2WlwZegjci8l-TkKhqrWbKDkF4o';
const ACTIVATION_PLAN_BY_CODE = {1:'basic', 2:'pro', 3:'business'};
function activationBytesFromB64u(s) {
  s = s.replace(/-/g,'+').replace(/_/g,'/'); while (s.length % 4) s += '=';
  return Uint8Array.from(atob(s), c => c.charCodeAt(0));
}
function activationBytesFromBase32(s) {
  const B32 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
  let bits = 0, val = 0; const out = [];
  for (const ch of s) {
    const i = B32.indexOf(ch); if (i < 0) return null;
    val = (val << 5) | i; bits += 5;
    if (bits >= 8) { out.push((val >>> (bits - 8)) & 255); bits -= 8; }
  }
  return new Uint8Array(out);
}
async function shopIdHashBytes(shopId) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(String(shopId || '')));
  return new Uint8Array(digest).slice(0, 8);
}
/* HNT1: أكواد قديمة بلا ربط — ما كيتولّد حتى كود جديد بيها من
   اللوحة، واللي عندو واحد كيبقى خدام حتى يسالي تاريخه ويموت.
   HNT2: مربوط بمعرّف الحانوت داخل payload الموقّع — كود حانوت ما
   كيخدمش في حانوت آخر، وكيبقى خدام إلا رجع الحانوت من نسختو. */
async function verifyActivationCode(raw) {
  const clean = String(raw || '').trim().toUpperCase().replace(/\s+/g, '');
  const version = clean.startsWith('HNT2-') ? 2 : clean.startsWith('HNT1-') ? 1 : 0;
  if (!version) return null;
  const bytes = activationBytesFromBase32(clean.slice(5).replace(/-/g, ''));
  const payloadLen = version === 2 ? 16 : 8;
  if (!bytes || bytes.length !== payloadLen + 64 || bytes[0] !== version) return null;
  const planId = ACTIVATION_PLAN_BY_CODE[bytes[1]];
  if (!planId || !crypto?.subtle) return null;
  const days = (bytes[2] << 8) | bytes[3];
  const expiryAt = Date.UTC(2020, 0, 1) + days * 86400000 + 86399000;
  const serial = [...bytes.slice(4, 8)].map(b => b.toString(16).padStart(2, '0')).join('').toUpperCase();
  const ok = await verifyEcdsa(ACTIVATION_PUBLIC_KEY_B64, bytes.slice(payloadLen), bytes.slice(0, payloadLen));
  if (!ok) return null;
  if (version === 2) {
    const mine = await shopIdHashBytes(S?.meta?.shopId || '');
    if (!mine.every((b, i) => b === bytes[8 + i])) return null;
  }
  return {plan: planId, expiryAt, serial, bound: version === 2};
}
/* الخطة المدفوعة ما كتتقراش من التخزين: الكود المحفوظ كيتعاود التحقق
   من توقيعو ECDSA في كل تشغيل، وغير إلا تطابقت الخطة والصلاحية
   كنعلموها «متحقق منها في هاد الجلسة». بلا هاد العلم، render كيرجع
   أي خطة مدفوعة للأساسية — اللي كتب business يدوياً في التخزين
   بلا كود صالح ما كيدخلش بيها. */
let activationVerifiedKey = null;
const activationKeyOf = (act) => act?.code ? act.code + '|' + act.plan + '|' + act.expiryAt : null;
async function verifyStoredActivation() {
  activationVerifiedKey = null;
  if (!S?.meta) return false;
  const act = sanitizeActivation(S.meta.activation);
  S.meta.activation = act;
  if (!act) {
    /* ما كاين حتى سجل تفعيل: الأساسية (والتجربة) ما كيتمسوش،
       وأي خطة مدفوعة مكتوبة يدوياً كترجع للأساسية */
    if (S.meta.plan !== 'basic') { S.meta.plan = 'basic'; S.meta.planSince = Date.now(); }
    return false;
  }
  if (!act.code) {
    /* حساب قديم من قبل ما يتحفظ الكود: ما نقدروش نتحققو من التوقيع،
       فالخطة كترجع للأساسية بلا ما تتمس البيانات، وكنعلمو السجل
       باش صفحة الاشتراك تطلب يعاود يدخّل الكود اللي وصلو بواتساب */
    act.legacyNoCode = true;
    if (S.meta.plan !== 'basic') { S.meta.plan = 'basic'; S.meta.planSince = Date.now(); }
    return false;
  }
  const res = await verifyActivationCode(act.code);
  if (!res || res.plan !== act.plan || res.expiryAt !== act.expiryAt || Date.now() > res.expiryAt) {
    if (S.meta.plan !== 'basic') { S.meta.plan = 'basic'; S.meta.planSince = Date.now(); }
    return false;
  }
  /* الكود هو مصدر الحقيقة: الخطة كتتاخد منو هو، ماشي من meta.plan */
  S.meta.plan = res.plan;
  activationVerifiedKey = activationKeyOf(act);
  return true;
}
function enforceActivationExpiry() {
  if (!S?.meta || S.meta.plan === 'basic') return;
  const act = S.meta.activation;
  if (!act || act.plan !== S.meta.plan || !act.expiryAt || Date.now() > act.expiryAt ||
      activationVerifiedKey !== activationKeyOf(act)) {
    S.meta.plan = 'basic'; S.meta.planSince = Date.now(); save();
  }
}
/* تفعيل الخطة كيبدا من واتساب حمزة: الزبون كيضغط على الخطة، كيتحل
   واتساب برسالة واجدة فيها الخطة والمدة والثمن واسم الحانوت، وحمزة
   كيصيفط ليه كود التفعيل من بعد الخلاص. الرقم هو رقم التواصل الرسمي
   ديال «حانوتي» اللي عطاه حمزة بنفسو باش يتنشر في التطبيق. */
const SUPPORT_WHATSAPP = '212635070498';
/* قناة واتساب ديال تحديثات التطبيق — الرابط في إعداد بوحدو باش يتبدل
   بلا ما نمسو باقي الكود. */
const WHATSAPP_CHANNEL_URL = 'https://chat.whatsapp.com/HorYijzTDp0BTFbJle4fy3';
/* مجموع المدة كيسالي بـ99 ديما (الأعمال 3 اشهر 1049): الشهري × الاشهر مقرب لفوق
   (الأساسية 99/299/599/1199 · الاحترافية 199/599/1199/2399 · الأعمال 349/1049/2099/4199) */
function planTotal(plan, months) {
  if (months <= 1) return plan.price;
  return Math.ceil((plan.price * months + 1) / 50) * 50 - 1;
}
function planWhatsAppUrl(plan, months) {
  const total = planTotal(plan, months);
  const duration = {1:'شهر واحد', 3:'3 اشهر', 6:'6 اشهر', 12:'سنة كاملة (12 شهر)'}[months] || 'شهر واحد';
  const shop = (S.settings.shopName || '').trim();
  const owner = (S.settings.ownerName || '').trim();
  const lines = ['السلام حمزة، بغيت نفعّل خطة ' + plan.name + ' في تطبيق حانوتي.'];
  if (owner) lines.push('الاسم: ' + owner);
  if (shop && shop !== 'حانوتي') lines.push('اسم الحانوت: ' + shop);
  if (S.meta?.shopId) lines.push('معرف الحانوت: ' + S.meta.shopId);
  lines.push('المدة: ' + duration, 'الثمن: ' + total + ' درهم');
  lines.push('صيفط ليا كود التفعيل من فضلك.');
  return waUrl(SUPPORT_WHATSAPP, lines.join('\n'));
}

/* تأكيد التفعيل كوصل كيخرج من طابعة: نسخة ديالنا بـCSS/JS مستوحاة
   من فكرة وصل الطابعة الحرارية — الورقة كتخرج بدرجات وحواف مسننة،
   فيها لوغو واسم «حانوتي» من الفوق واسم المحل والخطة والمدة والثمن
   وتاريخ الانتهاء. الحالة: كنتأكدو ← كنطبعو ← تم التفعيل. */
function showActivationReceipt(res) {
  const plan = PLANS.find(p => p.id === res.plan) || PLANS[0];
  const days = Math.max(1, Math.round((res.expiryAt - Date.now()) / 86400000));
  const months = [1,3,6,12].reduce((best,m) =>
    Math.abs(m*30.44-days) < Math.abs(best*30.44-days) ? m : best, 1);
  const duration = {1:'شهر واحد', 3:'3 اشهر', 6:'6 اشهر', 12:'سنة كاملة'}[months];
  const shop = (S.settings.shopName || '').trim();
  const reduced = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const row = (k,v) => `<div class="act-rc-row"><span>${esc(t(k))}</span><b>${v}</b></div>`;
  openSheet(t('تم التفعيل'), `
    <div class="act-print ${reduced ? 'done' : ''}" id="actPrint">
      <div class="act-status" id="actStatus" role="status" aria-live="polite">
        <span class="act-dot"></span><span id="actStatusTxt">${esc(t(reduced ? 'تم التفعيل' : 'كنتأكدو من الكود…'))}</span>
      </div>
      <div class="act-printer" aria-hidden="true">
        <div class="act-printer-top"><span class="act-printer-light"></span>
          <span class="act-printer-brand">${esc(appName())}</span></div>
        <div class="act-slot"></div>
      </div>
      <div class="act-paper-wrap"><div class="act-paper">
        <img class="act-logo" src="icons/icon-192.png" alt="">
        <div class="act-brand">${esc(appName())}</div>
        <div class="act-tag">${esc(t('حانوتك في جيبك'))}</div>
        ${shop && shop !== 'حانوتي' ? `<div class="act-shop" data-no-i18n>${esc(shop)}</div>` : ''}
        <div class="act-dash"></div>
        ${row('الخطة', esc(t(plan.name)))}
        ${row('المدة', esc(t(duration)))}
        ${row('الثمن', `<span class="num">${planTotal(plan, months)}</span> ${esc(t('درهم'))}`)}
        ${row('صالحة حتى', `<span class="num" dir="ltr">${fmtDateISO(res.expiryAt)}</span>`)}
        <div class="act-dash"></div>
        <div class="act-check">${icon('check')}</div>
        <div class="act-done-txt">${esc(t('تم التفعيل'))}</div>
      </div><div class="act-teeth" aria-hidden="true"></div></div>
      <button class="btn btn-amber btn-block" id="actOk" ${reduced ? '' : 'hidden'}>${LANG==='fr' ? 'OK' : LANG==='en' ? 'Done' : 'صافي'}</button>
    </div>`, (root) => {
    const okBtn = $('#actOk', root);
    okBtn.onclick = () => closeSheet();
    if (reduced) { okBtn.focus?.(); return null; }
    const box = $('#actPrint', root), txt = $('#actStatusTxt', root);
    const timers = [
      setTimeout(() => { box.classList.add('printing'); txt.textContent = t('كنطبعو تأكيد الخطة…'); }, 750),
      setTimeout(() => { box.classList.add('done'); txt.textContent = t('تم التفعيل');
        okBtn.hidden = false; okBtn.focus?.(); }, 2550)
    ];
    return () => timers.forEach(clearTimeout);
  });
}
function viewPlans(el) {
  const months = [1,3,6,12].includes(UI.planMonths) ? UI.planMonths : 1;
  el.innerHTML = `
    <div class="page-head"><div><div class="page-title">الاشتراك</div>
      <div class="page-sub">أسبوعين تجربة مجانية · المدة: شهر / 3 اشهر / 6 اشهر / سنة · المجموع كيسالي بـ99 ديما · الخلاص بواتساب والتفعيل بكود</div></div></div>
    ${trialBannerHtml()}
    <div class="card activation-card">
      <div class="activation-head"><span class="activation-ic">${icon('key')}</span>
        <div><h3>عندي كود تفعيل</h3>
        <div class="muted small">خلّصتي بواتساب وخديتي الكود؟ لصقو هنا وغادي تتفعّل خطتك نيشان، بلا أنترنت.</div></div></div>
      ${S.meta.activation?.legacyNoCode
        ? `<div class="warn-box" style="margin:0 0 10px">${icon('alert')}<span>خطتك كانت مفعّلة من قبل، ولكن خاصك تعاود تدخّل كود التفعيل اللي وصلك بواتساب باش تتأكد في هاد النسخة. بياناتك باقية كيفما هي.</span></div>`
        : S.meta.plan !== 'basic' && S.meta.activation && S.meta.activation.expiryAt > Date.now()
        ? `<div class="small" style="margin-bottom:10px">خطتك مفعّلة حتى <b>${new Date(S.meta.activation.expiryAt).toLocaleDateString()}</b></div>` : ''}
      ${activationCodeField('activationCode', false)}
      <button class="btn btn-amber btn-block activation-btn" id="activateBtn">${icon('check')} فعّل الكود</button>
    </div>
    <div class="chips" style="padding:0 0 16px;justify-content:center">
      <button class="chip ${months===1?'active':''}" data-months="1">شهر</button>
      <button class="chip ${months===3?'active':''}" data-months="3">3 اشهر</button>
      <button class="chip ${months===6?'active':''}" data-months="6">6 اشهر</button>
      <button class="chip ${months===12?'active':''}" data-months="12">سنة</button>
    </div>
    <div style="display:flex;flex-direction:column;gap:20px">
    ${PLANS.map(plan => {
      const current = effectivePlanId() === plan.id;
      const paid = S.meta.plan === plan.id && hasValidActivation();
      return `<div class="plan-card ${plan.featured?'featured':''} ${current?'current':''}">
        ${plan.featured && !current ? '<span class="plan-tag">الأكثر اختياراً</span>' : ''}
        ${current ? '<span class="plan-tag" style="background:var(--teal-800)">خطتك الحالية</span>' : ''}
        <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px">
          <div><h3 style="font-size:1.25rem;font-weight:900;color:var(--teal-950)">${icon('crown')} ${esc(t(plan.name))}</h3>
          <div class="muted small">${esc(t(plan.tagline))}</div></div>
          <div style="text-align:end"><div class="plan-price"><bdi class="money-unit"><span class="num">${planTotal(plan,months)}</span> <span class="per">${t(months===1?'درهم/شهر':months===12?'درهم/سنة':'درهم/'+months+' اشهر')}</span></bdi>${months>1?`<div class="tiny muted">${t('الثمن الشهري:')} <span class="num">${plan.price}</span> ${t('درهم/شهر')}</div>`:''}</div></div>
        </div>
        <ul class="plan-feats">${plan.feats.map(([f,ok])=> ok==='soon'
          ? `<li class="soon">${icon('clock')}<span>${esc(t(f))}</span><span class="badge amber">قريباً</span></li>`
          : `<li class="${ok?'':'no'}">${icon(ok?'check':'x')}<span>${esc(t(f))}</span></li>`).join('')}</ul>
        <a class="btn ${plan.featured?'btn-amber':'btn-primary'} btn-block plan-wa-btn" target="_blank" rel="noopener"
           href="${planWhatsAppUrl(plan, months)}">${icon('whatsapp')}<span>${paid ? t('جدّد') : t('فعّل')} ${esc(t(plan.name))} ${t('بواتساب')} <span class="plan-wa-price"><span class="num">${planTotal(plan,months)}</span> ${t('درهم')}</span></span></a>
      </div>`;
    }).join('')}
    </div>
    <div class="info-box" style="margin-top:20px">${icon('info')}
      <span>الخلاص كيكون بواتساب: ضغط على الخطة اللي بغيتي، غادي يتحل واتساب برسالة واجدة، ومن بعد الخلاص غادي يوصلك كود التفعيل تدخّلو هنا. واللي مكتوب حداها «قريباً» مازال ما خداماش — ما كنبيعوهاش كأنها موجودة.</span></div>`;
  bindGo(el);
  $$('[data-months]',el).forEach(b=>b.onclick=()=>{
    const m = parseInt(b.dataset.months, 10); UI.planMonths = [1,3,6,12].includes(m) ? m : 1;
    viewPlans(el);
  });
  $('#activateBtn', el).onclick = async () => {
    const code = $('#activationCode', el).value;
    const res = await verifyActivationCode(code);
    if (!res) { toast('هاد الكود ما صحيحش، تأكد منو وعاود', 'error'); return; }
    if (Date.now() > res.expiryAt) { toast('هاد الكود سالات الصلاحية ديالو', 'error'); return; }
    S.meta.plan = res.plan; S.meta.planSince = Date.now();
    /* الكود بنفسو كيتحفظ: في كل تشغيل جاي غادي يتعاود التحقق من توقيعو */
    S.meta.activation = {plan: res.plan, expiryAt: res.expiryAt, serial: res.serial,
      code: String(code).trim().toUpperCase().replace(/\s+/g, '')};
    activationVerifiedKey = activationKeyOf(S.meta.activation);
    save(); render();
    showActivationReceipt(res);
  };
}

/* ---------- الإعدادات والأمان ---------- */
const PIN_ITERATIONS = 210000;
function randomSalt() {
  if (crypto?.getRandomValues) {
    const b = new Uint8Array(16); crypto.getRandomValues(b);
    return [...b].map(x=>x.toString(16).padStart(2,'0')).join('');
  }
  return uid() + uid();
}
async function hashPin(pin, salt, iterations = PIN_ITERATIONS) {
  if (crypto?.subtle) {
    /* PBKDF2 بطيء بالعمد: كيخلي تجريب كل الرموز الممكنة مكلف بزاف */
    const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(pin), 'PBKDF2', false, ['deriveBits']);
    const bits = await crypto.subtle.deriveBits(
      {name:'PBKDF2', hash:'SHA-256', salt:new TextEncoder().encode(salt), iterations}, key, 256);
    return 'pbkdf2$' + iterations + '$' +
      [...new Uint8Array(bits)].map(b=>b.toString(16).padStart(2,'0')).join('');
  }
  let h = 5381; const s = salt + ':' + pin;
  for (let i=0;i<s.length;i++) h = ((h<<5)+h+s.charCodeAt(i)) >>> 0;
  return 'fb' + h.toString(16);
}
async function legacyHashPin(pin, salt) {
  const data = new TextEncoder().encode(salt + ':' + pin);
  if (crypto?.subtle) {
    const buf = await crypto.subtle.digest('SHA-256', data);
    return [...new Uint8Array(buf)].map(b=>b.toString(16).padStart(2,'0')).join('');
  }
  return hashPin(pin, salt);
}
const pinLockRemainingSec = () => lockRemainingSec(S?.settings?.pinLockedUntil || 0, effectiveNow());
const pinLockMessage = () => lockMessage(pinLockRemainingSec());
/* نفس حظر PIN على كلمة سر الحساب في شاشة الدخول: 5 محاولات غالطة
   ← 30 ثانية، وكتضاعف حتى 15 دقيقة، والعداد محفوظ في الجهاز */
const authLockRemainingSec = () => lockRemainingSec(S?.settings?.authLockedUntil || 0, effectiveNow());
const authLockMessage = () => lockMessage(authLockRemainingSec());
/* التحقق من الرمز في بلاصة وحدة: عدّاد المحاولات والقفل المؤقت هنا،
   باش شاشة القفل وإظهار الربح وتبديل/تحييد الرمز كلهم محميين بنفس الحد */
async function verifyPin(pin) {
  if (!S?.settings?.pinHash) return false;
  if (pinLockRemainingSec() > 0) return false;
  const stored = S.settings.pinHash;
  let ok = false;
  if (stored.startsWith('pbkdf2$')) {
    const iterations = Math.min(2000000, Math.max(1, parseInt(stored.split('$')[1], 10) || PIN_ITERATIONS));
    ok = (await hashPin(pin, S.settings.pinSalt, iterations)) === stored;
  } else if ((await legacyHashPin(pin, S.settings.pinSalt)) === stored) {
    /* رمز قديم بصيغة SHA-256: كنقبلوه مرة وحدة وكنرقّيوه لـ PBKDF2 */
    S.settings.pinSalt = randomSalt();
    S.settings.pinHash = await hashPin(pin, S.settings.pinSalt); S.settings.securityResetNeeded = false;
    ok = true;
  }
  if (ok) {
    S.settings.pinFails = 0; S.settings.pinLockedUntil = 0;
  } else {
    S.settings.pinFails = (S.settings.pinFails || 0) + 1; appendAudit('محاولة PIN غلاطة', '');
    if (S.settings.pinFails >= 5) {
      const waitSec = Math.min(30 * Math.pow(2, S.settings.pinFails - 5), 900);
      S.settings.pinLockedUntil = Date.now() + waitSec * 1000;
    }
  }
  save();
  return ok;
}
/* ---------- كود الاسترجاع: «نسيت كلمة السر» بلا سيرفر ----------
   الحساب محلي في هاد الجهاز، فما كاين حتى إيميل يقدر يصيفط رابط
   تبديل. الحل الصادق: كود استرجاع قوي كيتولّد ملي كيتخلق الحساب
   (ولا من الإعدادات)، كيبان مرة وحدة، وكيتحفظ غير الـhash ديالو
   بحال كلمة السر. اللي نسى كلمة السر كيدخّل الإيميل + الكود وكيدير
   كلمة سر جديدة، والكود المستعمل كيموت وكيتولّد واحد جديد في بلاصتو.
   رمز PIN ما كيتصلحش دليل هنا: 4 أرقام ساهلين على التجريب. */
const RECOVERY_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; /* بلا 0/O/1/I/L باش ما يتخلطوش في الكتابة */
function generateRecoveryCode() {
  /* رفض القيم اللي فوق حد القسمة باش كل حرف عندو نفس الحظ بالضبط */
  const limit = Math.floor(256 / RECOVERY_ALPHABET.length) * RECOVERY_ALPHABET.length;
  let raw = '';
  while (raw.length < 16) {
    if (crypto?.getRandomValues) {
      const b = new Uint8Array(32); crypto.getRandomValues(b);
      for (const x of b) if (x < limit && raw.length < 16) raw += RECOVERY_ALPHABET[x % RECOVERY_ALPHABET.length];
    } else {
      throw new Error('no-secure-random');
    }
  }
  return raw.replace(/(.{4})(?=.)/g, '$1-');
}
const normalizeRecoveryCode = (code) => String(code || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
/* كيولّد كود جديد وكيحفظ غير الـhash: الكود القديم (إلا كان) كيموت نيشان.
   النص الأصلي كيرجع غير هنا باش يبان مرة وحدة، وما كيتحفظ حتى في بلاصة */
async function issueRecoveryCode() {
  const code = generateRecoveryCode();
  S.settings.recoverySalt = randomSalt();
  S.settings.recoveryHash = await hashPin(normalizeRecoveryCode(code), S.settings.recoverySalt);
  S.settings.recoveryFails = 0; S.settings.recoveryLockedUntil = 0;
  /* تأكيد الحفظ معلّق حتى يأكدو التاجر: كيتحفظ نيشان (بلا debounce)
     باش reload ولا سد التطبيق ما يتخطاش التأكيد. الكود بنصو ما كيتحفظش —
     غير علم «باقي ما تأكدش» في أمان الجهاز، وعند الرجوع كتتعاود الشاشة. */
  S.settings.recoveryAckPending = true;
  await DB.set('state', S);
  await persistDeviceSecurity();
  return code;
}
function confirmRecoverySaved() {
  S.settings.recoveryAckPending = false;
  save(); persistDeviceSecurity();
}
/* بوابة الدخول: التأكيد المعلّق كيحبس الدخول للتطبيق حتى يتأكد الحفظ */
function recoveryGateAction() {
  if (!Auth.current()) return 'auth';
  if (S.settings.pinHash) return 'lock';
  if (S.settings.recoveryAckPending) return 'pending';
  return 'app';
}
const recoveryLockRemainingSec = () => lockRemainingSec(S?.settings?.recoveryLockedUntil || 0, effectiveNow());
const recoveryLockMessage = () => lockMessage(recoveryLockRemainingSec());
/* تبديل كلمة السر بالكود: نفس حد المحاولات ديال PIN (5 غلطات = قفل
   مؤقت كيكبر)، والعدّاد كيتحفظ نيشان باش إعادة فتح التطبيق ما تصفّروش */
async function resetPasswordWithRecoveryCode(email, code, newPassword, confirmPassword) {
  email = String(email || '').trim().toLowerCase();
  newPassword = String(newPassword || ''); confirmPassword = String(confirmPassword || '');
  if (!S.settings.accountPassHash) return {error: 'ما كاين حتى حساب في هاد الجهاز'};
  if (!S.settings.recoveryHash) return {noRecoveryCode: true,
    error: 'هاد الحساب ما عندوش كود استرجاع، فما نقدروش نبدّلو كلمة السر من هنا'};
  const locked = recoveryLockMessage();
  if (locked) return {error: locked};
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return {error: 'الإيميل ما صحيحش'};
  /* كلمة السر الجديدة كتتفحص قبل الكود: غلط في الكتابة ما خاصوش يحرق محاولة ولا الكود */
  if (newPassword.length < 8) return {error: 'كلمة السر الجديدة خاصها 8 حروف على الأقل'};
  if (newPassword !== confirmPassword) return {error: 'كلمتي السر ما متطابقينش'};
  const fail = (msg) => {
    S.settings.recoveryFails = (S.settings.recoveryFails || 0) + 1;
    if (S.settings.recoveryFails >= 5) {
      const waitSec = Math.min(30 * Math.pow(2, S.settings.recoveryFails - 5), 900);
      S.settings.recoveryLockedUntil = Date.now() + waitSec * 1000;
    }
    save(); persistDeviceSecurity();
    return {error: recoveryLockMessage() || msg};
  };
  if (S.settings.accountEmail && S.settings.accountEmail.toLowerCase() !== email)
    return fail('الإيميل ما مطابقش للحساب ديال هاد الجهاز');
  const normalized = normalizeRecoveryCode(code);
  if (normalized.length !== 16 ||
      (await hashPin(normalized, S.settings.recoverySalt)) !== S.settings.recoveryHash)
    return fail('كود الاسترجاع غلط — تأكد منو وعاود المحاولة');
  S.settings.accountPassSalt = randomSalt();
  S.settings.accountPassHash = await hashPin(newPassword, S.settings.accountPassSalt);
  S.settings.accountEmail = email;
  /* الكود المستعمل كيموت: كيتولّد واحد جديد خاصو يتحفظ حتى هو */
  const recoveryCode = await issueRecoveryCode();
  Auth._start('email', email);
  save();
  return {ok: true, recoveryCode};
}
/* شنو خاص يوقع ملي التاجر يبغي يبيّن الربح: تخبية، رمز، ولا تنبيه بلا رمز */
function profitRevealAction() {
  if (!S.settings.hideProfit) return 'hide';
  return S.settings.pinHash ? 'pin' : 'warn-no-pin';
}
async function toggleHideProfit() {
  const action = profitRevealAction();
  if (action === 'hide') { S.settings.hideProfit = true; save(); render(); toast('تخبّى الربح وثمن الشراء'); return; }
  if (action === 'warn-no-pin') {
    /* بلا رمز PIN، أي واحد شد التلفون غادي يشوف الربح وثمن الشراء:
       كننبّهو التاجر قبل ما يبان، وكنعرضو عليه يفعّل القفل */
    openSheet('إظهار الربح', `
      <div class="warn-box" style="margin-top:0">${icon('alert')}<span>ما عندكش رمز PIN مفعّل. إلا بيّنتي الربح دابا، أي واحد شد التلفون يقدر يشوف الربح وثمن الشراء بلا ما يسوّلك حتى واحد.</span></div>
      <button class="btn btn-primary btn-block" id="profitSetupPin">${icon('lock')} فعّل رمز PIN قبل ما يبان الربح</button>
      <div style="height:10px"></div>
      <button class="btn btn-ghost btn-block" id="profitShowNoPin">${icon('eye')} إظهار الربح بلا رمز</button>
    `, (root) => {
      $('#profitSetupPin',root).onclick = () => openPinSetup();
      $('#profitShowNoPin',root).onclick = () => {
        S.settings.hideProfit = false; save(); closeSheet(); render();
        toast('بان الربح — فعّل رمز PIN من الإعدادات باش تحميه');
      };
    });
    return;
  }
  openSheet('إظهار الربح', `
    <p class="muted small" style="line-height:1.8;margin-top:0">دخّل رمز PIN ديالك باش يبان الربح وثمن الشراء.</p>
    <div class="field"><label>رمز PIN (4 أرقام)</label>
      <input class="input num" id="profitPin" type="password" inputmode="numeric" maxlength="4" autocomplete="off"></div>
    <button class="btn btn-primary btn-block" id="profitPinGo">${icon('eye')} إظهار الربح</button>
  `, (root) => {
    $('#profitPinGo',root).onclick = async () => {
      const locked = pinLockMessage();
      if (locked) return toast(locked, 'error');
      if (await verifyPin($('#profitPin',root).value.trim())) {
        S.settings.hideProfit = false; save(); closeSheet(); render();
      } else toast(pinLockMessage() || 'الرمز غلط', 'error');
    };
  });
}
async function fullDeviceReset() {
  const ok = await confirmDialog({title:'إعادة ضبط الجهاز؟', danger:true, confirmText:'أييه، مسح نهائي',
    body:'غادي يتمسح كلشي من هاد الجهاز: المنتوجات، الزبناء، المبيعات، الحساب، الإعدادات، الكاش وService Worker. ما كاين حتى رجوع بلا نسخة احتياطية.'});
  if (!ok) return;
  const ok2 = await confirmDialog({title:'متأكد بالصح؟', danger:true, confirmText:'أييه، أكّد المسح النهائي',
    body:'هادي آخر فرصة — من بعد هاد التأكيد الجهاز غادي يرجع كيف أول مرة تفتح التطبيق.'});
  if (!ok2) return;
  clearTimeout(saveTimer);
  try { if (DB._db) DB._db.close(); } catch {}
  await new Promise((resolve) => {
    try {
      const req = indexedDB.deleteDatabase('hanouti-db');
      req.onsuccess = req.onerror = req.onblocked = () => resolve();
      setTimeout(resolve, 3000);
    } catch { resolve(); }
  });
  try { Object.keys(localStorage).filter(k=>k.startsWith('hanouti:')||k.startsWith('hanouti-fallback:')).forEach(k=>localStorage.removeItem(k)); } catch {}
  try { sessionStorage.clear(); } catch {}
  try { if (window.caches) { const keys = await caches.keys(); await Promise.all(keys.map(k=>caches.delete(k))); } } catch {}
  try {
    if (navigator.serviceWorker) {
      const regs = await navigator.serviceWorker.getRegistrations();
      await Promise.all(regs.map(r=>r.unregister()));
    }
  } catch {}
  location.reload();
}
const WORKER_PERM_LABELS = [['sale','البيع والسكان (ديما خدام)'],['returns','إرجاع السلعة'],['stockIn','دخول السلعة'],
  ['products','المنتوجات: زيادة وتعديل وحذف وثمن'],['customers','الزبناء والكريدي'],['payments','الدفعات وتخليص الدين'],
  ['cheques','الشيكات'],['expenses','المصاريف'],['reports','التقارير والأرشيف'],['backup','النسخة الاحتياطية'],
  ['profit','الربح وثمن الشراء والتخفيض'],['settings','الإعدادات والاشتراك']];
function activeWorker() {
  return (S.workers || []).find(w => w.id === S.settings.activeWorkerId) || null;
}
function currentSellerName() {
  const w = S.settings.workerMode ? activeWorker() : null;
  return (w && w.name) || S.settings.ownerName || 'صاحب الحانوت';
}
const currentActor = () => { const w = S.settings.workerMode ? activeWorker() : null;
  return {actorId: w ? w.id : null, actorName: w ? w.name : (S.settings.ownerName || 'صاحب الحانوت')}; };
/* أرشيف نشاط الخدامة: مول المحل كيراقب شنو دار كل خدام — باع، رجّع،
   زاد/بدّل/حذف منتوج، نقص/زاد المخزون، خلّص، صرف... من السجلات
   الحقيقية + سجل التغييرات، بلا تكرار */
function workerActivity() {
  const out = [];
  const push = (at, cat, label, detail, actorId, actorName, amount) =>
    out.push({at: Number(at) || 0, cat, label, detail: detail || '', actorId: actorId || null,
      /* سطور قديمة بلا actor: «غير معروف» ماشي «صاحب الحانوت» */
      actorName: actorName || 'غير معروف', amount: amount ?? null});
  for (const x of S.sales || []) push(x.date, 'sale', 'بيعة #' + x.no,
    (x.items || []).map(l => l.name + ' ×' + fmt(l.qty)).join('، '), x.sellerId, x.seller, x.total);
  for (const x of S.returns || []) push(x.date, 'return', 'إرجاع من بيعة #' + x.saleNo,
    (x.items || []).map(l => l.name + ' ×' + fmt(l.qty)).join('، '), x.actorId, x.actorName, -x.amount);
  for (const x of S.adjustments || []) push(x.date, 'stock', (x.delta < 0 ? 'نقص المخزون: ' : 'زيادة المخزون: ') + x.reason,
    x.name + ' ' + (x.delta > 0 ? '+' : '') + fmt(x.delta) + (x.note ? ' · ' + x.note : ''), x.actorId, x.actorName, null);
  for (const x of S.purchases || []) push(x.date, 'stock', 'دخول سلعة' + (x.supplier ? ' من ' + x.supplier : ''),
    (x.items || []).map(l => l.name + ' ×' + fmt(l.qty)).join('، '), x.actorId, x.actorName, -x.total);
  for (const x of S.payments || []) push(x.date, 'money', 'دفعة كريدي', x.note || '', x.actorId, x.actorName, x.amount);
  for (const x of S.expenses || []) push(x.date, 'money', 'مصروف: ' + x.label, x.category || '', x.actorId, x.actorName, -x.amount);
  for (const x of S.supplierPayments || []) push(x.date, 'money', 'تخليص مورد: ' + x.supplier, x.note || '', x.actorId, x.actorName, -x.amount);
  for (const a of S.auditLog || []) {
    if (['بيعة','إرجاع','جرد','دفعة كريدي','دخول سلعة','مصروف','تخليص مورد','تخفيض'].includes(a.type)) continue;
    const cat = /منتوج|ثمن|مخزون/.test(a.type) ? 'stock' : /خدام|دخول|خروج|PIN/.test(a.type) ? 'login' : 'other';
    push(a.at, cat, a.type, a.detail, a.actorId, a.actorName, null);
  }
  return out.sort((a, b) => b.at - a.at);
}
function enterWorkerMode(worker) {
  if (worker) {
    S.settings.activeWorkerId = worker.id;
    S.settings.workerPerms = Object.assign({}, worker.perms);
  }
  S.settings.workerMode = true;
  appendAudit('دخول وضع الخدام', worker ? worker.name : '');
  save(); go('home');
  toast('تفعّل وضع الخدام — الخروج غير بتسجيل الخروج لشاشة الدخول');
}
/* الخدام ما كيخرجش لوضع مول المحل/الأدمن أبداً (v97): الخروج الوحيد
   هو تسجيل الخروج من حساب الخدام لشاشة الدخول، ومن تما خدام آخر
   يقدر يدخل بحسابو، ولا مول المحل يدخل بحسابو هو. */
function signOutWorker() {
  Auth.signOut();
  closeSheet();
  showAuth();
  toast('تسجّل الخروج — دخّل بحسابك باش تكمل');
}
/* صفحة الخدامة بوحدها — ماشي مدمجة مع سجل التغييرات */
function viewWorkers(el) {
  el.innerHTML = `
    <div class="page-head"><div><div class="page-title">الخدامة</div>
      <div class="page-sub">زيد خدام بمعلوماتو، حدد صلاحياتو، وشوف نشاطو</div></div></div>
    <div class="card">
      <p class="muted small" style="line-height:1.8;margin-top:0">زيد خدام بمعلوماتو، وحدد شنو يقدر يشوف.</p>
      <div class="hint" style="margin-bottom:10px">${(() => { const max = planLimit('workers'); const n = (S.workers || []).length;
        return max === 0 ? 'خطتك دابا بلا خدامة — الاحترافية كتزيد خدام واحد، والأعمال حتى 4 خدامة.'
          : 'عندك ' + n + ' من ' + max + ' خدامة في خطتك' + (n > max ? ' — فوق الحد: اللي عندك باقيين، والزيادة واقفة حتى ترقّي ولا تنقص.' : '.'); })()}
        <br>بلايص الأجهزة: خطتك فيها ${planLimit('devices')} ${planLimit('devices') === 1 ? 'جهاز واحد' : 'أجهزة'} في المجموع بأي خلطة (هاتف ولا طابليت ولا حاسوب) — أجهزة مول المحل + أجهزة الخدامة ما يفوتوش الحد. إلا تعمّرو البلايص، الدخول من جهاز ثالث كيتحبس حتى يتحيّد الحساب من واحد من الأجهزة المشغولة وتتحرّر بلاصة للخدام ولا لمول المحل. دابا الحد كيتطبق على هاد الجهاز بوحدو، والعدّ الحقيقي على جوج هواتف ولا أكثر كيجي مع الاشتراك ملي يتفعّل السيرفر.</div>
      <div class="field"><label>اسم الخدام</label>
        <input class="input" id="workerName" placeholder="مثال: يوسف" autocomplete="off"></div>
      <div class="field"><label>رقم الهاتف</label>
        <input class="input num" id="workerPhone" type="tel" dir="ltr" style="text-align:left" placeholder="06XXXXXXXX" autocomplete="off"></div>
      <div class="field"><label>الإيميل</label>
        <input class="input" id="workerEmail" type="email" dir="ltr" style="text-align:left" placeholder="name@example.com" autocomplete="off"></div>
      <div class="field"><label>كلمة سر الخدام * (8 حروف على الأقل)</label>
        <input class="input" id="workerPass" type="password" autocomplete="new-password" placeholder="••••••••">
        <div class="hint">نتا مول المحل والأدمن ديال حانوتك: كتزيد الخدام وكتدير ليه كلمة السر هنا، وهو كيدخل بيها مع إيميلو ولا رقمو من شاشة الدخول في هاد الجهاز.</div></div>
      <button class="btn btn-primary btn-block" id="addWorkerBtn">${icon('plus')} زيد الخدام</button>
      <div style="margin-top:16px">
      ${(S.workers || []).length ? S.workers.map(w => `
        <div class="set-item" style="margin-bottom:14px">
          <div class="set-item-head"><span class="set-item-title" data-no-i18n>${esc(w.name)}</span>
            ${S.settings.workerMode && S.settings.activeWorkerId === w.id ? '<span class="badge green">وضع الخدام مفعّل</span>' : ''}
            ${w.passHash ? '<span class="badge green">كلمة السر مديورة</span>' : '<span class="badge amber">بلا كلمة سر</span>'}</div>
          <div class="set-item-sub" data-no-i18n>${esc([w.phone, w.email].filter(Boolean).join(' · ') || '—')}</div>
          ${WORKER_PERM_LABELS.map(([k,label]) => `
          <div class="kv" style="margin-top:8px"><span class="k">${label}</span>
            <span class="v">${k === 'sale'
              ? '<button class="btn btn-ghost" disabled style="padding:6px 14px">ديما مفتوح</button>'
              : `<button class="btn btn-ghost" data-worker-perm-for="${esc(w.id)}:${k}" style="padding:6px 14px">${w.perms[k] ? 'مفتوح للخدام' : 'مخفي على الخدام'}</button>`}</span></div>`).join('')}
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:12px">
            <button class="btn btn-primary" data-activate-worker="${esc(w.id)}">${icon('users')} فعّل وضع هاد الخدام</button>
            <button class="btn btn-ghost" data-worker-pass="${esc(w.id)}">${icon('lock')} ${w.passHash ? 'بدّل كلمة سر الخدام' : 'دير كلمة سر للخدام'}</button>
            <button class="btn btn-danger" data-del-worker="${esc(w.id)}">${icon('trash')} حيّد الخدام</button>
          </div>
        </div>`).join('')
        : '<div class="hint">ما عندك حتى خدام بعد — زيد أول خدام من هنا.</div>'}
      </div>
      ${S.settings.workerMode ? `<button class="btn btn-danger btn-block" id="workerModeBtn" style="margin-top:6px">${icon('logout')} تسجيل الخروج</button>` : ''}
      <div class="section-title" style="margin-top:18px">${icon('archive')} نشاط الخدامة</div>
      <p class="muted small" style="line-height:1.8;margin-top:0">شنو دار كل خدام: باع، رجّع، زاد ولا نقص السلعة… فلتر بالخدام وبالنوع.</p>
      <div class="chips">
        <button class="chip ${!UI.workerActId || UI.workerActId==='all' ? 'active' : ''}" data-wact-worker="all">كلشي</button>
        <button class="chip ${UI.workerActId==='owner' ? 'active' : ''}" data-wact-worker="owner">صاحب الحانوت</button>
        ${(S.workers || []).map(w => `<button class="chip ${UI.workerActId===w.id ? 'active' : ''}" data-wact-worker="${esc(w.id)}" data-no-i18n>${esc(w.name)}</button>`).join('')}
      </div>
      <div class="chips" style="margin-top:8px">
        ${[['all','الكل'],['sale','المبيعات'],['return','الإرجاع'],['stock','السلعة والمخزون'],['money','الفلوس'],['login','الدخول والخروج'],['other','أخرى']].map(([v,l]) =>
          `<button class="chip ${(!UI.workerActType || UI.workerActType==='all' ? v==='all' : UI.workerActType===v) ? 'active' : ''}" data-wact-type="${v}">${l}</button>`).join('')}
      </div>
      <div style="margin-top:12px">
      ${(() => { const acts = workerActivity().filter(a =>
          (!UI.workerActId || UI.workerActId==='all' || (UI.workerActId==='owner' ? !a.actorId : a.actorId===UI.workerActId)) &&
          (!UI.workerActType || UI.workerActType==='all' || a.cat===UI.workerActType)).slice(0, 60);
        return acts.length ? acts.map(a => `<div class="kv" style="align-items:flex-start">
          <span class="k"><b>${esc(a.label)}</b>${a.detail ? ' — <span data-no-i18n>' + esc(a.detail) + '</span>' : ''}
            <div class="tiny"><span data-no-i18n>${esc(a.actorName)}</span> · ${relDay(a.at)} · ${fmtTime(a.at)}</div></span>
          <span class="v">${a.amount !== null ? money(a.amount) : ''}</span></div>`).join('')
          : '<div class="hint">ما كاين حتى نشاط بهاد الفلترة بعد.</div>'; })()}
      </div>
      <p class="muted small" style="line-height:1.8;margin-bottom:0">الخدام كيدخل من شاشة الدخول بإيميلو ولا رقمو وكلمة السر اللي درتي ليه، وكيخدم غير بصلاحياتو والمبيعات كتسجل بسميتو، وما يقدرش يخرج لوضع مول المحل — الخروج الوحيد هو تسجيل الخروج. الدخول من تيليفونو هو على نفس الحانوت غادي يتفعّل مع Supabase؛ دابا الدخول محلي في هاد الجهاز. ومول المحل يقدر يدخل بحسابو في تيليفون آخر إلا بغا، ما دام مجموع الهواتف في حد الخطة.</p>
    </div>

  `;
  $('#addWorkerBtn',el).onclick = async () => {
    if (S.settings.workerMode) return toast('غير مول المحل يقدر يزيد خدام', 'error');
    if (!canAddWorker().ok) return workerLimitDialog();
    const name = $('#workerName',el).value.trim();
    const phone = $('#workerPhone',el).value.trim();
    const email = $('#workerEmail',el).value.trim().toLowerCase();
    if (!name) return toast('دخّل اسم الخدام', 'error');
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return toast('الإيميل ما صحيحش', 'error');
    if (phone && !/^[+0-9][0-9\s-]{7,}$/.test(phone)) return toast('رقم الهاتف ما صحيحش', 'error');
    const pass = $('#workerPass',el).value;
    if (!email && !phone) return toast('دخّل إيميل الخدام ولا رقمو باش يدخل بيه', 'error');
    if (pass.length < 8) return toast('كلمة سر الخدام خاصها 8 حروف على الأقل', 'error');
    if ((S.workers || []).some(w => (email && w.email === email) || (phone && w.phone === phone)))
      return toast('هاد الإيميل ولا الرقم ديجا عند خدام آخر', 'error');
    S.workers = S.workers || [];
    const passSalt = randomSalt();
    S.workers.push({id: uid(), name, phone, email,
      passSalt, passHash: await hashPin(pass, passSalt), passFails: 0, passLockedUntil: 0,
      perms: {...WORKER_PERM_DEFAULTS},
      createdAt: Date.now(), updatedAt: Date.now()});
    appendAudit('زيادة خدام', name);
    save(); render(); toast('تزاد الخدام');
  };
  $$('[data-worker-perm-for]',el).forEach(b => b.onclick = () => {
    if (S.settings.workerMode) return toast('غير مول المحل يقدر يبدّل صلاحيات الخدامة', 'error');
    const [wid, k] = b.dataset.workerPermFor.split(':');
    const w = (S.workers || []).find(x => x.id === wid);
    if (!w) return;
    w.perms[k] = !w.perms[k]; w.updatedAt = Date.now();
    if (S.settings.workerMode && S.settings.activeWorkerId === wid)
      S.settings.workerPerms[k] = w.perms[k];
    save(); render();
  });
  $$('[data-activate-worker]',el).forEach(b => b.onclick = () => {
    if (S.settings.workerMode) return toast('الخدام ما يقدرش يبدّل الحساب من هنا — سجّل الخروج ودخّل بحساب آخر', 'error');
    const w = (S.workers || []).find(x => x.id === b.dataset.activateWorker);
    if (w) enterWorkerMode(w);
  });
  $$('[data-worker-pass]',el).forEach(b => b.onclick = () => {
    if (S.settings.workerMode) return toast('غير مول المحل يقدر يبدّل كلمة سر الخدام', 'error');
    const w = (S.workers || []).find(x => x.id === b.dataset.workerPass);
    if (!w) return;
    openSheet('كلمة سر الخدام', `
      <p class="muted small" style="line-height:1.8;margin-top:0">دير كلمة سر جديدة لـ <b data-no-i18n>${esc(w.name)}</b> — غادي يدخل بيها مع إيميلو ولا رقمو. كتتخزن مشفّرة وما كتبان حتى لشي حد.</p>
      <div class="field"><label>كلمة السر الجديدة * (8 حروف على الأقل)</label>
        <input class="input" id="workerNewPass" type="password" autocomplete="new-password" placeholder="••••••••"></div>
      <div class="tiny" id="workerPassErr" style="color:var(--red);min-height:1.4em;margin-bottom:8px"></div>
      <button class="btn btn-primary btn-block" id="workerPassGo">${icon('lock')} حفظ كلمة السر</button>`, (root) => {
      $('#workerPassGo', root).onclick = async () => {
        const pass = $('#workerNewPass', root).value;
        if (pass.length < 8) { $('#workerPassErr', root).textContent = 'كلمة السر خاصها 8 حروف على الأقل'; return; }
        w.passSalt = randomSalt(); w.passHash = await hashPin(pass, w.passSalt);
        w.passFails = 0; w.passLockedUntil = 0; w.updatedAt = Date.now();
        appendAudit('تبديل كلمة سر خدام', w.name);
        save(); closeSheet(); render(); toast('تبدلات كلمة سر الخدام');
      };
    });
  });
  $$('[data-del-worker]',el).forEach(b => b.onclick = async () => {
    if (S.settings.workerMode) return toast('غير مول المحل يقدر يحيّد خدام', 'error');
    const w = (S.workers || []).find(x => x.id === b.dataset.delWorker);
    if (!w) return;
    const ok = await confirmDialog({title:'حيّد الخدام؟', danger:true, confirmText:'أييه، حيّدو',
      body:'غادي يتحيّد <b data-no-i18n>' + esc(w.name) + '</b> من لائحة الخدامة. المبيعات اللي دار غادي تبقى مسجلة بسميتو.'});
    if (!ok) return;
    S.workers = S.workers.filter(x => x.id !== w.id);
    if (S.settings.activeWorkerId === w.id) { S.settings.activeWorkerId = null; S.settings.workerMode = false; S.settings.authSession = null; }
    appendAudit('حذف خدام', w.name);
    save(); render(); toast('تحيّد الخدام');
  });
  $$('[data-wact-worker]',el).forEach(b => b.onclick = () => { UI.workerActId = b.dataset.wactWorker; render(); });
  $$('[data-wact-type]',el).forEach(b => b.onclick = () => { UI.workerActType = b.dataset.wactType; render(); });
  const wmBtn = $('#workerModeBtn',el);
  if (wmBtn) wmBtn.onclick = () => signOutWorker();
}
/* سجل التغييرات: صفحة مستقلة من «المزيد» — كيشمل تغييرات صاحب
   الحانوت والخدامة بجوج (workerActivity كيجمع السجلات الحقيقية
   وسجل التغييرات، وكل مدخل بسمية اللي دارو) */
function viewChangelog(el) {
  const acts = workerActivity().filter(a =>
    !UI.logActorId || UI.logActorId === 'all' ||
    (UI.logActorId === 'owner' ? !a.actorId : a.actorId === UI.logActorId)).slice(0, 100);
  el.innerHTML = `
    <div class="page-head"><div><div class="page-title">سجل التغييرات</div>
      <div class="page-sub">تغييرات صاحب الحانوت والخدامة بجوج، من الجديد للقديم</div></div></div>
    <div class="tiny muted" style="margin-bottom:8px">معرف الحانوت: <span class="num" data-no-i18n>${esc(S.meta.shopId || '')}</span></div>
    ${verifyAuditChain() ? `<div class="info-box">${icon('shield')}<span>سلسلة السجل سليمة — حتى سطر ما تمسح ولا تبدّل.</span></div>`
      : `<div class="warn-box">${icon('alert')}<span>سلسلة السجل مقطوعة ولا مرجوعة — كاين سطر تمسح ولا تبدّل. التجربة كتعتبر سالات حتى يتفعّل كود.</span></div>`}
    <div class="chips">
      <button class="chip ${!UI.logActorId || UI.logActorId==='all' ? 'active' : ''}" data-log-actor="all">كلشي</button>
      <button class="chip ${UI.logActorId==='owner' ? 'active' : ''}" data-log-actor="owner">صاحب الحانوت</button>
      ${(S.workers || []).map(w => `<button class="chip ${UI.logActorId===w.id ? 'active' : ''}" data-log-actor="${esc(w.id)}" data-no-i18n>${esc(w.name)}</button>`).join('')}
    </div>
    <div class="card" style="margin-top:12px">
      ${acts.length ? acts.map(a => `<div class="kv" style="align-items:flex-start">
        <span class="k"><b>${esc(a.label)}</b>${a.detail ? ' — <span data-no-i18n>' + esc(a.detail) + '</span>' : ''}
          <div class="tiny"><span data-no-i18n>${esc(a.actorName)}</span> · <span class="num" dir="ltr">${fmtDateISO(a.at)}</span> · ${fmtTime(a.at)}</div></span>
        <span class="v">${a.amount !== null ? money(a.amount) : ''}</span></div>`).join('')
        : '<div class="hint">ما كاين حتى تغيير مسجل بعد.</div>'}
    </div>`;
  $$('[data-log-actor]', el).forEach(b => b.onclick = () => { UI.logActorId = b.dataset.logActor; render(); });
}
function viewSettings(el) {
  const plan = PLANS.find(p=>p.id===effectivePlanId()) || PLANS[0];
  el.innerHTML = `
    <div class="page-head"><div><div class="page-title">الإعدادات والأمان</div>
      <div class="page-sub">معلوماتك تبقى عندك — هنا كتحكم فيها</div></div></div>

    <div class="section-title">${icon('store')} الحانوت</div>
    <div class="card">
      <div class="field"><label>اسم الحانوت</label><input class="input" id="setShop" value="${esc(S.settings.shopName)}"></div>
      <div class="field"><label>اسمك (كيبان كبائع في الوصولات)</label>
        <input class="input" id="setOwner" value="${esc(S.settings.ownerName)}" placeholder="مثال: الحاج محمد"></div>
      <div class="field"><label>شنو كتبيع؟</label>
        ${shopTypeTrigger('setShopType', S.settings.shopType)}
</div>
      <div class="field"><label>أصنافك</label>
        <div class="suggest-chips" id="setCatChips" style="margin-top:0">${shopCategories().length
          ? shopCategories().map(c=>`<span class="cat-chip-wrap"><span class="suggest-chip" data-no-i18n>${esc(c)}</span><button type="button" class="cat-chip-del" data-del-set-cat="${esc(c)}" aria-label="مسح ${esc(c)}">${icon('x')}</button></span>`).join('')
          : `<div class="hint" style="margin:0">ما عندك حتى صنف بعد — كتب صنفك هنا ولا اختار من الاقتراحات.</div>`}</div>
        <div style="display:flex;gap:8px;margin-top:10px">
          <input class="input" id="setCatNew" placeholder="ولا كتب صنفك هنا" style="flex:1">
          <button type="button" class="btn btn-ghost btn-sm" id="setCatAdd">${icon('plus')} زيد</button>
        </div></div>
      <button class="btn btn-primary btn-block" id="saveSettings">${icon('check')} حفظ</button>
    </div>


    <div class="section-title">${icon('users')} الخدامة</div>
    <div class="menu-list">
      <button class="menu-item" data-go="workers"><span class="mic">${icon('users')}</span>
        <span>الخدامة<div class="tiny">زيد خدام، صلاحياتهم ونشاطهم — في صفحة بوحدها</div></span>
        <span class="chev">${icon('chev')}</span></button>
      <button class="menu-item" data-go="changelog"><span class="mic">${icon('shield')}</span>
        <span>سجل التغييرات<div class="tiny">تغييرات صاحب الحانوت والخدامة بجوج — في صفحة بوحدها</div></span>
        <span class="chev">${icon('chev')}</span></button>
    </div>

    <div class="section-title">${icon('user')} الحساب ديالك</div>
    <div class="card">
      <div class="field"><label>الإيميل</label>
        <input class="input" id="setEmail" type="email" dir="ltr" style="text-align:left" placeholder="name@example.com" value="${esc(S.settings.accountEmail||'')}"></div>
      <div class="field"><label>رقم الهاتف</label>
        <input class="input num" id="setPhone" type="tel" dir="ltr" style="text-align:left" placeholder="06XXXXXXXX" value="${esc(S.settings.accountPhone||'')}"></div>
      <button class="btn btn-primary btn-block" id="saveAccount">${icon('check')} حفظ الإيميل والرقم</button>
      <div class="kv" style="margin-top:14px"><span class="k">كلمة سر الحساب</span>
        <span class="v">${S.settings.accountPassHash
          ? '<span class="badge green">مديورة</span>' : '<span class="badge amber">ما مديوراش</span>'}</span></div>
      <button class="btn btn-ghost btn-block" id="changePass">${icon('lock')} ${S.settings.accountPassHash?'بدّل كلمة السر':'دير كلمة سر للحساب'}</button>
      <div class="set-item" style="margin-top:14px">
        <div class="set-item-head"><span class="set-item-title">كود الاسترجاع</span>
          ${S.settings.recoveryHash ? '<span class="badge green">مديور</span>' : '<span class="badge amber">ما مديوراش</span>'}</div>
        <div class="set-item-sub">كيرجعك لحسابك إلا نسيتي كلمة السر</div>
        <details class="set-more"><summary>شنو كيوقع؟</summary>
          <div class="set-more-body">هاد المعلومات ديال حسابك نتا، وكتبقى محفوظة غير في هاد الجهاز دابا. ملي تتفعّل المزامنة بين الهواتف في الخطط الجاية، غادي تولي هي باش تدخل لحسابك من أي تلفون. كلمة السر وكود الاسترجاع كيتخزنو مشفّرين وما كيبانو حتى لشي حد. إلا نسيتي كلمة السر، الكود هو اللي غادي يرجعك لحسابك في هاد الجهاز — ما كاينش تبديل بالإيميل دابا حيت الحساب محلي. الكود كيبان مرة وحدة ملي كيتولّد، فخليه مكتوب برا التلفون.</div></details>
      </div>
      <button class="btn btn-ghost btn-block" id="recoveryCodeBtn" ${S.settings.accountPassHash?'':'disabled'}>${icon('shield')} ${S.settings.recoveryHash?'بدّل كود الاسترجاع':'دير كود استرجاع'}</button>
      ${S.settings.accountPassHash ? '' : '<p class="muted small" style="line-height:1.8;margin-bottom:0">دير كلمة سر للحساب أولاً، عاد تقدر دير كود الاسترجاع.</p>'}
    </div>

    <div class="section-title">${icon('shield')} الخصوصية والأمان</div>
    <div class="card">
      ${S.settings.securityResetNeeded ? `<div class="warn-box" style="margin:0 0 14px">${icon('alert')}<span>رجعنا معلوماتك من نسخة احتياطية وما لقيناش الـPIN والحساب ديالك — عاود حط رمز PIN هنا باش يبقى الحانوت مقفل في هاد الجهاز.</span></div>` : ''}
      <div class="set-item">
        <div class="set-item-head"><span class="set-item-title">قفل التطبيق بـ PIN</span>
          ${S.settings.pinHash ? '<span class="badge green">مفعّل</span>' : '<span class="badge grey">مطفي</span>'}</div>
        <div class="set-item-sub">4 أرقام، كيتقفل بوحدو من بعد 5 دقايق</div>
        <details class="set-more"><summary>شنو كيوقع؟</summary>
          <div class="set-more-body">إلا فعّلتي القفل، التطبيق غادي يطلب رمز من 4 أرقام كل مرة يتحل، وغادي يتقفل بوحدو بعد 5 دقائق بلا استعمال ولا ملي كتخرج منو. المحاولات الغلط المتكررة كتوقف الدخول مؤقتاً. الرمز كيتخزن مشفّر وما كيبان حتى لشي حد.<br><br>المنتوجات، الزبناء، أرقام الهواتف والفلوس — كلشي كيتخزن غير في هاد الجهاز (IndexedDB). ما كاين حتى خادم كيوصلو والو. إلا بغيتي المزامنة بين الهواتف من بعد، غادي تكون اختيارية ومشفّرة.<br><br>باش تكون الصورة واضحة: رمز PIN كيقفل غير واجهة التطبيق، والمعلومات المحفوظة في هاد الجهاز ما مشفّراش. اللي وصل للتلفون ولا لملف المتصفح ديالك يقدر يقراها. خلي تلفونك مقفل ديما برمز ولا بصمة، ودير نسخة احتياطية مشفّرة بكلمة سر وخليها برا التلفون — هي النسخة المحمية بالصح.</div></details>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
        <button class="btn btn-ghost" id="setPin">${icon('lock')} ${S.settings.pinHash?'بدّل الرمز':'فعّل القفل'}</button>
        <button class="btn btn-danger" id="removePin" ${S.settings.pinHash?'':'disabled'}>${icon('x')} حيّد القفل</button>
      </div>
    </div>


    <div class="section-title">${icon('download')} النسخ الاحتياطي</div>
    <div class="card">
      <div class="set-item">
        <div class="set-item-head"><span class="set-item-title">آخر نسخة احتياطية</span>
          ${S.settings.lastBackupAt
            ? `<span class="badge green">${esc(relDay(S.settings.lastBackupAt))} · ${esc(fmtTime(S.settings.lastBackupAt))}</span>`
            : '<span class="badge amber">حتى وحدة</span>'}</div>
        <div class="set-item-sub">نسخة مشفّرة، كترجع بيها فأي جهاز</div>
        <details class="set-more"><summary>شنو كيوقع؟</summary>
          <div class="set-more-body">نزّل نسخة <b>مشفّرة بكلمة سر</b> من كل معلوماتك في ملف واحد، وخليه عندك في بلاصة آمنة برا التلفون (واتساب عندك، إيميل، ولا حاسوب). إلا بدّلتي التلفون ولا ضاع، رجّعها بنفس كلمة السر — هي اللي غادي ترجع ليك معلومات الزبناء والكريدي. بلا كلمة السر حتى واحد ما يقدر يقرا الملف.</div></details>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
        <button class="btn btn-primary" id="exportBtn">${icon('download')} نزّل نسخة</button>
        <label class="btn btn-ghost" for="importFile">${icon('upload')} رجّع نسخة</label>
        <input type="file" id="importFile" accept="application/json,.json" hidden>
      </div>
      <div class="set-item" style="margin-top:16px">
        <div class="set-item-head"><span class="set-item-title">نسخ نهارية محلية</span>
          <span class="badge grey">7 أيام</span></div>
        <div class="set-item-sub">نسخة كل نهار — آخر 7 أيام</div>
        <details class="set-more"><summary>شنو كيوقع؟</summary>
          <div class="set-more-body">التطبيق كيدير نسخة محلية كل نهار في هاد الجهاز، وتقدر ترجع لأي وحدة فيهم. هادي كتحميك من غلط ولا تلف في البيانات، ولكن ما كتعوضش الملف المشفّر إلا ضاع التيليفون.</div></details>
      </div>
      <div id="dailySnapshots"><p class="muted small">كنقلّبو على النسخ النهارية…</p></div>
    </div>

    <div class="section-title">${icon('crown')} الاشتراك</div>
    <div class="menu-list">
      <button class="menu-item" data-go="plans"><span class="mic">${icon('crown')}</span>
        <span>${t('خطة')} ${esc(t(plan.name))} — <bdi class="money-unit"><span class="num">${plan.price}</span> درهم/شهر</bdi>
        <div class="tiny">شوف الخطط وبدّل في أي وقت</div></span>
        <span class="chev">${icon('chev')}</span></button>
    </div>

    <div class="section-title">${icon('download')} تصدير Excel (CSV)</div>
    <div class="card">
      <p class="muted small" style="line-height:1.8;margin-top:0">جداول Excel: المنتوجات، الزبناء، المبيعات، الموردين.</p>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
        <button class="btn btn-ghost" data-csv="products">${icon('box')} المنتوجات</button>
        <button class="btn btn-ghost" data-csv="customers">${icon('users')} الزبناء</button>
        <button class="btn btn-ghost" data-csv="sales">${icon('receipt')} المبيعات</button>
        <button class="btn btn-ghost" data-csv="suppliers">${icon('truck')} الموردين</button>
      </div>
    </div>

    <div class="section-title">${icon('logout')} الدخول للحساب</div>
    <div class="card">
      <div class="kv"><span class="k">الحالة دابا</span><span class="v">${authSessionLabel()}</span></div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:12px">
        <button class="btn btn-ghost" id="reopenSetup">${icon('store')} إعداد الحانوت</button>
        <button class="btn btn-danger" id="signOut">${icon('logout')} تسجيل الخروج</button>
      </div>
      <p class="muted small" style="line-height:1.8;margin-bottom:0">الخروج ما كيمسح والو — معلوماتك كتبقى في هاد الجهاز.</p>
    </div>

    <div class="section-title">${icon('trash')} البيانات التجريبية</div>
    <div class="card">
      <p class="muted small" style="line-height:1.8;margin-top:0">مسح المنتوجات والزبناء التجريبيين والبداية من الصفر.</p>
      <button class="btn btn-danger btn-block" id="clearDemo">${icon('trash')} مسح كلشي والبداية من الصفر</button>
      <div style="height:10px"></div>
      <button class="btn btn-ghost btn-block" id="toggleProfit">${icon(S.settings.hideProfit?'eye':'eyeOff')} ${S.settings.hideProfit?'إظهار الربح وثمن الشراء':'إخفاء الربح وثمن الشراء على البائع'}</button>
      <p class="muted small" style="line-height:1.8">ملي الربح مخفي ما كيبان حتى في بلاصة، والإظهار كيطلب رمز PIN إلا كان مفعّل.</p>
    </div>

    <div class="section-title">${icon('alert')} حذف الحساب والبيانات</div>
    <div class="card">
      <p class="muted small" style="line-height:1.8;margin-top:0">حسابك ومعلوماتك محفوظين غير في هاد الجهاز دابا، فالحذف هنا كيمسحهم نهائياً من الجهاز: الحساب، المنتوجات، الزبناء، المبيعات، الإعدادات والكاش. ما كاين حتى نسخة عندنا في سيرفر. دير نسخة احتياطية مشفّرة قبل إلا بغيتي ترجع من بعد.</p>
      <button class="btn btn-danger btn-block" id="fullReset">${icon('trash')} حذف الحساب والبيانات — مسح نهائي</button>
      <p class="muted small" style="line-height:1.8">ما كنصيفطوش إيميلات تسويقية. إلا بدينا نصيفطو إيميلات من بعد، كل إيميل غادي يكون فيه رابط إلغاء الاشتراك، وتقدر تلغي في أي وقت بواتساب.</p>
      <p class="tiny" style="line-height:1.9"><a href="${LEGAL_BASE}privacy.html" target="_blank" rel="noopener">سياسة الخصوصية</a> · <a href="${LEGAL_BASE}terms.html" target="_blank" rel="noopener">شروط الاستخدام</a> · <a href="${LEGAL_BASE}cookies.html" target="_blank" rel="noopener">الكوكيز والتخزين المحلي</a> · <a href="${LEGAL_BASE}delete-account.html" target="_blank" rel="noopener">حذف الحساب والبيانات</a></p>
    </div>

    <div class="card" style="margin-top:16px;text-align:center">
      <img src="icons/icon-192.png" alt="حانوتي" style="width:64px;height:64px;border-radius:18px">
      <div style="font-weight:900;font-size:1.15rem;margin-top:8px">حانوتي</div>
      <div class="tiny">حانوتك في جيبك · النسخة 1.2 · كيخدم بلا أنترنت
        <br>رقم هاد الجهاز: <span class="num">${esc(S.meta.deviceId.slice(0,14))}…</span></div>
    </div>`;
  bindGo(el);
  (async () => {
    const box = $('#dailySnapshots', el);
    if (!box) return;
    await ensureDailySnapshot();
    const list = await DB.get(DAILY_SNAPSHOTS_KEY);
    const pre = await DB.get('pre-restore-state');
    const entries = [];
    if (pre?.state) entries.push({day: 'pre-restore', at: pre.at, label: 'قبل آخر رجوع'});
    if (Array.isArray(list)) entries.push(...list);
    if (!entries.length) {
      box.innerHTML = '<p class="muted small">ما كاينة حتى نسخة نهارية بعد — أول وحدة غادي تدار اليوم.</p>';
      return;
    }
    box.innerHTML = entries.map(snap => `
      <div class="kv"><span class="k">${snap.label ? esc(t(snap.label)) : relDay(snap.at)} · <span class="num">${esc(fmtDateShort(snap.at))}</span></span>
        <span class="v"><button class="btn btn-ghost" data-restore-snap="${esc(snap.day)}" style="padding:6px 14px">${icon('undo')} رجوع</button></span></div>`).join('')
      + '<p class="muted small" style="line-height:1.8">الرجوع ما كيبدّلش رمز PIN ولا حسابك الحاليين.</p>';
    $$('[data-restore-snap]', box).forEach(b => b.onclick = async () => {
      const snap = entries.find(x => x.day === b.dataset.restoreSnap);
      const ok = await confirmDialog({title:'الرجوع لنسخة محفوظة؟', danger:true, confirmText:'أييه، رجّع هاد النسخة',
        body:`معلوماتك غادي ترجع كيف كانت <b>${esc(snap.label || relDay(snap.at))}</b>، وأي حاجة تدارت من بعد غادي تمشي. الحالة الحالية غادي تتحفظ قبل الرجوع، ورمز PIN وحسابك الحاليين غادي يبقاو كيفما هما.`});
      if (ok) await restoreDailySnapshot(b.dataset.restoreSnap);
    });
  })();
  bindShopTypeTrigger(el, 'setShopType');
  $$('[data-del-set-cat]', el).forEach(b => b.onclick = () => { removeShopCategory(b.dataset.delSetCat); save(); render(); });
  $('#setCatAdd', el).onclick = () => { const v = $('#setCatNew', el).value.trim();
    if (!v) return; addShopCategory(v); save(); render(); };
  $('#saveSettings',el).onclick = () => {
    S.settings.shopName = $('#setShop',el).value.trim() || 'حانوتي';
    S.settings.ownerName = $('#setOwner',el).value.trim();
    S.settings.shopType = shopTypeById($('#setShopType',el).dataset.value).id;
    save(); render(); toast('تحفظات الإعدادات');
  };

  $('#saveAccount',el).onclick = () => {
    const email = $('#setEmail',el).value.trim();
    const phone = $('#setPhone',el).value.trim();
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return toast('الإيميل ما صحيحش', 'error');
    if (phone && !/^[+0-9][0-9\s-]{7,}$/.test(phone)) return toast('رقم الهاتف ما صحيحش', 'error');
    S.settings.accountEmail = email; S.settings.accountPhone = phone;
    save(); render(); toast('تحفظ الإيميل والرقم');
  };
  $('#changePass',el).onclick = () => openAccountPassword();
  $('#recoveryCodeBtn',el).onclick = () => openRecoveryCode();
  $('#setPin',el).onclick = () => openPinSetup();
  $('#removePin',el).onclick = () => openPinRemove();
  $$('[data-csv]',el).forEach(b => b.onclick = () => planFeature('csv') ? exportCsv(b.dataset.csv) : planFeatureDialog('تصدير Excel (CSV)'));
  $('#reopenSetup',el).onclick = () => openOnboarding();
  $('#signOut',el).onclick = async () => {
    const ok = await confirmDialog({title:'تسجيل الخروج؟', confirmText:'أييه، خرج',
      body:'غادي ترجع لشاشة الدخول. المنتوجات والزبناء والفلوس غادي يبقاو محفوظين في هاد الجهاز.'});
    if (!ok) return;
    Auth.signOut(); showAuth();
  };
  $('#toggleProfit',el).onclick = () => toggleHideProfit();
  $('#fullReset',el).onclick = () => fullDeviceReset();
  $('#exportBtn',el).onclick = exportBackup;
  $('#importFile',el).onchange = (e) => importBackup(e.target.files[0]);
  $('#clearDemo',el).onclick = async () => {
    const ok = await confirmDialog({title:'مسح كلشي؟', danger:true, confirmText:'أييه، مسح كلشي',
      body:'غادي يتمسحو المنتوجات، الزبناء، المبيعات وكل السجلات من هاد الجهاز. إلا ما عندكش نسخة احتياطية، ما غاديش تقدر ترجعهم.'});
    if (!ok) return;
    const keep = {shopName:S.settings.shopName, shopType:S.settings.shopType, ownerName:S.settings.ownerName, accountEmail:S.settings.accountEmail, accountPhone:S.settings.accountPhone, accountPassHash:S.settings.accountPassHash, accountPassSalt:S.settings.accountPassSalt,
      recoveryHash:S.settings.recoveryHash, recoverySalt:S.settings.recoverySalt, recoveryFails:S.settings.recoveryFails, recoveryLockedUntil:S.settings.recoveryLockedUntil, recoveryAckPending:S.settings.recoveryAckPending,
      pinHash:S.settings.pinHash, pinSalt:S.settings.pinSalt, pinFails:S.settings.pinFails, pinLockedUntil:S.settings.pinLockedUntil, authSession:S.settings.authSession, plan:S.meta.plan, activation:S.meta.activation, trialStartedAt:S.meta.trialStartedAt};
    S = blankState();
    Object.assign(S.settings, keep); S.meta.plan = keep.plan; S.meta.activation = keep.activation; S.meta.trialStartedAt = keep.trialStartedAt || null; delete S.settings.plan; delete S.settings.activation; delete S.settings.trialStartedAt; S.meta.seeded = true; S.meta.onboarded = true;
    UI.cart = []; save(); go('home'); toast('تمسح كلشي — مرحبا بيك في حانوتك الجديد');
  };
}

/* عرض كود الاسترجاع: كيبان مرة وحدة بنص يقدر يتحدد ويتنسخ،
   والدخول/الإغلاق كيطلب تأكيد بلي تحفظ برا التلفون */
function recoveryCodeHtml(code) {
  return `
    <div class="recovery-code" dir="ltr">${esc(code)}</div>
    <button class="btn btn-ghost btn-block recovery-copy" type="button">${icon('share')} نسخ الكود</button>
    <div class="warn-box" style="margin-top:14px">${icon('alert')}<span>هاد الكود كيبان <b>غير دابا مرة وحدة</b> وما غاديش يتعاود يبان. كتبو في ورقة ولا صوّرو وخليه <b>برا التلفون</b> في بلاصة آمنة — إلا نسيتي كلمة السر، هو بوحدو اللي غادي يرجعك لحسابك. ما تشاركوش مع حتى واحد: اللي عندو الكود يقدر يبدّل كلمة السر ديالك.</span></div>
    <label class="recovery-ack"><input type="checkbox" class="recovery-ack-check"><span>حفظت الكود في بلاصة آمنة برا التلفون</span></label>`;
}
function bindRecoveryCode(root, code, ackBtn, onAck) {
  const copyBtn = $('.recovery-copy', root);
  if (copyBtn) copyBtn.onclick = async () => {
    try { await navigator.clipboard.writeText(code); toast('تنسخ الكود — خليه في بلاصة آمنة برا التلفون'); }
    catch { toast('ما قدرناش ننسخوه — بقى ضاغط على الكود ونسخو بيدك', 'error'); }
  };
  if (ackBtn) {
    const check = $('.recovery-ack-check', root);
    ackBtn.disabled = true;
    if (check) check.onchange = () => { ackBtn.disabled = !check.checked; };
    ackBtn.onclick = onAck;
  }
}
function showRecoveryCodeSheet(code, title = 'كود الاسترجاع ديالك', intro = '') {
  openSheet(title, `
    ${intro ? `<p class="muted small" style="line-height:1.8;margin-top:0">${intro}</p>` : ''}
    ${recoveryCodeHtml(code)}
    <button class="btn btn-primary btn-block" id="recoveryDone" style="margin-top:14px">${icon('check')} ساليت — حفظت الكود</button>
  `, (root) => {
    bindRecoveryCode(root, code, $('#recoveryDone', root), () => { confirmRecoverySaved(); closeSheet(true); render(); });
  }, {locked: true});
}
/* إنشاء/تبديل الكود من الإعدادات كيطلب كلمة سر الحساب الحالية:
   اللي شد التلفون مفتوح ما يقدرش يولّد كود جديد بلا ما يعرفها */
async function openRecoveryCode() {
  if (!S.settings.accountPassHash)
    return toast('دير كلمة سر للحساب أولاً، عاد دير كود الاسترجاع', 'error');
  const has = !!S.settings.recoveryHash;
  if (has) {
    const ok = await confirmDialog({title: 'تبديل كود الاسترجاع؟', confirmText: 'أييه، بدّل الكود',
      body: 'ملي يتولّد الكود الجديد، <b>الكود القديم غادي يوقف نيشان</b> وما غاديش يبقى صالح. الكود الجديد غادي يبان مرة وحدة — خاصك تحفظو برا التلفون.'});
    if (!ok) return;
  }
  openSheet(has ? 'تبديل كود الاسترجاع' : 'كود الاسترجاع', `
    <p class="muted small" style="line-height:1.8;margin-top:0">باش نتأكدو بلي نتا هو صاحب الحساب، دخّل كلمة سر الحساب الحالية. من بعد غادي يبان ليك ${has ? 'الكود الجديد' : 'الكود'} مرة وحدة.</p>
    <div class="field"><label>كلمة سر الحساب الحالية *</label>
      <input class="input" id="recoveryCurPass" type="password" autocomplete="current-password"></div>
    <button class="btn btn-primary btn-block" id="recoveryGo">${icon('shield')} ${has ? 'ولّد كود جديد' : 'ولّد الكود'}</button>
  `, (root) => {
    $('#recoveryGo', root).onclick = async () => {
      const cur = $('#recoveryCurPass', root).value;
      if ((await hashPin(cur, S.settings.accountPassSalt)) !== S.settings.accountPassHash)
        return toast('كلمة السر الحالية غلط', 'error');
      const code = await issueRecoveryCode();
      showRecoveryCodeSheet(code, has ? 'الكود الجديد ديالك' : 'كود الاسترجاع ديالك',
        has ? 'الكود القديم وقف. هادا هو الكود الجديد:' : 'هادا هو الكود اللي غادي يرجعك لحسابك إلا نسيتي كلمة السر:');
    };
  });
}
function openAccountPassword() {
  const has = !!S.settings.accountPassHash;
  openSheet(has ? 'تبديل كلمة سر الحساب' : 'كلمة سر الحساب', `
    ${has ? `<div class="field"><label>كلمة السر الحالية *</label>
      <input class="input" id="passCur" type="password" autocomplete="current-password"></div>` : ''}
    <div class="field"><label>كلمة السر الجديدة * (8 حروف على الأقل)</label>
      <input class="input" id="passNew" type="password" autocomplete="new-password"></div>
    <div class="field"><label>عاود كلمة السر الجديدة *</label>
      <input class="input" id="passNew2" type="password" autocomplete="new-password"></div>
    <div class="warn-box">${icon('alert')}<span>خلّي كلمة السر في بالك ولا كتبها في بلاصة آمنة. إلا نسيتيها، كود الاسترجاع هو اللي غادي يرجعك لحسابك — كيبان مرة وحدة ملي كتدير كلمة السر أول مرة، وتقدر تولّدو ولا تبدلو من الإعدادات.</span></div>
    <button class="btn btn-primary btn-block" id="savePass">${icon('lock')} ${has?'بدّل كلمة السر':'حفظ كلمة السر'}</button>
  `, (root) => {
    $('#savePass',root).onclick = async () => {
      if (has) {
        const cur = $('#passCur',root).value;
        if ((await hashPin(cur, S.settings.accountPassSalt)) !== S.settings.accountPassHash)
          return toast('كلمة السر الحالية غلط', 'error');
      }
      const n1 = $('#passNew',root).value, n2 = $('#passNew2',root).value;
      if (n1.length < 8) return toast('كلمة السر خاصها 8 حروف على الأقل', 'error');
      if (n1 !== n2) return toast('كلمتي السر ما متطابقينش', 'error');
      S.settings.accountPassSalt = randomSalt();
      S.settings.accountPassHash = await hashPin(n1, S.settings.accountPassSalt);
      /* أول كلمة سر من الإعدادات = أول حساب: الكود كيتولّد وكيبان دابا */
      const firstCode = (!has && !S.settings.recoveryHash) ? await issueRecoveryCode() : null;
      save();
      if (firstCode) {
        toast('تحفظات كلمة سر الحساب');
        showRecoveryCodeSheet(firstCode, 'كود الاسترجاع ديالك',
          'تحفظات كلمة السر. وهادا كود الاسترجاع ديالك — بيه ترجع لحسابك إلا نسيتي كلمة السر:');
      } else { closeSheet(); render(); toast(has ? 'تبدلات كلمة السر' : 'تحفظات كلمة سر الحساب'); }
    };
  });
}
/* تبديل الرمز ولا تحييدو كيطلب الرمز الحالي أولاً:
   اللي شد التلفون مفتوح ما يقدرش يحيّد القفل ولا يبدلو بلا ما يعرف الرمز */
async function changePin(currentPin, newPin) {
  if (S.settings.pinHash && !(await verifyPin(currentPin)))
    return {error: pinLockMessage() || 'الرمز الحالي غلط'};
  if (!/^\d{4}$/.test(newPin || '')) return {error: 'الرمز خاصو يكون 4 أرقام'};
  S.settings.pinSalt = randomSalt();
  S.settings.pinHash = await hashPin(newPin, S.settings.pinSalt);
  S.settings.securityResetNeeded = false;
  S.settings.pinFails = 0; S.settings.pinLockedUntil = 0;
  save();
  return {ok: true};
}
async function removePin(currentPin) {
  if (!S.settings.pinHash) return {error: 'القفل ما مفعّلش'};
  if (!(await verifyPin(currentPin)))
    return {error: pinLockMessage() || 'الرمز الحالي غلط'};
  S.settings.pinHash = null; S.settings.pinSalt = null;
  S.settings.pinFails = 0; S.settings.pinLockedUntil = 0;
  save();
  return {ok: true};
}
/* «نسيت الـPIN» من شاشة القفل: كلمة سر الحساب بوحدها هي الدليل
   (قرار حمزة)، واللي نساها حتى هي كيدير «نسيت كلمة السر» بكود
   الاسترجاع أولاً. الغلطات كيتحسبو في نفس عدّاد PIN والقفل
   المؤقت، باش تجريب كلمات السر من شاشة القفل ما يكونش بلا حد. */
async function resetPinWithAccountPassword(password, newPin, confirmPin) {
  if (!S?.settings?.pinHash) return {error: 'القفل ما مفعّلش'};
  if (!S.settings.accountPassHash) return {noAccountPassword: true,
    error: 'ما عندكش كلمة سر حساب في هاد الجهاز، فما نقدروش نبدّلو الـPIN من هنا'};
  if (!/^\d{4}$/.test(newPin || '')) return {error: 'الرمز الجديد خاصو يكون 4 أرقام'};
  if (newPin !== confirmPin) return {error: 'الرمزين ما متطابقينش'};
  const locked = pinLockMessage();
  if (locked) return {error: locked};
  if ((await hashPin(String(password || ''), S.settings.accountPassSalt)) !== S.settings.accountPassHash) {
    S.settings.pinFails = (S.settings.pinFails || 0) + 1; appendAudit('محاولة PIN غلاطة', '');
    if (S.settings.pinFails >= 5) {
      const waitSec = Math.min(30 * Math.pow(2, S.settings.pinFails - 5), 900);
      S.settings.pinLockedUntil = Date.now() + waitSec * 1000;
    }
    save(); persistDeviceSecurity();
    return {error: pinLockMessage() || 'كلمة سر الحساب غلط'};
  }
  S.settings.pinSalt = randomSalt();
  S.settings.pinHash = await hashPin(newPin, S.settings.pinSalt);
  S.settings.securityResetNeeded = false;
  S.settings.pinFails = 0; S.settings.pinLockedUntil = 0;
  await DB.set('state', S);
  await persistDeviceSecurity();
  return {ok: true};
}
function openPinSetup() {
  const has = !!S.settings.pinHash;
  openSheet('قفل التطبيق', `
    ${has ? `<div class="field"><label>الرمز الحالي *</label>
      <input class="input num" id="pinCur" type="password" inputmode="numeric" maxlength="4" placeholder="••••"></div>` : ''}
    <div class="field"><label>رمز جديد من 4 أرقام *</label>
      <input class="input num" id="pin1" type="password" inputmode="numeric" maxlength="4" placeholder="••••"></div>
    <div class="field"><label>عاود الرمز الجديد *</label>
      <input class="input num" id="pin2" type="password" inputmode="numeric" maxlength="4" placeholder="••••"></div>
    <div class="warn-box">${icon('alert')}<span>${S.settings.accountPassHash
      ? 'إلا نسيتي الرمز، تقدر تبدّلو من شاشة القفل بكلمة سر الحساب. خلي الرمز في بالك ولا كتبو في بلاصة آمنة.'
      : 'إلا نسيتي الرمز وما عندكش كلمة سر حساب، ما غاديش تقدر تدخل للتطبيق — دير كلمة سر للحساب من الإعدادات، وخلي الرمز في بالك ولا كتبو في بلاصة آمنة.'}</span></div>
    <button class="btn btn-primary btn-block" id="savePin">${icon('lock')} ${has ? 'بدّل الرمز' : 'فعّل القفل'}</button>
  `, (root) => {
    $('#savePin',root).onclick = async () => {
      const p1 = $('#pin1',root).value, p2 = $('#pin2',root).value;
      if (!/^\d{4}$/.test(p1)) return toast('الرمز خاصو يكون 4 أرقام', 'error');
      if (p1 !== p2) return toast('الرمزين ما متطابقينش', 'error');
      const r = await changePin(has ? $('#pinCur',root).value.trim() : null, p1);
      if (r.error) return toast(r.error, 'error');
      closeSheet(); render(); toast(has ? 'تبدّل رمز القفل' : 'تفعّل قفل التطبيق');
    };
  });
}
function openPinRemove() {
  openSheet('تحييد القفل', `
    <p class="muted small" style="line-height:1.8;margin-top:0">دخّل رمز PIN الحالي باش تحيّد القفل. من بعد، أي واحد يقدر يفتح التطبيق ويشوف الفلوس والزبناء.</p>
    <div class="field"><label>الرمز الحالي *</label>
      <input class="input num" id="pinRemoveCur" type="password" inputmode="numeric" maxlength="4" placeholder="••••"></div>
    <button class="btn btn-danger btn-block" id="pinRemoveGo">${icon('x')} حيّد القفل</button>
  `, (root) => {
    $('#pinRemoveGo',root).onclick = async () => {
      const r = await removePin($('#pinRemoveCur',root).value.trim());
      if (r.error) return toast(r.error, 'error');
      closeSheet(); render(); toast('تحيّد القفل');
    };
  });
}
/* ---------- النسخ الاحتياطي المشفّر ---------- */
const b64encode = (buf) => {
  const bytes = new Uint8Array(buf); let s = '';
  for (let i = 0; i < bytes.length; i += 0x8000)
    s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
  return btoa(s);
};
const b64decode = (str) => Uint8Array.from(atob(str), c => c.charCodeAt(0));
async function backupKey(password, saltBytes, iterations) {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey(
    {name:'PBKDF2', hash:'SHA-256', salt:saltBytes, iterations},
    key, {name:'AES-GCM', length:256}, false, ['encrypt','decrypt']);
}
/* كيرجع {ok:true, path} غير إلا تأكد الحفظ بالصح،
   {ok:false, error} إلا فشل، و{ok:false, unconfirmed:true}
   إلا بدا تنزيل المتصفح وما نقدروش نتأكدو برمجياً بلي وصل. */
async function downloadFile(name, text) {
  if (isNativeApp()) {
    try {
      const path = await nativeSaveFile(name, text, 'application/json');
      if (path) return {ok:true, path};
      return {ok:false, error:t('هاد النسخة ديال التطبيق قديمة وما فيهاش حفظ الملفات — حدّث التطبيق وعاود')};
    } catch (e) {
      return {ok:false, error:t('ما قدرناش نحفظو الملف') + (e && e.message ? ': ' + e.message : '')};
    }
  }
  if (window.showSaveFilePicker) {
    try {
      const handle = await window.showSaveFilePicker({suggestedName:name,
        types:[{description:'JSON', accept:{'application/json':['.json']}}]});
      const writable = await handle.createWritable();
      await writable.write(text);
      await writable.close();
      return {ok:true, path:handle.name || name};
    } catch (e) {
      if (e && e.name === 'AbortError')
        return {ok:false, error:t('تلغى الحفظ — ما تسجّلات حتى نسخة')};
      /* أي خطأ آخر: نطيحو لتنزيل المتصفح العادي لتحت */
    }
  }
  const blob = new Blob([text], {type:'application/json'});
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href), 4000);
  return {ok:false, unconfirmed:true};
}
/* النسخة المشفّرة ما فيهاش أسرار الجهاز: لا PIN لا كلمة سر الحساب
   لا الجلسة لا الإيميل/الهاتف — الاسترجاع كيحافظ على ديال هاد الجهاز */
function backupExportState(state) {
  const copy = JSON.parse(JSON.stringify(state));
  /* النسخة الاحتياطية فيها التصاور كاملة داخل الملف (ماشي مراجع)،
     باش تسترجع في أي جهاز؛ والنسخ القديمة بنفس الشكل كتتقبل */
  for (const pr of (copy.products || [])) delete pr.photoRef;
  if (copy.settings) {
    delete copy.settings.pinHash; delete copy.settings.pinSalt;
    delete copy.settings.pinFails; delete copy.settings.pinLockedUntil;
    delete copy.settings.accountPassHash; delete copy.settings.accountPassSalt;
    delete copy.settings.recoveryHash; delete copy.settings.recoverySalt;
    delete copy.settings.recoveryFails; delete copy.settings.recoveryLockedUntil;
    delete copy.settings.recoveryAckPending;
    delete copy.settings.authSession;
    delete copy.settings.accountEmail; delete copy.settings.accountPhone;
  }
  /* التفعيل ديال هاد الجهاز: الاسترجاع كيحافظ على ديال دابا،
     والكود ما كيخرجش في ملف النسخة */
  for (const w of (copy.workers || [])) { delete w.passHash; delete w.passSalt; delete w.passFails; delete w.passLockedUntil; }
  if (copy.meta) delete copy.meta.activation;
  return copy;
}
function exportBackup() {
  if (!workerCan('backup')) return toast('النسخة الاحتياطية بصلاحية النسخة الاحتياطية — صاحب الحانوت كيتحكم فيها من الخدامة', 'error');
  if (!crypto?.subtle) {
    toast('التشفير خاصو رابط آمن (https) — افتح التطبيق من الرابط الرسمي', 'error');
    return;
  }
  openSheet('نسخة احتياطية مشفّرة', `
    <p class="muted small" style="line-height:1.8;margin-top:0">الملف غادي يتشفّر بكلمة سر من عندك. إلا ضاع التلفون ولا وقع ليه شي حاجة، هاد الملف + كلمة السر كيرجعو ليك كلشي: المنتوجات، الزبناء، الكريدي والفلوس.</p>
    <div class="field"><label>كلمة سر النسخة (8 حروف على الأقل) *</label>
      <input class="input" id="bkPass1" type="password" autocomplete="new-password" placeholder="••••••••"></div>
    <div class="field"><label>عاود كلمة السر *</label>
      <input class="input" id="bkPass2" type="password" autocomplete="new-password" placeholder="••••••••"></div>
    <div class="warn-box">${icon('alert')}<span>إلا نسيتي كلمة السر، النسخة ما غاديش تتحل أبداً — ما كاين حتى طريقة نرجعوها. كتبها في بلاصة آمنة.</span></div>
    <button class="btn btn-primary btn-block" id="bkGo">${icon('download')} شفّر ونزّل النسخة</button>
  `, (root) => {
    $('#bkGo',root).onclick = async () => {
      const p1 = $('#bkPass1',root).value, p2 = $('#bkPass2',root).value;
      if (p1.length < 8) return toast('كلمة السر خاصها 8 حروف على الأقل', 'error');
      if (p1 !== p2) return toast('كلمتي السر ما متطابقينش', 'error');
      const goBtn = $('#bkGo',root);
      goBtn.disabled = true;
      try {
        const stateCopy = backupExportState(S);
        const salt = crypto.getRandomValues(new Uint8Array(16));
        const iv = crypto.getRandomValues(new Uint8Array(12));
        const iterations = 310000;
        const key = await backupKey(p1, salt, iterations);
        const plain = new TextEncoder().encode(JSON.stringify(
          {app:'hanouti', exportedAt:new Date().toISOString(), state:stateCopy}));
        const cipher = await crypto.subtle.encrypt({name:'AES-GCM', iv}, key, plain);
        const fileName = `hanouti-backup-${toDateInput(Date.now())}.json`;
        const res = await downloadFile(fileName, JSON.stringify({
          app:'hanouti', format:'encrypted-backup', version:2,
          exportedAt:new Date().toISOString(),
          kdf:{name:'PBKDF2', hash:'SHA-256', iterations, salt:b64encode(salt)},
          cipher:{name:'AES-GCM', iv:b64encode(iv)},
          data:b64encode(cipher)
        }, null, 2));
        if (!res.ok && res.unconfirmed) {
          /* المتصفح بدا التنزيل ولكن ما نقدروش نتأكدو بلي وصل:
             المستخدم هو اللي كيأكد قبل ما نسجّلو النسخة */
          const arrived = await confirmDialog({title:'واش وصل الملف؟',
            body:`بدينا تنزيل <b>${fileName}</b>. شوف التنزيلات في المتصفح: واش الملف كاين تمّا بالصح؟`,
            confirmText:'أييه، كاين'});
          if (!arrived) return toast('ما تسجّلاتش النسخة — إلا ما وصلش الملف، عاود المحاولة', 'error');
          res.ok = true; res.path = fileName;
        }
        if (!res.ok) return toast(res.error, 'error');
        S.settings.lastBackupAt = Date.now();
        save(); closeSheet(); render();
        toast(t('تحفّظات النسخة المشفّرة في') + ' ' + res.path + ' — ' + t('خليها برا التلفون'));
      } catch { toast('وقع مشكل في التشفير، عاود المحاولة', 'error'); }
      finally { goBtn.disabled = false; }
    };
  });
}
function askBackupPassword() {
  return new Promise((resolve) => {
    openSheet('كلمة سر النسخة', `
      <p class="muted small" style="line-height:1.8;margin-top:0">هاد النسخة مشفّرة. دخّل كلمة السر اللي درتي ملي نزّلتيها.</p>
      <div class="field"><label>كلمة السر *</label>
        <input class="input" id="bkPass" type="password" autocomplete="current-password" placeholder="••••••••"></div>
      <button class="btn btn-primary btn-block" id="bkOpen">${icon('lock')} افتح النسخة</button>
    `, (root) => {
      $('#bkOpen',root).onclick = () => { const v = $('#bkPass',root).value; closeSheet(); resolve(v); };
    });
  });
}
const MAX_BACKUP_BYTES = 25 * 1024 * 1024;
function validEncryptedBackup(data) {
  const it = Number(data?.kdf?.iterations);
  const b64 = (v, min, max) => typeof v === 'string' && v.length >= min && v.length <= max && /^[A-Za-z0-9+/=\s]+$/.test(v);
  return Number.isInteger(it) && it >= 100000 && it <= 2000000
    && b64(data.kdf.salt, 16, 128) && b64(data.cipher?.iv, 12, 64)
    && b64(data.data, 16, MAX_BACKUP_BYTES);
}
async function importBackup(file) {
  if (!file) return;
  if (!workerCan('backup')) return toast('استيراد النسخة بصلاحية النسخة الاحتياطية — صاحب الحانوت كيتحكم فيها من الخدامة', 'error');
  try {
    if (file.size > MAX_BACKUP_BYTES) throw new Error('too-big');
    const data = JSON.parse(await file.text());
    let state, legacy = false;
    if (data.format === 'encrypted-backup') {
      if (!crypto?.subtle) throw new Error('no-crypto');
      if (!validEncryptedBackup(data)) throw new Error('bad-kdf');
      const password = await askBackupPassword();
      if (!password) return;
      const key = await backupKey(password, b64decode(data.kdf.salt), data.kdf.iterations || 310000);
      const plain = await crypto.subtle.decrypt(
        {name:'AES-GCM', iv:b64decode(data.cipher.iv)}, key, b64decode(data.data));
      state = JSON.parse(new TextDecoder().decode(plain)).state;
    } else {
      state = data.state || data; legacy = true;
      /* نسخة قديمة بلا تشفير: كتقبل غير بكلمة سر الحساب، ولا في جهاز
         جديد ما فيه حتى حانوت بعد (ترحيل). غير ذلك كترفض */
      const freshDevice = !S.meta.onboarded && !(S.sales || []).length && !(S.products || []).length;
      if (!freshDevice) {
        if (!S.settings.accountPassHash)
          throw new Error('legacy-no-account');
        const pw = await askBackupPassword();
        if (!pw) return;
        if ((await hashPin(pw, S.settings.accountPassSalt)) !== S.settings.accountPassHash)
          throw new Error('legacy-bad-password');
      }
    }
    const clean = normalizeState(state);
    if (clean && (clean.products || []).some(pr => pr && pr.photoRef && !pr.photo)) {
      const rawStore = await DB.get(PHOTO_STORE_KEY);
      rehydratePhotos(clean, (rawStore && typeof rawStore === 'object') ? rawStore : {});
    }
    if (!clean || !Array.isArray(clean.products)) throw new Error('bad');
    const ok = await confirmDialog({title:'استرجاع النسخة؟', confirmText:'أييه، رجّعها',
      body:`النسخة فيها <b>${clean.products.length}</b> منتوج، <b>${clean.customers.length}</b> زبون و<b>${clean.sales.length}</b> بيعة. المعلومات اللي في هاد الجهاز دابا غادي تتعوض بيها، ولائحة الخدامة الحالية غادي تبقى كيفما هي.${legacy ? '<br><br><b>تحذير:</b> هادي نسخة قديمة بلا تشفير وبلا تحقق — أي واحد يقدر يبدّل فيها. إلا ما كنتيش متأكد من مصدرها ما تسترجعهاش، ومن بعد الاسترجاع دير نسخة جديدة مشفّرة.' : ''}`});
    if (!ok) return;
    /* ملف جاي من برا ما يبدّلش أمان ولا إعدادات هاد الجهاز:
       PIN والحساب والجلسة وإخفاء الربح والخطة واسم الحانوت كيبقاو ديال دابا */
    preserveDeviceSettings(clean, S);
    S = clean;
    /* استيراد موثّق (مشفر ولا بكلمة سر الحساب): كنعاودو تثبيت آخر
       hash على السجل المستورد، ماشي كنعتبروه مقطوع */
    ANCHORED_AUDIT_HEAD = S.auditLog?.length ? S.auditLog[S.auditLog.length-1].hash : null;
    AUDIT_TAMPERED = false;
    appendAudit('استيراد نسخة احتياطية', clean.products.length + ' منتوج');
    UI.cart = []; save(); go('home'); toast('ترجعات النسخة الاحتياطية بنجاح');
  } catch (e) {
    toast(e && e.message === 'legacy-no-account'
      ? 'هادي نسخة قديمة بلا تشفير: حدّد كلمة سر الحساب أولاً ولا استعمل نسخة مشفّرة'
      : e && e.message === 'legacy-bad-password'
      ? 'كلمة سر الحساب غلط — ما تسترجعاتش النسخة القديمة'
      : 'ما قدرناش نفتحو هاد الملف — تأكد من كلمة السر ولا من الملف', 'error');
  }
}

/* ---------- شاشة القفل ---------- */
/* ---------- الدخول للحساب ----------
   الإيميل+كلمة السر خدامين دابا محلياً (hash في الجهاز).
   Google/Facebook كيتفعّلو ملي يتوصل حساب Supabase المجاني:
   هنا غادي تتبدل غير دوال Auth لتحت بـ supabase.auth بلا ما تتبدل الشاشات. */
const Auth = {
  current() {
    const a = S.settings.authSession;
    if (!a) return null;
    /* جلسات قديمة بالهاتف ولا بلا حساب ما بقاوش مقبولين: خاص التسجيل */
    if (!['email','google','facebook','worker'].includes(a.method)) {
      S.settings.authSession = null; save(); return null;
    }
    /* جلسة إيميل ما مطابقاش لحساب هاد الجهاز ما مقبولاش */
    if (a.method === 'worker' && !(S.workers || []).some(w => w.id === a.workerId && w.passHash)) {
      S.settings.authSession = null; save(); return null;
    }
    if (a.method === 'email' && S.settings.accountEmail &&
        String(a.identifier || '').toLowerCase() !== S.settings.accountEmail.toLowerCase()) {
      S.settings.authSession = null; save(); return null;
    }
    return a;
  },
  _start(method, identifier, workerId) {
    S.settings.authSession = {method, identifier: identifier || '', workerId: workerId || null, at: Date.now()};
    save();
  },
  async email(email, password) {
    email = String(email||'').trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return {error:'الإيميل ما صحيحش'};
    if (S.settings.accountPassHash) {
      const locked = authLockMessage();
      if (locked) return {error: locked, locked: true};
      if (S.settings.accountEmail && S.settings.accountEmail.toLowerCase() !== email)
        return {error:'هاد الجهاز مربوط بحساب آخر — دخّل بنفس الإيميل اللي تسجلتي بيه أول مرة'};
      if ((await hashPin(password, S.settings.accountPassSalt)) !== S.settings.accountPassHash) {
        S.settings.authFails = (S.settings.authFails || 0) + 1;
        if (S.settings.authFails >= 5) {
          const waitSec = Math.min(30 * Math.pow(2, S.settings.authFails - 5), 900);
          S.settings.authLockedUntil = Date.now() + waitSec * 1000;
        }
        save();
        const nowLocked = authLockMessage();
        return {error: nowLocked || 'كلمة السر غلط', locked: !!nowLocked};
      }
      S.settings.authFails = 0; S.settings.authLockedUntil = 0;
      S.settings.workerMode = false; S.settings.activeWorkerId = null;
      S.settings.accountEmail = email;
      this._start('email', email);
      return {ok:true, created:false};
    }
    if (password.length < 8) return {error:'كلمة السر خاصها 8 حروف على الأقل'};
    S.settings.accountEmail = email;
    S.settings.accountPassSalt = randomSalt();
    S.settings.accountPassHash = await hashPin(password, S.settings.accountPassSalt);
    /* الحساب الجديد كياخد كود استرجاع من الأول: كيبان مرة وحدة قبل الدخول */
    const recoveryCode = await issueRecoveryCode();
    this._start('email', email);
    return {ok:true, created:true, recoveryCode};
  },
  async worker(identifier, password) {
    const id = String(identifier || '').trim().toLowerCase();
    const digits = id.replace(/[^0-9+]/g, '');
    const w = (S.workers || []).find(x => x.passHash &&
      ((x.email && x.email === id) || (x.phone && x.phone.replace(/[^0-9+]/g,'') === digits)));
    if (!w) return {error:'ما لقينا حتى خدام بهاد الإيميل ولا الرقم — تأكد مع مول المحل'};
    const remain = lockRemainingSec(w.passLockedUntil || 0, effectiveNow());
    if (remain > 0) return {error: lockMessage(remain), locked: true};
    const iterations = Math.min(2000000, Math.max(1, parseInt(String(w.passHash).split('$')[1], 10) || PIN_ITERATIONS));
    if ((await hashPin(password, w.passSalt, iterations)) !== w.passHash) {
      w.passFails = (w.passFails || 0) + 1;
      if (w.passFails >= 5) w.passLockedUntil = Date.now() + Math.min(30 * Math.pow(2, w.passFails - 5), 900) * 1000;
      appendAudit('محاولة دخول خدام غلاطة', w.name); save();
      const r2 = lockRemainingSec(w.passLockedUntil || 0, effectiveNow());
      return {error: r2 > 0 ? lockMessage(r2) : 'كلمة السر غلط', locked: r2 > 0};
    }
    w.passFails = 0; w.passLockedUntil = 0;
    S.settings.activeWorkerId = w.id;
    S.settings.workerPerms = Object.assign({}, w.perms);
    S.settings.workerMode = true;
    this._start('worker', w.email || w.phone, w.id);
    appendAudit('دخول خدام', w.name); save();
    return {ok:true, worker:w};
  },
  provider(name) {
    /* Supabase Auth من بعد: supabase.auth.signInWithOAuth({provider:name}) */
    return {pending:true, provider:name};
  },
  signOut() {
    if (S.settings.workerMode) appendAudit('تسجيل خروج خدام', activeWorker()?.name || '');
    S.settings.authSession = null; S.settings.workerMode = false; S.settings.activeWorkerId = null; save();
  }
};
function authSessionLabel() {
  const a = Auth.current();
  if (!a) return '<span class="badge grey">ما مسجلش</span>';
  if (a.method === 'worker') { const w = activeWorker(); return `<span class="badge amber">خدام</span> <span data-no-i18n>${esc(w ? w.name : a.identifier)}</span>`; }
  if (a.method === 'email') return `<span class="badge green">بالإيميل</span> <span class="num">${esc(a.identifier)}</span>`;
  if (a.method === 'google') return '<span class="badge green">بـ Google</span>';
  if (a.method === 'facebook') return '<span class="badge green">بـ Facebook</span>';
  return '<span class="badge grey">ما مسجلش</span>';
}
function afterAuth() {
  const gate = recoveryGateAction();
  if (gate === 'pending') { showRecoveryAckPending(); return; }
  $('#authScreen').hidden = true;
  $('#authScreen').innerHTML = '';
  if (gate === 'lock') { showLock(); return; }
  render();
  if (!S.meta.onboarded) setTimeout(openOnboarding, 350);
  else if (S.meta.tourPending && !S.meta.tourDone) setTimeout(() => startTour(0), 350);
}
/* الرجوع بعد reload والتأكيد باقي معلّق: الكود ما كيتعاودش يبان
   (غير الـhash محفوظ)، فالتاجر يا يؤكد بلي حفظو، يا يولّد كود جديد
   بكلمة سر الحساب ويحفظو دابا. ما كاين دخول للتطبيق قبل وحدة منهم. */
function showRecoveryAckPending() {
  const el = $('#authScreen');
  el.hidden = false;
  el.innerHTML = `
    <div class="auth-card">
      <img src="icons/icon-512.png" alt="حانوتي" class="auth-logo">
      <div class="auth-title">كود الاسترجاع</div>
      <div class="auth-sub">باقي خاصك تأكد حفظ الكود قبل ما تدخل</div>
      <div id="authBody"></div>
    </div>`;
  const body = $('#authBody', el);
  body.innerHTML = `
    <div class="warn-box">${icon('alert')}<span>تولّد ليك كود استرجاع وباقي ما أكدتيش بلي حفظتيه برا التلفون. الكود كيبان مرة وحدة وما نقدروش نعاودو نبيّنوه ليك.</span></div>
    <label class="recovery-ack"><input type="checkbox" id="pendingAckCheck"><span>حفظت الكود في بلاصة آمنة برا التلفون</span></label>
    <button class="btn btn-primary btn-block" id="pendingAckDone" style="margin-top:14px" disabled>${icon('check')} أكدت الحفظ — دخول</button>
    <div class="auth-or"><span>ولا</span></div>
    <p class="muted small" style="line-height:1.8;text-align:start">إلا ما حفظتيش الكود، دخّل كلمة سر الحساب وولّد كود جديد — القديم غادي يوقف نيشان.</p>
    <div class="field"><label>كلمة سر الحساب *</label>
      <input class="input" id="pendingPass" type="password" autocomplete="current-password"></div>
    <div class="tiny" id="pendingErr" style="color:var(--red);min-height:1.4em;margin-bottom:8px"></div>
    <button class="btn btn-ghost btn-block" id="pendingRegen">${icon('shield')} ما حفظتوش — ولّد كود جديد</button>`;
  const done = $('#pendingAckDone', body);
  $('#pendingAckCheck', body).onchange = (e) => { done.disabled = !e.target.checked; };
  done.onclick = () => { confirmRecoverySaved(); afterAuth(); };
  $('#pendingRegen', body).onclick = async () => {
    const cur = $('#pendingPass', body).value;
    if (!S.settings.accountPassHash ||
        (await hashPin(cur, S.settings.accountPassSalt)) !== S.settings.accountPassHash) {
      $('#pendingErr', body).textContent = 'كلمة سر الحساب غلط'; return;
    }
    const code = await issueRecoveryCode();
    body.innerHTML = `
      <div class="info-box">${icon('shield')}<span>الكود القديم وقف. هادا كود الاسترجاع الجديد ديالك:</span></div>
      ${recoveryCodeHtml(code)}
      <button class="btn btn-primary btn-block" id="pendingNewDone" style="margin-top:14px">${icon('check')} حفظت الكود — دخول</button>`;
    bindRecoveryCode(body, code, $('#pendingNewDone', body),
      () => { confirmRecoverySaved(); afterAuth(); });
  };
}
/* «نسيت كلمة السر؟»: بالكود إلا كان، وبصراحة إلا ما كانش — الحساب
   محلي فما كاين حتى رابط إيميل نقدرو نصيفطوه دابا. كتستعمل من شاشة
   الدخول ومن شاشة القفل (اللي نسى الـPIN وكلمة السر بجوج): من بعد
   تبديل كلمة السر وحفظ الكود الجديد، onDone كيرجع بيه لبلاصتو. */
function showForgotPassword(onDone, onBack) {
  const el = $('#authScreen');
  el.hidden = false;
  el.innerHTML = `
    <div class="auth-card">
      <img src="icons/icon-512.png" alt="حانوتي" class="auth-logo">
      <div class="auth-title">نسيت كلمة السر</div>
      <div class="auth-sub">بدّلها بكود الاسترجاع اللي حفظتي برا التلفون</div>
      <div id="authBody"></div>
    </div>`;
  const body = $('#authBody', el);
  const back = () => { el.hidden = true; el.innerHTML = ''; if (onBack) onBack(); };
  /* الخطوة 1: الإيميل أولاً — كيتحقق بلي هو إيميل الحساب ديال هاد
     الجهاز قبل ما يبان الكود ولا الشرح. بلا كود استرجاع وبلا سيرفر
     ما كاين حتى رابط إيميل نقدرو نصيفطوه، وكنقولوها بصراحة. */
  const emailStep = () => {
    body.innerHTML = `
      <p class="muted small" style="line-height:1.8;margin-top:0;text-align:start">دخّل الإيميل ديال حسابك باش نتحققو منو</p>
      <div class="field"><label>الإيميل *</label>
        <input class="input" id="forgotEmail" type="email" dir="ltr" style="text-align:left"
          placeholder="name@example.com" autocomplete="email"></div>
      <div class="tiny" id="forgotErr" style="color:var(--red);min-height:1.4em;margin-bottom:8px;text-align:start"></div>
      <button class="btn btn-primary btn-block" id="forgotEmailGo">${icon('mail')} تحقق وكمّل</button>
      <button class="link-btn" id="forgotBack" style="margin-top:12px">رجوع</button>`;
    $('#forgotBack', body).onclick = back;
    $('#forgotEmailGo', body).onclick = () => {
      const email = $('#forgotEmail', body).value.trim().toLowerCase();
      const err = (m) => { $('#forgotErr', body).textContent = m; };
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(email)) return err('الإيميل ما صحيحش');
      if (!S.settings.accountPassHash) return err('ما كاين حتى حساب في هاد الجهاز');
      if (S.settings.accountEmail && S.settings.accountEmail.toLowerCase() !== email)
        return err('الإيميل ما مطابقش للحساب ديال هاد الجهاز');
      if (!S.settings.recoveryHash) return noCodeStep(email);
      codeStep(email);
    };
  };
  const noCodeStep = (email) => {
    body.innerHTML = `
      <div class="field"><label>الإيميل *</label>
        <input class="input" id="forgotEmail" type="email" dir="ltr" style="text-align:left"
          value="${esc(email)}" readonly></div>
      <div class="warn-box">${icon('alert')}<span><b>هاد الحساب ما عندوش كود استرجاع.</b> الحساب ديالك محفوظ غير في هاد الجهاز دابا، فما كاين حتى إيميل يقدر يصيفط ليك رابط تبديل كلمة السر. التبديل بالإيميل غادي يولي ممكن ملي تتفعّل المزامنة مع السيرفر.</span></div>
      <div class="info-box">${icon('info')}<span>إلا مازال عاقل على كلمة السر، دخّل بيها ودير كود استرجاع من «المزيد ← الإعدادات والأمان ← الحساب ديالك» باش ما توقعش في هاد المشكل مرة أخرى.</span></div>
      <button class="btn btn-primary btn-block" id="forgotBack">رجوع</button>
      <button class="link-btn" id="forgotRetry" style="margin-top:12px">جرّب إيميل آخر</button>`;
    $('#forgotBack', body).onclick = back;
    $('#forgotRetry', body).onclick = emailStep;
  };
  const codeStep = (email) => {
    body.innerHTML = `
      <p class="muted small" style="line-height:1.8;margin-top:0;text-align:start">دخّل كود الاسترجاع اللي حفظتي برا التلفون، ودير كلمة سر جديدة. الكود المستعمل غادي يوقف وغادي يتولّد واحد جديد في بلاصتو.</p>
      <div class="field"><label>الإيميل *</label>
        <input class="input" id="forgotEmail" type="email" dir="ltr" style="text-align:left"
          value="${esc(email)}" readonly></div>
      <div class="field"><label>كود الاسترجاع *</label>
        <input class="input" id="forgotCode" dir="ltr" style="text-align:left;text-transform:uppercase"
          placeholder="XXXX-XXXX-XXXX-XXXX" autocomplete="off" autocapitalize="characters" spellcheck="false"></div>
      <div class="field"><label>كلمة السر الجديدة * (8 حروف على الأقل)</label>
        <input class="input" id="forgotPass" type="password" autocomplete="new-password" placeholder="••••••••"></div>
      <div class="field"><label>عاود كلمة السر الجديدة *</label>
        <input class="input" id="forgotPass2" type="password" autocomplete="new-password" placeholder="••••••••"></div>
      <div class="tiny" id="forgotErr" style="color:var(--red);min-height:1.4em;margin-bottom:8px;text-align:start"></div>
      <button class="btn btn-primary btn-block" id="forgotGo">${icon('lock')} بدّل كلمة السر</button>
      <button class="link-btn" id="forgotBack2" style="margin-top:12px">رجوع</button>`;
    $('#forgotBack2', body).onclick = back;
    $('#forgotGo', body).onclick = async () => {
      const r = await resetPasswordWithRecoveryCode(
        $('#forgotEmail', body).value, $('#forgotCode', body).value,
        $('#forgotPass', body).value, $('#forgotPass2', body).value);
      if (r.error) { $('#forgotErr', body).textContent = r.error; return; }
      body.innerHTML = `
        <div class="info-box">${icon('shield')}<span>تبدلات كلمة السر، والكود اللي استعملتي وقف. هادا كود استرجاع جديد ديالك:</span></div>
        ${recoveryCodeHtml(r.recoveryCode)}
        <button class="btn btn-primary btn-block" id="forgotDone" style="margin-top:14px">${icon('check')} حفظت الكود — كمّل</button>`;
      bindRecoveryCode(body, r.recoveryCode, $('#forgotDone', body), () => {
        confirmRecoverySaved();
        el.hidden = true; el.innerHTML = '';
        if (onDone) onDone();
      });
    };
  };
  emailStep();
}
function showAuth() {
  const el = $('#authScreen');
  el.hidden = false;
  const hasAccount = !!S.settings.accountPassHash;
  el.innerHTML = `
    <div class="auth-card">
      <img src="icons/icon-512.png" alt="حانوتي" class="auth-logo">
      <div class="auth-title">${appName()}</div>
      <div class="auth-sub">حانوتك في جيبك — سجّل الدخول باش تبدا</div>
      <div id="authBody"></div>
      <div class="auth-note">${icon('shield')}<span>معلوماتك ومعلومات زبنائك كيبقاو في تلفونك، والتطبيق كيخدم بلا أنترنت.</span></div>
      <p class="tiny" style="text-align:center;line-height:1.9">باستعمالك حانوتي كتوافق على <a href="${LEGAL_BASE}terms.html" target="_blank" rel="noopener">شروط الاستخدام</a> و<a href="${LEGAL_BASE}privacy.html" target="_blank" rel="noopener">سياسة الخصوصية</a>.</p>
    </div>`;
  const body = $('#authBody', el);
  const providerNote = (name) => {
    Auth.provider(name);
    body.innerHTML = `
      <div class="warn-box">${icon('info')}<span>الدخول بـ ${name === 'google' ? 'Google' : 'Facebook'}
        غادي يتفعّل ملي يتوصل السيرفر المجاني (Supabase) بحساب صاحب التطبيق.
        دابا تقدر تدخل بالإيميل وكلمة السر — معلوماتك محفوظة في جهازك في جميع الحالات.</span></div>
      <button class="btn btn-primary btn-block" id="authBack">رجوع لطرق الدخول</button>`;
    $('#authBack', body).onclick = showAuth;
  };
  /* شاشة الكود قبل الدخول: ما كيدخل للتطبيق حتى يؤكد بلي حفظ الكود */
  const recoveryScreen = (code, intro) => {
    body.innerHTML = `
      <div class="info-box">${icon('shield')}<span>${intro}</span></div>
      ${recoveryCodeHtml(code)}
      <button class="btn btn-primary btn-block" id="authRecoveryDone" style="margin-top:14px">${icon('check')} حفظت الكود — دخول</button>`;
    bindRecoveryCode(body, code, $('#authRecoveryDone', body), () => { confirmRecoverySaved(); afterAuth(); });
  };
  const forgotForm = () => showForgotPassword(afterAuth, showAuth);
  const emailForm = () => {
    body.innerHTML = `
      <div class="field"><label>الإيميل *</label>
        <input class="input" id="authEmail" type="email" dir="ltr" style="text-align:left"
          placeholder="name@example.com" value="${esc(S.settings.accountEmail||'')}" autocomplete="email"></div>
      <div class="field"><label>كلمة السر *${hasAccount ? '' : ' (8 حروف على الأقل)'}</label>
        <input class="input" id="authPass" type="password" autocomplete="${hasAccount?'current-password':'new-password'}"
          placeholder="••••••••"></div>
      <div class="tiny" id="authErr" style="color:var(--red);min-height:1.4em;margin-bottom:8px"></div>
      <button class="btn btn-primary btn-block" id="authEmailGo">${icon('mail')}
        ${hasAccount ? 'دخول' : 'إنشاء الحساب والدخول'}</button>
      <button class="link-btn" id="authForgot" style="margin-top:12px;display:block;margin-inline:auto">نسيت كلمة السر؟</button>
      <button class="link-btn" id="authBack2" style="margin-top:12px">رجوع لطرق الدخول</button>`;
    $('#authBack2', body).onclick = showAuth;
    $('#authForgot', body).onclick = forgotForm;
    const authLockTick = () => {
      const btn = $('#authEmailGo', body), err = $('#authErr', body);
      if (!btn || !err) return;
      const sec = authLockRemainingSec();
      btn.disabled = sec > 0;
      if (sec > 0) { err.textContent = authLockMessage(); setTimeout(authLockTick, 1000); }
      else if (err.dataset.locked) { err.textContent = ''; delete err.dataset.locked; }
    };
    if (authLockRemainingSec() > 0) { $('#authErr',body).dataset.locked = '1'; authLockTick(); }
    $('#authEmailGo', body).onclick = async () => {
      const r = await Auth.email($('#authEmail',body).value, $('#authPass',body).value);
      if (r.error) {
        $('#authErr',body).textContent = r.error;
        if (r.locked) { $('#authErr',body).dataset.locked = '1'; authLockTick(); }
        return;
      }
      if (r.created) { S.meta.tourPending = true; save(); }
      if (r.created && r.recoveryCode) {
        /* الحساب الجديد: الكود كيبان ويتحفظ قبل ما يدخل للتطبيق */
        recoveryScreen(r.recoveryCode,
          'تخلق حسابك — مرحبا بيك في حانوتي. قبل ما تبدا، هادا كود الاسترجاع ديالك:');
        return;
      }
      toast('مرحبا بيك من جديد');
      afterAuth();
    };
  };
  body.innerHTML = `
    <button class="btn btn-ghost btn-block auth-btn" id="authGoogle">
      <span class="auth-ic google">${icon('google')}</span> المتابعة عبر Google</button>
    <button class="btn btn-ghost btn-block auth-btn" id="authFacebook">
      <span class="auth-ic facebook">${icon('facebook')}</span> المتابعة عبر Facebook</button>
    <div class="auth-or"><span>ولا</span></div>
    <button class="btn btn-primary btn-block auth-btn" id="authEmailBtn">${icon('mail')} الإيميل وكلمة السر</button>
    <button class="btn btn-ghost btn-block auth-btn" id="authWorkerBtn" style="margin-top:10px">${icon('users')} دخول الخدام</button>
`;
  $('#authGoogle', body).onclick = () => providerNote('google');
  $('#authFacebook', body).onclick = () => providerNote('facebook');
  $('#authEmailBtn', body).onclick = emailForm;
  $('#authWorkerBtn', body).onclick = () => {
    body.innerHTML = `
      <p class="muted small" style="line-height:1.8;margin-top:0;text-align:start">خدام؟ دخّل الإيميل ولا رقم الهاتف اللي زادك بيه مول المحل، وكلمة السر اللي دار ليك.</p>
      <div class="field"><label>الإيميل ولا رقم الهاتف *</label>
        <input class="input" id="authWorkerId" dir="ltr" style="text-align:left" placeholder="name@example.com / 06XXXXXXXX" autocomplete="username"></div>
      <div class="field"><label>كلمة السر *</label>
        <input class="input" id="authWorkerPass" type="password" autocomplete="current-password" placeholder="••••••••"></div>
      <div class="tiny" id="authWorkerErr" style="color:var(--red);min-height:1.4em;margin-bottom:8px"></div>
      <button class="btn btn-primary btn-block" id="authWorkerGo">${icon('users')} دخول الخدام</button>
      <button class="link-btn" id="authWorkerBack" style="margin-top:12px">رجوع لطرق الدخول</button>`;
    $('#authWorkerBack', body).onclick = showAuth;
    $('#authWorkerGo', body).onclick = async () => {
      const r = await Auth.worker($('#authWorkerId',body).value, $('#authWorkerPass',body).value);
      if (r.error) { $('#authWorkerErr',body).textContent = r.error; return; }
      toast('مرحبا بيك ' + r.worker.name);
      afterAuth();
    };
  };
}

/* ---------- إعداد الحانوت أول مرة ---------- */
function openOnboarding() {
  openSheet('مرحبا بيك في حانوتي', `
    <p class="muted small" style="line-height:1.8;margin-top:0">دقيقة وحدة ونوجدو حانوتك:
      الاسم، شكون نتا، وقفل اختياري. تقدر تبدّل كلشي من بعد من الإعدادات.</p>
    <div class="field"><label>اسم الحانوت *</label>
      <input class="input" id="obShop" value="${esc(S.settings.shopName === 'حانوتي' ? '' : S.settings.shopName)}"
        placeholder="مثال: حانوت النور"></div>
    <div class="field"><label>اسمك (كيبان كبائع وفي رسائل واتساب)</label>
      <input class="input" id="obOwner" value="${esc(S.settings.ownerName)}" placeholder="مثال: حمزة"></div>
    <div class="field"><label>شنو كتبيع؟</label>
      ${shopTypeTrigger('obShopType', S.settings.shopType)}
      <div class="hint">اختار نوع المحل باش نقترحو عليك أصناف المنتوجات المناسبة ليه.</div></div>
    <div class="field"><label>قفل PIN من 4 أرقام (اختياري)</label>
      <input class="input num" id="obPin" type="password" inputmode="numeric" maxlength="4"
        placeholder="خليه خاوي إلا ما بغيتيش القفل دابا" ${S.settings.pinHash ? 'disabled' : ''}>
      ${S.settings.pinHash ? '<div class="hint">القفل مفعّل أصلاً.</div>' : ''}</div>
    <div class="info-box">${icon('shield')}<span>من بعد الإعداد، دير نسخة احتياطية مشفّرة من
      «المزيد ← الإعدادات والأمان» وخليها برا التلفون — هي اللي كتحمي معلومات الزبناء والكريدي إلا ضاع التلفون.</span></div>
    <button class="btn btn-primary btn-block" id="obSave">${icon('check')} وجدّ حانوتي وبدا</button>
    <button class="link-btn" id="obSkip" style="margin-top:12px;display:block;margin-inline:auto">تخطّي دابا</button>
  `, (root) => {
    bindShopTypeTrigger(root, 'obShopType');
    $('#obSkip',root).onclick = () => { S.meta.onboarded = true;
      if (!S.meta.shopCreatedAt) S.meta.shopCreatedAt = Date.now();
      if (!S.meta.trialStartedAt && (S.settings.accountPassHash || S.settings.authSession)) S.meta.trialStartedAt = Date.now();
      save(); closeSheet(); render();
      if (S.meta.tourPending && !S.meta.tourDone) setTimeout(() => startTour(0), 300); };
    $('#obSave',root).onclick = async () => {
      const shop = $('#obShop',root).value.trim();
      const owner = $('#obOwner',root).value.trim();
      const shopType = shopTypeById($('#obShopType',root).dataset.value).id;
      const pin = $('#obPin',root).value;
      if (pin && !/^\d{4}$/.test(pin)) return toast('رمز PIN خاصو يكون 4 أرقام ولا خليه خاوي', 'error');
      S.settings.shopName = shop || 'حانوتي';
      S.settings.shopType = shopType;
      S.settings.ownerName = owner;
      if (pin) {
        S.settings.pinSalt = randomSalt();
        S.settings.pinHash = await hashPin(pin, S.settings.pinSalt); S.settings.securityResetNeeded = false;
      }
      S.meta.onboarded = true;
      if (!S.meta.shopCreatedAt) S.meta.shopCreatedAt = Date.now();
      /* التجربة كتبدا من خلق الحانوت بعد الحساب، ماشي من فتح التطبيق */
      if (!S.meta.trialStartedAt && (S.settings.accountPassHash || S.settings.authSession))
        S.meta.trialStartedAt = Date.now();
      save(); closeSheet(); render();
      toast(`مرحبا بيك في ${S.settings.shopName}`);
      if (S.meta.tourPending && !S.meta.tourDone) setTimeout(() => startTour(0), 300);
    };
  });
}


/* ---------- تعليم أول مرة: خطوات في الشاشات الحقيقية، مرة وحدة ----------
   كيبدا غير عند إنشاء حساب جديد (tourPending)، والمستعمل كيدير كل خطوة
   بيدو: البطاقة لتحت فيها النقط والشرح، والزر المعني مضلّل بـspotlight.
   «تخطى» كيساليه، وما كيرجعش من بعد ما يسالي ولا يتخطى. */
let tourStep = 0;
function endTour() {
  S.meta.tourDone = true; S.meta.tourPending = false; save();
  document.querySelectorAll('.tour-spot').forEach(e => e.classList.remove('tour-spot'));
  const r = document.getElementById('tourRoot'); if (r) r.remove();
}
function tourSpot(sel) {
  document.querySelectorAll('.tour-spot').forEach(e => e.classList.remove('tour-spot'));
  const el = sel ? document.querySelector(sel) : null;
  if (el) { el.classList.add('tour-spot'); el.scrollIntoView({block:'center', behavior:'smooth'}); }
}
function startTour(step = 0) {
  if (!S || S.meta.tourDone) return;
  tourStep = step;
  const steps = [
    {title:'الحانوت ديالك', text:'الاسم ونوع الحانوت هما البداية — بالنوع كنقترحو عليك الأصناف المناسبة، ونتا كتزيد وتمسح كيفما بغيتي.',
     action:'راجع اسم ونوع الحانوت', run:() => openOnboarding(), spot:null,
     check:() => S.settings.shopName && S.settings.shopName !== 'حانوتي', need:'دخّل اسم الحانوت أولاً'},
    {title:'زيد أول منتج', text:'الاسم، ثمن الشراء، ثمن البيع، الكمية، وتصويرة إلا بغيتي. غادي يتولد ليه QR خاص بيه.',
     action:'زيد منتج', run:() => { go('products'); setTimeout(() => openProductForm(), 250); }, spot:'#addProduct',
     check:() => activeProducts().length > 0, need:'زيد منتج واحد على الأقل باش تكمل'},
    {title:'طبع ملصق QR', text:'الملصق كيتلصق على السلعة، وبالسكان كتعرفها مباشرة وقت البيع.',
     action:'شوف الملصقات', run:() => go('labels'), spot:'#labelsBtn', later:true},
    {title:'أول بيع', text:'سكان الملصق ولا قلّب على المنتج، دخّل الكمية، وخلّص نقداً ولا كريدي.',
     action:'مشي للبيع', run:() => go('sell'), spot:'[data-route="sell"]',
     check:() => S.sales.length > 0, need:'كمّل بيعة وحدة باش تكمل، ولا تخطى التعليم'},
    {title:'الفلوس', text:'هنا كتشوف المبيعات والربح والكريدي الباقي — بالنهار، الأسبوع، ولا الشهر.',
     action:'شوف الفلوس والتقارير', run:() => go('reports'), spot:'#view .page-title'},
    {title:'النسخة الاحتياطية', text:'دير نسخة مشفّرة وخليها برا التيليفون — هي اللي كتحمي معلومات الزبناء والكريدي إلا ضاع.',
     action:'دير نسخة دابا', run:() => { go('settings'); setTimeout(() => exportBackup(), 350); }, spot:'#exportBtn'},
  ];
  const s = steps[tourStep];
  if (!s) { endTour(); return; }
  let root = document.getElementById('tourRoot');
  if (!root) { root = document.createElement('div'); root.id = 'tourRoot'; document.body.appendChild(root); }
  root.innerHTML = `<div class="tour-card" role="dialog" aria-label="تعليم حانوتي">
    <div class="tour-dots">${steps.map((_,i) => `<span class="tour-dot ${i===tourStep?'on':i<tourStep?'done':''}"></span>`).join('')}</div>
    <div class="tour-title">${esc(s.title)}</div>
    <p class="tour-text">${esc(s.text)}</p>
    <div class="tour-actions">
      <button class="btn btn-primary btn-sm" id="tourAction">${esc(s.action)}</button>
      <button class="btn btn-amber btn-sm" id="tourNext">${tourStep === steps.length-1 ? 'ساليت' : 'كمّلت، اللي بعدها'}</button>
      ${s.later ? '<button class="btn btn-ghost btn-sm" id="tourLater">من بعد</button>' : ''}
      <button class="link-btn" id="tourSkip">تخطى</button>
    </div></div>`;
  translateDom(root);
  setTimeout(() => tourSpot(s.spot), 350);
  root.querySelector('#tourAction').onclick = () => s.run();
  root.querySelector('#tourSkip').onclick = endTour;
  const later = root.querySelector('#tourLater');
  if (later) later.onclick = () => startTour(tourStep + 1);
  root.querySelector('#tourNext').onclick = () => {
    if (s.check && !s.check()) { toast(s.need || 'كمّل هاد الخطوة أولاً', 'error'); return; }
    if (tourStep >= steps.length - 1) { endTour(); toast('صافي، وجدتي حانوتك — بالتوفيق'); }
    else startTour(tourStep + 1);
  };
}

function showLock(notice = '') {
  const el = $('#lockScreen');
  el.hidden = false;
  /* جلسة خدام: شاشة القفل كتقبل كلمة سر الخدام نفسو وكتدخلو نيشان
     لوضع الخدام — ما خاصوش يعرف PIN ديال صاحب الحانوت */
  const lockWorker = S.settings.workerMode ? activeWorker() : null;
  let entered = '';
  el.innerHTML = `
    <img src="icons/icon-512.png" alt="">
    <div style="font-size:1.6rem;font-weight:900">${appName()}</div>
    <div style="color:#bfe3da">دخّل الرمز باش تفتح ${esc(S.settings.shopName)}</div>
    <div class="pin-dots" id="pinDots">${[0,1,2,3].map(()=>'<span class="pin-dot"></span>').join('')}</div>
    <div id="lockMsg" style="color:#ffd9a8;min-height:1.4em;font-size:.9rem">${esc(notice)}</div>
    <div class="pin-pad">
      ${[1,2,3,4,5,6,7,8,9].map(n=>`<button class="pin-key num" data-key="${n}">${n}</button>`).join('')}
      <span></span><button class="pin-key num" data-key="0">0</button>
      <button class="pin-key" data-key="del" aria-label="مسح">${icon('back')}</button>
    </div>
    ${lockWorker ? '' : '<button class="lock-forgot" id="lockForgotPin">نسيت الـPIN؟</button>'}
    <button class="lock-forgot" id="lockSignOut">تسجيل الخروج</button>
    ${lockWorker?.passHash ? `<div style="width:min(320px,86vw);margin-top:16px;text-align:start">
      <div style="color:#bfe3da;font-size:.9rem;margin-bottom:8px">ولا دخّل بكلمة سر الخدام <b data-no-i18n>${esc(lockWorker.name)}</b> باش تكمل في وضع الخدام</div>
      <input class="input" id="lockWorkerPass" type="password" autocomplete="current-password" placeholder="كلمة سر الخدام">
      <button class="btn btn-amber btn-block" id="lockWorkerGo" style="margin-top:10px">دخول كخدام</button>
    </div>` : ''}`;
  const lfp = $('#lockForgotPin', el); if (lfp) lfp.onclick = () => showPinReset();
  $('#lockSignOut', el).onclick = () => {
    Auth.signOut(); el.hidden = true; el.innerHTML = ''; showAuth();
  };
  const lockWorkerGo = $('#lockWorkerGo', el);
  if (lockWorkerGo) lockWorkerGo.onclick = async () => {
    const res = await Auth.worker(lockWorker.email || lockWorker.phone,
      $('#lockWorkerPass', el).value);
    if (res.error) { $('#lockMsg', el).textContent = res.error; return; }
    el.hidden = true; el.innerHTML = ''; lastActivity = Date.now();
    render();
  };
  const draw = () => $$('#pinDots .pin-dot', el).forEach((d,i)=>d.classList.toggle('full', i<entered.length));
  const msg = $('#lockMsg', el);
  let lockTimer = null;
  const refreshLock = () => {
    const remain = Math.ceil(((S.settings.pinLockedUntil || 0) - effectiveNow()) / 1000);
    if (remain > 0) {
      msg.textContent = `محاولات كثيرة غلط — تسنّى ${remain} ثانية وعاود`;
      lockTimer = setTimeout(refreshLock, 1000);
    } else if (msg.textContent.includes('تسنّى')) msg.textContent = '';
    return remain > 0;
  };
  refreshLock();
  $$('.pin-key', el).forEach(b => b.onclick = async () => {
    if (refreshLock()) return;
    const k = b.dataset.key;
    if (k === 'del') entered = entered.slice(0,-1);
    else if (entered.length < 4) entered += k;
    draw();
    if (entered.length === 4) {
      if (await verifyPin(entered)) {
        clearTimeout(lockTimer);
        DB.set('state', S);
        el.hidden = true; el.innerHTML=''; lastActivity = Date.now();
        if (S.settings.recoveryAckPending) { closeSheet(true); showRecoveryAckPending(); return; }
        render();
        if (!S.meta.onboarded) setTimeout(openOnboarding, 350);
      } else {
        /* عدّاد المحاولات والقفل المؤقت في verifyPin — هنا غير كنحفظو دابا */
        DB.set('state', S);
        el.classList.add('shake');
        msg.textContent = pinLockMessage() || 'الرمز غلط، عاود المحاولة';
        setTimeout(()=>{ el.classList.remove('shake'); entered=''; draw(); refreshLock(); }, 420);
      }
    }
  });
}

/* تبديل الـPIN المنسي من شاشة القفل بكلمة سر الحساب بوحدها؛
   واللي نسى كلمة السر حتى هي عندو طريق واضح لـ«نسيت كلمة السر»
   بكود الاسترجاع، ومن بعدها كيرجع لهنا يدير PIN جديد */
function showPinReset() {
  const el = $('#lockScreen');
  el.hidden = false;
  if (!S.settings.accountPassHash) {
    el.innerHTML = `
      <div class="auth-card lock-reset-card">
        <img src="icons/icon-512.png" alt="حانوتي" class="auth-logo">
        <div class="auth-title">نسيت الـPIN</div>
        <div class="warn-box" style="text-align:start">${icon('alert')}<span>ما عندكش كلمة سر حساب في هاد الجهاز، فما كاين حتى طريقة نبدّلو بيها الـPIN من شاشة القفل. الـPIN هو الدليل الوحيد هنا دابا.</span></div>
        <button class="btn btn-primary btn-block" id="pinResetBack">رجوع لإدخال الـPIN</button>
      </div>`;
    $('#pinResetBack', el).onclick = () => showLock();
    return;
  }
  el.innerHTML = `
    <div class="auth-card lock-reset-card">
      <img src="icons/icon-512.png" alt="حانوتي" class="auth-logo">
      <div class="auth-title">نسيت الـPIN</div>
      <div class="auth-sub">دخّل كلمة سر الحساب ودير رمز PIN جديد</div>
      <div class="field"><label>كلمة سر الحساب *</label>
        <input class="input" id="pinResetPass" type="password" autocomplete="current-password"></div>
      <div class="field"><label>رمز PIN جديد من 4 أرقام *</label>
        <input class="input num" id="pinResetNew" type="password" inputmode="numeric" maxlength="4" placeholder="••••"></div>
      <div class="field"><label>عاود رمز PIN الجديد *</label>
        <input class="input num" id="pinResetNew2" type="password" inputmode="numeric" maxlength="4" placeholder="••••"></div>
      <div class="tiny" id="pinResetErr" style="color:var(--red);min-height:1.4em;margin-bottom:8px;text-align:start"></div>
      <button class="btn btn-primary btn-block" id="pinResetGo">${icon('lock')} بدّل الـPIN</button>
      <button class="link-btn" id="pinResetForgotPass" style="margin-top:14px;display:block;margin-inline:auto">نسيت كلمة السر حتى هي؟</button>
      <button class="link-btn" id="pinResetBack" style="margin-top:6px;display:block;margin-inline:auto">رجوع لإدخال الـPIN</button>
    </div>`;
  $('#pinResetBack', el).onclick = () => showLock();
  $('#pinResetForgotPass', el).onclick = () =>
    showForgotPassword(() => showPinReset(), () => showPinReset());
  $('#pinResetGo', el).onclick = async () => {
    const r = await resetPinWithAccountPassword(
      $('#pinResetPass', el).value,
      $('#pinResetNew', el).value.trim(),
      $('#pinResetNew2', el).value.trim());
    if (r.error) { $('#pinResetErr', el).textContent = r.error; return; }
    showLock('تبدّل رمز PIN — دخّل الرمز الجديد باش تفتح');
  };
}

/* ---------- البداية ---------- */
function updateNetBadge() {
  const b = $('#netBadge');
  const online = navigator.onLine;
  b.textContent = online ? 'متصل' : 'بلا أنترنت — خدام عادي';
  b.classList.toggle('off', !online);
}
let lastActivity = Date.now(), hiddenAt = 0;
function setupAutoLock() {
  const bump = () => { lastActivity = Date.now(); };
  document.addEventListener('pointerdown', bump, {passive:true});
  document.addEventListener('keydown', bump);
  setInterval(() => {
    if (S?.settings.pinHash && $('#lockScreen').hidden &&
        Date.now() - lastActivity > 5 * 60 * 1000) { closeSheet(); showLock(); }
  }, 30000);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) hiddenAt = Date.now();
    else if (S?.settings.pinHash && $('#lockScreen').hidden &&
             hiddenAt && Date.now() - hiddenAt > 2 * 60 * 1000) { closeSheet(); showLock(); }
  });
}
async function init() {
  await DB.open();
  /* كنطلبو من المتصفح ما يمسحش البيانات إلا ضاقت المساحة */
  try { navigator.storage?.persist?.(); } catch {}
  const rawState = await DB.get('state');
  const stateReadError = DB._getError;
  S = normalizeState(rawState);
  if (S) {
    const hadInlinePhotos = (S.products || []).some(pr => pr && pr.photo);
    const hadRefs = (S.products || []).some(pr => pr && pr.photoRef);
    if (hadRefs) {
      const rawStore = await DB.get(PHOTO_STORE_KEY);
      rehydratePhotos(S, (rawStore && typeof rawStore === 'object') ? rawStore : {});
    }
    if ((hadInlinePhotos || hadRefs) && !S.meta.photoStoreMigrated) photoMigrationPending = true;
  }
  let recoveredFromSnapshot = false;
  if (!S) {
    /* البيانات الرئيسية ما صالحاش: كنرجعو للنسخة الداخلية قبل ما نبداو من الصفر */
    const internal = await DB.get('state-snapshot');
    S = normalizeState(internal?.state || internal);
    if (S) {
      const rawStore = await DB.get(PHOTO_STORE_KEY);
      rehydratePhotos(S, (rawStore && typeof rawStore === 'object') ? rawStore : {});
      recoveredFromSnapshot = true;
    }
  }
  if (!S && !stateReadError) {
    /* ما كاينة حالة ولكن كاينة نسخ نهارية: الحانوت كان هنا، ما نبداوش بالديمو فوقو */
    const list = await DB.get(DAILY_SNAPSHOTS_KEY);
    const latest = Array.isArray(list) ? list.find(x => x?.state) : null;
    if (latest) {
      S = normalizeState(JSON.parse(JSON.stringify(latest.state)));
      if (S) {
        const rawStore = await DB.get(PHOTO_STORE_KEY);
        rehydratePhotos(S, (rawStore && typeof rawStore === 'object') ? rawStore : {});
        recoveredFromSnapshot = true;
      }
    }
  }
  if (!S && stateReadError) {
    /* القراءة طاحت: ما نمسحوش وما نبداوش من الصفر — نعاودو المحاولة */
    document.body.innerHTML = '<div style="padding:40px 24px;text-align:center;font-family:sans-serif;line-height:2">'
      + '<h2>ما قدرناش نقراو معلوماتك</h2><p>البيانات باقية في الجهاز، غير القراءة تعثّرات. عاود فتح التطبيق.</p>'
      + '<button onclick="location.reload()" style="padding:12px 28px;font-size:1rem">عاود المحاولة</button></div>';
    return;
  }
  if (!S) { S = blankState(); save(); } /* الحانوت الجديد كيبدا خاوي */
  /* سجل أمان الجهاز كيتطبّق في كل تحميل، ماشي غير ملي كتسترجع نسخة:
     اللي بدّل ولا مسح record 'state' ما كيلقاش الحانوت مفتوح، حيت
     الـPIN والحساب والخطة كيرجعو من السجل المنفصل قبل البوابة.
     إلا ما كانش السجل أصلاً (جهاز قديم قبل هاد الميزة ولا أول مرة)
     كنخليو أمان الحالة كيفما هو وكنكتبو السجل منو — ترحيل بلا مسح.
     وإلا طاحت قراءة السجل ما كنعاودوش نكتبوه فوقو. */
  const sec = await DB.get(DEVICE_SECURITY_KEY);
  const secReadError = DB._getError;
  let restoredSecurity = false;
  if (sec && typeof sec === 'object' && !secReadError)
    restoredSecurity = applyDeviceSecurity(S, sec);
  if (recoveredFromSnapshot) {
    /* النسخة المسترجعة مجرّدة من الأسرار: إلا ما لقينا أمان الجهاز
       كنعلمو التاجر يعاود يحط الـPIN */
    S.settings.securityResetNeeded = !restoredSecurity;
    await persistState();
    if (!secReadError) persistDeviceSecurity();
    setTimeout(()=>toast(restoredSecurity
      ? 'رجعنا معلوماتك من النسخة الاحتياطية — الـPIN والحساب ديالك باقيين كيفما هما'
      : 'رجعنا معلوماتك من النسخة الاحتياطية، ولكن الـPIN والحساب ما لقيناهمش — عاود حط الـPIN من الإعدادات ← الأمان باش يبقى الحانوت مقفل', restoredSecurity ? undefined : 'error'), 800);
  } else if (!secReadError) {
    persistDeviceSecurity();
  }
  /* التفعيل كيتعاود التحقق من توقيع الكود المحفوظ في كل تشغيل،
     قبل ما تتحل البوابة ولا يترسم أي شيء بالخطة المدفوعة */
  /* أول تشغيل في هاد الجهاز كيتسجل مرة وحدة (v98): هو بداية
     التجربة. جهاز قديم عندو trialStartedAt كيبقى بيه بلا ما ترجع
     التجربة من جديد. */
  if (!S.meta.firstRunAt) S.meta.firstRunAt = S.meta.trialStartedAt || Date.now();
  /* ترحيل التصاور ملي كيتحل التطبيق (v98)، بعد ما تأكدنا أن
     التخزين خدام والقراءة ما طاحتش — ماشي غير ملي كيتسجل شي حاجة */
  if (photoMigrationPending && !stateReadError) await persistState();
  await verifyStoredActivation();
  touchClock();
  AUDIT_TAMPERED = !verifyAuditChain(S.auditLog, ANCHORED_AUDIT_HEAD);
  if (!secReadError) persistDeviceSecurity();
  ensureDailySnapshot();
  restoreRouteOnLoad();
  restoreCart();
  setupTabGuard();
  setupAutoLock();
  $('#lockBtn').onclick = () => { if (S.settings.pinHash) showLock(); };
  updateNetBadge();
  window.addEventListener('online', () => { updateNetBadge(); maybeAutoUpdateCheck(); });
  window.addEventListener('offline', updateNetBadge);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeSheet(); });
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    navigator.serviceWorker.register('sw.js').then(r=>r.update()).catch(()=>{});
  }
  const gate = recoveryGateAction();
  if (gate === 'auth') showAuth();
  else if (gate === 'lock') showLock();
  else if (gate === 'pending') showRecoveryAckPending();
  else { render(); if (!S.meta.onboarded) setTimeout(openOnboarding, 900); }
  setTimeout(() => $('#splash')?.classList.add('hide'), 650);
  setTimeout(maybeAutoUpdateCheck, 1800);
}
document.addEventListener('DOMContentLoaded', init);
