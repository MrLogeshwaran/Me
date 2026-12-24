import { FEATURED, PROJECTS, CATS } from '../../data/projects.js'
import { IMG_BASE, loadingArt, GS, reduced, esc, ACCENTS, $$, wrap, $, pad2, flair } from '../../lib/dom.js'

function shotHTML(imgFile, sizes, phone){
  const src = imgFile ? IMG_BASE + imgFile : "", set = /^Projects\//.test(imgFile || "");
  const img = '<img src="' + src + '"' +
    (set ? ' srcset="' + src.replace(/\.webp$/, "-360.webp") + ' 360w, ' + src.replace(/\.webp$/, "-720.webp") + ' 720w, ' + src + ' 1440w" sizes="' + sizes + '"' : '') +
    ' alt="" loading="lazy" decoding="async" onload="this.classList.add(\'ready\')" onerror="this.remove()">';
  return '<div class="shot">' +
    '<div class="art">' + loadingArt() + '</div>' +
    (!imgFile ? '' : set && phone
      ? '<picture><source media="(max-width: 760px)" srcset="' + src.replace(/\.webp$/, "-m.webp") + '">' + img + '</picture>'
      : img) +
    '</div>';
}


export const SC = new WeakMap();
const scMotion = () => GS && !reduced;
const ARROW = d => '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + (d < 0 ? "M19 12H5M11 6l-6 6 6 6" : "M5 12h14M13 6l6 6-6 6") + '"/></svg>';
const scWords = s => s.split(/\s+/).map(w => '<span class="w"><span>' + esc(w) + '</span></span>').join(" ");

function showcaseHTML(){
  const items = FEATURED.map(f => ({ f, p: PROJECTS.find(x => x.t === f.key) })).filter(x => x.p), n = items.length;
  const ink = i => ' style="--accent: ' + ACCENTS[i % 4] + '"';
  const about = ({ f, p }) => CATS[p.cat] + " · " +
    (f.metric ? f.metric.n.toLocaleString("en") + f.metric.unit + " " + f.metric.text : f.note || p.desc);
  return '<div class="sc-stage">' + items.map(({ p }, i) =>
      '<div class="sc-slide" role="group" aria-roledescription="slide" aria-label="' + (i + 1) + " of " + n + '"' + ink(i) + '>' +
      (p.url ? '<a class="sc-media" href="' + esc(p.url) + '" target="_blank" rel="noopener" tabindex="-1" aria-hidden="true" draggable="false">' : '<div class="sc-media">') +
      shotHTML(p.img, "(max-width: 760px) 76vw, 64vw", true) + '<i class="sc-wipe"></i>' + (p.url ? '</a>' : '</div>') + '</div>').join("") + '</div>' +
    '<div class="shell sc-foot">' +
      '<div class="sc-text">' +
        '<div class="sc-titles">' + items.map(({ p }, i) => '<h3 class="sc-title"' + ink(i) + '>' + (p.url
          ? '<a href="' + esc(p.url) + '" target="_blank" rel="noopener">' + scWords(p.t) + ' <span class="w sc-arrow" aria-hidden="true"><span>↗</span></span></a>'
          : scWords(p.t)) + '</h3>').join("") + '</div>' +
        '<div class="sc-lines">' + items.map((x, i) => '<p class="sc-line"' + ink(i) + '>' + esc(about(x)) + '</p>').join("") + '</div>' +
      '</div>' +
      '<div class="sc-controls">' +
        '<span class="sc-count" aria-hidden="true"></span>' +
        '<button class="sc-btn" type="button" data-step="-1" aria-label="Previous project">' + ARROW(-1) + '</button>' +
        '<button class="sc-btn sc-btn--next" type="button" data-step="1" aria-label="Next project">' + ARROW(1) + '</button>' +
      '</div>' +
      '<p class="sr-only sc-live" aria-live="polite" aria-atomic="true"></p>' +
    '</div>';
}

function scPlace(root){
  const st = SC.get(root), slides = $$(".sc-slide", root), n = slides.length;
  if (!n || !slides[0].offsetWidth) return;
  const step = slides[0].offsetWidth * .98;
  slides.forEach((el, i) => {
    let d = wrap(i - st.pos, n);
    if (d >= n / 2) d -= n;
    const a = Math.min(1, Math.abs(d));
    el.style.transform = "translate(-50%,-50%) translateX(" + (d * step).toFixed(1) + "px) scale(" + (1 - .2 * a).toFixed(4) + ")";
    el.style.opacity = (1 - .35 * a).toFixed(3);
    el.style.zIndex = 9 - Math.round(Math.abs(d) * 2);
  });
}

