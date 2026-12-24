import { JOBS } from '../../data/jobs.js'
import { IMG_BASE, f1, inks, photo, art, pad2, esc, ACCENTS, $, $$, clamp } from '../../lib/dom.js'
import { SFX } from '../../lib/sfx.js'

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

export function initCoaster(scope){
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

export function renderCoaster(){
  $("#cz-world").style.setProperty("--ground", GROUND + "px");
  $("#cz-world").innerHTML = coasterWorldHTML();
  $("#cz-boards").innerHTML = coasterBoardsHTML();
}
