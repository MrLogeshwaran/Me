import { $, reduced, ACCENTS, esc, coarse, $$, whenNear } from '../../lib/dom.js'
import { SFX } from '../../lib/sfx.js'
import { app } from '../../lib/state.js'

const GAME_BASE = "https://createdbywilliam.co.za/Games/";

export const PLAY = (() => {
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
  if (coarse) $(".hint-text", hint).textContent = "It's live · tap, drag & explore";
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
    whenNear(stage, () => { armed = false; if (!started && app.current === "play") load(cur, false); });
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
