// Runs once, after React has put the page on screen (see main.jsx).
import './components/BackToTop/backToTop.js'
import './components/ContactForm/contactForm.js'
import './components/Drawer/drawer.js'
import './components/Lightbox/lightbox.js'
import './components/SkipLink/skipLink.js'
import './components/SoundMenu/soundMenu.js'
import './components/Topbar/brand.js'
import { renderCoaster } from './components/Coaster/coaster.js'
import { startFooterWave } from './components/Footer/footer.js'
import { startProgress } from './components/ProgressBar/progressBar.js'
import { showcaseRender } from './components/Showcase/showcase.js'
import { splitLetters } from './lib/letters.js'
import { initAward } from './components/Award/award.js'
import { HERO } from './components/Hero/hero.js'
import { startStepRow } from './components/Process/process.js'
import { reduced, $$, $, GS } from './lib/dom.js'
import { animatePage } from './lib/pageAnimations.js'
import { applyRoute, initEmbeds, routeFromHash } from './lib/router.js'
import { initShapeFx } from './lib/shapeFx.js'
import { app } from './lib/state.js'

showcaseRender();
$$("[data-letters]").forEach(splitLetters);
renderCoaster();
applyRoute(routeFromHash());
startProgress();
startFooterWave();
startStepRow();

if (!reduced){
  const away = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle("is-away", !e.isIntersecting)), { rootMargin: "100px 0px" });
  $$(".ly, .stamp, .hop, .pr-title, .a5-deck, .a5-head, .a5-words, .embed-loader, .c3-s").forEach(el => away.observe(el));
  let s = 0;
  setInterval(() => { s = (s + 1) % 7; $$(".morph").forEach(el => { if (!el.closest(".ly-hint")) el.dataset.s = s; }); }, 2000);
}
$("#year").textContent = new Date().getFullYear();
initShapeFx($("#contact-fx"), $("#page-contact"));
initShapeFx($("#skills-fx"), $("#skills-tinted"));
$$(".band-fx").forEach(fx => initShapeFx(fx, fx.closest(".band")));
initAward();

const loader = $("#loader");
if (!loader){
  document.documentElement.classList.remove("booting");
  document.documentElement.classList.add("lifted");
} else {
  let lifted = false;
  const lift = () => {
    if (lifted) return;
    lifted = true;
    app.booting = false;
    document.documentElement.classList.remove("booting");
    initEmbeds();
    animatePage(app.current);
    if (GS) gsap.globalTimeline.pause();
    const nav = performance.getEntriesByType("navigation")[0];
    let saved = null;
    try { saved = sessionStorage.getItem("ws-scroll"); sessionStorage.removeItem("ws-scroll"); } catch (e) {}
    if (saved && nav && (nav.type === "reload" || nav.type === "back_forward")){
      const i = saved.lastIndexOf("|");
      if (saved.slice(0, i) === location.hash) scrollTo(0, +saved.slice(i + 1));
    }
    const stop = Math.max(3200, performance.now() + 300);
    let prev = 0, calm = 0, waited = 0;
    const settle = t => {
      if (prev){ calm = t - prev < 25 ? calm + 1 : 0; waited += t - prev; }
      prev = t;
      if (calm < 3 && waited < 1500 && t < stop) return requestAnimationFrame(settle);
      if (GS) gsap.globalTimeline.resume();
      loader.classList.add("out");
      document.documentElement.classList.add("lifted");
      setTimeout(() => loader.remove(), 900);
    };
    const soon = $$(".sc-slide img", $("#page-" + app.current));
    soon.forEach(img => { img.loading = "eager"; });
    Promise.race([Promise.all(soon.map(img => img.decode().catch(() => {}))), new Promise(r => setTimeout(r, Math.min(800, stop - performance.now())))])
      .then(() => requestAnimationFrame(settle));
  };
  const lcp = app.current === "portfolio" && HERO.photo;
  Promise.all([
    document.fonts ? document.fonts.ready : null,
    lcp && !lcp.complete ? new Promise(r => { lcp.addEventListener("load", r); lcp.addEventListener("error", r); }) : null,
    document.readyState === "complete" ? null : new Promise(r => addEventListener("load", r, { once: true }))
  ]).then(() => setTimeout(lift, Math.max(0, 700 - performance.now())));
  setTimeout(lift, Math.max(0, 2500 - performance.now()));
}

if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (GS) ScrollTrigger.refresh(); });
addEventListener("load", () => { initEmbeds(); if (GS) ScrollTrigger.refresh(); });
