(function(){
  "use strict";

  const $  = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const coarse  = matchMedia("(pointer: coarse)").matches;

  const GS = !!(window.gsap && window.ScrollTrigger);
  if (GS){ gsap.registerPlugin(ScrollTrigger); ScrollTrigger.config({ ignoreMobileResize: true }); }

  const IMG_BASE  = "Images/";
  const GAME_BASE = "https://createdbywilliam.co.za/Games/";

  function store(k, v){
    try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); }
    catch (e) { return null; }
  }
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;" })[c]);
  const clamp = (a, b, v) => v < a ? a : v > b ? b : v;

  const SFX = (() => {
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

  const ACCENTS = ["var(--pink)", "var(--blue)", "var(--yellow)", "var(--mint)"];


  function loadingArt(){
    return '<span class="loading" role="img" aria-label="Loading preview">' + ACCENTS.slice(0, 3).map((c, i) =>
      '<i class="pulse-dot" style="--c: ' + c + '; animation-delay: ' + (i * .16) + 's"></i>').join("") + '</span>';
  }

  function whenNear(el, start){
    let started = false, wait = 0;
    const go = () => {
      if (started) return;
      started = true;
      removeEventListener("scroll", later);
      start();
    };
    function later(){
      clearTimeout(wait);
      wait = setTimeout(() => "requestIdleCallback" in window ? requestIdleCallback(go, { timeout: 1000 }) : go(), 300);
    }
    const io = new IntersectionObserver(entries => {
      if (!entries.some(e => e.isIntersecting)) return;
      io.disconnect();
      addEventListener("scroll", later, { passive: true });
      later();
    }, { rootMargin: "100% 0px" });
    io.observe(el);
  }

  function initEmbeds(){
    if (booting) return;
    OS.start();
    if (current === "play") PLAY.arm();
  }
  addEventListener("blur", () => setTimeout(() => {
    const f = document.activeElement;
    if (f && f.matches(".embed-stage iframe")) f.parentElement.classList.add("used");
  }));

  const OS = (() => {
    const tour = $("#tour"), embed = $(".embed", tour), stage = $(".embed-stage", tour), frame = $("iframe", stage);
    const loader = $(".embed-loader", stage), svg = $(".arrows", tour), notes = $$(".note", tour);
    const NS = "http://www.w3.org/2000/svg", wide = matchMedia("(min-width: 1181px)"), GAP = 42;

    if (coarse){
      $(".n-icons .hl", tour).textContent = "Tap any icon";
      $(".embed-hint [data-i18n]", stage).textContent = "It's live · tap, drag & explore";
    }
    $(".embed-hint", stage).addEventListener("click", () => { stage.classList.add("used"); frame.focus(); });

    let begun = false;
    function start(){
      if (begun) return;
      begun = true;
      whenNear(stage, () => {
        frame.addEventListener("load", () => {
          frame.classList.add("ready");
          loader.classList.add("out");
          setTimeout(() => { loader.hidden = true; }, 800);
          up = true;
          reveal();
        }, { once: true });
        frame.src = frame.dataset.src;
      });
    }

    const at = el => { let x = 0, y = 0; for (let n = el; n && n !== tour; n = n.offsetParent){ x += n.offsetLeft; y += n.offsetTop; } return [x, y]; };
    function layout(){
      svg.replaceChildren();
      notes.forEach(n => n.removeAttribute("style"));
      if (!wide.matches || !tour.offsetWidth) return;
      const [ex, ey] = at(embed), [sx, sy] = at(stage), sw = stage.offsetWidth, sh = stage.offsetHeight;
      const win = { left: ex, right: ex + embed.offsetWidth, top: ey, bottom: ey + embed.offsetHeight };
      svg.setAttribute("viewBox", "0 0 " + tour.offsetWidth + " " + tour.offsetHeight);
      const target = {
        icons: [sx + 70, sy + 50],
        apps:  [sx + 376, sy + 50],
        menu:  [sx + sw * .72, sy + sh * .62],
        clock: [sx + sw - 96, sy + sh - 31]
      };
      const place = (n, left, top, width) => { if (width) n.style.maxWidth = width + "px"; n.style.left = left + "px"; n.style.top = top + "px"; };
      const side = win.left - GAP;
      notes.forEach(n => {
        if (getComputedStyle(n).display === "none") return;
        const to = target[n.dataset.to];
        let from, bend, stop = 24;
        if (n.dataset.to === "icons"){
          place(n, 0, 0, side);
          place(n, win.left - GAP - n.offsetWidth, to[1] - n.offsetHeight / 2);
          from = [win.left - GAP + 10, to[1]]; bend = -.22;
        } else if (n.dataset.to === "apps"){
          place(n, 0, 0, 320);
          place(n, to[0] - n.offsetWidth / 2, win.top - GAP - 26 - n.offsetHeight);
          from = [to[0], win.top - GAP - 18]; bend = .1; stop = 30;
        } else if (n.dataset.to === "menu"){
          place(n, win.right + GAP, 0, side);
          place(n, win.right + GAP, to[1] - n.offsetHeight / 2);
          from = [win.right + GAP - 10, to[1]]; bend = .22; stop = 18;
        } else {
          place(n, to[0] - n.offsetWidth - 16, win.bottom + GAP + 18);
          from = [to[0] - 8, win.bottom + GAP + 18 + n.offsetHeight / 2]; bend = .3; stop = 16;
        }
        draw(n, from, to, bend, stop, n.dataset.to === "menu");
      });
    }
    function draw(note, a, b, bend, stop, ring){
      const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy) || 1;
      const end = [b[0] - dx / len * stop, b[1] - dy / len * stop];
      const c = [(a[0] + end[0]) / 2 - dy * bend, (a[1] + end[1]) / 2 + dx * bend];
      const pt = p => p.map(v => v.toFixed(1)).join(" ");
      const mk = (tag, cls, attrs) => { const el = document.createElementNS(NS, tag); el.setAttribute("class", cls); for (const k in attrs) el.setAttribute(k, attrs[k]); return el; };
      const lineD = "M" + pt(a) + "Q" + pt(c) + " " + pt(end);
      const tx = end[0] - c[0], ty = end[1] - c[1], tl = Math.hypot(tx, ty) || 1, ux = tx / tl, uy = ty / tl, H = 11, A = .5;
      const wing = s => [end[0] - H * (ux * Math.cos(A) - s * uy * Math.sin(A)), end[1] - H * (uy * Math.cos(A) + s * ux * Math.sin(A))];
      const headD = "M" + pt(wing(1)) + "L" + pt(end) + "L" + pt(wing(-1));
      const g = document.createElementNS(NS, "g"), halo = mk("path", "line halo", { d: lineD }), line = mk("path", "line", { d: lineD });
      g.append(halo, mk("path", "head halo", { d: headD }));
      if (ring){
        const c0 = { cx: b[0].toFixed(1), cy: b[1].toFixed(1), r: "13" };
        g.append(mk("circle", "ring halo", c0), line, mk("path", "head", { d: headD }), mk("circle", "ring", c0));
      } else g.append(line, mk("path", "head", { d: headD }));
      svg.append(g);
      g.style.setProperty("--len", line.getTotalLength());
      if (note.classList.contains("is-shown")) g.classList.add("is-shown");
      note._arrow = g;
    }
    const relayout = () => requestAnimationFrame(layout);
    new ResizeObserver(relayout).observe(tour);
    wide.addEventListener("change", relayout);
    if (document.fonts){ document.fonts.ready.then(relayout); document.fonts.addEventListener("loadingdone", relayout); }

    const show = n => { n.classList.add("is-shown"); if (n._arrow) n._arrow.classList.add("is-shown"); };
    let seen = false, up = false, revealed = false;
    function reveal(){
      if (revealed || !seen || !up) return;
      revealed = true;
      notes.forEach((n, i) => setTimeout(() => show(n), 250 + i * 380));
    }
    if (reduced) notes.forEach(show);
    else new IntersectionObserver((en, io) => {
      if (!en[0].isIntersecting) return;
      io.disconnect();
      seen = true;
      reveal();
      setTimeout(() => { up = true; reveal(); }, 5000);
    }, { threshold: .3 }).observe(tour);

    return { start };
  })();

  const PLAY = (() => {
    const page = $("#page-play"), motion = !reduced;

    const hero = $(".f-hero", page), cv = $(".f-field", hero), fx = cv.getContext("2d");
    const INKS = ["#E0206A", "#2B4BFF", "#F5B800", "#00967F"];
    const REACH = 140, PUSH = 14000, SPRING = 60, DAMP = 9, KICK = 1700;
    const SHAPES = ["circle", "square", "triangle", "hexagon", "diamond"].map(k => {
      const s = new Path2D();
      if (k === "circle") s.arc(0, 0, 1, 0, 2 * Math.PI);
      else if (k === "square") s.rect(-.85, -.85, 1.7, 1.7);
      else {
        const n = k === "triangle" ? 3 : k === "hexagon" ? 6 : 4, R = k === "triangle" ? 1.25 : k === "hexagon" ? 1.05 : 1.2;
        for (let i = 0; i < n; i++){ const a = -Math.PI / 2 + i * 2 * Math.PI / n; s.lineTo(Math.cos(a) * R, Math.sin(a) * R); }
        s.closePath();
      }
      return s;
    });
    let P = [], W = 0, H = 0, dpr = 1, raf = 0, last = 0, t0 = -1e9, px = 0, py = 0, near = false;
    function build(){
      W = hero.offsetWidth; H = hero.offsetHeight; dpr = Math.min(2, devicePixelRatio || 1);
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      const gap = Math.max(36, Math.min(56, W / 26)), far = Math.hypot(W, H) / 2 || 1;
      P = [];
      for (let y = gap / 2; y < H; y += gap) for (let x = gap / 2; x < W; x += gap){
        const hx = x + (Math.random() - .5) * gap * .8, hy = y + (Math.random() - .5) * gap * .8;
        P.push({ hx, hy, ox: 0, oy: 0, vx: 0, vy: 0, r: 4 + Math.random() * 6, a: Math.random() * 2 * Math.PI,
          s: Math.floor(Math.random() * 5), ink: INKS[Math.floor(Math.random() * 4)], wait: Math.hypot(hx - W / 2, hy - H / 2) / far * 900 });
      }
      wake();
    }
    const grown = (p, now) => { const k = Math.min(1, Math.max(0, (now - t0 - p.wait) / 380)); return 1 - Math.pow(1 - k, 3); };
    function draw(now){
      fx.setTransform(1, 0, 0, 1, 0, 0);
      fx.clearRect(0, 0, cv.width, cv.height);
      for (const p of P){
        const k = grown(p, now);
        if (!k) continue;
        const s = p.r * k * dpr, a = p.a + p.ox * .03, c = Math.cos(a) * s, n = Math.sin(a) * s;
        fx.setTransform(c, n, -n, c, (p.hx + p.ox) * dpr, (p.hy + p.oy) * dpr);
        fx.fillStyle = p.ink;
        fx.fill(SHAPES[p.s]);
      }
    }
    function step(now){
      raf = 0;
      const dt = Math.min(.033, (now - last) / 1000) || .016;
      last = now;
      let busy = now - t0 < 1400;
      for (const p of P){
        let ax = -SPRING * p.ox - DAMP * p.vx, ay = -SPRING * p.oy - DAMP * p.vy;
        if (near){
          const dx = p.hx + p.ox - px, dy = p.hy + p.oy - py, d2 = dx * dx + dy * dy;
          if (d2 < REACH * REACH && d2 > .01){ const d = Math.sqrt(d2), f = PUSH * (1 - d / REACH) ** 2; ax += dx / d * f; ay += dy / d * f; }
        }
        p.vx += ax * dt; p.vy += ay * dt;
        p.ox += p.vx * dt; p.oy += p.vy * dt;
        if (Math.abs(p.ox) + Math.abs(p.oy) > .2 || Math.abs(p.vx) + Math.abs(p.vy) > 2) busy = true;
        else p.ox = p.oy = p.vx = p.vy = 0;
      }
      draw(now);
      if (busy || near) raf = requestAnimationFrame(step);
    }
    function wake(){
      if (!motion) return draw(performance.now());
      if (!raf){ last = performance.now(); raf = requestAnimationFrame(step); }
    }
    function pop(){ t0 = performance.now(); wake(); }
    new ResizeObserver(() => { if (Math.abs(hero.offsetWidth - W) > 1 || Math.abs(hero.offsetHeight - H) > 1) build(); }).observe(hero);
    if (motion){
      const at = e => { const r = hero.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
      hero.addEventListener("pointermove", e => { [px, py] = at(e); near = true; wake(); });
      hero.addEventListener("pointerleave", () => { near = false; wake(); });
      const lift = e => { if (e.pointerType !== "mouse"){ near = false; wake(); } };
      hero.addEventListener("pointerup", lift);
      hero.addEventListener("pointercancel", lift);
      hero.addEventListener("click", e => {
        const [x, y] = at(e);
        P.forEach(p => {
          const dx = p.hx + p.ox - x, dy = p.hy + p.oy - y, d = Math.hypot(dx, dy) || 1, k = 1 - d / 520;
          if (k > 0){ p.vx += dx / d * KICK * k; p.vy += dy / d * KICK * k; }
        });
        wake();
        SFX.play("play-pop-" + (1 + Math.floor(Math.random() * 2)), .55, .9 + Math.random() * .25, (x / W) * 1.4 - .7);
      });
    }

    const GROUPS = { live: "Live sites", games: "Games" };
    const ITEMS = [
      { group: "live", title: "Williams OS", url: "https://os.createdbywilliam.co.za/", glyph: "OS",
        desc: "The real site, not a screenshot: my portfolio, built as a little desktop of its own." },
      { group: "live", title: "Cat Playground", url: "https://cats.createdbywilliam.co.za/", glyph: "CAT",
        desc: "A cosy pixel-art room full of cats to play with: their moods, music, rooms and skies, and a camera for a photo." },
      { group: "live", title: "GSAP Collection", url: "https://gsapcollection.createdbywilliam.co.za/", glyph: "GSAP", allow: "clipboard-write",
        desc: "Loaders, scroll effects and interactive GSAP widgets: edit one with a live preview at desktop, tablet and phone sizes, then copy the code or grab a zip." },
      { group: "games", title: "2048", url: GAME_BASE + "2048-master/index.html", glyph: "2048",
        desc: "The original sliding tile puzzle: merge the numbers until you reach 2048. From gabrielecirulli's open-source repo on GitHub." }
    ].map((it, i) => Object.assign(it, { id: it.title.toLowerCase().replace(/[^a-z0-9]+/g, "-"), accent: ACCENTS[i % 4] }));
    const put = (el, it, k) => { el.textContent = it[k]; };

    const win = $("#pl-win"), bar = $(".c-tbar", win), fold = $("#pl-fold");
    const list = $("#pl-tabs"), panel = $("#pl-panel"), stage = $("#pl-stage"), ld = $(".ld", stage), screen = $(".embed-loader", ld);
    const hint = $(".embed-hint", stage), status = $("#pl-status");
    const tabs = ITEMS.map(it => {
      let g = $('.pl-group[data-group="' + it.group + '"]', list);
      if (!g){
        g = document.createElement("div");
        g.className = "pl-group"; g.dataset.group = it.group;
        g.innerHTML = '<p class="pl-glabel" id="pl-g-' + it.group + '" aria-hidden="true">' + esc(GROUPS[it.group]) + '</p>';
        list.append(g);
      }
      const b = document.createElement("button");
      b.type = "button"; b.className = "pl-tab"; b.id = "pl-tab-" + it.id; b.dataset.id = it.id; b.tabIndex = -1;
      b.setAttribute("role", "tab"); b.setAttribute("aria-selected", "false");
      b.setAttribute("aria-controls", panel.id); b.setAttribute("aria-describedby", "pl-g-" + it.group);
      b.style.setProperty("--c", it.accent);
      b.dataset.accent = it.accent.slice(6, -1);
      b.innerHTML = '<span class="c-ico"></span><span class="c-tx"></span>';
      put($(".c-ico", b), it, "glyph"); put($(".c-tx", b), it, "title");
      g.append(b);
      return b;
    });
    const row = matchMedia("(max-width: 760px)");
    const orient = () => list.setAttribute("aria-orientation", row.matches ? "horizontal" : "vertical");
    orient();
    row.addEventListener("change", orient);
    if (coarse) $("[data-i18n]", hint).textContent = "It's live · tap, drag & explore";
    hint.addEventListener("click", () => { stage.classList.add("used"); if (frame) frame.focus(); });
    function setFold(on){
      win.classList.toggle("is-folded", on);
      fold.setAttribute("aria-expanded", String(!on));
      fold.setAttribute("aria-label", on ? "Show the list" : "Hide the list");
      tabs.forEach((b, i) => { b.title = on ? ITEMS[i].title : ""; });
    }
    fold.addEventListener("click", () => setFold(!win.classList.contains("is-folded")));
    const side = $("#pl-side");
    const ends = () => {
      side.classList.toggle("more-l", list.scrollLeft > 2);
      side.classList.toggle("more-r", list.scrollLeft < list.scrollWidth - list.clientWidth - 2);
    };
    list.addEventListener("scroll", ends, { passive: true });
    new ResizeObserver(ends).observe(list);
    $$(".c-more", side).forEach(b => b.addEventListener("click", () =>
      list.scrollBy({ left: b.dataset.dir * list.clientWidth * .6, behavior: motion ? "smooth" : "auto" })));

    const pickInk = () => { const n = +ld.dataset.wipe; ld.dataset.wipe = isNaN(n) ? Math.floor(Math.random() * 5) : (n + 1 + Math.floor(Math.random() * 4)) % 5; };
    pickInk();
    const calm = () => new Promise(done => {
      let prev = 0, run = 0, waited = 0;
      const tick = now => {
        if (prev){ run = now - prev < 25 ? run + 1 : 0; waited += now - prev; }
        prev = now;
        if (run < 3 && waited < 1500) requestAnimationFrame(tick); else done();
      };
      requestAnimationFrame(tick);
    });

    let cur = ITEMS[0], frame = null, seq = 0, started = false, armed = false, wiping = null;
    function mark(it){
      cur = it;
      tabs.forEach(b => { const on = b.dataset.id === it.id; b.setAttribute("aria-selected", String(on)); b.tabIndex = on ? 0 : -1; });
      panel.setAttribute("aria-labelledby", "pl-tab-" + it.id);
      bar.style.setProperty("--now", it.accent);
      bar.dataset.accent = it.accent.slice(6, -1);
      $$("[data-now]", win).forEach(el => put(el, it, el.dataset.now));
      $$("[data-now-href]", win).forEach(a => { a.href = it.url; });
    }
    function sweepIn(back){
      pickInk();
      ld.classList.toggle("rev", !!back);
      ld.hidden = false;
      if (!motion) return null;
      ld.classList.add("is-wiping");
      const layers = $$(".ld-wipe i", ld);
      return Promise.all(layers.map((l, i) => l.animate([{ transform: "translateX(-100%)" }, { transform: "none" }],
        { duration: 450, delay: i * 35, easing: "cubic-bezier(.45,0,.55,1)", fill: "forwards" }).finished.catch(() => {})))
        .then(() => { ld.classList.remove("is-wiping"); layers.forEach(l => l.getAnimations().forEach(a => a.cancel())); wiping = null; });
    }
    async function load(it, back){
      started = true;
      const my = ++seq;
      stage.classList.remove("used");
      status.textContent = "Loading " + it.title + "…";
      if (ld.hidden) wiping = sweepIn(back);
      else screen.classList.remove("out");
      await wiping;
      if (my !== seq) return;
      if (frame) frame.remove();
      const f = frame = document.createElement("iframe");
      f.title = it.title;
      f.referrerPolicy = "no-referrer-when-downgrade";
      if (it.allow) f.allow = it.allow;
      f.src = it.url;
      const t1 = performance.now();
      f.addEventListener("load", async () => {
        await new Promise(r => setTimeout(r, motion ? Math.max(0, 900 - (performance.now() - t1)) : 0));
        await calm();
        if (my !== seq) return;
        f.classList.add("ready");
        screen.classList.add("out");
        status.textContent = it.title + " is ready";
        setTimeout(() => { if (my === seq){ ld.hidden = true; screen.classList.remove("out"); } }, motion ? 800 : 0);
      }, { once: true });
      stage.insertBefore(f, hint);
    }
    function select(id){
      const it = ITEMS.find(o => o.id === id);
      if (!it || (it === cur && started)) return;
      const back = ITEMS.indexOf(it) < ITEMS.indexOf(cur);
      mark(it);
      load(it, back);
    }
    list.addEventListener("click", e => { const b = e.target.closest("[role=tab]"); if (b) select(b.dataset.id); });
    list.addEventListener("keydown", e => {
      const i = tabs.indexOf(e.target), k = e.key, n = tabs.length;
      if (i < 0) return;
      const to = k === "ArrowDown" || k === "ArrowRight" ? (i + 1) % n : k === "ArrowUp" || k === "ArrowLeft" ? (i - 1 + n) % n : k === "Home" ? 0 : k === "End" ? n - 1 : -1;
      if (to < 0) return;
      e.preventDefault();
      tabs[to].focus();
    });
    mark(cur);

    function arm(){
      if (armed || started) return;
      armed = true;
      whenNear(stage, () => { armed = false; if (!started && current === "play") load(cur, false); });
    }
    function leave(){
      if (!started) return;
      seq++;
      started = false;
      if (frame){ frame.remove(); frame = null; }
      $$(".ld-wipe i", ld).forEach(l => l.getAnimations().forEach(a => a.cancel()));
      ld.classList.remove("is-wiping");
      screen.classList.remove("out");
      ld.hidden = false;
      stage.classList.remove("used");
      status.textContent = "";
    }
    return { pop, arm, leave };
  })();

  const CATS = {
    auto: "Automotive", corp: "Corporate", shop: "E-commerce",
    lara: "Laravel & CMS", energy: "Energy", game: "Games & mods"
  };

  const RAW = [
    ["Butterfly Neck Pillow","shop","Projects/butterfly-neck-pillow.webp","https://butterflyneckpillow.co.za/",["GSAP","WordPress","WooCommerce"],"Online store for the Butterfly Travel Pillow"],
    ["Zoom DJs","corp","Projects/zoom-djs.webp","https://www.zoomdjs.co.za/",["WordPress","Bookings"],"Website for a local DJ"],
    ["LKDA — Strategic Creative Advertising","lara","Projects/lkda.webp","https://www.lkda.co.za/",["Laravel","Umbraco","CMS"],"Creative advertising agency website"],
    ["ATP","corp","Projects/atp.webp","https://amplifytradepartners.co.za/",["WordPress","PHP","SEO"],"Amplify Trade Partners website"],
    ["3D Lazer Monkey","corp","Projects/3d-lazer-monkey.webp","https://3dlasermonkey.co.za/",["WordPress","3D"],"3D printing and laser cutting services"],
    ["Nissan South Africa","auto","Projects/nissan-south-africa.webp","https://www.nissan.co.za/",["WordPress","PHP","SEO"],"Official Nissan South Africa website"],
    ["Nissan Angola","auto","Projects/nissan-angola.webp","https://www.nissan.co.ao/",["WordPress","PHP"],"Official Nissan Angola website"],
    ["Nissan Uganda","auto","Projects/nissan-uganda.webp","https://www.nissan.co.ug/",["WordPress","PHP"],"Official Nissan Uganda website"],
    ["Chery South Africa","auto","Projects/chery-south-africa.webp","https://www.chery.co.za/",["WordPress","PHP"],"Official Chery South Africa website"],
    ["Afrit","corp","Projects/afrit.webp","https://afrit.co.za/",["WordPress","PHP"],"Trailer manufacturer's website"],
    ["Safal Steel","corp","Projects/safal-steel.webp","https://www.safalsteel.com/",["WordPress","PHP"],"Steel manufacturer's website"],
    ["Mega Master SA","shop","Projects/mega-master-sa.webp","https://megamaster.co.za/",["WordPress","E-commerce"],"Online store for BBQ and outdoor gear"],
    ["First 4 Men","corp","Projects/first-4-men.webp","https://first4men.co.za/",["WordPress","PHP"],"Men's health and wellness website"],
    ["Gridcontrol","energy","Projects/gridcontrol.webp","https://www.gridcontrol.co.za/",["WordPress","PHP"],"Power solutions company website"],
    ["Blueasset Group","corp","Projects/blueasset-group.webp","https://blueassetgroup.com/za",["WordPress","PHP"],"Asset management company website"],
    ["Pinaroch","lara","Projects/pinaroch.webp","https://pinaroch.co.za/",["Laravel","PHP","Middleware"],"Construction company website"],
    ["MyBuildings Africa","lara","Projects/mybuildings-africa.webp","https://mybuildingsafrica.com/",["Laravel","CMS"],"Property management platform"],
    ["myBuildings EMEA","lara","Projects/mybuildings-emea.webp","https://mybuildingsemea.com/",["Laravel","CMS"],"Property management platform for EMEA"],
    ["CTU Training","corp","Projects/ctu-training.webp","https://ctutraining.ac.za/",["WordPress","Education"],"IT training institution website"],
    ["HEX","corp","Projects/hex.webp","https://hexintegratedsolutions.com/",["WordPress","PHP"],"Integrated solutions company website"],
    ["Real Box","corp","Projects/real-box.webp","https://realbox.co.za/",["WordPress","PHP"],"Container solutions website"],
    ["Commercial PV","energy","Projects/commercial-pv.webp","https://commercialpv.co.za/",["WordPress","Solar"],"Commercial solar solutions website"],
    ["Battery Distributors","shop","Projects/battery-distributors.webp","https://batterydistributors.co.za/",["WordPress","E-commerce"],"Online store for batteries"],
    ["Rectifier","energy","Projects/rectifier.webp","https://rectifier.co.za/",["WordPress","PHP"],"Power electronics company website"],
    ["Go4Green","energy","Projects/go4green.webp","https://go4greenenergy.co.za/",["WordPress","Green Energy"],"Green energy solutions website"],
    ["Current Automation","shop","Projects/current-automation.webp","https://currentautomation.ca/",["WordPress","E-commerce"],"Online store for industrial automation"],
    ["CA's Meanwell","shop","Projects/ca-meanwell.webp","https://meanwell.co.za/",["WordPress","E-commerce"],"Online store for power supplies"],
    ["Solar-Solution","energy","Projects/solar-solution.webp","https://solar-solution.co.za/",["WordPress","Solar"],"Solar energy solutions website"],
    ["Victron Products","shop","Projects/victron-products.webp","https://victronproducts.co.za/",["WordPress","E-commerce"],"Online store for Victron energy products"],
    ["Goscor Group","corp","Projects/goscor-group.webp","https://goscor.co.za/",["WordPress","Multi-site"],"Industrial equipment group website"],
    ["Goscor Earth Moving","corp","Projects/goscor-earth-moving.webp","https://www.goscorearthmoving.co.za/",["WordPress","PHP"],"Earth-moving equipment website"],
    ["Goscor Lift Trucks","corp","Projects/goscor-lift-trucks.webp","https://goscorlifttrucks.co.za/",["WordPress","PHP"],"Forklift solutions website"],
    ["Goscor Compressed Air","corp","Projects/goscor-compressed-air.webp","https://www.goscorcompressedair.co.za/",["WordPress","PHP"],"Compressed air solutions website"],
    ["Goscor Cleaning","corp","Projects/goscor-cleaning.webp","https://goscorcleaning.co.za/",["WordPress","PHP"],"Industrial cleaning equipment website"],
    ["COD BO3 Crash Bandicoot","game","Games/crash-bandicoot.webp","https://steamcommunity.com/sharedfiles/filedetails/?id=3234555216",["Radiant","Game Dev"],"Custom zombie map on the Steam Workshop"],
    ["Forgotten Room 115","game","Games/forgotten-room-115.webp","https://steamcommunity.com/sharedfiles/filedetails/?id=3326520485",["Radiant","3D Modeling"],"Custom COD BO3 zombie map with its own mechanics"],
    ["COD BO3 Mod Tools Super","game","Games/cod-mod-tools.webp","#",["Mods","3D Models","Scripts"],"Custom COD BO3 zombie mods, scripts and 3D models"]
  ];

  const PROJECTS = RAW.map((p, i) => ({ i, t:p[0], cat:p[1], img:p[2], url:p[3], tech:p[4], desc:p[5] }));

  const FEATURED = [
    { key:"Butterfly Neck Pillow", grid:true, note:"My latest: a GSAP-animated WooCommerce store on WordPress" },
    { key:"Mega Master SA", note:"BBQ & outdoor products, built on WordPress" },
    { key:"3D Lazer Monkey", note:"3D printing and laser cutting, start to finish" },
    { key:"Current Automation", metric:{ n:1500, unit:"+", text:"products loaded into the store" } },
    { key:"Afrit", note:"Trailer manufacturer's full corporate site" }
  ];

  const SKILLS = [
    { cat:"Frontend", accent:"var(--pink)", items:[
      ["JavaScript",90],["HTML / CSS",95],["React.js",85],["WordPress / Shopify",90]] },
    { cat:"Backend", accent:"var(--blue)", items:[
      ["PHP / Laravel",90],["Umbraco CMS",85],["SQL / Databases",85],["C# / ASP.NET",80],
      ["ASP.NET Hybrid & Windows Apps",80],["Java / C++",75]] },
    { cat:"Cloud & DevOps", accent:"var(--mint)", items:[
      ["Git Version Control",90],["Microsoft Azure",85],["Azure DevOps",80],["Google Cloud",75]] },
    { cat:"Design & Tools", accent:"var(--yellow)", items:[
      ["Figma / UI Design",85],["Adobe Photoshop",80],["Unreal / Unity",75],["Blender / Maya",70]] }
  ];

  const JOB_PICS = IMG_BASE + "About_us/";
  const JOBS = [
    { when:"2021 – 2022", stub:"Opening act", accent:"var(--mint)",
      pics:[
        { src:JOB_PICS + "freelance-1.webp", alt:"My home setup" },
        { src:JOB_PICS + "freelance-2.webp", alt:"The 3D LaserMonkey online store on screen, with a 3D-printed dragon on the stand" },
        { src:JOB_PICS + "freelance-3.webp", alt:"A game menu UI design in Figma" }],
      role:"Freelance Developer",
      where:"Self-employed",
      d:"Where it all started. Custom websites and web apps for all sorts of clients, mostly WordPress, custom themes and online stores. The office was my bedroom. The commute was excellent.",
      wins:["Built 20+ websites for clients big and small",
            "Designed and coded 6 custom WordPress plugins",
            "Launched 4 online stores, and every one of them took actual money"] },
    { when:"Mar 2023 – Aug 2024", stub:"Level up", accent:"var(--blue)",
      pics:[
        { src:JOB_PICS + "current-automation-1.webp", alt:"A solar power install: Victron inverters on a wall board" },
        { src:JOB_PICS + "current-automation-2.webp", alt:"The Current Automation offices from the street (Street View image © Google)" },
        { src:JOB_PICS + "current-automation-3.webp", alt:"My desk at Current Automation: two monitors and 3D-printed dragons" }],
      role:"Web Developer",
      where:"Current Automation",
      d:"Full-stack everything: Laravel and WordPress projects, Perfex CRM modules, business tools and online stores. If it needed building, I built it.",
      wins:["Built a WooCommerce store with 3,000+ products (yes, I counted)","Developed 15+ custom Perfex CRM modules","Built a WhatsApp chatbot integration"] },
    { when:"Sep 2024 – Present", stub:"Now showing", now:true, accent:"var(--pink)",
      pics:[
        { src:JOB_PICS + "lkda-1.webp", alt:"The LKDA team reviewing packaging designs on the studio wall" },
        { src:JOB_PICS + "lkda-2.webp", alt:"LKDA, the Brave® agency" },
        { src:JOB_PICS + "lkda-3.webp", alt:"Behind the scenes on a kitchen video shoot" }],
      role:"Senior Web Developer",
      where:"LKDA, Strategic Creative Advertising, Pretoria",
      d:"Full-stack builds and maintenance, server infrastructure and UI/UX for clients like Nissan SA. Basically, if it’s digital and it’s broken, my phone rings.",
      wins:["Upgraded 30+ live Umbraco sites from v7 to v13, then to v17, with zero code lost and every database migrated cleanly",
            "Led the rebuild of LKDA’s global digital library app",
            "Built a webhook system from scratch that moves data between Excel, Zoho and everything in between"] }
  ];

  const AFTER = [
    { img:"Games/crash-bandicoot.webp", url:"https://steamcommunity.com/sharedfiles/filedetails/?id=3234555216",
      text:["Zombie maps","Crash Bandicoot and Forgotten Room 115, two custom Call of Duty maps on the Steam Workshop."] },
    { img:"After_hours/3d-models.png", dl:"After_hours/PlayStation%202%20-%20Crash%20Twinsanity%20-%20Playable%20Characters%20-%20Crash%20Bandicoot.zip",
      text:["3D models","Blender and Maya, for maps, mods and the odd experiment."] },
    { img:"After_hours/digital-art-niko.webp",
      text:["Digital art","Textures, sketches and anything else that needs drawing."] },
    { img:"Games/cod-mod-tools.webp",
      text:["Mod tools","Scripts, models and a Discord server for fellow Black Ops III modders."] }
  ];

  const STACK = ["JavaScript","React","Vue.js","PHP","Laravel","C#","ASP.NET","Blazor Hybrid","Java","C++","SQL",
    "Microsoft Azure","Azure DevOps","Git","Unreal Engine 4","Unity","Radiant","WordPress","Shopify","Wix","Webflow",
    "Perfex CRM","Umbraco","Photoshop","Figma","Blender","Maya","SEO","Search Console","Canva","Spline",
    "GSAP","Locomotive","Without Code","Contentful","Plex","Jellyfin"];

  function makeWave(svg){
    const path = $("path", svg), FK = 26, FD = 3.4;
    const still = !GS || reduced;
    let W = 1, F = 80, N = 1, S = 20, T = 1000, u = new Float32Array(2), v = new Float32Array(2), was = new Float32Array(2);
    let base = 34, amp = 9, len = 600, awake = false, dirty = true, lastD = "";
    const rest = x => base + Math.sin(x / len * Math.PI * 2 + .8) * amp;
    return {
      get awake(){ return awake; },
      get height(){ return F; },
      size(width){
        W = width; F = svg.clientHeight || 80;
        N = Math.round(clamp(24, 72, W / 22)); S = W / N;
        T = (720 / S) ** 2;
        u = new Float32Array(N + 1); v = new Float32Array(N + 1); was = new Float32Array(N + 1);
        base = F * .45; amp = Math.min(15, F * .17); len = W / (W < 760 ? 1.1 : 1.8);
        svg.setAttribute("viewBox", "0 0 " + W + " " + F);
        awake = false; dirty = true;
      },
      surface(x){
        const f = clamp(0, N, x / S), i = Math.min(N - 1, Math.floor(f)), k = f - i;
        return rest(x) + u[i] * (1 - k) + u[i + 1] * k;
      },
      poke(x, imp){
        if (still) return;
        const f = x / S;
        for (let i = Math.max(0, Math.floor(f - 4)); i <= Math.min(N, Math.ceil(f + 4)); i++) v[i] += imp * Math.exp(-((i - f) ** 2) / 2.9);
        awake = true;
      },
      jiggle(dy){
        if (still) return;
        const k = clamp(-70, 70, dy * 1.6), ph = performance.now() / 250;
        for (let i = 0; i <= N; i++) v[i] += k * (.45 + .55 * Math.sin(i * .45 + ph));
        awake = true;
      },
      step(dt){
        const cap = F * .4;
        let mu = 0, mv = 0;
        was.set(u);
        for (let i = 0; i <= N; i++){
          const l = u[i ? i - 1 : 1], r = u[i < N ? i + 1 : N - 1];
          v[i] += (T * (l + r - 2 * u[i]) - FK * u[i] - FD * v[i]) * dt;
        }
        for (let i = 0; i <= N; i++){
          u[i] = clamp(-cap, cap, u[i] + v[i] * dt);
          mu = Math.max(mu, Math.abs(u[i])); mv = Math.max(mv, Math.abs(v[i]));
        }
        if (mu < .03 && mv < .6){ u.fill(0); v.fill(0); was.fill(0); awake = false; }
        dirty = true;
      },
      draw(f = 1){
        if (!dirty && !awake) return;
        const y = i => rest(i * S) + was[i] + (u[i] - was[i]) * f;
        let d = "M-2 " + y(0).toFixed(1);
        for (let i = 1; i < N; i++) d += "Q" + (i * S).toFixed(1) + " " + y(i).toFixed(1) + " " + ((i + .5) * S).toFixed(1) + " " + ((y(i) + y(i + 1)) / 2).toFixed(1);
        d += "L" + (W + 2) + " " + y(N).toFixed(1) + "V" + (F + 2) + "H-2Z";
        if (d !== lastD){ path.setAttribute("d", d); lastD = d; }
        dirty = false;
      }
    };
  }

  const HERO = (function(){
    const hero = $("#ly-hero");
    if (!hero) return { enter(){}, photo: null };
    const copy = $("#ly-copy"), name = $("#ly-name"), sub = $("#ly-sub"), punch = $("#ly-punch");
    const badge = $("#ly-badge"), turn = $("#ly-turn"), path = $("#ly-path"), tp = $("#ly-tp"), probe = $("#ly-measure");
    const field = $("#ly-field"), floor = makeWave($("#ly-floor"));
    const hint = $("#ly-hint"), bopsWrap = $("#ly-bops-wrap"), bopsEl = $("#ly-bops"), bopsWord = $("#ly-bops-word");
    const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
    const motion = GS && !reduced;
    let W = 0, H = 0, visible = false, ready = false;
    if (motion){ bopsWrap.hidden = false; bopsWrap.style.visibility = "hidden"; }

    function words(el, underline){
      const html = el.textContent.trim().split(/\s+/).map(w => '<span class="ly-w">' + esc(w) + "</span>").join(" ");
      el.innerHTML = underline ? '<span class="ly-ul">' + html + "</span>" : html;
    }

    const ITEMS = STACK.map(s => s + "  ✦  ");
    let itemW = ITEMS.map(s => s.length * 8.4), first = 0, strapLen = 400, offset = 0, lastO = "";
    function measurePrint(){
      const w = ITEMS.map(s => { probe.textContent = s; return probe.getComputedTextLength(); });
      probe.textContent = "";
      if (w.every(x => x > 0)) itemW = w;
    }
    function printWindow(){
      let s = "", w = 0, i = first;
      while (w < strapLen + itemW[first % ITEMS.length] && i < first + ITEMS.length * 2){ s += ITEMS[i % ITEMS.length]; w += itemW[i % ITEMS.length]; i++; }
      tp.textContent = s;
    }

    const SEG = 12, G = 1900, DT = 1 / 120, DAMP = .986, CLIP = 30;
    const ITER = 14;
    let pts = [], links = [], bw = 0, bh = 0, held = false, grab = null, t = 0, tilt = 0, ang = 0, lite = false;
    function build(){
      W = hero.clientWidth; H = hero.clientHeight;
      bw = badge.offsetWidth; bh = badge.offsetHeight;
      const narrow = matchMedia("(max-width: 760px)").matches;
      const ax = narrow ? W / 2 : W * .72;
      const rope = narrow ? 70 : Math.max(120, H * .26 - 40);
      strapLen = rope + 60;
      if (narrow){ copy.style.setProperty("--top", (rope + CLIP + bh + 44) + "px"); H = hero.clientHeight; }
      else copy.style.removeProperty("--top");
      pts = []; links = [];
      for (let i = 0; i <= SEG; i++) pts.push({ x: ax, y: -40 + rope * i / SEG, px: ax, py: -40 + rope * i / SEG, w: i ? 1 : 0 });
      const end = pts[SEG];
      pts.push({ x: ax, y: end.y + CLIP + bh / 2, px: ax, py: end.y + CLIP + bh / 2, w: .35 });
      for (let i = 0; i < SEG; i++) links.push([pts[i], pts[i + 1], rope / SEG]);
      links.push([pts[SEG], pts[SEG + 1], CLIP + bh / 2]);
      settle();
    }
    function settle(){ for (const p of pts){ p.sx = p.x; p.sy = p.y; } }
    function step(){
      settle();
      t += DT;
      const g = G * DT * DT, m = pts[SEG + 1];
      for (const p of pts){
        if (!p.w || (held && p === m)) continue;
        const vx = (p.x - p.px) * DAMP, vy = (p.y - p.py) * DAMP;
        p.px = p.x; p.py = p.y;
        p.x += vx; p.y += vy + g;
      }
      if (motion && !held && !lite) m.x += (Math.sin(t * .9) * 14 + Math.sin(t * 2.3) * 6) * DT * DT;
      for (let k = 0; k < ITER; k++){
        for (const [a, b, len] of links){
          const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1e-6, diff = (d - len) / d;
          const wa = held && a === m ? 0 : a.w, wb = held && b === m ? 0 : b.w, ws = wa + wb;
          if (!ws) continue;
          a.x += dx * diff * wa / ws; a.y += dy * diff * wa / ws;
          b.x -= dx * diff * wb / ws; b.y -= dy * diff * wb / ws;
        }
        if (!held && m.y < bh * .55){ m.y += (bh * .55 - m.y) * .5; m.py = m.y; }
      }
    }
    let lastD = "", lastT = "";
    function render(f = 1, dt = 1 / 60){
      const m = pts[SEG + 1];
      let moved = false;
      for (const p of pts){
        const k = held && p === m ? 1 : f;
        p.ix = p.sx + (p.x - p.sx) * k; p.iy = p.sy + (p.y - p.sy) * k;
        if (Math.abs(p.ix - (p.rx || 0)) > .01 || Math.abs(p.iy - (p.ry || 0)) > .01) moved = true;
      }
      if (!moved) return;
      for (const p of pts){ p.rx = p.ix; p.ry = p.iy; }
      let len = 0;
      for (let i = 1; i <= SEG; i++) len += Math.hypot(pts[i].ix - pts[i - 1].ix, pts[i].iy - pts[i - 1].iy);
      if (len > strapLen){ strapLen = len + 60; printWindow(); }
      let d = "M" + pts[0].ix.toFixed(1) + " " + pts[0].iy.toFixed(1);
      for (let i = 1; i < SEG; i++){
        const a = pts[i], b = pts[i + 1];
        d += "Q" + a.ix.toFixed(1) + " " + a.iy.toFixed(1) + " " + ((a.ix + b.ix) / 2).toFixed(1) + " " + ((a.iy + b.iy) / 2).toFixed(1);
      }
      d += "L" + pts[SEG].ix.toFixed(1) + " " + pts[SEG].iy.toFixed(1);
      if (d !== lastD){ path.setAttribute("d", d); lastD = d; }
      const c = pts[SEG];
      ang = Math.atan2(-(m.ix - c.ix), m.iy - c.iy);
      tilt += (clamp(-28, 28, (m.x - m.px) * 3.2) - tilt) * (1 - .85 ** (dt * 60));
      const tf = "translate3d(" + (m.ix - bw / 2).toFixed(2) + "px," + (m.iy - bh / 2).toFixed(2) + "px,0) rotate(" + ang.toFixed(4) + "rad) perspective(900px) rotateY(" + (motion ? tilt : 0).toFixed(2) + "deg)";
      if (tf !== lastT){ badge.style.transform = tf; lastT = tf; }
    }

    const SHAPES = [
      "polygon(50% 0%,62.9% 1.7%,75% 6.7%,85.4% 14.6%,93.3% 25%,98.3% 37.1%,100% 50%,98.3% 62.9%,93.3% 75%,85.4% 85.4%,75% 93.3%,62.9% 98.3%,50% 100%,37.1% 98.3%,25% 93.3%,14.6% 85.4%,6.7% 75%,1.7% 62.9%,0% 50%,1.7% 37.1%,6.7% 25%,14.6% 14.6%,25% 6.7%,37.1% 1.7%)",
      "polygon(50% 10%,60.7% 10%,73.1% 10%,90% 10%,90% 26.9%,90% 39.3%,90% 50%,90% 60.7%,90% 73.1%,90% 90%,73.1% 90%,60.7% 90%,50% 90%,39.3% 90%,26.9% 90%,10% 90%,10% 73.1%,10% 60.7%,10% 50%,10% 39.3%,10% 26.9%,10% 10%,26.9% 10%,39.3% 10%)",
      "polygon(50% 3%,59.9% 20.1%,65.6% 30%,69.8% 37.2%,73.4% 43.5%,77% 49.8%,81.2% 57%,86.9% 66.9%,96.8% 84%,77% 84%,65.6% 84%,57.2% 84%,50% 84%,42.8% 84%,34.4% 84%,23% 84%,3.2% 84%,13.1% 66.9%,18.8% 57%,23% 49.8%,26.6% 43.5%,30.2% 37.2%,34.4% 30%,40.1% 20.1%)",
      "polygon(50% 0%,61.6% 6.7%,71.7% 12.5%,81.7% 18.3%,93.3% 25%,93.3% 38.4%,93.3% 50%,93.3% 61.6%,93.3% 75%,81.7% 81.7%,71.7% 87.5%,61.6% 93.3%,50% 100%,38.4% 93.3%,28.3% 87.5%,18.3% 81.7%,6.7% 75%,6.7% 61.6%,6.7% 50%,6.7% 38.4%,6.7% 25%,18.3% 18.3%,28.3% 12.5%,38.4% 6.7%)",
      "polygon(50% 0%,60.6% 10.6%,68.3% 18.3%,75% 25%,81.7% 31.7%,89.4% 39.4%,100% 50%,89.4% 60.6%,81.7% 68.3%,75% 75%,68.3% 81.7%,60.6% 89.4%,50% 100%,39.4% 89.4%,31.7% 81.7%,25% 75%,18.3% 68.3%,10.6% 60.6%,0% 50%,10.6% 39.4%,18.3% 31.7%,25% 25%,31.7% 18.3%,39.4% 10.6%)",
      "polygon(50% 2.5%,60.7% 10.2%,69.3% 16.5%,77.5% 22.5%,86.4% 29%,97.6% 37%,93.3% 50%,89.9% 60.7%,86.5% 71.1%,82.7% 82.7%,79.4% 93%,61.5% 93%,50% 93%,38.5% 93%,20.6% 93%,17.3% 82.7%,13.5% 71.1%,10.1% 60.7%,6.7% 50%,2.4% 37%,13.6% 29%,22.5% 22.5%,30.7% 16.5%,39.3% 10.2%)",
      "polygon(50% 2.5%,57% 24%,59.9% 32.9%,61.2% 37%,72.4% 37%,97.6% 37%,79.7% 50%,71.7% 55.8%,68.2% 58.4%,72.9% 72.9%,79.4% 93%,57.2% 76.8%,50% 71.6%,42.8% 76.8%,20.6% 93%,27.1% 72.9%,31.8% 58.4%,28.3% 55.8%,20.3% 50%,2.4% 37%,27.6% 37%,38.8% 37%,40.1% 32.9%,43% 24%)"
    ];
    const INKS = ["#E0206A", "#2B4BFF", "#E09200", "#00967F"];
    const MAX_SPEED = 1100;
    let maxBalls = fine ? 5 : 3;
    let R = 14, speed = 300, boxes = [], targets = [], stopAt = { x: 0, y: 0 }, bops = 0, live = false, noteSpan = [0, 1];
    const balls = [], measureCtx = document.createElement("canvas").getContext("2d");

    function measure(){
      const hr = hero.getBoundingClientRect(), cs = getComputedStyle(name), fs = parseFloat(cs.fontSize);
      measureCtx.font = "800 " + fs + "px " + cs.fontFamily;
      boxes = [];
      $$(".nm-w", name).forEach(word => {
        let base = $(".ly-base", word);
        if (!base){ base = document.createElement("i"); base.className = "ly-base"; base.style.cssText = "display:inline-block;width:0;height:0"; word.appendChild(base); }
        const y = base.getBoundingClientRect().top - hr.top;
        $$(":scope > span", word).forEach(el => {
          const r = el.getBoundingClientRect(), mt = measureCtx.measureText(el.textContent), x = r.left - hr.left;
          boxes.push({ el, kind: "text", base: "#13111A", x0: x - mt.actualBoundingBoxLeft, x1: x + mt.actualBoundingBoxRight, y0: y - mt.actualBoundingBoxAscent, y1: y + mt.actualBoundingBoxDescent, cool: 0 });
        });
      });
      $$(".ly-w", copy).forEach(el => {
        const r = el.getBoundingClientRect(), trim = r.height * .14;
        boxes.push({ el, kind: "text", base: getComputedStyle(el).color, x0: r.left - hr.left, x1: r.right - hr.left, y0: r.top - hr.top + trim, y1: r.bottom - hr.top - trim, cool: 0 });
      });
      $$(".ly-cta .btn, .soc", copy).forEach(el => {
        const r = el.getBoundingClientRect();
        boxes.push({ el, kind: "bump", x0: r.left - hr.left, x1: r.right - hr.left, y0: r.top - hr.top, y1: r.bottom - hr.top, cool: 0 });
      });
      targets = boxes.filter(b => b.kind === "text");
      const nr = name.getBoundingClientRect();
      noteSpan = [nr.left - hr.left, Math.max(nr.left - hr.left + 1, nr.right - hr.left)];
      R = clamp(9, 16, fs * .095);
      field.style.setProperty("--d", R * 2 + "px");
      balls.forEach(b => { b.r = R; });
      const s = $("#ly-stop").getBoundingClientRect();
      stopAt = { x: s.left - hr.left + fs * .1, y: s.top - hr.top - R };
      speed = clamp(240, 400, W * .26);
    }

    function shape(b, n){ b.n = n; b.face.style.setProperty("--shape", SHAPES[n % SHAPES.length]); b.face.style.setProperty("--c", INKS[n % INKS.length]); }
    function place(b){ b.el.style.transform = "translate3d(" + b.x.toFixed(1) + "px," + b.y.toFixed(1) + "px,0)"; }
    function trim(){
      while (balls.length > maxBalls){ const old = balls.shift(); gsap.to(old.face, { scale: 0, duration: .25, onComplete: () => old.el.remove() }); }
    }
    function makeBall(x, y, vx, vy){
      const el = document.createElement("i");
      el.className = "ly-ball";
      el.innerHTML = "<b></b>";
      field.appendChild(el);
      const b = { el, face: el.firstChild, x, y, vx, vy, r: R, n: 0, fCool: 0 };
      shape(b, balls.length);
      balls.push(b);
      place(b);
      trim();
      return b;
    }
    function park(){
      if (!balls.length) makeBall(stopAt.x, stopAt.y, 0, 0);
      const b = balls[0];
      b.x = stopAt.x; b.y = stopAt.y; b.vx = b.vy = 0;
      place(b);
    }

    const bits = [];
    for (let i = 0; i < 20; i++){ const e = document.createElement("i"); e.className = "ly-bit"; field.appendChild(e); bits.push(e); }
    let bitAt = 0;
    function spray(x, y, c){
      for (let i = 0; i < 4; i++){
        const e = bits[bitAt++ % bits.length], a = Math.random() * Math.PI * 2, d = 14 + Math.random() * 22;
        e.style.background = c;
        e.animate([{ transform: "translate(" + x + "px," + y + "px) scale(1)", opacity: 1 },
                   { transform: "translate(" + (x + Math.cos(a) * d) + "px," + (y + Math.sin(a) * d) + "px) scale(.3)", opacity: 0 }],
                  { duration: 500, easing: "cubic-bezier(.22,1,.36,1)" });
      }
    }
    const SCALE = [-5, -3, 0, 2, 4, 7, 9, 12];
    const heard = {};
    function sound(name, x, gain, rate, gap){
      if (!live) return;
      const now = performance.now();
      if (now - (heard[name] || 0) < gap) return;
      heard[name] = now;
      SFX.play(name, gain, rate, (x / W) * 1.4 - .7);
    }
    const note = x => 2 ** (SCALE[clamp(0, SCALE.length - 1, Math.floor((x - noteSpan[0]) / (noteSpan[1] - noteSpan[0]) * SCALE.length))] / 12);

    function bopsText(){ bopsWord.textContent = bops === 1 ? "bop" : "bops"; }
    function confetti(x, y){
      const box = document.createElement("div"), r = gsap.utils.random;
      box.className = "ly-confetti";
      box.setAttribute("aria-hidden", "true");
      box.innerHTML = Array.from({ length: 72 }, (_, i) =>
        '<i style="--shape:' + SHAPES[i % SHAPES.length] + ";--c:" + INKS[i % INKS.length] + '"></i>').join("");
      hero.appendChild(box);
      gsap.timeline({ onComplete: () => box.remove() })
        .fromTo(box.children, { x, y, scale: 0, rotation: 0 }, {
          x: () => clamp(0, W, x + r(-.45, .45) * W), y: () => r(.05, .55) * H,
          scale: () => r(.6, 1.4), rotation: () => r(-360, 360),
          duration: .9, ease: "power3.out", stagger: .004 })
        .to(box.children, { y: () => "+=" + r(.3, .6) * H, rotation: () => "+=" + r(-180, 180), opacity: 0,
          duration: 1.6, ease: "power1.in", stagger: .004 }, "-=.3");
    }
    function hit(b, box, x, y){
      if (box.cool > 0) return;
      box.cool = .18;
      const c = INKS[b.n % INKS.length];
      shape(b, b.n + 1);
      spray(x, y, c);
      if (box.kind === "text"){
        box.el.animate([{ translate: "0 0", color: c }, { translate: "0 -16%", color: c, offset: .35 }, { translate: "0 0", color: box.base }], { duration: 520, easing: "cubic-bezier(.22,1,.36,1)" });
        bopsEl.textContent = ++bops;
        bopsText();
        if (bops === 1000) confetti(x, y);
        sound("ball-note", x, .3, note(x), 55);
      } else {
        box.el.animate([{ rotate: "0deg" }, { rotate: "-4deg" }, { rotate: "3deg" }, { rotate: "0deg" }], { duration: 360, easing: "ease-out" });
        sound("ball-bump", x, .42, .92 + Math.random() * .16, 90);
      }
    }

    function reflect(b, nx, ny){
      const vn = b.vx * nx + b.vy * ny;
      if (vn >= 0) return false;
      b.vx -= 2 * vn * nx; b.vy -= 2 * vn * ny;
      return true;
    }
    function againstBox(b, box){
      if (b.x + b.r < box.x0 || b.x - b.r > box.x1 || b.y + b.r < box.y0 || b.y - b.r > box.y1) return;
      const cx = clamp(box.x0, box.x1, b.x), cy = clamp(box.y0, box.y1, b.y);
      let nx = b.x - cx, ny = b.y - cy;
      const d2 = nx * nx + ny * ny;
      if (d2 > b.r * b.r) return;
      if (d2 > 1e-6){ const d = Math.sqrt(d2); nx /= d; ny /= d; b.x = cx + nx * b.r; b.y = cy + ny * b.r; }
      else {
        const s = [[b.x - box.x0, -1, 0], [box.x1 - b.x, 1, 0], [b.y - box.y0, 0, -1], [box.y1 - b.y, 0, 1]].sort((p, q) => p[0] - q[0])[0];
        nx = s[1]; ny = s[2];
        if (nx) b.x = (nx < 0 ? box.x0 : box.x1) + nx * b.r; else b.y = (ny < 0 ? box.y0 : box.y1) + ny * b.r;
      }
      if (reflect(b, nx, ny)) hit(b, box, b.x - nx * b.r, b.y - ny * b.r);
    }
    const badgeBox = { cool: 0 };
    function againstBadge(b){
      const m = pts[SEG + 1], cos = Math.cos(ang), sin = Math.sin(ang);
      const dx = b.x - m.x, dy = b.y - m.y, hx = bw / 2, hy = bh / 2;
      if (Math.abs(dx) > hx + hy + b.r || Math.abs(dy) > hx + hy + b.r) return;
      let lx = dx * cos + dy * sin, ly = -dx * sin + dy * cos;
      const cx = clamp(-hx, hx, lx), cy = clamp(-hy, hy, ly);
      let nx = lx - cx, ny = ly - cy;
      const d2 = nx * nx + ny * ny;
      if (d2 > b.r * b.r) return;
      if (d2 > 1e-6){ const d = Math.sqrt(d2); nx /= d; ny /= d; lx = cx + nx * b.r; ly = cy + ny * b.r; }
      else {
        const s = [[hx - lx, 1, 0], [lx + hx, -1, 0], [hy - ly, 0, 1], [ly + hy, 0, -1]].sort((p, q) => p[0] - q[0])[0];
        nx = s[1]; ny = s[2];
        if (nx) lx = nx * (hx + b.r); else ly = ny * (hy + b.r);
      }
      b.x = m.x + lx * cos - ly * sin; b.y = m.y + lx * sin + ly * cos;
      const wx = nx * cos - ny * sin, wy = nx * sin + ny * cos;
      const bvx = (m.x - m.px) / DT, bvy = (m.y - m.py) / DT;
      const rvx = b.vx - bvx, rvy = b.vy - bvy, vn = rvx * wx + rvy * wy;
      if (vn >= 0) return;
      b.vx -= 2 * vn * wx; b.vy -= 2 * vn * wy;
      const v = Math.hypot(b.vx, b.vy);
      if (v > MAX_SPEED){ b.vx *= MAX_SPEED / v; b.vy *= MAX_SPEED / v; }
      if (!held){ const k = -vn * .35 * DT; m.px += wx * k; m.py += wy * k; }
      if (badgeBox.cool <= 0){
        badgeBox.cool = .15; shape(b, b.n + 1); spray(b.x - wx * b.r, b.y - wy * b.r, INKS[(b.n + 3) % INKS.length]);
        sound("ball-badge", b.x, clamp(.18, .5, -vn / 1400), .95 + Math.random() * .1, 110);
        if (!held && Math.random() < .7) seek(b, true);
      }
    }
    function seek(b, words){
      const v = Math.hypot(b.vx, b.vy), heading = Math.atan2(b.vy, b.vx);
      let a = heading + (Math.random() - .5) * .36;
      const r = words ? .5 : Math.random();
      let tx = null, ty = null;
      if (r < .18){ tx = pts[SEG + 1].x; ty = pts[SEG + 1].y; }
      else if (r < .82 && targets.length){ const L = targets[Math.floor(Math.random() * targets.length)]; tx = (L.x0 + L.x1) / 2; ty = (L.y0 + L.y1) / 2; }
      if (tx !== null){
        const to = Math.atan2(ty - b.y, tx - b.x) + (Math.random() - .5) * .3;
        if (Math.cos(to - heading) > -.2) a = to;
      }
      b.vx = Math.cos(a) * v; b.vy = Math.sin(a) * v;
    }

    const surfaceAt = x => H - floor.height + floor.surface(x);

    const bat = { x: -999, y: -999, vx: 0, vy: 0, t: 0, r: 24 };
    function local(e){ const r = hero.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
    if (fine) hero.addEventListener("pointermove", e => {
      if (!ready) return;
      const [x, y] = local(e), now = performance.now(), dt = Math.max(8, now - bat.t) / 1000;
      const fresh = bat.x > -999;
      bat.vx = (x - bat.x) / dt; bat.vy = (y - bat.y) / dt;
      bat.x = x; bat.y = y; bat.t = now;
      if (fresh && !held && y > surfaceAt(x) - 24) floor.poke(x, clamp(-700, 700, bat.vy) * .18 + Math.min(900, Math.abs(bat.vx)) * .09);
    });
    hero.addEventListener("pointerleave", () => { bat.x = bat.y = -999; });

    function moveBalls(dt){
      for (const box of boxes) box.cool -= dt;
      badgeBox.cool -= dt;
      const batting = fine && !held && performance.now() - bat.t < 120;
      for (const b of balls){
        b.fCool -= dt;
        const v = Math.hypot(b.vx, b.vy) || 1, to = v + (speed - v) * Math.min(1, dt * 1.6);
        b.vx *= to / v; b.vy *= to / v;
        const n = Math.min(12, Math.ceil(to * dt / 4));
        for (let i = 0; i < n; i++){
          b.x += b.vx * dt / n; b.y += b.vy * dt / n;
          for (const box of boxes) againstBox(b, box);
          againstBadge(b);
          if (batting){
            const dx = b.x - bat.x, dy = b.y - bat.y, d = Math.hypot(dx, dy) || 1;
            if (d < b.r + bat.r){
              const nx = dx / d, ny = dy / d;
              reflect(b, nx, ny);
              b.vx += bat.vx * .35; b.vy += bat.vy * .35;
              const s = Math.hypot(b.vx, b.vy);
              if (s > MAX_SPEED){ b.vx *= MAX_SPEED / s; b.vy *= MAX_SPEED / s; }
              b.x = bat.x + nx * (b.r + bat.r); b.y = bat.y + ny * (b.r + bat.r);
            }
          }
          let wall = false;
          if (b.x < b.r){ b.x = b.r; b.vx = Math.abs(b.vx); wall = true; }
          if (b.x > W - b.r){ b.x = W - b.r; b.vx = -Math.abs(b.vx); wall = true; }
          if (b.y < b.r){ b.y = b.r; b.vy = Math.abs(b.vy); wall = true; }
          const fy = surfaceAt(b.x) - b.r;
          if (b.y > fy){
            b.y = fy;
            if (b.vy > 0){
              if (b.fCool <= 0){
                floor.poke(b.x, Math.min(b.vy, 700) * 1.1); spray(b.x, fy + b.r, INKS[b.n % INKS.length]); b.fCool = .12;
                sound("ball-floor", b.x, clamp(.15, .45, b.vy / 1500), .95 + Math.random() * .1, 110);
              }
              b.vy = -Math.abs(b.vy); wall = true;
            }
          }
          if (wall) seek(b);
        }
        if (Math.random() < dt * .3){ const a = (Math.random() - .5) * .24, c = Math.cos(a), s = Math.sin(a); [b.vx, b.vy] = [b.vx * c - b.vy * s, b.vx * s + b.vy * c]; }
        place(b);
      }
    }

    let acc = 0, slow = 0;
    function tick(time, dtMs){
      if (!visible || !ready || gsap.globalTimeline.paused()) return;
      const dt = Math.min(dtMs, 50) / 1000;
      if (live && !lite){
        slow = slow * .95 + (dtMs > 22 ? .05 : 0);
        if (slow > .6){ lite = true; maxBalls = 2; trim(); }
      }
      acc = Math.min(acc + dt, DT * 5);
      while (acc >= DT){ step(); if (floor.awake) floor.step(DT); acc -= DT; }
      render(acc / DT, dt);
      floor.draw(acc / DT);
      if (live) moveBalls(dt);
      offset += dt * 26;
      const w0 = itemW[first % ITEMS.length];
      if (offset >= w0){ offset -= w0; first++; printWindow(); }
      const o = (-offset).toFixed(1);
      if (o !== lastO){ tp.setAttribute("startOffset", o); lastO = o; }
    }
    badge.addEventListener("pointerdown", e => {
      if (e.button || !ready || e.target.closest("#ly-turn")) return;
      const [x, y] = local(e), m = pts[SEG + 1];
      held = true;
      grab = { dx: m.x - x, dy: m.y - y, sx: x, sy: y, moved: 0, track: [[x, y, performance.now()]] };
      badge.setPointerCapture(e.pointerId);
      badge.classList.add("is-held");
    });
    badge.addEventListener("pointermove", e => {
      if (!held) return;
      const [x, y] = local(e), now = performance.now(), m = pts[SEG + 1];
      grab.track.push([x, y, now]);
      while (grab.track.length > 2 && now - grab.track[0][2] > 90) grab.track.shift();
      grab.moved = Math.max(grab.moved, Math.hypot(x - grab.sx, y - grab.sy));
      if (!motion) return;
      m.px = m.x; m.py = m.y;
      m.x = x + grab.dx; m.y = y + grab.dy;
    });
    function letGo(e){
      if (!held) return;
      held = false;
      badge.classList.remove("is-held");
      const m = pts[SEG + 1], [hx, hy, ht] = grab.track[0], [x, y] = local(e), dt = Math.max(.016, (performance.now() - ht) / 1000);
      if (grab.moved < 5){ flip(); m.px = m.x; m.py = m.y; return; }
      const MAX = 1800;
      m.px = m.x - clamp(-MAX, MAX, (x - hx) / dt) * DT;
      m.py = m.y - clamp(-MAX, MAX, (y - hy) / dt) * DT;
    }
    badge.addEventListener("pointerup", letGo);
    badge.addEventListener("pointercancel", letGo);
    function flip(){
      const on = badge.classList.toggle("is-flipped");
      turn.setAttribute("aria-pressed", String(on));
      if (motion){ const m = pts[SEG + 1]; m.px = m.x + (Math.random() - .5) * 12; }
    }
    turn.addEventListener("click", flip);
    let lastY = null, lastScroll = 0;
    addEventListener("scroll", () => {
      if (!motion || !visible || !ready){ lastY = null; return; }
      const y = scrollY, dy = lastY === null ? 0 : y - lastY, now = performance.now(), fresh = now - lastScroll > 400;
      lastY = y; lastScroll = now;
      if (dy && fresh && !held){
        const m = pts[SEG + 1], kick = speed * .35 * DT * 1.2 * Math.sign(dy);
        m.py += kick; m.px += kick;
      }
      floor.jiggle(dy);
    }, { passive: true });
    hero.addEventListener("click", e => {
      if (!live || e.target.closest("a, button, .ly-badge")) return;
      const [x, y] = local(e), a = -Math.PI * (.15 + Math.random() * .7);
      const b = makeBall(x, y, Math.cos(a) * speed, Math.sin(a) * speed);
      shape(b, Math.floor(Math.random() * 20));
      gsap.from(b.face, { scale: 0, duration: .4, ease: "back.out(3)" });
    });

    let builtW = 0, builtH = 0;
    function layout(){
      const w = hero.clientWidth;
      if (!w) return false;
      const wide = Math.abs(w - builtW) >= 2;
      if (wide){
        builtW = w;
        build(); measurePrint(); printWindow();
        if (!motion) for (let i = 0; i < 400; i++) step();
        render();
        hero.classList.add("is-rigged");
      }
      H = hero.clientHeight;
      if (wide || H !== builtH){ builtH = H; measure(); floor.size(W); floor.draw(); if (!live) park(); }
      ready = true;
      return true;
    }
    new ResizeObserver(() => requestAnimationFrame(layout)).observe(hero);
    if (document.fonts) document.fonts.ready.then(() => { builtW = 0; layout(); });
    new IntersectionObserver(([en]) => {
      visible = en.isIntersecting;
      if (motion) visible ? gsap.ticker.add(tick) : gsap.ticker.remove(tick);
    }).observe(hero);

    function enter(){
      if (!motion || !layout()) return;
      live = false;
      while (balls.length > 1) balls.shift().el.remove();
      park(); shape(balls[0], 0);
      const dot = balls[0], m = pts[SEG + 1], ax = pts[0].x;
      bopsWrap.style.visibility = "hidden";
      m.x = m.px = ax + W * .08; m.y = m.py = bh * .6;
      for (let i = 1; i < SEG; i++){ pts[i].x = pts[i].px = ax + (m.x - ax) * i / SEG; pts[i].y = pts[i].py = -40; }
      settle();
      const ul = $(".ly-ul", punch);
      if (ul) ul.classList.remove("is-drawn");
      gsap.timeline()
        .add(stampIn(name), .15)
        .from([sub, punch, $(".ly-cta", copy), $(".socials", copy), $(".ly-hint", copy)], { y: 18, opacity: 0, duration: .7, stagger: .07, ease: "power3.out" }, .5)
        .fromTo(dot.face, { scale: 0 }, { scale: 1, duration: .45, ease: "back.out(3)" }, 1)
        .add(() => { const u = $(".ly-ul", punch); if (u) u.classList.add("is-drawn"); }, 1.3)
        .to(dot.face, { scaleX: 1.35, scaleY: .65, transformOrigin: "50% 100%", duration: .14, ease: "power2.in" }, 2)
        .to(dot.face, { scaleX: 1, scaleY: 1, duration: .3, ease: "back.out(3)" }, 2.14)
        .add(() => {
          measure();
          dot.x = stopAt.x; dot.y = stopAt.y; dot.vx = -speed * .55; dot.vy = -speed * .84;
          live = true;
          bopsWrap.style.visibility = "";
        }, 2.14);
    }

    words(sub); words(punch, true);
    hint.textContent = !motion ? "Click my badge to see the back."
      : fine ? "Swing my badge, click it to see the back, and bat the dot about."
      : "Swing my badge, tap it to see the back, or tap anywhere for another dot.";
    bopsText();
    $("#ly-stack-sr").textContent = "Technologies in rotation: " + STACK.join(", ") + ".";

    return { enter, photo: $(".ly-photo", hero) };
  })();

  const GROUND = 170;
  const LEAD_IN = [["run", 380], ["hill", 520, 130], ["run", 320]];
  const RIDES = [
    [["run", 170], ["hill", 720, 330], ["run", 110], ["loop", 230], ["run", 130], ["hill", 420, 150], ["run", 260]],
    [["run", 170], ["hill", 640, 300], ["run", 70], ["hill", 380, 190], ["run", 50], ["hill", 320, 110],
     ["run", 90], ["loop", 200], ["run", 260]]
  ];
  const OUTRO = [["run", 170], ["hill", 480, 180], ["run", 420]];
  const TAIL = 4000;
  const PARK = ["pic", "wheel", "pic", "balloons", "tent", "pic", "flags", "pic", "balloons"];
  const PARK_W = { pic: 180, wheel: 330, tent: 270, balloons: 150, flags: 320 };
  const TENTS = ["pink", "blue", "yellow", "mint"];
  const RIDE_PICS = ["caution-legacy", "works-on-my-machine", "no-friday-deploys", "senior-to-ride", "bug-crossing",
    "days-without-a-bug", "todo-fix-later", "danger-force-push", "not-a-bug", "semicolons-required",
    "coffee-in-code-out", "sign-not-found"].map(s => IMG_BASE + "Coaster/signs/" + s + ".svg");
  const ART = IMG_BASE + "Coaster/";
  const CART_IMG = ART + "cart.svg";

  const f1 = n => +n.toFixed(1);
  const pad2 = n => String(n).padStart(2, "0");
  const pieceW = p => p[0] === "loop" ? p[1] * 1.4 : p[1];
  function trackPiece(p, x){
    const w = p[1], h = p[2];
    if (p[0] === "run") return "L" + f1(x + w) + ",0";
    if (p[0] === "hill"){
      const a = f1(x + w * .3), m = f1(x + w * .6), b = f1(x + w * .8);
      return "C" + a + ",0 " + a + "," + -h + " " + m + "," + -h + "C" + b + "," + -h + " " + b + ",0 " + f1(x + w) + ",0";
    }
    const q = (px, py) => f1(x + px * w) + "," + f1(-py * w);
    return "C" + q(.7, 0) + " " + q(1.1, .6) + " " + q(.8, 1.1) + "C" + q(.55, 1.5) + " " + q(-.1, 1.4) + " " + q(-.1, .9) +
      "C" + q(-.1, .4) + " " + q(.6, 0) + " " + q(1.4, 0);
  }

  const STEP = 4;
  function sampleTrack(d){
    const tok = d.match(/[MLC]|-?[\d.]+/g), line = [];
    let cmd = "M", x = 0, y = 0;
    for (let i = 0; i < tok.length;){
      if (/[MLC]/.test(tok[i])) cmd = tok[i++];
      if (cmd === "C"){
        const c = tok.slice(i, i += 6).map(Number);
        for (let s = 1; s <= 24; s++){
          const t = s / 24, u = 1 - t, a = u * u * u, b = 3 * u * u * t, e = 3 * u * t * t, g = t * t * t;
          line.push(a * x + b * c[0] + e * c[2] + g * c[4], a * y + b * c[1] + e * c[3] + g * c[5]);
        }
        x = c[4]; y = c[5];
      } else {
        x = +tok[i]; y = +tok[i + 1]; i += 2;
        line.push(x, y);
      }
    }
    const along = [0];
    for (let j = 2; j < line.length; j += 2) along.push(along[along.length - 1] + Math.hypot(line[j] - line[j - 2], line[j + 1] - line[j - 1]));
    const len = along[along.length - 1], n = Math.ceil(len / STEP) + 1, step = len / (n - 1);
    const xs = new Float32Array(n), ys = new Float32Array(n), time = new Float32Array(n), cam = new Float32Array(n);
    for (let j = 0, s = 0; j < n; j++){
      const want = step * j;
      while (s < along.length - 2 && along[s + 1] < want) s++;
      const t = along[s + 1] > along[s] ? (want - along[s]) / (along[s + 1] - along[s]) : 0;
      xs[j] = line[s * 2] + (line[s * 2 + 2] - line[s * 2]) * t;
      ys[j] = line[s * 2 + 1] + (line[s * 2 + 3] - line[s * 2 + 1]) * t;
    }
    const top = Math.min(...ys), depth = Math.max(120, Math.max(...ys) - top);
    for (let j = 1; j < n; j++) time[j] = time[j - 1] + 1 / Math.sqrt(1 + 8 * (ys[j] - top) / depth);
    const total = time[n - 1];
    time.forEach((t, j) => { time[j] = t / total; });
    const R = 40, far = new Float32Array(n), sum = new Float64Array(n + 2 * R + 1);
    for (let j = 0, m = -Infinity; j < n; j++) far[j] = m = Math.max(m, xs[j]);
    const farAt = j => j < 0 ? far[0] + j * step : j >= n ? far[n - 1] + (j - n + 1) * step : far[j];
    for (let j = -R; j < n + R; j++) sum[j + R + 1] = sum[j + R] + farAt(j);
    for (let j = 0; j < n; j++) cam[j] = (sum[j + 2 * R + 1] - sum[j]) / (2 * R + 1);
    return { xs, ys, time, cam, n, len };
  }
  function rideAt(seg, u){
    const time = seg.time, n = seg.n;
    let lo = 0, hi = n - 1;
    while (hi - lo > 1){ const mid = (lo + hi) >> 1; if (time[mid] <= u) lo = mid; else hi = mid; }
    const t = Math.min(1, Math.max(0, (u - time[lo]) / (time[hi] - time[lo] || 1)));
    const mix = arr => arr[lo] + (arr[hi] - arr[lo]) * t;
    const a = Math.max(0, lo - 2), b = Math.min(n - 1, hi + 2);
    return { x: mix(seg.xs), y: mix(seg.ys), cam: mix(seg.cam), f: (lo + t) / (n - 1),
      angle: Math.atan2(seg.ys[b] - seg.ys[a], seg.xs[b] - seg.xs[a]) };
  }

  const TRACK = (() => {
    const parts = [], stops = [];
    let x = 0;
    JOBS.concat(null).forEach((_, i) => {
      const pieces = [];
      (i === JOBS.length ? OUTRO : i ? RIDES[(i - 1) % RIDES.length] : LEAD_IN).forEach(p => {
        pieces.push("M" + f1(x) + ",0" + trackPiece(p, x));
        x += pieceW(p);
      });
      parts.push(pieces);
      stops.push(f1(x));
    });
    const segs = parts.map(pieces => sampleTrack(pieces.join(""))), end = stops.pop();
    const CHUNK = 1000, chunks = {};
    const put = (key, x, d) => {
      const c = chunks[Math.floor(x / CHUNK)] || (chunks[Math.floor(x / CHUNK)] = { ties: "", supports: "" });
      c[key] += d;
    };
    segs.forEach(s => {
      for (let j = 0; j < s.n; j += 4){
        const a = Math.max(0, j - 1), b = Math.min(s.n - 1, j + 1), tx = s.xs[b] - s.xs[a], ty = s.ys[b] - s.ys[a];
        const l = Math.hypot(tx, ty) || 1, nx = -ty / l * 12, ny = tx / l * 12;
        put("ties", s.xs[j], "M" + f1(s.xs[j] - nx) + "," + f1(s.ys[j] - ny) + "L" + f1(s.xs[j] + nx) + "," + f1(s.ys[j] + ny));
      }
    });
    for (let px = -TAIL; px < 0; px += 16) put("ties", px, "M" + px + ",-12V12");
    for (let px = end + 16; px <= end + TAIL; px += 16) put("ties", px, "M" + f1(px) + ",-12V12");
    const low = {};
    const mark = (px, py) => { const b = Math.round(px / 48); low[b] = b in low ? Math.max(low[b], py) : py; };
    segs.forEach(s => s.xs.forEach((px, j) => mark(px, s.ys[j])));
    for (let px = -TAIL; px < 0; px += 48) mark(px, 0);
    for (let px = end; px <= end + TAIL; px += 48) mark(px, 0);
    Object.keys(low).map(Number).sort((a, b) => a - b).forEach(b => {
      const top = f1(low[b] + 10), x = b * 48;
      put("supports", x, "M" + x + "," + top + "V" + GROUND);
      if (top < -40 && (b + 1) in low) put("supports", x, b % 2
        ? "M" + x + "," + top + "L" + (x + 48) + "," + GROUND
        : "M" + x + "," + GROUND + "L" + (x + 48) + "," + f1(low[b + 1] + 10));
    });
    const rails = ["M" + -TAIL + ",0L0,0", "M" + end + ",0L" + f1(end + TAIL) + ",0"].concat(...parts);
    return { parts, stops, segs, end, chunks: Object.keys(chunks).map(k => chunks[k]), rails };
  })();

  const photo = (src, alt) => '<span class="ph">' + (src ? '<img src="' + esc(src) + '" alt="' + esc(alt || "") + '" loading="lazy" decoding="async" onerror="this.remove()">' : '') + '</span>';
  const inks = i => "--accent:" + ACCENTS[i % 4] + ";--accent-2:" + ACCENTS[(i + 1) % 4];
  const art = (src, cls, style) => '<img src="' + src + '" alt="" loading="lazy" decoding="async"' +
    (cls ? ' class="' + cls + '"' : '') + (style ? ' style="' + style + '"' : '') + '>';

  function offTrack(x0, x1, y0, y1){
    const m = 18;
    x0 -= m; x1 += m; y0 -= m; y1 += m;
    if ((x0 < 0 || x1 > TRACK.end) && y0 < 0 && y1 > 0) return false;
    return TRACK.segs.every(s => {
      for (let j = 0; j < s.n; j++) if (s.xs[j] >= x0 && s.xs[j] <= x1 && s.ys[j] >= y0 && s.ys[j] <= y1) return false;
      return true;
    });
  }

  function parkHTML(){
    let html = "", x = -TAIL + 400, pics = 0, tents = 0, hit;
    const clear = [[-150, 250], [TRACK.end - 150, TRACK.end + 260]].concat(TRACK.stops.map(s => [s - 165, s + 165]));
    for (let i = 0; x < TRACK.end + TAIL - 400; i++){
      const kind = PARK[i % PARK.length];
      while ((hit = clear.find(c => x < c[1] && x + PARK_W[kind] > c[0]))) x = hit[1] + 40;
      if (kind === "pic"){
        const tall = i % 3 === 0, w = tall ? 130 : 168, h = tall ? 162 : 126;
        const post = [[70, 210, 130, 250][i % 4], 70, 130, 210, 250, 300, 22].find(p => offTrack(x, x + w, GROUND - p - h, GROUND - p));
        if (post === undefined){ x += 40; i--; continue; }
        html += '<figure class="cz-pic" style="left:' + x + 'px;top:' + (GROUND - post - h) + 'px;width:' + w + 'px;height:' + h +
          'px;--post:' + post + 'px;--tilt:' + (i % 2 ? 3 : -2) + 'deg;' + inks(i) + '">' + photo(RIDE_PICS[pics++ % RIDE_PICS.length]) + '</figure>';
      } else if (kind === "balloons"){
        const top = [590, 530, 650, 470].map(t => GROUND - t).find(t => offTrack(x + 15, x + 135, t + 181, t + 293));
        if (top === undefined){ x += 40; i--; continue; }
        html += '<div class="cz-float" style="left:' + x + 'px;top:' + top + 'px;--d:' + -(i % 3) + 's">' + art(ART + "balloons.svg") +
          '<figure class="cz-pic" style="' + inks(i + 1) + '">' + photo(RIDE_PICS[pics++ % RIDE_PICS.length]) + '</figure></div>';
      } else if (kind === "wheel"){
        html += '<div class="cz-wheel" style="left:' + x + 'px;top:' + (GROUND - 360) + 'px">' + art(ART + "wheel-stand.svg") +
          '<div class="cz-spin">' + art(ART + "wheel.svg") + '</div></div>';
      } else html += kind === "tent"
        ? art(ART + "tent-" + TENTS[tents++ % TENTS.length] + ".svg", "cz-tent", "left:" + x + "px;top:" + (GROUND - 220) + "px")
        : art(ART + "flags.svg", "cz-flags", "left:" + x + "px;top:" + (GROUND - 260) + "px");
      x += PARK_W[kind] + 70;
    }
    return html;
  }

  function skyHTML(){
    const r = (a, b) => a + Math.random() * (b - a);
    let html = "";
    for (let x = -TAIL + r(0, 400), i = 0; x < TRACK.end + TAIL; x += r(480, 820), i++){
      const w = Math.round(r(110, 200)), t = Math.round(r(45, 80));
      html += art(ART + (i % 3 ? "cloud-a.svg" : "cloud-b.svg"), "cz-cloud",
        "left:" + Math.round(x) + "px;top:" + Math.round(r(-485, -425)) + "px;width:" + w + "px;--t:" + t + "s;--d:" + -Math.round(r(0, t)) +
        "s;--dx:" + Math.round(r(90, 220)) + "px" + (i % 2 ? ";scale:-1 1" : ""));
    }
    return '<div class="cz-sky">' + html + '</div>';
  }

  const bulbsHTML = n => '<span class="cz-bulbs" aria-hidden="true">' + [0, 1, 2].map(k =>
    '<svg><rect class="cz-halo" width="100%" height="100%" rx="5" pathLength="' + 3 * n + '" stroke-dashoffset="' + -k + '"/>' +
    '<rect width="100%" height="100%" rx="5" pathLength="' + 3 * n + '" stroke-dashoffset="' + -k + '"/></svg>').join("") + '</span>';

  function coasterWorldHTML(){
    const t = TRACK;
    return '<div class="cz-ground" style="left:' + (-TAIL - 400) + 'px;width:' + (t.end + 2 * TAIL + 800) + 'px;top:' + GROUND + 'px"></div>' +
      skyHTML() + '<div class="cz-fx cz-fx--back"></div>' + parkHTML() +
      '<div class="cz-gate" style="height:' + (345 + GROUND) + 'px"><div class="cz-gate-sign">' + bulbsHTML(26) + '<b>The Career Coaster</b>' +
        '<span>Keep your arms inside the cart · scroll to ride ↓</span></div></div>' +
      t.stops.map((x, i) => '<div class="cz-stop" style="left:' + x + 'px;--accent:' + JOBS[i].accent + '"><i class="cz-roof"></i><i class="cz-deck"></i>' +
        '<div class="cz-sign"><span>Stop ' + pad2(i + 1) + ' · ' + esc(JOBS[i].when) + '</span>' +
        '<b>' + esc(JOBS[i].role) + '</b></div></div>').join("") +
      '<div class="cz-end" style="left:' + (t.end + 60) + 'px"><div class="cz-gate-sign">' + bulbsHTML(21) + '<b>To be continued…</b></div></div>' +
      '<svg class="cz-track" width="1" height="1">' +
        t.chunks.map(c => '<path class="cz-supports" d="' + c.supports + '"/>').join("") +
        t.chunks.map(c => '<path class="cz-ties" d="' + c.ties + '"/>').join("") +
        t.rails.map(d => '<path class="cz-rails" d="' + d + '"/>').join("") + '</svg>' +
      '<svg class="cz-track cz-track--fill" width="1" height="1"><g class="cz-fill">' +
        t.parts.map((pieces, i) => '<g style="stroke:' + (JOBS[i] ? JOBS[i].accent : "var(--yellow)") + '">' +
          pieces.map(d => '<path d="' + d + '"/>').join("") + '</g>').join("") + '</g></svg>' +
      '<svg class="cz-track" width="1" height="1">' + t.rails.map(d => '<path class="cz-gap" d="' + d + '"/>').join("") + '</svg>' +
      '<div class="cz-cart" id="cz-cart">' + art(CART_IMG) + '</div><div class="cz-fx cz-fx--front"></div>';
  }

  function coasterBoardsHTML(){
    return JOBS.map((j, i) => {
      const { where, wins } = j;
      const a = ACCENTS.indexOf(j.accent), pics = j.pics || [];
      return '<article class="cz-board" style="--accent: ' + j.accent + '" aria-labelledby="job-' + i + '"><div class="cz-board-in">' +
        '<div class="cz-ticket"><div class="cz-stub" aria-hidden="true"><span>' + esc(j.stub) + '</span><b>' + pad2(i + 1) + '</b></div>' +
        '<div class="job"><div class="job-top"><span class="job-when">' + esc(j.when) + '</span>' +
        (j.now ? '<span class="now">Current</span>' : '') + '</div>' +
        '<h3 id="job-' + i + '">' + esc(j.role) + '</h3>' +
        '<div class="where">' + esc(where) + '</div>' +
        '<p>' + esc(j.d) + '</p>' +
        (wins.length ? '<ul class="wins">' + wins.map(w => '<li>' + esc(w) + '</li>').join("") + '</ul>' : '') +
        '</div></div>' +
        '<div class="cz-pics">' + [0, 1, 2].map(k => {
          const p = pics[k], about = p ? p.alt : String(k + 1);
          return '<div class="cz-slot"><button type="button" class="cz-polaroid" data-lb="job-' + i + '"' +
            (p ? ' data-lb-src="' + esc(p.src) + '"' : '') +
            ' data-lb-cap="' + esc(p ? p.alt : j.role + " · " + where) + '"' +
            ' aria-label="' + esc("View photo: " + about + " · " + j.role) + '"' +
            ' style="--accent-2: ' + ACCENTS[(a + k + 1) % 4] + '">' +
            photo(p && p.src.replace(/\.webp$/, "-sm.webp"), p && p.alt) + '</button></div>';
        }).join("") + '</div>' +
        '</div></article>';
    }).join("");
  }

  const FX = {
    party:     { w: 128, h: 128, n: 34, sw: 4352, sh: 128, anchor: "b" },
    hearts:    { w: 128, h: 128, n: 23, sw: 2944, sh: 128, anchor: "b" },
    coins:     { w: 128, h: 128, n: 31, sw: 3968, sh: 128, anchor: "b" },
    notes:     { w: 128, h: 128, n: 21, sw: 2688, sh: 128, anchor: "b" },
    fireworks: { w: 96,  h: 96,  n: 27, sw: 1024, sh: 512, anchor: "c", burst: 2 },
    sparkle:   { w: 96,  h: 96,  n: 15, sw: 512,  sh: 512, anchor: "c", burst: 2 },
    bubbles:   { w: 64,  h: 64,  n: 40, sw: 2560, sh: 64,  anchor: "b" }
  };
  const FX_CLICK = { red: ["party", "hearts", "fireworks"], blue: ["party", "notes"], green: ["party", "notes"],
                     orange: ["hearts"], yellow: ["coins", "fireworks"] };
  const FX_BACK = [["sparkle", "pink"], ["sparkle", "blue"], ["fireworks", "blue"], ["fireworks", "yellow"], ["bubbles", "blue"], ["bubbles", "green"]];
  const FX_CART = [["hearts", "red"], ["notes", "blue"]];
  const fxURL = (name, color) => "effects/" + name + "-" + color + ".webp";
  const FX_SHEETS = Array.from(new Set(Object.keys(FX_CLICK).flatMap(c => FX_CLICK[c].map(n => fxURL(n, c)))
    .concat(FX_BACK.concat(FX_CART).map(p => fxURL(p[0], p[1])))));

  const sheets = {};
  function sheet(url){
    if (!sheets[url]){ const img = new Image(); img.src = url; sheets[url] = img.decode().then(() => img); }
    return sheets[url];
  }
  function fxPool(layer, count){
    return Array.from({ length: count }, () => ({ el: layer.appendChild(document.createElement("i")), on: false, t0: 0, f: -1 }));
  }
  function fxPlay(pool, name, color, x, y, scale, delay, recycle, bang){
    let s = pool.find(p => !p.on);
    if (!s){ if (!recycle) return; s = pool.reduce((a, b) => (a.t0 < b.t0 ? a : b)); }
    const fx = FX[name], url = fxURL(name, color), w = fx.w * scale, h = fx.h * scale, st = s.el.style, token = {};
    Object.assign(s, { on: true, f: -1, fx, scale, t0: Infinity, token, bang: fx.burst !== undefined ? bang : null });
    st.display = "none";
    st.left = (x - w / 2).toFixed(1) + "px";
    st.top = (y - (fx.anchor === "b" ? h : h / 2)).toFixed(1) + "px";
    st.width = w + "px"; st.height = h + "px";
    st.backgroundImage = "url(" + url + ")";
    st.backgroundSize = fx.sw * scale + "px " + fx.sh * scale + "px";
    sheet(url).then(() => { if (s.token === token) s.t0 = gsap.ticker.time + delay; }, () => { if (s.token === token) s.on = false; });
  }
  function fxStep(pool, time){
    for (const s of pool){
      if (!s.on || time < s.t0) continue;
      const fx = s.fx, f = Math.floor((time - s.t0) * 15);
      if (f >= fx.n){ s.on = false; s.el.style.display = "none"; continue; }
      if (f === s.f) continue;
      const cols = Math.floor(fx.sw / fx.w);
      s.el.style.backgroundPosition = -(f % cols) * fx.w * s.scale + "px " + -Math.floor(f / cols) * fx.h * s.scale + "px";
      if (s.f < 0) s.el.style.display = "block";
      s.f = f;
      if (s.bang && f >= fx.burst){ SFX.play("firework-" + (1 + Math.floor(Math.random() * 3)), s.bang.gain, .9 + Math.random() * .2, s.bang.pan); s.bang = null; }
    }
  }

  function initCoaster(scope){
    const root = $("#coaster", scope);
    if (!root) return;
    root.classList.add("is-ride");
    const stage = $(".coaster-stage", root), clip = $(".coaster-clip", root), world = $("#cz-world", root), cart = $("#cz-cart", root), sky = $(".cz-sky", world);
    const SKY = .3;
    $$('img[src^="' + ART + '"]', world).forEach(img => { img.loading = "eager"; });
    const boards = $$(".cz-board", root), signs = $$(".cz-sign", root);
    const segs = TRACK.segs, last = segs.length - 1;
    const fills = $$(".cz-fill > g", root).map(g => {
      let at = 0;
      return Array.from(g.children, el => {
        const len = el.getTotalLength(), piece = { el, len, from: at, drawn: len };
        at += len;
        el.style.strokeDasharray = len + " " + (len + 2);
        el.style.strokeDashoffset = len;
        return piece;
      });
    });
    const fillLen = fills.map(pieces => pieces.reduce((a, q) => a + q.len, 0));
    const state = { pos: 0, push: 0 }, open = boards.map(() => ({ v: 0, drawn: 0 }));
    let W, H, k, ax, ay, iris = "", irisR = 0, shown = -1, covered = false;
    const view = { x0: 0, x1: 0 }, rider = { x: 0, y: 0, angle: 0 };
    const roll = SFX.loop("coaster-roll"), panAt = x => clamp(-.8, .8, (x - view.x0) / (view.x1 - view.x0 || 1) * 1.6 - .8);
    let lastX = 0, lastY = 0, lastT = 0, moved = 0, speed = 0;

    function measure(){
      W = clip.clientWidth; H = clip.clientHeight; k = H / 1000;
      ax = W * (W < 760 ? .42 : .34); ay = H * .6;
      const cy = ay - 60 * k;
      iris = "px at " + ax.toFixed(1) + "px " + cy.toFixed(1) + "px)";
      irisR = Math.ceil(Math.hypot(Math.max(ax, W - ax), Math.max(cy, H - cy))) + 2;
      open.forEach(o => { o.drawn = -1; });
    }
    function render(){
      const i = Math.min(Math.floor(state.pos), last), p = rideAt(segs[i], state.pos - i);
      fills.forEach((pieces, s) => {
        const along = s < i ? Infinity : s > i ? 0 : p.f * fillLen[s];
        pieces.forEach(q => {
          const off = q.len - Math.min(q.len, Math.max(0, along - q.from));
          if (off !== q.drawn) q.el.style.strokeDashoffset = q.drawn = off;
        });
      });
      cart.style.transform = "translate(" + p.x.toFixed(1) + "px," + p.y.toFixed(1) + "px) rotate(" + p.angle.toFixed(3) + "rad)";
      const z = k * (1 + state.push * .3), D = Math.max(40, ax / z - 80), back = p.cam - p.x;
      const cam = back > 0 ? p.x + D * Math.tanh(back / D) : p.cam;
      world.style.transform = "translate(" + (ax - cam * z).toFixed(1) + "px," + ay.toFixed(1) + "px) scale(" + z.toFixed(4) + ")";
      sky.style.transform = "translateX(" + (cam * SKY).toFixed(1) + "px)";
      view.x0 = cam - ax / z; view.x1 = cam + (W - ax) / z;
      rider.x = p.x; rider.y = p.y; rider.angle = p.angle;
      const now = performance.now(), sp = lastT ? Math.hypot(p.x - lastX, p.y - lastY) / (Math.max(8, now - lastT) / 1000) : 0;
      speed += (sp - speed) * .3;
      lastX = p.x; lastY = p.y; lastT = moved = now;
      let showing = -1;
      open.forEach((o, j) => {
        if (o.v > 0) showing = j;
        if (o.v !== o.drawn) boards[j].style.clipPath = (o.drawn = o.v) >= 1 ? "none" : o.v > 0 ? "circle(" + (o.v * irisR).toFixed(1) + iris : "";
      });
      covered = showing > -1 && open[showing].v >= 1;
      if (showing !== shown){
        if (shown > -1) boards[shown].classList.remove("is-open");
        if (showing > -1) boards[showing].classList.add("is-open");
        shown = showing;
      }
    }

    const S = { ride: 1.1, arrive: .5, note: .3, drop: .3, hold: .35, leave: .45 };
    const tl = gsap.timeline({ paused: true, defaults: { ease: "none" }, onUpdate: render });
    const irises = [];
    boards.forEach((board, i) => {
      tl.to(state, { pos: i + 1, duration: S.ride * Math.max(.5, segs[i].len / 2000), ease: "sine.inOut" });
      const at = tl.duration(), t0 = at + S.arrive;
      tl.to(signs[i], { scale: 1.18, duration: S.arrive * .3, ease: "power2.out", yoyo: true, repeat: 1 }, at)
        .to(state, { push: 1, duration: S.arrive, ease: "power2.in" }, at)
        .to(open[i], { v: 1, duration: S.arrive * .8, ease: "power2.in" }, at + S.arrive * .2)
        .fromTo($(".cz-ticket", board), { opacity: 0, scale: 1.08, rotation: 3 },
          { opacity: 1, scale: 1, rotation: 0, duration: S.note, ease: "back.out(1.7)" }, t0)
        .fromTo($$(".cz-polaroid", board), { opacity: 0, y: -90, rotation: n => n % 2 ? 12 : -12 },
          { opacity: 1, y: 0, rotation: 0, duration: S.drop, ease: "back.out(1.5)", stagger: .07 }, t0 + S.note * .6);
      const leave = tl.duration() + S.hold;
      tl.to(open[i], { v: 0, duration: S.leave, ease: "power2.inOut" }, leave)
        .to(state, { push: 0, duration: S.leave, ease: "power2.inOut" }, leave);
      irises.push([at + S.arrive * .2, t0], [leave, leave + S.leave]);
    });
    tl.to(state, { pos: last + 1, duration: S.ride * Math.max(.5, segs[last].len / 2000), ease: "sine.inOut" })
      .fromTo($(".cz-end .cz-gate-sign", root), { opacity: 0, scale: .4 },
        { opacity: 1, scale: 1, duration: S.note, ease: "back.out(1.7)" }, "-=" + S.note * .6)
      .to({}, { duration: S.hold });

    measure();
    render();
    stage.style.setProperty("--run", tl.duration().toFixed(3));
    ScrollTrigger.create({
      trigger: stage, start: "top top", end: () => "+=" + (stage.clientHeight - clip.offsetHeight),
      scrub: .8, animation: tl,
      onRefresh(){ measure(); render(); },
      snap: {
        snapTo: (p, self) => {
          const t = self.progress * tl.duration(), span = irises.find(s => t > s[0] + .01 && t < s[1] - .01);
          return span ? span[self.direction < 0 ? 0 : 1] / tl.duration() : self.progress;
        },
        delay: .1, duration: { min: .2, max: .6 }, ease: "power1.inOut"
      }
    });

    const fxBack = fxPool($(".cz-fx--back", world), 6), fxCart = fxPool($(".cz-fx--front", world), 2);
    const fxClick = fxPool($(".cz-fx--click", root), 6);
    const lite = !!(navigator.connection && navigator.connection.saveData);
    const pick = list => list[Math.floor(Math.random() * list.length)];
    let onScreen = false, nextBack = 0, nextCart = 0, avg = 16.7;
    function tick(time, dt){
      avg += (Math.min(dt, 100) - avg) * .05;
      if (onScreen && !covered && !lite && avg < 24){
        if (time > nextBack){
          nextBack = time + gsap.utils.random(.6, 1.3);
          const b = pick(FX_BACK), x = gsap.utils.random(view.x0 + 60, view.x1 - 60);
          if (b[0] === "bubbles") fxPlay(fxBack, b[0], b[1], x, GROUND - 4, 2.5, 0);
          else fxPlay(fxBack, b[0], b[1], x, gsap.utils.random(-470, -320), 2.4, 0, false, { gain: .12 + Math.random() * .13, pan: panAt(x) });
        }
        if (time > nextCart){
          nextCart = time + gsap.utils.random(2.6, 4.6);
          const c = pick(FX_CART);
          if (Math.abs(rider.angle) < .5) fxPlay(fxCart, c[0], c[1], rider.x + gsap.utils.random(-20, 20), rider.y - 92, 1.15, 0);
        }
      }
      fxStep(fxBack, time); fxStep(fxCart, time); fxStep(fxClick, time);
      if (performance.now() - moved > 120) speed *= .85;
      roll.set(clamp(0, .5, speed / 2400), .8 + clamp(0, .4, speed / 6000));
    }
    const onClick = e => {
      if (shown > -1 || e.target.closest(".cz-boards")) return;
      const r = clip.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      const n = Math.random() < .5 && avg < 20 ? 2 : 1, scale = W < 760 ? 1 : 2;
      const colors = gsap.utils.shuffle(Object.keys(FX_CLICK));
      for (let i = 0; i < n; i++){
        const bx = x + (n > 1 ? gsap.utils.random(-50, 50) : 0);
        fxPlay(fxClick, pick(FX_CLICK[colors[i]]), colors[i], bx, y + 20, scale, i * .08, true, { gain: .4, pan: bx / W * 1.6 - .8 });
      }
    };
    stage.addEventListener("click", onClick);
    const io = new IntersectionObserver(entries => {
      onScreen = entries[0].isIntersecting;
      onScreen ? gsap.ticker.add(tick) : gsap.ticker.remove(tick);
      if (!onScreen){ speed = 0; roll.stop(); }
    });
    io.observe(stage);
    const far = new IntersectionObserver(([e]) => clip.classList.toggle("is-far", !e.isIntersecting), { rootMargin: "100% 0px" });
    far.observe(stage);
    const near = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle("is-near", e.isIntersecting)), { rootMargin: "0px 300px" });
    $$(".cz-spin, .cz-float, .cz-gate, .cz-end, .cz-cloud", world).forEach(el => near.observe(el));
    const warm = setTimeout(() => { if (!lite) (window.requestIdleCallback || (f => f()))(() => FX_SHEETS.forEach(sheet)); }, 1200);

    return () => {
      gsap.ticker.remove(tick);
      roll.stop();
      stage.removeEventListener("click", onClick);
      io.disconnect();
      near.disconnect();
      far.disconnect();
      clip.classList.remove("is-far");
      clearTimeout(warm);
      $$(".cz-fx", root).forEach(l => { l.textContent = ""; });
      root.classList.remove("is-ride");
      stage.style.removeProperty("--run");
      world.style.transform = sky.style.transform = "";
      boards.forEach(b => { b.style.clipPath = ""; b.classList.remove("is-open"); });
    };
  }

  function shotHTML(imgFile, sizes, phone){
    const src = imgFile ? IMG_BASE + imgFile : "", set = /^Projects\//.test(imgFile || "");
    const img = '<img src="' + src + '"' +
      (set ? ' srcset="' + src.replace(/\.webp$/, "-360.webp") + ' 360w, ' + src.replace(/\.webp$/, "-720.webp") + ' 720w, ' + src + ' 1440w" sizes="' + sizes + '"' : '') +
      ' alt="" loading="lazy" decoding="async" onload="this.classList.add(\'ready\')" onerror="this.remove()">';
    return '<div class="shot">' +
      '<div class="art">' + loadingArt() + '</div>' +
      (!imgFile ? '' : set && phone
        ? '<picture><source media="(max-width: 760px)" srcset="' + src.replace(/\.webp$/, "-m.webp") + '">' + img + '</picture>'
        : img) +
      '</div>';
  }

  function cardHTML(p, i){
    const accent = ACCENTS[i % 4];
    const live = p.url && p.url !== "#";
    return '<article class="card" data-cat="' + esc(p.cat) + '" style="--accent: ' + accent + '">' +
      shotHTML(p.img, "(max-width: 760px) 46vw, 400px") +
      '<div class="card-body">' +
        '<span class="label">' + esc(CATS[p.cat]) + '</span>' +
        '<h4>' + esc(p.t) + '</h4>' +
        '<p>' + esc(p.desc) + '</p>' +
        '<div class="tags">' + p.tech.map(x => '<span class="tag">' + esc(x) + '</span>').join("") + '</div>' +
        (live
          ? '<a class="arrow-link" href="' + esc(p.url) + '" target="_blank" rel="noopener"><span>Visit site</span><span>↗</span></a>'
          : '<span class="label">Private link</span>') +
      '</div></article>';
  }


  const SC = new WeakMap();
  const wrap = (a, n) => ((a % n) + n) % n;
  const scMotion = () => GS && !reduced;
  const ARROW = d => '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + (d < 0 ? "M19 12H5M11 6l-6 6 6 6" : "M5 12h14M13 6l6 6-6 6") + '"/></svg>';
  const scWords = s => s.split(/\s+/).map(w => '<span class="w"><span>' + esc(w) + '</span></span>').join(" ");

  function showcaseHTML(){
    const items = FEATURED.map(f => ({ f, p: PROJECTS.find(x => x.t === f.key) })).filter(x => x.p), n = items.length;
    const ink = i => ' style="--accent: ' + ACCENTS[i % 4] + '"';
    const about = ({ f, p }) => CATS[p.cat] + " · " +
      (f.metric ? f.metric.n.toLocaleString("en") + f.metric.unit + " " + f.metric.text : f.note || p.desc);
    return '<div class="sc-stage">' + items.map(({ p }, i) =>
        '<div class="sc-slide" role="group" aria-roledescription="slide" aria-label="' + (i + 1) + " of " + n + '"' + ink(i) + '>' +
        '<a class="sc-media" href="' + esc(p.url) + '" target="_blank" rel="noopener" tabindex="-1" aria-hidden="true" draggable="false">' +
        shotHTML(p.img, "(max-width: 760px) 76vw, 64vw", true) + '<i class="sc-wipe"></i></a></div>').join("") + '</div>' +
      '<div class="shell sc-foot">' +
        '<div class="sc-text">' +
          '<div class="sc-titles">' + items.map(({ p }, i) => '<h3 class="sc-title"' + ink(i) + '><a href="' + esc(p.url) + '" target="_blank" rel="noopener">' +
            scWords(p.t) + ' <span class="w sc-arrow" aria-hidden="true"><span>↗</span></span></a></h3>').join("") + '</div>' +
          '<div class="sc-lines">' + items.map((x, i) => '<p class="sc-line"' + ink(i) + '>' + esc(about(x)) + '</p>').join("") + '</div>' +
        '</div>' +
        '<div class="sc-controls">' +
          '<span class="sc-count" aria-hidden="true"></span>' +
          '<button class="sc-btn" type="button" data-step="-1" aria-label="Previous project">' + ARROW(-1) + '</button>' +
          '<button class="sc-btn sc-btn--next" type="button" data-step="1" aria-label="Next project">' + ARROW(1) + '</button>' +
        '</div>' +
        '<p class="sr-only sc-live" aria-live="polite" aria-atomic="true"></p>' +
      '</div>';
  }

  function scPlace(root){
    const st = SC.get(root), slides = $$(".sc-slide", root), n = slides.length;
    if (!n || !slides[0].offsetWidth) return;
    const step = slides[0].offsetWidth * .98;
    slides.forEach((el, i) => {
      let d = wrap(i - st.pos, n);
      if (d >= n / 2) d -= n;
      const a = Math.min(1, Math.abs(d));
      el.style.transform = "translate(-50%,-50%) translateX(" + (d * step).toFixed(1) + "px) scale(" + (1 - .2 * a).toFixed(4) + ")";
      el.style.opacity = (1 - .35 * a).toFixed(3);
      el.style.zIndex = 9 - Math.round(Math.abs(d) * 2);
    });
  }

  function scState(root){
    const st = SC.get(root), slides = $$(".sc-slide", root), n = slides.length, at = wrap(st.at, n);
    slides.forEach((el, i) => { el.classList.toggle("is-active", i === at); el.setAttribute("aria-hidden", String(i !== at)); });
    $$(".sc-title", root).forEach((el, i) => {
      el.classList.toggle("is-active", i === at);
      el.setAttribute("aria-hidden", String(i !== at));
      $("a", el).tabIndex = i === at ? 0 : -1;
    });
    $$(".sc-line", root).forEach((el, i) => el.classList.toggle("is-active", i === at));
    $(".sc-count", root).textContent = pad2(at + 1) + " / " + pad2(n);
  }

  function scText(root, from, to){
    const st = SC.get(root), t = $$(".sc-title", root), l = $$(".sc-line", root);
    if (st.tl) st.tl.progress(1);
    const leave = [t[from], l[from]];
    leave.forEach(el => el.classList.add("is-leaving"));
    st.tl = gsap.timeline({ onComplete: () => leave.forEach(el => el.classList.remove("is-leaving")) })
      .to($$(".w > span", t[from]), { yPercent: 110, duration: .3, ease: "power2.in", stagger: .02 })
      .to(l[from], { yPercent: -110, duration: .3, ease: "power2.in" }, 0)
      .fromTo($$(".w > span", t[to]), { yPercent: 110 }, { yPercent: 0, duration: .6, ease: "power3.out", stagger: .04 }, .25)
      .fromTo(l[to], { yPercent: -110 }, { yPercent: 0, duration: .5, ease: "power3.out" }, .32);
  }

  function scGo(root, k){
    const st = SC.get(root), n = $$(".sc-slide", root).length, from = wrap(st.at, n), to = wrap(k, n);
    if (to === from) return;
    st.at = k;
    scState(root);
    $(".sc-live", root).textContent = $$(".sc-title", root)[to].textContent.replace("↗", "").trim() + ", " + (to + 1) + " of " + n;
    if (!scMotion()){ st.pos = k; scPlace(root); return; }
    gsap.to(st, { pos: k, duration: .9, ease: "power3.inOut", overwrite: true, onUpdate: () => scPlace(root) });
    scText(root, from, to);
  }

  function flair(el, sel){
    const at = e => {
      const b = e.target.closest(sel);
      if (!b || b.contains(e.relatedTarget)) return;
      const r = b.getBoundingClientRect();
      b.style.setProperty("--fx", clamp(0, r.width, e.clientX - r.left) + "px");
      b.style.setProperty("--fy", clamp(0, r.height, e.clientY - r.top) + "px");
    };
    el.addEventListener("pointerover", at);
    el.addEventListener("pointerout", at);
  }

  function initShowcase(root){
    SC.set(root, { pos: 0, at: 0, tl: null });
    let downX = null, swiped = false;
    const step = d => scGo(root, SC.get(root).at + d);
    root.addEventListener("click", e => {
      const btn = e.target.closest(".sc-btn");
      if (btn) return step(+btn.dataset.step);
      const slide = e.target.closest(".sc-slide");
      if (!slide) return;
      if (swiped){ e.preventDefault(); swiped = false; return; }
      const slides = $$(".sc-slide", root), n = slides.length, st = SC.get(root);
      let d = wrap(slides.indexOf(slide) - wrap(st.at, n), n);
      if (d > n / 2) d -= n;
      if (d){ e.preventDefault(); step(d); }
    });
    root.addEventListener("keydown", e => {
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      e.preventDefault();
      step(e.key === "ArrowRight" ? 1 : -1);
    });
    root.addEventListener("pointerdown", e => { swiped = false; if (e.target.closest(".sc-stage")) downX = e.clientX; });
    root.addEventListener("dragstart", e => e.preventDefault());
    root.addEventListener("pointerup", e => {
      if (downX === null) return;
      const dx = e.clientX - downX;
      downX = null;
      if (Math.abs(dx) > 50){ swiped = true; step(dx < 0 ? 1 : -1); }
    });
    root.addEventListener("pointercancel", () => { downX = null; });
    flair(root, ".sc-btn");
    new ResizeObserver(() => scPlace(root)).observe(root);
  }

  function showcaseRender(){
    $$("[data-showcase]").forEach(root => {
      if (!SC.has(root)) initShowcase(root);
      const st = SC.get(root);
      if (GS){ gsap.killTweensOf(st); if (st.tl) st.tl.kill(); }
      st.tl = null;
      st.pos = st.at;
      root.innerHTML = showcaseHTML();
      scState(root);
      scPlace(root);
    });
  }

  function initAward(){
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

  function renderAll(){
    showcaseRender();
    $$("[data-letters]").forEach(splitLetters);

    const featuredKeys = FEATURED.filter(f => !f.grid).map(f => f.key);
    const rest = PROJECTS.filter(p => featuredKeys.indexOf(p.t) === -1);
    $("#all-cards").innerHTML = rest.map(cardHTML).join("");
    $("#proj-count").textContent = rest.length + " sites";

    const used = Array.from(new Set(rest.map(p => p.cat)));
    $("#filters").innerHTML =
      '<button class="chip" type="button" aria-pressed="true" data-cat="all">All</button>' +
      used.map(c => '<button class="chip" type="button" aria-pressed="false" data-cat="' + c + '">' +
        esc(CATS[c]) + '</button>').join("");

    $("#skills").innerHTML =
      '<div class="sk-tabs" role="tablist" aria-label="Skill categories">' +
      SKILLS.map((g, i) => '<button class="sk-tab" type="button" role="tab" id="sk-tab-' + i + '" aria-controls="sk-panel-' + i +
        '" aria-selected="' + (i === skillTab) + '" tabindex="' + (i === skillTab ? 0 : -1) + '" data-i="' + i + '" style="--accent: ' + g.accent + '">' +
        '<span class="sk-n" aria-hidden="true"><b>◆</b> 0' + (i + 1) + '</span><span class="sk-t">' + esc(g.cat) + '</span></button>').join("") +
      '</div><div class="sk-stage">' +
      SKILLS.map((g, i) => {
        const avg = Math.round(g.items.reduce((s, it) => s + it[1], 0) / g.items.length);
        return '<div class="sk-panel' + (i === skillTab ? ' is-on' : '') + '" role="tabpanel" id="sk-panel-' + i + '" aria-labelledby="sk-tab-' + i +
          '" tabindex="0" style="--accent: ' + g.accent + '; --accent-2: ' + ACCENTS[(ACCENTS.indexOf(g.accent) + 1) % 4] + '">' +
          '<div class="sk-card"><span class="label"><b>◆</b> ' + g.items.length + ' skills</span>' +
          '<h3 class="sk-title">' + esc(g.cat) + '</h3>' +
          '<p class="sk-avg"><b>' + avg + '</b><span class="label">Avg. level</span></p></div>' +
          '<ul class="sk-stats">' + g.items.map((it, k) =>
            '<li class="sk-stat" style="--n: ' + k + '"><span class="sk-name">' + esc(it[0]) + '</span>' +
            '<span class="sk-val">' + it[1] + '<small>/100</small></span>' +
            '<span class="sk-bar" aria-hidden="true" style="--v: ' + it[1] + '%; --s: ' + Math.max(1, Math.round(it[1] / 5)) + '"><i></i></span></li>').join("") +
          '</ul></div>';
      }).join("") + '</div>';

    $("#cz-world").style.setProperty("--ground", GROUND + "px");
    $("#cz-world").innerHTML = coasterWorldHTML();
    $("#cz-boards").innerHTML = coasterBoardsHTML();

    $("#after").innerHTML = AFTER.map((a, i) => {
      const t = a.text;
      return '<article class="tile" style="--accent: ' + ACCENTS[i % 4] + '; --accent-2: ' + ACCENTS[(i + 1) % 4] + '" data-anim="up">' +
        '<div class="ph"><img src="' + IMG_BASE + a.img + '" alt="" loading="lazy" decoding="async" onerror="this.remove()"></div>' +
        '<div class="tile-cap"><h3>' + esc(t[0]) + '</h3><p>' + esc(t[1]) + '</p>' +
        (a.url ? '<a class="arrow-link tile-link" href="' + esc(a.url) + '" target="_blank" rel="noopener"><span>On Steam</span><span>↗</span></a>' : '') +
        (a.dl ? '<a class="arrow-link tile-link" href="' + "https://createdbywilliam.co.za/Images/" + esc(a.dl) + '" download><span>Download</span><span>↓</span></a>' : '') +
        '</div></article>';
    }).join("");
  }

  $("#filters").addEventListener("click", function(e){
    const b = e.target.closest(".chip");
    if (!b) return;
    $$("#filters .chip").forEach(c => c.setAttribute("aria-pressed", String(c === b)));
    const cat = b.dataset.cat;
    let shown = 0;
    $$("#all-cards .card").forEach(card => {
      const ok = cat === "all" || card.dataset.cat === cat;
      card.hidden = !ok;
      if (ok) shown++;
    });
    $("#no-results").hidden = shown > 0;
    if (GS) ScrollTrigger.refresh();
  });

  let skillTab = 0;
  const SHAKE = [
    { transform: "none" },
    { transform: "scale(1.012) translate(-7px, 3px) rotate(-.5deg)" },
    { transform: "scale(1.008) translate(6px, -4px) rotate(.45deg)" },
    { transform: "translate(-4px, 2px) rotate(-.25deg)" },
    { transform: "translate(3px, -1px) rotate(.15deg)" },
    { transform: "translate(-1px, 1px)" },
    { transform: "none" }
  ];
  function selectSkill(i, focus){
    const sk = $("#skills"), tabs = $$('[role="tab"]', sk);
    if (focus) tabs[i].focus();
    if (i === skillTab) return;
    skillTab = i;
    tabs.forEach((t, k) => { t.setAttribute("aria-selected", String(k === i)); t.tabIndex = k === i ? 0 : -1; });
    $$(".sk-panel", sk).forEach((p, k) => p.classList.toggle("is-on", k === i));
    if (reduced) return;
    sk.classList.add("is-live");
    sk.animate(SHAKE, { duration: 460, easing: "ease-out" });
  }
  $("#skills").addEventListener("click", e => {
    const tab = e.target.closest('[role="tab"]');
    if (tab) selectSkill(+tab.dataset.i);
  });
  $("#skills").addEventListener("keydown", e => {
    const tab = e.target.closest('[role="tab"]');
    if (!tab) return;
    const n = SKILLS.length, i = +tab.dataset.i;
    const to = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: n - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    selectSkill((to + n) % n, true);
  });

  function splitLetters(el){
    const text = el.textContent.trim();
    let i = 0;
    el.innerHTML = '<span class="sr-only">' + esc(text) + '</span><span class="nm" aria-hidden="true">' +
      text.split(/\s+/).map(w => {
        const html = '<span class="nm-w">' + Array.from(w, c => '<span style="--i:' + i++ + '">' + esc(c) + '</span>').join("") + '</span>';
        i++;
        return html;
      }).join(" ") + '</span>';
  }

  function stampIn(el){
    el.classList.remove("is-idle");
    return gsap.fromTo($$(".nm-w > span", el), { yPercent: 40, opacity: 0 },
      { yPercent: 0, opacity: 1, duration: .6, ease: "back.out(1.6)", stagger: .035,
        clearProps: "transform,opacity", onComplete: () => el.classList.add("is-idle") });
  }

  function splitWords(el){
    $$(".w", el).forEach(w => w.replaceWith(w.textContent));
    el.normalize();
    const nodes = [], spans = [], walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    while (walk.nextNode()) nodes.push(walk.currentNode);
    nodes.forEach(node => {
      const frag = document.createDocumentFragment();
      node.nodeValue.split(/(\s+)/).forEach(w => {
        if (!w.trim()){ if (w) frag.append(w); return; }
        const outer = document.createElement("span"), inner = document.createElement("span");
        outer.className = "w"; inner.textContent = w;
        outer.append(inner); frag.append(outer); spans.push(inner);
      });
      node.replaceWith(frag);
    });
    return spans;
  }

  function startStepRow(){
    const row = $("#pr-steps");
    if (!row) return;
    const steps = $$(".pr-step", row), n = steps.length, btns = $$(".pr-nav .sc-btn"), count = $("#pr-count");
    let at = 0;
    const gap = () => steps[1].offsetLeft - steps[0].offsetLeft;
    const sync = () => {
      const max = row.scrollWidth - row.clientWidth;
      at = max > 0 && row.scrollLeft >= max - 2 ? n - 1 : Math.round(row.scrollLeft / gap()) || 0;
      count.textContent = pad2(at + 1) + " / " + pad2(n);
      btns.forEach(b => b.setAttribute("aria-disabled", String(!steps[at + +b.dataset.step])));
    };
    row.addEventListener("scroll", sync, { passive: true });
    btns.forEach(b => b.addEventListener("click", () => {
      const to = at + +b.dataset.step;
      if (!steps[to]) return;
      row.scrollTo({ left: to * gap(), behavior: reduced ? "auto" : "smooth" });
      $("#pr-live").textContent = $(".pr-n", steps[to]).textContent;
    }));
    const phone = matchMedia("(max-width: 760px)");
    const stop = () => phone.matches ? row.setAttribute("tabindex", "0") : row.removeAttribute("tabindex");
    stop();
    phone.addEventListener("change", stop);
  }

  let pageCtx = null;
  function leavePage(){ if (pageCtx){ pageCtx.revert(); pageCtx = null; } }
  function animatePage(route){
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

  function startProgress(){
    if (!GS) return;
    gsap.to("#progress", { scaleX: 1, ease: "none", scrollTrigger: { start: 0, end: "max", scrub: .3 } });
  }

  function startFooterWave(){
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

  {
    const pop = "cubic-bezier(.34,1.56,.64,1)";
    const form = $("#contact-form"), status = $("#form-status");
    const F = { name: $("#c-name"), email: $("#c-email"), msg: $("#c-msg") };
    const RULES = { name: v => v !== "", email: v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), msg: v => v.length >= 12 };
    const ERR = {
      name: "Tell me what to call you.",
      email: "That address doesn't look right.",
      msg: "A few more words would help."
    };
    let tried = false;
    function check(key){
      const el = F[key], ok = RULES[key](el.value.trim());
      el.setAttribute("aria-invalid", String(!ok));
      $("#e-" + key).textContent = ok ? "" : ERR[key];
      return ok;
    }
    const settled = () => { if (!$$('[aria-invalid="true"]', form).length) status.textContent = ""; };
    Object.keys(F).forEach(k => {
      F[k].addEventListener("blur", () => { if (F[k].value.trim() || tried){ check(k); settled(); } });
      F[k].addEventListener("input", () => { if (F[k].hasAttribute("aria-invalid")){ check(k); settled(); } });
    });

    let touched = 0;
    form.addEventListener("focusin", () => { touched = touched || performance.now(); });
    form.addEventListener("submit", async e => {
      e.preventDefault();
      tried = true;
      const bad = Object.keys(F).filter(k => !check(k));
      if (bad.length){
        status.textContent = "Please check the form.";
        F[bad[0]].focus();
        return;
      }
      status.textContent = "";
      const first = F.name.value.trim().split(/\s+/)[0];
      const mailto = "mailto:williamsham90@gmail.com?subject=" + encodeURIComponent($("#c-subject").value.trim() || "Portfolio") + "&body=" + encodeURIComponent(F.msg.value.trim());
      const spent = touched ? performance.now() - touched : 0;
      if (form.elements._honey.value || form.elements.website.value || spent < 3000) return thank(true, first, mailto);
      const btn = $('button[type="submit"]', form);
      btn.textContent = "Sending…";
      btn.disabled = true;
      const body = new FormData(form);
      body.delete("website");
      let delivered = false;
      try {
        const res = await fetch(form.action, { method: "POST", body, headers: { Accept: "application/json" } });
        delivered = res.ok && String((await res.json()).success) === "true";
      } catch (err) { delivered = false; }
      thank(delivered, first, mailto);
    });

    function thank(delivered, first, mailto){
      const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n; };
      const box = el("div", "sent");
      const h = el("h2", "", (delivered ? "Thanks, " : "Sorry, ") + first);
      h.tabIndex = -1;
      const a = el("a", "btn btn-sm " + (delivered ? "btn-line" : "btn-accent"), delivered ? "Back to the start" : "Send by email →");
      a.href = delivered ? "#portfolio" : mailto;
      box.append(h, el("p", "", delivered
        ? "Your message is on its way. I usually reply within one working day."
        : "That didn't go through, but your message isn't lost. Send it by email instead."), a);
      const sticker = el("div", "c3-sent" + (delivered ? "" : " is-no"), delivered ? "Sent!" : "Oops");
      sticker.setAttribute("aria-hidden", "true");
      $("#form-card").replaceChildren(box, sticker);
      h.focus({ preventScroll: true });
      h.scrollIntoView({ block: "center", behavior: reduced ? "auto" : "smooth" });
      if (reduced) return;
      [...box.children].forEach((c, i) => c.animate([{ opacity: 0, translate: "0 20px" }, { opacity: 1, translate: "0 0" }], { duration: 600, delay: i * 80, easing: "cubic-bezier(.22,1,.36,1)", fill: "backwards" }));
      sticker.animate([{ scale: 2.4, rotate: "-44deg", opacity: 0 }, { scale: 1, rotate: "-10deg", opacity: 1 }], { duration: 560, delay: 150, easing: pop, fill: "backwards" });
    }

    let zTop = 1;
    const stickerSound = (s, name, gain) => { const r = s.getBoundingClientRect(); SFX.play(name, gain, .94 + Math.random() * .14, ((r.left + r.width / 2) / innerWidth) * 1.4 - .7); };
    $$(".c3-s").forEach(s => {
      let x = 0, y = 0, sx = 0, sy = 0, held = false;
      s.addEventListener("pointerdown", e => {
        if (e.button) return;
        held = true; sx = e.clientX - x; sy = e.clientY - y;
        s.setPointerCapture(e.pointerId);
        s.classList.add("is-held");
        s.style.zIndex = ++zTop;
        stickerSound(s, "sticker-peel", .7);
      });
      s.addEventListener("pointermove", e => {
        if (!held) return;
        x = e.clientX - sx; y = e.clientY - sy;
        s.style.translate = x + "px " + y + "px";
      });
      const drop = () => {
        if (!held) return;
        held = false;
        s.classList.remove("is-held");
        const r = Math.round(Math.random() * 30 - 15) + "deg";
        if (!reduced) s.animate([{ rotate: getComputedStyle(s).rotate }, { rotate: r }], { duration: 500, easing: pop });
        s.style.setProperty("--r", r);
        stickerSound(s, "sticker-stick", .42);
      };
      s.addEventListener("pointerup", drop);
      s.addEventListener("pointercancel", drop);
    });

    const copy = $("#c3-copy"), said = $("#c3-copied");
    let reset;
    copy.addEventListener("click", async () => {
      let ok = false;
      try { await navigator.clipboard.writeText("williamsham90@gmail.com"); ok = true; } catch (err) {}
      if (!ok) getSelection().selectAllChildren($("#c3-mail"));
      const keys = /Mac|iPhone|iPad/.test(navigator.userAgent) ? "⌘C" : "Ctrl+C";
      copy.textContent = ok ? "Copied ✓" : "Press " + keys;
      said.textContent = ok ? "Email address copied." : "";
      if (ok && !reduced) copy.animate([{ scale: 1, rotate: "0deg" }, { scale: 1.2, rotate: "-8deg" }, { scale: 1, rotate: "0deg" }], { duration: 450, easing: pop });
      clearTimeout(reset);
      reset = setTimeout(() => { copy.textContent = "Copy"; said.textContent = ""; }, 2000);
    });

    if (!reduced) $$(".faq details").forEach(d => d.addEventListener("toggle", () => {
      d.animate([{ rotate: "0deg" }, { rotate: "-1.4deg" }, { rotate: ".9deg" }, { rotate: "0deg" }], { duration: 450, easing: "ease-out" });
    }));
  }

  function initShapeFx(host, page){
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

  const drawer = $("#drawer"), scrim = $("#scrim");
  function setDrawer(open){
    if (open === drawer.classList.contains("open")) return;
    drawer.classList.toggle("open", open);
    scrim.classList.toggle("open", open);
    const hadFocus = drawer.contains(document.activeElement);
    drawer.inert = !open;
    if (open) $("#close-drawer").focus();
    else if (hadFocus) $("#burger").focus();
    $("#burger").setAttribute("aria-expanded", String(open));
    document.body.style.overflow = open ? "hidden" : "";
    if (open && GS && !reduced) gsap.from("#drawer a[data-route]", { x: 26, opacity: 0, duration: .5, stagger: .05, ease: "power3.out", delay: .12 });
  }
  $("#burger").addEventListener("click", () => setDrawer(true));
  $("#close-drawer").addEventListener("click", () => setDrawer(false));
  scrim.addEventListener("click", () => setDrawer(false));
  drawer.addEventListener("click", e => { if (e.target.closest("a[data-route]")) setDrawer(false); });
  addEventListener("keydown", e => { if (e.key === "Escape") setDrawer(false); });
  matchMedia("(max-width: 1040px)").addEventListener("change", e => { if (!e.matches) setDrawer(false); });

  $("#skip").addEventListener("click", e => { e.preventDefault(); $("#main").focus(); });

  const ABOUT = (() => {
    const animate = GS && !reduced;
    const deck = $("#deck"), disc = $("#disc"), play = $("#a5-play"), head = $(".a5-head"), tracks = $$(".a5-track");
    const code = $(".a5-more .codeblock"), cover = $("#a5-cover"), labelImg = $("#a5-label"), cap = $("#a5-cap");
    const PHOTOS = [
      { src: IMG_BASE + "Me/williampp.webp", alt: "William Sham", cap: "Hi, that's me, all dressed up" },
      { src: IMG_BASE + "Me/about-us-2.webp", alt: "William Sham on a Ferris wheel at a fair", cap: "Best seat at the fair" },
      { src: IMG_BASE + "Me/about-us-3.webp", alt: "William Sham outdoors in a garden", cap: "Fresh air, no screens" }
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
      $("#shuffle [data-i18n]").textContent = SKIP[skip = (skip + 1) % SKIP.length];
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

  const toTop = $("#to-top"), mark = document.createElement("div");
  mark.className = "top-mark";
  mark.setAttribute("aria-hidden", "true");
  document.body.prepend(mark);
  new IntersectionObserver(([e]) => toTop.classList.toggle("show", !e.isIntersecting)).observe(mark);
  toTop.addEventListener("click", () => {
    scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
  });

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

  const ROUTES = ["portfolio","about","projects","play","contact"];
  const TITLES = {
    portfolio: document.title,
    about: "About · William Sham", projects: "Projects · William Sham",
    play: "Playground · William Sham", contact: "Contact · William Sham"
  };
  const contactTitle = $(".c3-title"), contactDefault = contactTitle.textContent;
  let contactFrom = null;
  document.addEventListener("click", e => { const a = e.target.closest('a[href="#contact"]'); if (a) contactFrom = a.dataset.contactTitle; });
  let current = "portfolio";
  let booting = !!$("#loader");
  history.scrollRestoration = "manual";
  addEventListener("pagehide", () => { try { sessionStorage.setItem("ws-scroll", location.hash + "|" + Math.round(scrollY)); } catch (e) {} });
  function applyRoute(route){
    current = route;
    ROUTES.forEach(r => { $("#page-" + r).hidden = (r !== route); });
    document.documentElement.classList.remove("boot-away");
    $$(".sc-slide.is-active img, #a5-cover", $("#page-" + route)).forEach(img => { img.loading = "eager"; img.fetchPriority = "high"; });
    if (route !== "about") ABOUT.leave();
    if (route !== "play") PLAY.leave();
    $$("[data-route]").forEach(a => {
      if (a.dataset.route === route) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    });
    document.title = TITLES[route];
    if (route === "contact"){ contactTitle.textContent = contactFrom || contactDefault; splitLetters(contactTitle); }
    contactFrom = null;
    initEmbeds();
    if (!booting) animatePage(route);
  }
  const pageTop = () => { leavePage(); scrollTo({ top: 0, behavior: "auto" }); };
  const wipe = $("#wipe"), wipeLayers = $$("#wipe i");
  let wiping = null;
  function wipeTo(route, scroll){
    if (wiping) wiping.progress(1);
    pickWipe();
    wipe.classList.toggle("rev", ROUTES.indexOf(route) < ROUTES.indexOf(current));
    wiping = gsap.timeline({ onComplete(){ wiping = null; } })
      .set(wipe, { visibility: "visible" })
      .fromTo(wipeLayers, { xPercent: -100 }, { xPercent: 0, duration: .45, ease: "power2.inOut", stagger: .035 })
      .add(() => {
        if (scroll) pageTop();
        applyRoute(route);
      })
      .to(wipeLayers, { xPercent: 100, duration: .5, ease: "power2.inOut", stagger: { each: .035, from: "end" } })
      .set(wipe, { visibility: "hidden" });
  }

  function routeFromHash(){
    const r = location.hash.slice(1).split(/[?&/]/)[0].toLowerCase(), route = ROUTES.indexOf(r) > -1 ? r : "portfolio";
    if (location.hash && location.hash !== "#" + route) history.replaceState(history.state, "", location.pathname + location.search + "#" + route);
    return route;
  }

  function go(route, scroll){
    if (GS && !reduced && route !== current) return wipeTo(route, scroll);
    if (scroll) pageTop();
    if (document.startViewTransition && !reduced) document.startViewTransition(() => applyRoute(route));
    else applyRoute(route);
  }
  addEventListener("hashchange", () => go(routeFromHash(), true));

  renderAll();
  applyRoute(routeFromHash());
  startProgress();
  startFooterWave();
  startStepRow();

  if (!reduced){
    const away = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle("is-away", !e.isIntersecting)), { rootMargin: "100px 0px" });
    $$(".ly, .stamp, .hop, .pr-title, .a5-deck, .a5-head, .a5-words, .embed-loader, .c3-s").forEach(el => away.observe(el));
    let s = 0;
    setInterval(() => { s = (s + 1) % 7; $$(".morph").forEach(el => { if (!el.closest(".ly-hint")) el.dataset.s = s; }); }, 2000);
  }
  $("#year").textContent = new Date().getFullYear();
  initShapeFx($("#contact-fx"), $("#page-contact"));
  initShapeFx($("#skills-fx"), $("#skills-tinted"));
  $$(".band-fx").forEach(fx => initShapeFx(fx, fx.closest(".band")));
  initAward();

  const loader = $("#loader");
  if (!loader){
    document.documentElement.classList.remove("booting");
    document.documentElement.classList.add("lifted");
  } else {
    let lifted = false;
    const lift = () => {
      if (lifted) return;
      lifted = true;
      booting = false;
      document.documentElement.classList.remove("booting");
      initEmbeds();
      animatePage(current);
      if (GS) gsap.globalTimeline.pause();
      const nav = performance.getEntriesByType("navigation")[0];
      let saved = null;
      try { saved = sessionStorage.getItem("ws-scroll"); sessionStorage.removeItem("ws-scroll"); } catch (e) {}
      if (saved && nav && (nav.type === "reload" || nav.type === "back_forward")){
        const i = saved.lastIndexOf("|");
        if (saved.slice(0, i) === location.hash) scrollTo(0, +saved.slice(i + 1));
      }
      const stop = Math.max(3200, performance.now() + 300);
      let prev = 0, calm = 0, waited = 0;
      const settle = t => {
        if (prev){ calm = t - prev < 25 ? calm + 1 : 0; waited += t - prev; }
        prev = t;
        if (calm < 3 && waited < 1500 && t < stop) return requestAnimationFrame(settle);
        if (GS) gsap.globalTimeline.resume();
        loader.classList.add("out");
        document.documentElement.classList.add("lifted");
        setTimeout(() => loader.remove(), 900);
      };
      const soon = $$(".sc-slide img", $("#page-" + current));
      soon.forEach(img => { img.loading = "eager"; });
      Promise.race([Promise.all(soon.map(img => img.decode().catch(() => {}))), new Promise(r => setTimeout(r, Math.min(800, stop - performance.now())))])
        .then(() => requestAnimationFrame(settle));
    };
    const lcp = current === "portfolio" && HERO.photo;
    Promise.all([
      document.fonts ? document.fonts.ready : null,
      lcp && !lcp.complete ? new Promise(r => { lcp.addEventListener("load", r); lcp.addEventListener("error", r); }) : null,
      document.readyState === "complete" ? null : new Promise(r => addEventListener("load", r, { once: true }))
    ]).then(() => setTimeout(lift, Math.max(0, 700 - performance.now())));
    setTimeout(lift, Math.max(0, 2500 - performance.now()));
  }

  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (GS) ScrollTrigger.refresh(); });
  addEventListener("load", () => { initEmbeds(); if (GS) ScrollTrigger.refresh(); });
})();