function scState(root){
  const st = SC.get(root), slides = $$(".sc-slide", root), n = slides.length, at = wrap(st.at, n);
  slides.forEach((el, i) => { el.classList.toggle("is-active", i === at); el.setAttribute("aria-hidden", String(i !== at)); });
  $$(".sc-title", root).forEach((el, i) => {
    el.classList.toggle("is-active", i === at);
    el.setAttribute("aria-hidden", String(i !== at));
    const link = $("a", el);
    if (link) link.tabIndex = i === at ? 0 : -1;
  });
  $$(".sc-line", root).forEach((el, i) => el.classList.toggle("is-active", i === at));
  $(".sc-count", root).textContent = pad2(at + 1) + " / " + pad2(n);
}

function scText(root, from, to){
  const st = SC.get(root), t = $$(".sc-title", root), l = $$(".sc-line", root);
  if (st.tl) st.tl.progress(1);
  const leave = [t[from], l[from]];
  leave.forEach(el => el.classList.add("is-leaving"));
  st.tl = gsap.timeline({ onComplete: () => leave.forEach(el => el.classList.remove("is-leaving")) })
    .to($$(".w > span", t[from]), { yPercent: 110, duration: .3, ease: "power2.in", stagger: .02 })
    .to(l[from], { yPercent: -110, duration: .3, ease: "power2.in" }, 0)
    .fromTo($$(".w > span", t[to]), { yPercent: 110 }, { yPercent: 0, duration: .6, ease: "power3.out", stagger: .04 }, .25)
    .fromTo(l[to], { yPercent: -110 }, { yPercent: 0, duration: .5, ease: "power3.out" }, .32);
}

function scGo(root, k){
  const st = SC.get(root), n = $$(".sc-slide", root).length, from = wrap(st.at, n), to = wrap(k, n);
  if (to === from) return;
  st.at = k;
  scState(root);
  $(".sc-live", root).textContent = $$(".sc-title", root)[to].textContent.replace("↗", "").trim() + ", " + (to + 1) + " of " + n;
  if (!scMotion()){ st.pos = k; scPlace(root); return; }
  gsap.to(st, { pos: k, duration: .9, ease: "power3.inOut", overwrite: true, onUpdate: () => scPlace(root) });
  scText(root, from, to);
}

function initShowcase(root){
  SC.set(root, { pos: 0, at: 0, tl: null });
  let downX = null, swiped = false;
  const step = d => scGo(root, SC.get(root).at + d);
  root.addEventListener("click", e => {
    const btn = e.target.closest(".sc-btn");
    if (btn) return step(+btn.dataset.step);
    const slide = e.target.closest(".sc-slide");
    if (!slide) return;
    if (swiped){ e.preventDefault(); swiped = false; return; }
    const slides = $$(".sc-slide", root), n = slides.length, st = SC.get(root);
    let d = wrap(slides.indexOf(slide) - wrap(st.at, n), n);
    if (d > n / 2) d -= n;
    if (d){ e.preventDefault(); step(d); }
  });
  root.addEventListener("keydown", e => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    e.preventDefault();
    step(e.key === "ArrowRight" ? 1 : -1);
  });
  root.addEventListener("pointerdown", e => { swiped = false; if (e.target.closest(".sc-stage")) downX = e.clientX; });
  root.addEventListener("dragstart", e => e.preventDefault());
  root.addEventListener("pointerup", e => {
    if (downX === null) return;
    const dx = e.clientX - downX;
    downX = null;
    if (Math.abs(dx) > 50){ swiped = true; step(dx < 0 ? 1 : -1); }
  });
  root.addEventListener("pointercancel", () => { downX = null; });
  flair(root, ".sc-btn");
  new ResizeObserver(() => scPlace(root)).observe(root);
}

export function showcaseRender(){
  $$("[data-showcase]").forEach(root => {
    if (!SC.has(root)) initShowcase(root);
    const st = SC.get(root);
    if (GS){ gsap.killTweensOf(st); if (st.tl) st.tl.kill(); }
    st.tl = null;
    st.pos = st.at;
    root.innerHTML = showcaseHTML();
    scState(root);
    scPlace(root);
  });
}
