import { $, $$, coarse, whenNear, reduced } from '../../lib/dom.js'

addEventListener("blur", () => setTimeout(() => {
  const f = document.activeElement;
  if (f && f.matches(".embed-stage iframe")) f.parentElement.classList.add("used");
}));

export const OS = (() => {
  const tour = $("#tour"), embed = $(".embed", tour), stage = $(".embed-stage", tour), frame = $("iframe", stage);
  const loader = $(".embed-loader", stage), svg = $(".arrows", tour), notes = $$(".note", tour);
  const NS = "http://www.w3.org/2000/svg", wide = matchMedia("(min-width: 1181px)"), GAP = 42;

  if (coarse){
    $(".n-icons .hl", tour).textContent = "Tap any icon";
    $(".embed-hint .hint-text", stage).textContent = "It's live · tap, drag & explore";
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
