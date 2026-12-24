import { $, esc, pad2, reduced, $$ } from '../../lib/dom.js'

const lb = $("#lightbox"), lbCard = $(".lb-card", lb), lbMedia = $(".lb-media", lb);
let lbItems = [], lbAt = 0, lbFrom = null, swipeX = null, swiped = false;
function lbShow(i, dir){
  lbAt = (i + lbItems.length) % lbItems.length;
  const el = lbItems[lbAt], img = $("img", el), src = el.dataset.lbSrc || (img && img.currentSrc) || "";
  const inks = getComputedStyle($(".ph", el) || el);
  ["--accent", "--accent-2"].forEach(v => lbCard.style.setProperty(v, inks.getPropertyValue(v)));
  lbMedia.innerHTML = src ? '<img src="' + esc(src) + '" alt="' + esc(img ? img.alt : "") + '">' : '<div class="ph"></div>';
  $(".lb-cap", lb).textContent = el.dataset.lbCap || (img && img.alt) || "";
  $(".lb-count", lb).textContent = pad2(lbAt + 1) + " / " + pad2(lbItems.length);
  lbCard.style.rotate = (lbAt % 2 ? 1.5 : -1.5) + "deg";
  if (dir && !reduced) lbCard.animate([{ opacity: 0, transform: "translateX(" + dir * 48 + "px)" }, { opacity: 1, transform: "none" }],
    { duration: 300, easing: "cubic-bezier(.22,1,.36,1)" });
}
const lbStep = dir => { if (lbItems.length > 1) lbShow(lbAt + dir, dir); };
document.addEventListener("click", e => {
  const el = e.target.closest("[data-lb]");
  if (!el || lb.open) return;
  lbItems = $$('[data-lb="' + CSS.escape(el.dataset.lb) + '"]');
  lbFrom = el;
  lb.classList.toggle("lb-single", lbItems.length < 2);
  lbShow(lbItems.indexOf(el));
  lb.showModal();
});
$(".lb-prev", lb).addEventListener("click", () => lbStep(-1));
$(".lb-next", lb).addEventListener("click", () => lbStep(1));
$(".lb-close", lb).addEventListener("click", () => lb.close());
lb.addEventListener("wheel", e => e.preventDefault(), { passive: false });
lb.addEventListener("keydown", e => {
  if (e.key === "ArrowLeft" || e.key === "ArrowRight"){ e.preventDefault(); lbStep(e.key === "ArrowRight" ? 1 : -1); }
  else if (["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End"].indexOf(e.key) > -1) e.preventDefault();
});
lb.addEventListener("pointerdown", e => { swipeX = e.clientX; swiped = false; });
lb.addEventListener("pointerup", e => {
  const dx = swipeX === null ? 0 : e.clientX - swipeX;
  swipeX = null;
  if (Math.abs(dx) > 50){ swiped = true; lbStep(dx < 0 ? 1 : -1); }
});
lb.addEventListener("click", e => { if (e.target === lb && !swiped) lb.close(); });
lb.addEventListener("close", () => { if (lbFrom) lbFrom.focus({ preventScroll: true }); });
