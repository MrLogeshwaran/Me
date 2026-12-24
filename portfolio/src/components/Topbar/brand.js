import { $, $$, GS, reduced } from '../../lib/dom.js'

const SHOW = {
  async load(){
    const bug = new Image();
    bug.src = "bug.svg";
    await bug.decode();
    return bug;
  },
  async play(){
    const bug = await this.load();
    bug.style.cssText = "position:fixed;left:0;top:0;width:64px;z-index:2147483647;pointer-events:none";
    document.body.append(bug);
    const frames = Array.from({length:181}, (_, i) => {
      const t = i / 180, phase = t * Math.PI * 4;
      const x = (innerWidth + 160) * t - 80;
      const y = innerHeight * (.42 + .23 * Math.sin(phase)) - 32;
      const tilt = 80 + Math.atan2(innerHeight * 2.89 * Math.cos(phase), innerWidth + 160) * 180 / Math.PI;
      return {transform: `translate(${x}px,${y}px) rotate(${tilt}deg)`};
    });
    try { await bug.animate(frames, 3400).finished; }
    finally { bug.remove(); }
  }
};

const WORDS = ["A Programmer","Poster Sexy","A Bug Slayer","Always Hungry","An Unpaid Comedian","A Follower Of JESUS"];
const brandWord = $("#brand-word"), brandIcons = $$(".brand-icon > *"), bubble = $("#spidey-bubble");
const SPIDEY = brandIcons.length - 1;
const SPIN = [2, 3, 4, 5, 1, 2, 3, 4, 5, SPIDEY];
const SPIDER = '<svg viewBox="0 0 100 100"><circle cx="50" cy="30" r="9"/><ellipse cx="50" cy="60" rx="14" ry="20"/>' +
  '<path d="M43 40 28 26 22 6M41 48 20 40 6 24M41 58 20 62 6 80M43 68 28 80 22 98M57 40 72 26 78 6M59 48 80 40 94 24M59 58 80 62 94 80M57 68 72 80 78 98" fill="none" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const animate = GS && !reduced;
let wordIdx = 0, wordLoop = null, spideyBusy = false;

function setWord(text){
  if (!animate){ brandWord.textContent = text; return; }
  gsap.timeline()
    .to(brandWord, { yPercent: -110, opacity: 0, duration: .3, ease: "power2.in" })
    .add(() => { brandWord.textContent = text; })
    .fromTo(brandWord, { yPercent: 110, opacity: 0 }, { yPercent: 0, opacity: 1, duration: .45, ease: "power3.out" });
}
function rotateWords(){
  wordLoop = gsap.delayedCall(2.4, () => {
    wordIdx = (wordIdx + 1) % WORDS.length;
    setWord(WORDS[wordIdx]);
    rotateWords();
  });
}
brandWord.textContent = WORDS[0];
if (animate) rotateWords();

function showIcon(n, pop){
  brandIcons.forEach((img, i) => img.classList.toggle("on", i === n));
  if (pop) gsap.fromTo(".brand-icon", { scale: .65, rotation: gsap.utils.random(-14, 14) },
    { scale: 1, rotation: 0, duration: .2, ease: "back.out(3)" });
}
function spideyConfetti(){
  const r = $(".brand-icon").getBoundingClientRect();
  const box = document.createElement("div");
  box.className = "spidey-confetti";
  box.style.left = r.left + r.width / 2 + "px";
  box.style.top = r.top + r.height / 2 + "px";
  box.innerHTML = Array.from({ length: 24 }, (_, i) =>
    '<i style="color:' + (i % 3 ? "#B11313" : "#0047AB") + '">' + SPIDER + '</i>').join("");
  document.body.appendChild(box);
  gsap.timeline({ onComplete: () => box.remove() })
    .fromTo(box.children, { x: 0, y: 0, scale: 0, rotation: 0 }, {
      x: () => gsap.utils.random(-50, 260), y: () => gsap.utils.random(-25, 170),
      scale: () => gsap.utils.random(.55, 1.35), rotation: () => gsap.utils.random(-180, 180),
      duration: .75, ease: "power3.out", stagger: .008 })
    .to(box.children, { y: () => "+=" + gsap.utils.random(40, 110), opacity: 0,
      duration: .9, ease: "power1.in", stagger: .008 }, "-=.2");
}
function spidey(){
  if (wordLoop) wordLoop.kill();
  bubble.textContent = "I'm Bug Bot";
  setWord("Bug Bot");
  if (animate){
    gsap.fromTo(".brand-icon", { scale: 1.9, rotation: -16 }, { scale: 1, rotation: 0, duration: .8, ease: "elastic.out(1, .45)" });
    gsap.fromTo(bubble, { autoAlpha: 0, scale: 0, rotation: -10 }, { autoAlpha: 1, scale: 1, rotation: 0, duration: .55, ease: "back.out(2.2)" });
    spideyConfetti();
  } else bubble.style.visibility = "visible";
}
function unSpidey(){
  spideyBusy = false;
  setWord(WORDS[wordIdx]);
  if (animate){
    gsap.to(bubble, { autoAlpha: 0, scale: 0, duration: .25, ease: "power2.in", onComplete: () => { bubble.textContent = ""; } });
    showIcon(0, true);
    rotateWords();
  } else {
    bubble.style.visibility = ""; bubble.textContent = "";
    showIcon(0);
  }
}
$("#brand").addEventListener("click", () => {
  if (spideyBusy) return;
  spideyBusy = true;
  if (!animate){ showIcon(SPIDEY); spidey(); setTimeout(unSpidey, 2800); return; }
  const tl = gsap.timeline();
  SPIN.forEach((n, i) => tl.add(() => showIcon(n, n !== SPIDEY), i ? "+=" + (.05 + .2 * (i / SPIN.length) ** 2) : 0));
  tl.add(spidey).add(() => { SHOW.play().then(unSpidey, () => gsap.delayedCall(2.8, unSpidey)); });
});
if (animate) ["pointerenter", "focus", "touchstart"].forEach(t =>
  $("#brand").addEventListener(t, () => SHOW.load().catch(() => {}), { once: true, passive: true }));
