import { $, GS, reduced, clamp } from '../../lib/dom.js'
import { makeWave } from '../../lib/wave.js'

export function startFooterWave(){
  const svg = $("#foot-wave");
  if (!svg) return;
  const wave = makeWave(svg), DT = 1 / 120;
  let visible = false, acc = 0, on = false;
  new ResizeObserver(() => { wave.size(svg.clientWidth); wave.draw(); }).observe(svg);
  if (!GS || reduced) return;
  const run = (time, dtMs) => {
    acc = Math.min(acc + Math.min(dtMs, 50) / 1000, DT * 5);
    while (acc >= DT && wave.awake){ wave.step(DT); acc -= DT; }
    wave.draw();
    if (!wave.awake || !visible) sleep();
  };
  const sleep = () => { if (on){ gsap.ticker.remove(run); on = false; } };
  const wake = () => { if (visible && wave.awake && !on){ on = true; acc = 0; gsap.ticker.add(run); } };
  new IntersectionObserver(([en]) => { visible = en.isIntersecting; visible ? wake() : sleep(); }).observe(svg);
  let lastY = null;
  addEventListener("scroll", () => {
    if (!visible){ lastY = null; return; }
    const y = scrollY, dy = lastY === null ? 0 : y - lastY;
    lastY = y;
    wave.jiggle(dy); wake();
  }, { passive: true });
  if (!matchMedia("(hover: hover) and (pointer: fine)").matches) return;
  let px = 0, py = 0, pt = 0;
  addEventListener("pointermove", e => {
    if (!visible) return;
    const r = svg.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    const now = performance.now(), dt = Math.max(8, now - pt) / 1000;
    if (now - pt < 120 && x >= 0 && x <= r.width && y > wave.surface(x) - 24 && y < r.height)
    { wave.poke(x, clamp(-700, 700, (y - py) / dt) * .18 + Math.min(900, Math.abs(x - px) / dt) * .09); wake(); }
    px = x; py = y; pt = now;
  }, { passive: true });
}
