import { STACK } from '../../data/skills.js'
import { $, GS, reduced, esc, clamp, $$ } from '../../lib/dom.js'
import { stampIn } from '../../lib/letters.js'
import { SFX } from '../../lib/sfx.js'
import { makeWave } from '../../lib/wave.js'

export const HERO = (function(){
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
