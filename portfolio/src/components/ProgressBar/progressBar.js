import { GS } from '../../lib/dom.js'

export function startProgress(){
  if (!GS) return;
  gsap.to("#progress", { scaleX: 1, ease: "none", scrollTrigger: { start: 0, end: "max", scrub: .3 } });
}
