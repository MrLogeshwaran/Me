import { $, $$, pad2, reduced } from '../../lib/dom.js'

export function startStepRow(){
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
