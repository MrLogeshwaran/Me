import { esc, $$ } from './dom.js'

export function splitLetters(el){
  const text = el.textContent.trim();
  let i = 0;
  el.innerHTML = '<span class="sr-only">' + esc(text) + '</span><span class="nm" aria-hidden="true">' +
    text.split(/\s+/).map(w => {
      const html = '<span class="nm-w">' + Array.from(w, c => '<span style="--i:' + i++ + '">' + esc(c) + '</span>').join("") + '</span>';
      i++;
      return html;
    }).join(" ") + '</span>';
}

export function stampIn(el){
  el.classList.remove("is-idle");
  return gsap.fromTo($$(".nm-w > span", el), { yPercent: 40, opacity: 0 },
    { yPercent: 0, opacity: 1, duration: .6, ease: "back.out(1.6)", stagger: .035,
      clearProps: "transform,opacity", onComplete: () => el.classList.add("is-idle") });
}

export function splitWords(el){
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
