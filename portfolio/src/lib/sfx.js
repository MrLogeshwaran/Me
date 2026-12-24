import { $, clamp } from './dom.js'

export const SFX = (() => {
  const NAMES = ["ball-note", "ball-bump", "ball-badge", "ball-floor", "record-sleeve", "vinyl-effect-loop", "vinyl-record-stop-lift-needle", "coaster-roll",
    "firework-1", "firework-2", "firework-3", "sticker-peel", "sticker-stick", "play-pop-1", "play-pop-2"];
  const disk = location.protocol === "file:", url = name => "Sounds/" + name + ".mp3";
  const slider = $("#vol-sfx"), level = () => (+slider.value / 100) ** 2;
  const buffers = {}, loading = {}, held = new Set();
  let ctx = null, out = null, woke = false, fetched = false;
  function context(){
    if (disk || (navigator.userActivation && !navigator.userActivation.isActive)) return ctx;
    if (!ctx){
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      out = ctx.createGain();
      out.gain.value = level();
      out.connect(ctx.destination);
    }
    if (ctx.state !== "running" && !document.hidden) ctx.resume();
    return ctx;
  }
  function wake(){
    if (navigator.userActivation && !navigator.userActivation.isActive) return;
    woke = true;
    if (!ctx && +slider.value === 0) return;
    if (context() && +slider.value > 0 && !fetched){ fetched = true; (window.requestIdleCallback || setTimeout)(() => NAMES.forEach(load)); }
  }
  ["pointerdown", "pointerup", "keydown", "touchend"].forEach(t => addEventListener(t, wake, { capture: true, passive: true }));
  slider.addEventListener("input", () => { wake(); if (out) out.gain.setTargetAtTime(level(), ctx.currentTime, .02); });
  document.addEventListener("visibilitychange", () => {
    if (ctx) document.hidden ? ctx.suspend() : ctx.resume();
    if (document.hidden) held.forEach(a => a.pause());
  });
  function load(name){
    return loading[name] || (loading[name] = fetch(url(name))
      .then(r => { if (!r.ok) throw new Error(r.status + " " + r.url); return r.arrayBuffer(); })
      .then(b => ctx.decodeAudioData(b)).then(buf => { buffers[name] = buf; })
      .catch(e => { delete loading[name]; console.warn("A sound didn't load:", e); }));
  }
  const on = () => woke && (disk || (ctx && ctx.state === "running")) && +slider.value > 0 && !document.hidden;
  const tune = (a, gain, rate) => { a.volume = clamp(0, 1, gain * level()); a.preservesPitch = false; a.playbackRate = rate; };
  function play(name, gain = 1, rate = 1, pan = 0, delay = 0){
    if (!on()) return;
    if (disk){
      const a = new Audio(url(name));
      tune(a, gain, rate);
      setTimeout(() => a.play().catch(() => {}), delay * 1000);
      return;
    }
    if (!buffers[name]){
      const t = performance.now();
      if (NAMES.indexOf(name) > -1) load(name).then(() => { if (buffers[name] && performance.now() - t < 250) play(name, gain, rate, pan, delay); });
      return;
    }
    const src = ctx.createBufferSource(), g = ctx.createGain();
    src.buffer = buffers[name];
    src.playbackRate.value = rate;
    g.gain.value = gain;
    src.connect(g);
    if (pan && ctx.createStereoPanner){ const p = ctx.createStereoPanner(); p.pan.value = clamp(-1, 1, pan); g.connect(p).connect(out); }
    else g.connect(out);
    src.start(ctx.currentTime + delay);
  }
  function loop(name){
    let src = null, g = null, el = null, want = null;
    const api = {
      set(gain, rate = 1){
        want = [gain, rate];
        if (disk){
          if (!on()){ if (el) el.pause(); return; }
          if (!el){ el = new Audio(url(name)); el.loop = true; held.add(el); }
          tune(el, gain, rate);
          if (el.paused && gain > .01) el.play().catch(() => {});
          return;
        }
        if (!on() || !buffers[name]){
          if (g) g.gain.setTargetAtTime(0, ctx.currentTime, .08);
          if (ctx && !buffers[name]) load(name).then(() => { if (want && buffers[name]) api.set(...want); });
          return;
        }
        if (!src){
          src = ctx.createBufferSource(); src.buffer = buffers[name]; src.loop = true;
          g = ctx.createGain(); g.gain.value = 0;
          src.connect(g).connect(out);
          src.start();
        }
        g.gain.setTargetAtTime(gain, ctx.currentTime, .12);
        src.playbackRate.setTargetAtTime(rate, ctx.currentTime, .12);
      },
      stop(){
        want = null;
        if (el){ el.pause(); held.delete(el); el = null; }
        if (!src) return;
        g.gain.setTargetAtTime(0, ctx.currentTime, .05);
        src.stop(ctx.currentTime + .3);
        src = g = null;
      }
    };
    return api;
  }
  return { play, loop, context };
})();
