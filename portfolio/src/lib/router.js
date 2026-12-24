import { site } from '../data/site.js'
import { OS } from '../components/LivePreview/livePreview.js'
import { PLAY } from '../components/PlayDesk/playDesk.js'
import { ABOUT } from '../components/RecordPlayer/recordPlayer.js'
import { $, $$, GS, reduced } from './dom.js'
import { splitLetters } from './letters.js'
import { animatePage, leavePage } from './pageAnimations.js'
import { app } from './state.js'

export function initEmbeds(){
  if (app.booting) return;
  OS.start();
  if (app.current === "play") PLAY.arm();
}

const ROUTES = ["portfolio","about","projects","play","contact"];
const TITLES = {
  portfolio: document.title,
  about: "About · " + site.name, projects: "Projects · " + site.name,
  play: "Playground · " + site.name, contact: "Contact · " + site.name
};
const contactTitle = $(".c3-title"), contactDefault = contactTitle.textContent;
let contactFrom = null;
document.addEventListener("click", e => { const a = e.target.closest('a[href="#contact"]'); if (a) contactFrom = a.dataset.contactTitle; });
history.scrollRestoration = "manual";
addEventListener("pagehide", () => { try { sessionStorage.setItem("ws-scroll", location.hash + "|" + Math.round(scrollY)); } catch (e) {} });
export function applyRoute(route){
  app.current = route;
  ROUTES.forEach(r => { $("#page-" + r).hidden = (r !== route); });
  document.documentElement.classList.remove("boot-away");
  $$(".sc-slide.is-active img, #a5-cover", $("#page-" + route)).forEach(img => { img.loading = "eager"; img.fetchPriority = "high"; });
  if (route !== "about") ABOUT.leave();
  if (route !== "play") PLAY.leave();
  $$("[data-route]").forEach(a => {
    if (a.dataset.route === route) a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  });
  document.title = TITLES[route];
  if (route === "contact"){ contactTitle.textContent = contactFrom || contactDefault; splitLetters(contactTitle); }
  contactFrom = null;
  initEmbeds();
  if (!app.booting) animatePage(route);
}
const pageTop = () => { leavePage(); scrollTo({ top: 0, behavior: "auto" }); };
const wipe = $("#wipe"), wipeLayers = $$("#wipe i");
let wiping = null;
function wipeTo(route, scroll){
  if (wiping) wiping.progress(1);
  pickWipe();
  wipe.classList.toggle("rev", ROUTES.indexOf(route) < ROUTES.indexOf(app.current));
  wiping = gsap.timeline({ onComplete(){ wiping = null; } })
    .set(wipe, { visibility: "visible" })
    .fromTo(wipeLayers, { xPercent: -100 }, { xPercent: 0, duration: .45, ease: "power2.inOut", stagger: .035 })
    .add(() => {
      if (scroll) pageTop();
      applyRoute(route);
    })
    .to(wipeLayers, { xPercent: 100, duration: .5, ease: "power2.inOut", stagger: { each: .035, from: "end" } })
    .set(wipe, { visibility: "hidden" });
}

export function routeFromHash(){
  const r = location.hash.slice(1).split(/[?&/]/)[0].toLowerCase(), route = ROUTES.indexOf(r) > -1 ? r : "portfolio";
  if (location.hash && location.hash !== "#" + route) history.replaceState(history.state, "", location.pathname + location.search + "#" + route);
  return route;
}

function go(route, scroll){
  if (GS && !reduced && route !== app.current) return wipeTo(route, scroll);
  if (scroll) pageTop();
  if (document.startViewTransition && !reduced) document.startViewTransition(() => applyRoute(route));
  else applyRoute(route);
}
addEventListener("hashchange", () => go(routeFromHash(), true));
