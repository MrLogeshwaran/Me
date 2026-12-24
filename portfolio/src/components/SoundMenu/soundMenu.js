import { $, $$, store, flair, reduced } from '../../lib/dom.js'
import { SFX } from '../../lib/sfx.js'

{
  const btn = $("#sound-btn"), menu = $("#sound-menu"), note = $(".sound-note", btn), sliders = $$("input", menu);
  const mute = $(".sound-mute", menu), eq = $(".sound-eq", menu), [music] = sliders;
  const muted = () => sliders.every(x => +x.value === 0);
  const paint = s => {
    s.style.setProperty("--lvl", s.value + "%");
    s.style.setProperty("--cells", Math.max(1, s.value / 5));
    s.setAttribute("aria-valuetext", s.value + "%");
    s.previousElementSibling.textContent = s.value + "%";
    const off = muted();
    btn.classList.toggle("is-off", off);
    btn.setAttribute("aria-label", off ? "Sound settings, muted" : "Sound settings");
    mute.setAttribute("aria-pressed", String(off));
    eq.style.setProperty("--amp", music.value / 100);
  };
  const first = sliders.every(s => store("ws-" + s.id) === null);
  sliders.forEach(s => {
    const saved = store("ws-" + s.id);
    if (first) s.value = 0;
    else if (saved && isFinite(saved)) s.value = saved;
    paint(s);
    s.addEventListener("input", () => paint(s));
    s.addEventListener("change", () => store("ws-" + s.id, s.value));
  });
  let before = (store("ws-vol-before") || "").split(",");
  mute.addEventListener("click", () => {
    const off = muted();
    if (!off){ before = sliders.map(s => s.value); store("ws-vol-before", before.join()); }
    const back = before.length === sliders.length && before.some(v => +v > 0) ? before : sliders.map(s => s.defaultValue);
    sliders.forEach((s, i) => {
      s.value = off ? back[i] : 0;
      s.dispatchEvent(new Event("input", { bubbles: true }));
      s.dispatchEvent(new Event("change", { bubbles: true }));
    });
  });

  const list = $("#song", menu), credit = $("#song-credit", menu), audio = new Audio();
  audio.preload = "none";
  audio.loop = true;
  let gain = null, started = false, hold = false, away = false, misses = 0, fade = 0;
  const want = () => started && +music.value > 0 && !document.hidden && !away && !hold;
  const level = () => want() ? (+music.value / 100) ** 2 * (+list.selectedOptions[0].dataset.gain || 1) : 0;
  function route(){
    const ctx = SFX.context();
    if (!ctx) return;
    gain = ctx.createGain(); gain.gain.value = 0;
    ctx.createMediaElementSource(audio).connect(gain).connect(ctx.destination);
    audio.volume = 1;
  }
  function sync(){
    clearTimeout(fade);
    const v = level();
    if (v && audio.paused && !gain) route();
    if (!gain) audio.volume = v;
    if (v && audio.paused) return void audio.play().catch(() => {});
    if (gain && audio.readyState > 2) gain.gain.setTargetAtTime(v, gain.context.currentTime, .04);
    if (!v && !audio.paused) fade = setTimeout(() => audio.pause(), gain && !document.hidden ? 160 : 0);
  }
  const show = () => { const o = list.selectedOptions[0]; credit.textContent = o.dataset.credit; list.style.setProperty("--c", o.style.getPropertyValue("--c")); };
  function cue(){
    audio.src = list.value;
    show();
    sync();
  }
  const next = () => { list.selectedIndex = (list.selectedIndex + 1) % list.options.length; cue(); };
  const meter = () => eq.classList.toggle("is-on", !audio.paused && !audio.error);
  show();
  ["pointerdown", "pointerup", "keydown", "touchend"].forEach(t => addEventListener(t, () => {
    if (navigator.userActivation && !navigator.userActivation.isActive) return;
    if (!started){ started = true; audio.src = list.value; }
    sync();
  }, { capture: true, passive: true }));
  music.addEventListener("input", () => { hold = false; sync(); });
  list.addEventListener("change", () => { audio.loop = false; hold = false; cue(); });
  document.addEventListener("visibilitychange", sync);
  addEventListener("blur", () => setTimeout(() => { away = !!document.activeElement && document.activeElement.tagName === "IFRAME"; sync(); }));
  addEventListener("focus", () => { away = false; sync(); });
  audio.addEventListener("ended", next);
  audio.addEventListener("playing", () => { misses = 0; if (gain) gain.gain.setTargetAtTime(level(), gain.context.currentTime, .4); });
  audio.addEventListener("error", () => {
    console.warn("A song didn't load:", list.value);
    meter();
    if (!audio.loop && ++misses < list.options.length) next();
  });
  audio.addEventListener("pause", () => { if (!audio.ended && audio.currentTime > 0 && want()) hold = true; meter(); });
  audio.addEventListener("play", () => { hold = false; meter(); if (document.hidden) sync(); });
  flair($(".sound"), ".sound-btn, .sound-mute");
  const BOP = [
    { transform: "none", easing: "ease-out" },
    { transform: "translateY(1px) scale(1.14, .84)", offset: .14, easing: "ease-out" },
    { transform: "translateY(-6px) rotate(-14deg) scale(.94, 1.08)", offset: .36, easing: "ease-in" },
    { transform: "translateY(0) rotate(8deg) scale(1.1, .9)", offset: .56, easing: "ease-out" },
    { transform: "translateY(-2px) rotate(-4deg)", offset: .76, easing: "ease-in-out" },
    { transform: "none" }
  ];
  const bop = () => {
    if (!menu.matches(":popover-open") && !btn.classList.contains("is-off")) note.animate(BOP, 1100);
    setTimeout(bop, 4000 + Math.random() * 3000);
  };
  if (!reduced && CSS.supports("selector(:popover-open)")) setTimeout(bop, 3000);
}
