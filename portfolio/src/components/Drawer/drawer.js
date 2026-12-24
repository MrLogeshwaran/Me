import { $, GS, reduced } from '../../lib/dom.js'

const drawer = $("#drawer"), scrim = $("#scrim");
function setDrawer(open){
  if (open === drawer.classList.contains("open")) return;
  drawer.classList.toggle("open", open);
  scrim.classList.toggle("open", open);
  const hadFocus = drawer.contains(document.activeElement);
  drawer.inert = !open;
  if (open) $("#close-drawer").focus();
  else if (hadFocus) $("#burger").focus();
  $("#burger").setAttribute("aria-expanded", String(open));
  document.body.style.overflow = open ? "hidden" : "";
  if (open && GS && !reduced) gsap.from("#drawer a[data-route]", { x: 26, opacity: 0, duration: .5, stagger: .05, ease: "power3.out", delay: .12 });
}
$("#burger").addEventListener("click", () => setDrawer(true));
$("#close-drawer").addEventListener("click", () => setDrawer(false));
scrim.addEventListener("click", () => setDrawer(false));
drawer.addEventListener("click", e => { if (e.target.closest("a[data-route]")) setDrawer(false); });
addEventListener("keydown", e => { if (e.key === "Escape") setDrawer(false); });
matchMedia("(max-width: 1040px)").addEventListener("change", e => { if (!e.matches) setDrawer(false); });
