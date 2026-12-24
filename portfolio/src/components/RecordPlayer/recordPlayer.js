import { GS, reduced, $, $$, IMG_BASE } from '../../lib/dom.js'
import { SFX } from '../../lib/sfx.js'

export const ABOUT = (() => {
  const animate = GS && !reduced;
  const deck = $("#deck"), disc = $("#disc"), play = $("#a5-play"), head = $(".a5-head"), tracks = $$(".a5-track");
  const code = $(".a5-more .codeblock"), cover = $("#a5-cover"), labelImg = $("#a5-label"), cap = $("#a5-cap");
  const PHOTOS = [
    { src: IMG_BASE + "Me/logeshwaran-suit.webp", alt: "Logeshwaran", cap: "Hi, that's me, all dressed up" },
    { src: IMG_BASE + "Me/about-us-2.webp", alt: "Logeshwaran on a Ferris wheel at a fair", cap: "Best seat at the fair" },
    { src: IMG_BASE + "Me/about-us-3.webp", alt: "Logeshwaran outdoors in a garden", cap: "Fresh air, no screens" }
  ];
  const SKIP = ["Too cool? Skip ahead", "Hit me with another one", "Swap out this guy", "Wait, there's more?"];
  let at = 0, photo = 0, skip = 0, playing = false, timer = 0, swapping = null, preloaded = false;

  const label = () => {
    play.innerHTML = '<span aria-hidden="true">' + (playing ? "❚❚" : "▶︎") + '</span> ' + (playing ? "Pause" : "Play");
  };
  function show(n){
    deck.classList.replace("v" + at, "v" + n);
    at = n;
    tracks.forEach((tr, k) => tr.classList.toggle("is-on", k === n));
  }
  const crackle = SFX.loop("vinyl-effect-loop");
  let turning = false, seen = false;
  const onScreen = () => { const r = deck.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; };
  const hum = () => turning && seen ? crackle.set(.28) : crackle.stop();
  const lift = () => { if (turning && onScreen()) SFX.play("vinyl-record-stop-lift-needle", .5, .97 + Math.random() * .06, -.25); };
  const sleeve = rate => { if (onScreen()) SFX.play("record-sleeve", .55, rate, -.25); };
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; hum(); }).observe(deck);
  const spin = on => { deck.classList.toggle("is-playing", on); head.classList.toggle("is-playing", on); turning = on; hum(); };
  function tick(){
    clearTimeout(timer);
    hum();
    if (playing && !swapping) timer = setTimeout(() => { if (at === tracks.length - 1) next(); else { show(at + 1); tick(); } }, 2600);
  }
  function setPlaying(on){
    playing = on;
    label();
    if (!swapping) spin(on);
    tick();
    if (on) glitchLater(); else stopGlitch();
  }
  play.addEventListener("click", () => { if (playing) lift(); setPlaying(!playing); });

  function next(){
    if (swapping) return;
    if (!animate){ sleeve(1); swap(); return tick(); }
    lift();
    spin(false);
    clearTimeout(timer);
    swapping = gsap.timeline({ defaults: { duration: .6, ease: "power2.inOut" }, onComplete(){ swapping = null; if (playing){ spin(true); tick(); } } })
      .add(() => sleeve(1), .3).to(disc, { xPercent: -34 }, .3).add(swap).add(() => sleeve(1.08)).to(disc, { xPercent: 0 });
  }
  function swap(){
    const p = PHOTOS[photo = (photo + 1) % PHOTOS.length];
    cover.src = labelImg.src = p.src;
    cover.alt = p.alt;
    cap.textContent = p.cap;
    show(0);
  }
  $("#shuffle").addEventListener("click", () => {
    if (swapping) return;
    next();
    $("#shuffle .shuffle-text").textContent = SKIP[skip = (skip + 1) % SKIP.length];
  });

  const textNodes = () => { const out = [], w = document.createTreeWalker(code, NodeFilter.SHOW_TEXT); while (w.nextNode()) out.push(w.currentNode); return out; };
  let typed = !animate, typing = null;
  function typeCode(){
    const nodes = textNodes().map(n => [n, n.nodeValue]), total = nodes.reduce((sum, [, txt]) => sum + txt.length, 0);
    const caret = document.createElement("span");
    caret.className = "a5-caret";
    caret.setAttribute("aria-hidden", "true");
    code.style.minHeight = code.offsetHeight + "px";
    code.setAttribute("aria-busy", "true");
    nodes.forEach(([n]) => { n.nodeValue = ""; });
    const state = { n: 0 };
    typing = gsap.to(state, {
      n: total, duration: total * .016, ease: "none",
      onUpdate(){
        let left = Math.round(state.n);
        for (const [node, txt] of nodes){
          const k = Math.min(txt.length, Math.max(0, left));
          if (node.nodeValue.length !== k) node.nodeValue = txt.slice(0, k);
          if (left > 0 && left <= txt.length && node.isConnected && node.nextSibling !== caret) node.after(caret);
          left -= txt.length;
        }
      },
      onComplete(){
        typing = null; typed = true;
        code.style.minHeight = "";
        code.removeAttribute("aria-busy");
        gsap.to(caret, { opacity: 0, delay: 1.2, duration: .3, onComplete: () => caret.remove() });
        glitchLater();
      }
    });
  }

  const GLYPHS = { upper: "ABDEFGHKMNPRSTUVXYZ".split(""), lower: "abdefghkmnoprstuvxyz".split(""), digit: "0123456789".split("") };
  const glyphsFor = ch => /[0-9]/.test(ch) ? GLYPHS.digit : ch !== ch.toLowerCase() ? GLYPHS.upper : GLYPHS.lower;
  let glitchTl = null, nextGlitch = null, glitching = [], codeSeen = false, held = false;
  function glitch(){
    const sel = getSelection();
    if (!codeSeen || held || document.hidden || (sel && !sel.isCollapsed && sel.containsNode(code, true))) return glitchLater();
    const found = [];
    textNodes().forEach(node => { for (const m of node.nodeValue.matchAll(/[A-Za-z0-9]+/g)) found.push({ node, at: m.index, len: m[0].length }); });
    const picks = gsap.utils.shuffle(found).slice(0, gsap.utils.random(5, 8, 1));
    const words = [];
    glitching = [];
    new Set(picks.map(p => p.node)).forEach(node => {
      const text = node.nodeValue, frag = document.createDocumentFragment();
      let last = 0;
      picks.filter(p => p.node === node).sort((x, y) => x.at - y.at).forEach(p => {
        frag.append(text.slice(last, p.at));
        const sp = document.createElement("span");
        sp.className = "a5-glitch";
        sp.textContent = text.slice(p.at, p.at + p.len);
        words.push({ sp, word: sp.textContent, delay: gsap.utils.random(0, .3), hold: gsap.utils.random(4, 7, 1) });
        frag.append(sp);
        last = p.at + p.len;
      });
      frag.append(text.slice(last));
      glitching.push({ parts: [...frag.childNodes], text });
      node.replaceWith(frag);
    });
    glitchTl = gsap.timeline({ onComplete: () => { restore(); glitchLater(); } });
    words.forEach(({ sp, word, delay, hold }) => {
      for (let k = 0; k <= hold + word.length; k++) glitchTl.call(() => {
        sp.textContent = [...word].map((ch, i) => i < k - hold ? ch : gsap.utils.random(glyphsFor(ch))).join("");
      }, null, delay + k * .06);
    });
  }
  function restore(){
    glitching.forEach(({ parts, text }) => {
      if (!parts[0].isConnected) return;
      parts[0].before(document.createTextNode(text));
      parts.forEach(n => n.remove());
    });
    glitching = [];
  }
  function glitchLater(){
    if (nextGlitch) nextGlitch.kill();
    nextGlitch = animate && playing && typed ? gsap.delayedCall(gsap.utils.random(1, 3), glitch) : null;
  }
  function stopGlitch(){
    if (nextGlitch){ nextGlitch.kill(); nextGlitch = null; }
    if (glitchTl){ glitchTl.kill(); glitchTl = null; }
    restore();
  }
  new IntersectionObserver(([en]) => { codeSeen = en.isIntersecting; }).observe(code);
  code.addEventListener("pointerenter", () => { held = true; stopGlitch(); });
  code.addEventListener("pointerleave", () => { held = false; glitchLater(); });

  function enter(){
    if (!preloaded){ preloaded = true; PHOTOS.forEach(p => { new Image().src = p.src; }); }
    ScrollTrigger.create({ trigger: code, start: "top 92%", once: true, onEnter: () => requestAnimationFrame(() => { if (!typed && !typing) typeCode(); }) });
    leave();
    show(0);
    gsap.timeline({ delay: .35, defaults: { ease: "power3.out" } })
      .fromTo([$(".label", head), ...tracks], { yPercent: 60, opacity: 0 }, { yPercent: 0, opacity: 1, duration: .7, stagger: .07, clearProps: "transform,opacity" })
      .fromTo($(".a5-sleeve", deck), { y: 28, rotation: -4, opacity: 0 }, { y: 0, rotation: 0, opacity: 1, duration: .8, clearProps: "transform,opacity" }, .1)
      .fromTo($(".a5-controls"), { y: 14, opacity: 0 }, { y: 0, opacity: 1, duration: .6, clearProps: "transform,opacity" }, .45)
      .fromTo(disc, { xPercent: -34 }, { xPercent: 0, duration: .9, ease: "power3.inOut", onComplete: () => setPlaying(true) }, .7);
  }
  function leave(){
    if (swapping) swapping.progress(1).kill();
    if (typing) typing.progress(1);
    setPlaying(false);
  }
  return { enter, leave };
})();
