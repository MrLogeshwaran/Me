import { initCoaster } from '../components/Coaster/coaster.js'
import { HERO } from '../components/Hero/hero.js'
import { PLAY } from '../components/PlayDesk/playDesk.js'
import { ABOUT } from '../components/RecordPlayer/recordPlayer.js'
import { SC } from '../components/Showcase/showcase.js'
import { GS, reduced, $$, $, wrap } from './dom.js'
import { stampIn, splitWords } from './letters.js'

let pageCtx = null;
export function leavePage(){ if (pageCtx){ pageCtx.revert(); pageCtx = null; } }
export function animatePage(route){
  leavePage();
  if (!GS || reduced) return;
  const scope = document.getElementById("page-" + route);
  if (!scope) return;

  pageCtx = gsap.context(() => {
    const EASE = "power3.out";

    if (route === "portfolio") HERO.enter();
    $$("[data-stamp]", scope).forEach(title => gsap.timeline().add(stampIn(title), .35));
    if (route === "about") ABOUT.enter();
    if (route === "play") PLAY.pop();
    const osName = $(".os-name", scope);
    if (osName){
      osName.classList.remove("is-idle");
      gsap.set($$(".nm-w > span", osName), { opacity: 0 });
      ScrollTrigger.create({ trigger: osName, start: "top 88%", once: true, onEnter: () => stampIn(osName) });
    }

    $$("[data-split]", scope).forEach((el, idx) => {
      const spans = splitWords(el);
      if (!spans.length) return;
      const aboveFold = el.getBoundingClientRect().top < innerHeight * .9;
      el.classList.remove("is-in");
      const base = { yPercent: 0, opacity: 1, duration: .9, ease: EASE, stagger: { each: .035 }, onComplete: () => el.classList.add("is-in") };
      gsap.set(spans, { yPercent: 115, opacity: 0 });
      if (aboveFold && idx < 2) gsap.to(spans, Object.assign({ delay: +(el.dataset.delay || .08) }, base));
      else gsap.to(spans, Object.assign({ scrollTrigger: { trigger: el, start: "top 88%", once: true } }, base));
    });

    $$('[data-anim="up"]', scope).forEach(el => {
      gsap.from(el, { y: 32, opacity: 0, duration: .75, ease: EASE, clearProps: "transform",
        scrollTrigger: { trigger: el, start: "top 92%", once: true } });
    });

    const proc = $("#process", scope);
    if (proc) gsap.matchMedia().add({ pin: "not all and (max-width: 760px)", phone: "(max-width: 760px)" }, mq => {
      const pin = mq.conditions.pin;
      proc.classList.toggle("is-pinned", pin);
      const stage = $(".pr-stage", proc), steps = $$(".pr-step", proc), intro = $(".pr-intro-in", proc), bars = $$(".pr-bars b", proc);
      const statement = $(".pr-statement", proc), words = splitWords(statement), kicker = $(".pr-kicker", proc), kLetters = $$(".nm-w > span", kicker);
      const copy = s => $$(".pr-copy > *", s), bg = s => $(".pr-bg", s), num = s => $(".pr-num", s);
      const dim = pin ? .18 : .5;
      gsap.set(words, { opacity: dim });
      let stamp = null;
      kicker.classList.remove("is-idle");
      gsap.set(kLetters, { opacity: 0 });
      const undo = () => { if (stamp) stamp.kill(); proc.classList.remove("is-pinned", "is-covered"); proc.style.removeProperty("--run"); };
      const inStage = () => { let y = 0; for (let n = kicker; n && n !== stage; n = n.offsetParent) y += n.offsetTop; return y; };
      ScrollTrigger.create({ trigger: pin ? proc : kicker, start: pin ? () => "top+=" + inStage() + " 92%" : "top 92%", end: "max",
        onEnter: () => { stamp = stampIn(kicker); },
        onLeaveBack: () => {
          if (stamp) stamp.kill();
          stamp = null;
          kicker.classList.remove("is-idle");
          gsap.set(kLetters, { clearProps: "transform" });
          gsap.set(kLetters, { opacity: 0 });
        } });
      if (!pin){
        gsap.fromTo(words, { opacity: dim }, { opacity: 1, duration: .1, stagger: .1, ease: "none",
          scrollTrigger: { trigger: statement, start: "top 85%", end: "bottom 50%", scrub: true } });
        return undo;
      }
      steps.forEach((s, i) => {
        gsap.set(s, i ? { "--cy": "0%", "--cx": "0%", "--cw": "100%", "--cr": "0px" } : { "--cy": "50%", "--cx": "50%", "--cw": "0%", "--cr": "24px" });
        gsap.set(bg(s), { scale: i ? 1.12 : 1.3, xPercent: i ? 12 : 0 });
        gsap.set(copy(s), { x: 0, y: 30, opacity: 0 });
        gsap.set(num(s), { yPercent: 30, opacity: 0 });
        gsap.set(bars[i], { scaleX: 0 });
      });
      const FILL = 1, BEAT = .3, DWELL = .5, at = [];
      const gone = FILL + BEAT + 1.05;
      const tl = gsap.timeline({ paused: true, defaults: { ease: "none", immediateRender: false },
        onUpdate(){
          const t = this.time();
          steps.forEach((s, i) => s.classList.toggle("is-on", t >= at[i] && !(t >= at[i + 1])));
          proc.classList.toggle("is-covered", t >= gone);
        } });
      tl.fromTo(words, { opacity: .18 }, { opacity: 1, duration: .1, stagger: { amount: FILL - .1 } }, 0);
      let t0 = FILL + BEAT;
      steps.forEach((s, i) => {
        const prev = steps[i - 1];
        const settle = t0 + (i ? 1 : 1.15);
        at[i] = t0 + (i ? .6 : .8);
        const next = at[i] + .7 + DWELL;
        if (!i){
          tl.fromTo(s, { "--cy": "50%", "--cx": "50%" }, { "--cy": "26%", "--cx": "24%", duration: .45, ease: "power2.out" }, t0)
            .fromTo(s, { "--cy": "26%", "--cx": "24%", "--cr": "24px" }, { "--cy": "0%", "--cx": "0%", "--cr": "0px", duration: .7, ease: "power2.inOut" }, t0 + .45)
            .fromTo(intro, { scale: 1, opacity: 1 }, { scale: .9, opacity: 0, duration: .8, ease: "power1.in" }, t0 + .25)
            .fromTo(bg(s), { scale: 1.3, xPercent: 0 }, { scale: 1, xPercent: 0, duration: settle - t0, ease: "power2.out" }, t0);
        } else {
          tl.fromTo(s, { "--cw": "100%" }, { "--cw": "0%", duration: .9, ease: "power2.inOut" }, t0)
            .fromTo(bg(s), { scale: 1.12, xPercent: 12 }, { scale: 1, xPercent: 0, duration: settle - t0, ease: "power2.out" }, t0)
            .fromTo(bg(prev), { xPercent: -3 }, { xPercent: -13, duration: .9, ease: "power2.inOut" }, t0)
            .fromTo(copy(prev), { x: 0, opacity: 1 }, { x: -80, opacity: 0, duration: .5, ease: "power2.in", stagger: .04 }, t0);
        }
        tl.fromTo(copy(s), { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: .5, stagger: .1, ease: "power2.out" }, at[i])
          .fromTo(num(s), { yPercent: 30, opacity: 0 }, { yPercent: 0, opacity: 1, duration: .6, ease: "power2.out" }, at[i])
          .fromTo(bars[i], { scaleX: 0 }, { scaleX: 1, duration: .5 }, at[i])
          .fromTo(bg(s), { scale: 1, xPercent: 0 }, { scale: 1.06, xPercent: -3, duration: next - settle }, settle)
          .fromTo(copy(s), { y: 0 }, { y: -24, duration: next - at[i] - .7 }, at[i] + .7)
          .fromTo(num(s), { yPercent: 0 }, { yPercent: -10, duration: next - at[i] - .6 }, at[i] + .6);
        t0 = next;
      });
      proc.style.setProperty("--run", (tl.duration() * .95).toFixed(3));
      ScrollTrigger.create({ trigger: proc, animation: tl, start: "top top", end: () => "+=" + (proc.clientHeight - stage.offsetHeight), scrub: 1 });
      return undo;
    });

    $$("[data-showcase]", scope).forEach(root => {
      const n = $$(".sc-slide", root).length, at = wrap(SC.get(root).at, n);
      const wipes = $$(".sc-wipe", root).map((el, i) => [el, Math.min(wrap(i - at, n), wrap(at - i, n))])
        .sort((a, b) => a[1] - b[1]).map(x => x[0]);
      const words = $$(".sc-title.is-active .w > span", root), line = $(".sc-line.is-active", root), ctrls = $(".sc-controls", root);
      gsap.set(wipes, { scaleX: 1 });
      gsap.set(words, { yPercent: 110 });
      gsap.set(line, { yPercent: -110 });
      gsap.set(ctrls, { opacity: 0, y: 16 });
      gsap.timeline({ scrollTrigger: { trigger: root, start: "top 70%", once: true }, defaults: { ease: "power3.out" } })
        .to(wipes, { scaleX: 0, duration: .9, ease: "power3.inOut", stagger: .12 })
        .to(words, { yPercent: 0, duration: .7, stagger: .05 }, .35)
        .to(line, { yPercent: 0, duration: .6 }, .5)
        .to(ctrls, { opacity: 1, y: 0, duration: .6 }, .55);
    });

    const projCards = $$("#all-cards .card", scope);
    if (projCards.length){
      const show = (els, trigs, from) => {
        const on = els.filter((_, i) => trigs[i].isActive);
        if (on.length) gsap.fromTo(on, { opacity: 0, y: from }, { opacity: 1, y: 0, duration: .6, ease: "power3.out",
          stagger: Math.min(.15, .6 / on.length), overwrite: true, clearProps: "transform" });
      };
      const hide = els => gsap.set(els, { opacity: 0, clearProps: "transform", overwrite: true });
      gsap.set(projCards, { opacity: 0 });
      ScrollTrigger.batch(projCards, {
        onEnter: (els, trigs) => show(els, trigs, 100), onEnterBack: (els, trigs) => show(els, trigs, -100),
        onLeave: hide, onLeaveBack: hide
      });
    }

    const skills = $("#skills", scope);
    if (skills){
      skills.classList.remove("is-live");
      ScrollTrigger.create({ trigger: skills, start: "top 85%", once: true, onEnter: () => skills.classList.add("is-live") });
    }

    const undoCoaster = initCoaster(scope);
    return () => { if (undoCoaster) undoCoaster(); };
  }, scope);

  ScrollTrigger.refresh();
}
