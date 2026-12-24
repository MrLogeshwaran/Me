import { $, GS, reduced, clamp } from './dom.js'

export function makeWave(svg){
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
