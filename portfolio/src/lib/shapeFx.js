import { GS, reduced, coarse, ACCENTS } from './dom.js'

export function initShapeFx(host, page){
  if (!host || !page || !GS || reduced || coarse) return;

  const SHAPES = ["fx-circle", "fx-square", "fx-triangle", "fx-diamond", "fx-pentagon", "fx-star"];
  const POOL_SIZE = 10;
  const pool = [];
  for (let i = 0; i < POOL_SIZE; i++){
    const el = document.createElement("span");
    el.className = "fx-shape";
    host.appendChild(el);
    pool.push(el);
  }
  let cursor = 0, lastX = -999, lastY = -999;

  const isInteractive = t => !!t.closest("input, textarea, button, a, select, details, summary, label");

  function burst(clientX, clientY){
    const el = pool[cursor % pool.length]; cursor++;
    const rect = host.getBoundingClientRect();
    const size = gsap.utils.random(10, 20);
    gsap.killTweensOf(el);
    el.className = "fx-shape " + SHAPES[Math.floor(gsap.utils.random(0, SHAPES.length))];
    el.style.background = "color-mix(in srgb, " + ACCENTS[Math.floor(gsap.utils.random(0, ACCENTS.length))] + " 80%, transparent)";
    gsap.set(el, { clearProps: "transform,opacity" });
    gsap.set(el, {
      x: clientX - rect.left + gsap.utils.random(-10, 10),
      y: clientY - rect.top + gsap.utils.random(-10, 10),
      width: size, height: size, opacity: 0, scale: 0,
      rotate: gsap.utils.random(-40, 40)
    });
    gsap.timeline()
      .to(el, { opacity: 1, scale: 1, duration: .35, ease: "back.out(2.5)" })
      .to(el, { y: "+=" + gsap.utils.random(40, 80), opacity: 0, duration: .7, ease: "power1.in" }, .15);
  }

  page.addEventListener("pointermove", e => {
    if (e.pointerType !== "mouse") return;
    if (isInteractive(e.target)) return;
    if (Math.hypot(e.clientX - lastX, e.clientY - lastY) < 26) return;
    lastX = e.clientX; lastY = e.clientY;
    burst(e.clientX, e.clientY);
  });
}
