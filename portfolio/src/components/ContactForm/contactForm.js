import { site } from '../../data/site.js'
import { $, $$, reduced } from '../../lib/dom.js'
import { SFX } from '../../lib/sfx.js'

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
    const mailto = "mailto:" + site.email + "?subject=" + encodeURIComponent($("#c-subject").value.trim() || "Portfolio") + "&body=" + encodeURIComponent(F.msg.value.trim());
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
    try { await navigator.clipboard.writeText(site.email); ok = true; } catch (err) {}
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
