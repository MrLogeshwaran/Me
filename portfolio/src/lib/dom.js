export const $  = (s, r) => (r || document).querySelector(s);
export const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
export const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
export const coarse  = matchMedia("(pointer: coarse)").matches;

export const GS = !!(window.gsap && window.ScrollTrigger);
if (GS){ gsap.registerPlugin(ScrollTrigger); ScrollTrigger.config({ ignoreMobileResize: true }); }

export const IMG_BASE  = "Images/";

export function store(k, v){
  try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); }
  catch (e) { return null; }
}
export const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;" })[c]);
export const clamp = (a, b, v) => v < a ? a : v > b ? b : v;

export const ACCENTS = ["var(--pink)", "var(--blue)", "var(--yellow)", "var(--mint)"];


export function loadingArt(){
  return '<span class="loading" role="img" aria-label="Loading preview">' + ACCENTS.slice(0, 3).map((c, i) =>
    '<i class="pulse-dot" style="--c: ' + c + '; animation-delay: ' + (i * .16) + 's"></i>').join("") + '</span>';
}

export function whenNear(el, start){
  let started = false, wait = 0;
  const go = () => {
    if (started) return;
    started = true;
    removeEventListener("scroll", later);
    start();
  };
  function later(){
    clearTimeout(wait);
    wait = setTimeout(() => "requestIdleCallback" in window ? requestIdleCallback(go, { timeout: 1000 }) : go(), 300);
  }
  const io = new IntersectionObserver(entries => {
    if (!entries.some(e => e.isIntersecting)) return;
    io.disconnect();
    addEventListener("scroll", later, { passive: true });
    later();
  }, { rootMargin: "100% 0px" });
  io.observe(el);
}

export const f1 = n => +n.toFixed(1);
export const pad2 = n => String(n).padStart(2, "0");

export const photo = (src, alt) => '<span class="ph">' + (src ? '<img src="' + esc(src) + '" alt="' + esc(alt || "") + '" loading="lazy" decoding="async" onerror="this.remove()">' : '') + '</span>';
export const inks = i => "--accent:" + ACCENTS[i % 4] + ";--accent-2:" + ACCENTS[(i + 1) % 4];
export const art = (src, cls, style) => '<img src="' + src + '" alt="" loading="lazy" decoding="async"' +
  (cls ? ' class="' + cls + '"' : '') + (style ? ' style="' + style + '"' : '') + '>';
export const wrap = (a, n) => ((a % n) + n) % n;

export function flair(el, sel){
  const at = e => {
    const b = e.target.closest(sel);
    if (!b || b.contains(e.relatedTarget)) return;
    const r = b.getBoundingClientRect();
    b.style.setProperty("--fx", clamp(0, r.width, e.clientX - r.left) + "px");
    b.style.setProperty("--fy", clamp(0, r.height, e.clientY - r.top) + "px");
  };
  el.addEventListener("pointerover", at);
  el.addEventListener("pointerout", at);
}
