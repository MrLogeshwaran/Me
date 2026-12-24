import { $, reduced } from '../../lib/dom.js'

const toTop = $("#to-top"), mark = document.createElement("div");
mark.className = "top-mark";
mark.setAttribute("aria-hidden", "true");
document.body.prepend(mark);
new IntersectionObserver(([e]) => toTop.classList.toggle("show", !e.isIntersecting)).observe(mark);
toTop.addEventListener("click", () => {
  scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
});
