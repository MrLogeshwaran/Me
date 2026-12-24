import { $, $$, ACCENTS, GS, flair, reduced } from '../../lib/dom.js'
import { splitLetters, stampIn } from '../../lib/letters.js'
import { SFX } from '../../lib/sfx.js'
import { initShapeFx } from '../../lib/shapeFx.js'

export function initAward(){
  const aw = $(".aw");
  if (!aw) return;
  const btn = $(".aw-btn", aw), lbl = $(".aw-lbl", aw), rim = $(".aw-rim-text", aw), panel = $(".aw-panel", aw), sc = $(".sc", aw.parentNode);
  const RIM = { open: "Close × Close × Close × Close × Close × Close × ", shut: rim.textContent };
  const lines = $$(".aw-t", aw), box = $(".aw-in", aw);
  const pct = n => Math.round(n * 100) / 100 + "%";
  const dome = (pad = 0) => {
    const W = aw.offsetWidth, H = aw.offsetHeight, rx = W * (innerWidth < 760 ? .96 : innerWidth < 1100 ? .72 : .56);
    const dx = box.offsetWidth / 2 + 32, dy = H - box.offsetTop + 32;
    const ry = Math.max(H * .6, dy / Math.sqrt(Math.max(.05, 1 - (dx / rx) ** 2)));
    return "ellipse(" + pct(rx / W * 100 + pad) + " " + pct(ry / H * 100 + pad * 1.8) + " at 50% 100%)";
  };
  let tl = null, built = false;
  function build(){
    if (built) return;
    built = true;
    lines.forEach(splitLetters);
    const rings = ACCENTS.map(c => {
      const r = document.createElement("i");
      r.className = "aw-ring";
      r.style.background = c;
      return $(".aw-fx", aw).appendChild(r);
    });
    if (GS){
      tl = gsap.timeline({ paused: true, defaults: { duration: 1, ease: "expo.inOut" } });
      rings.forEach((r, i) => tl.to(r, { clipPath: () => dome(rings.length - i) }, i * .08));
      const rise = { y: 0, autoAlpha: 1, duration: .5, ease: "power3.out" };
      tl.to(panel, { clipPath: () => dome() }, rings.length * .08)
        .addLabel("in", "-=.45")
        .fromTo($(".aw-kick", panel), { y: 20, autoAlpha: 0 }, rise, "in")
        .add(stampIn(lines[0]), "in+=.1")
        .add(stampIn(lines[1]), "in+=.35")
        .fromTo($(".aw-cta", panel), { y: 20, autoAlpha: 0 }, rise, "in+=.55");
    } else {
      aw.classList.add("no-gs");
      lines.forEach(l => l.classList.add("is-idle"));
    }
    flair(aw, ".aw-cta");
    initShapeFx($(".aw-trail", aw), panel);
  }

  function set(open){
    build();
    aw.classList.toggle("is-open", open);
    panel.inert = !open;
    sc.inert = open;
    btn.setAttribute("aria-expanded", String(open));
    lbl.textContent = open ? "Close the GSAP Showcase award" : "Show the GSAP Showcase award";
    rim.textContent = open ? RIM.open : RIM.shut;
    if (open) SFX.play("play-pop-1", .55, .95 + Math.random() * .1);
    else if (tl) lines.forEach(l => l.classList.remove("is-idle"));
    if (!tl) return;
    if (open && !tl.progress()) tl.getTweensOf($$(".aw-ring, .aw-panel", aw)).forEach(t => t.invalidate());
    if (reduced) return void tl.progress(open ? 1 : 0);
    tl.timeScale(open ? 1 : 1.4)[open ? "play" : "reverse"]();
  }

  ["pointerenter", "focus", "touchstart"].forEach(t => btn.addEventListener(t, build, { once: true, passive: true }));
  btn.addEventListener("click", () => set(!aw.classList.contains("is-open")));
  aw.addEventListener("scroll", () => { aw.scrollTop = 0; });
  addEventListener("keydown", e => { if (e.key === "Escape" && aw.classList.contains("is-open")){ set(false); btn.focus(); } });
  const rimEl = $(".aw-rim", aw);
  const spin = !reduced && rimEl.animate ? rimEl.animate([{ transform: "rotate(0deg)" }, { transform: "rotate(-360deg)" }], { duration: 16000, iterations: Infinity }) : null;
  if (spin){
    const rate = { v: 1 };
    const speed = s => e => {
      if (e.pointerType && e.pointerType !== "mouse") return;
      if (!GS) return spin.updatePlaybackRate(s);
      gsap.to(rate, { v: s, duration: .6, ease: "power2.out", overwrite: true, onUpdate: () => spin.updatePlaybackRate(rate.v) });
    };
    ["pointerenter", "focus"].forEach(t => btn.addEventListener(t, speed(2.2)));
    ["pointerleave", "blur"].forEach(t => btn.addEventListener(t, speed(1)));
    new IntersectionObserver(([e]) => e.isIntersecting ? spin.play() : spin.pause()).observe(btn);
  }
}
