/** Scroll motion for the whole site, driven by data attributes (no library):
 *  data-rv            fade + rise when it enters (data-rv-group on a parent staggers its [data-rv] children)
 *  data-clip          photo frame wipes open when it enters
 *  data-rule          a rule line draws left to right
 *  data-parallax=".1" the element drifts against the scroll (put it on an img inside a .zoom frame)
 *  data-words         words darken one by one as the paragraph scrolls through
 *  data-drift="-1"    a marquee line slides sideways with the scroll (negative = left)
 *  #scroll-bar        top progress line
 *  Everything stays visible and still when the visitor prefers reduced motion. */
export function initMotion(): () => void {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return () => {};
  const root = document.documentElement;
  root.classList.add("js-motion");

  const seen = new WeakSet<Element>();
  // A [data-clip] frame is invisible until opened, so its parent is the thing watched.
  const targetOf = new WeakMap<Element, Element>();
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { (targetOf.get(e.target) ?? e.target).classList.add("in"); io.unobserve(e.target); } }), { threshold: 0.15, rootMargin: "0px 0px -6% 0px" });
  const wordEls = new Set<HTMLElement>();
  const parEls = new Set<HTMLElement>();
  const driftEls = new Set<HTMLElement>();

  // Inner pages are not hand-tagged: headings, list items, cards, quotes and big photos get the same reveals here.
  // Home is tagged by hand, and the Labour Law Assist chat is left still on purpose.
  const autoTag = () => {
    const path = location.pathname;
    if (path === "/" || path.startsWith("/assist")) return;
    const skip2 = (el: Element) => el.closest("form, header, details, nav, li, [data-no-motion]") !== null;
    const skip = (el: Element) => el.closest("form, header, details, nav, [data-no-motion], [data-rv]") !== null;
    document.querySelectorAll<HTMLElement>("main section h2, main section h3, main section article, main section figure, main section blockquote, main section dl > div, main section li").forEach((el) => {
      if (skip(el) || (el.tagName === "LI" && el.parentElement?.closest("li"))) return;
      el.setAttribute("data-rv", "");
      const list = el.parentElement;
      if (list && /^(UL|OL|DL)$/.test(list.tagName)) list.setAttribute("data-rv-group", "");
    });
    // Big cover photos that are alone in their frame: wipe open (sections only) and drift against the scroll.
    document.querySelectorAll<HTMLImageElement>("main img").forEach((img) => {
      const frame = img.parentElement;
      if (!frame || img.closest("form, details, nav, [data-no-motion]") || img.offsetWidth < 360 || frame.children.length !== 1 || getComputedStyle(img).objectFit !== "cover") return;
      if (!img.hasAttribute("data-parallax")) { img.setAttribute("data-parallax", ".1"); frame.classList.add("zoom"); } // .zoom clips the scaled photo
      if (!img.closest("header") && !frame.hasAttribute("data-clip") && !frame.closest("[data-clip]")) frame.setAttribute("data-clip", "");
    });
    // Statement paragraphs and quotes (plain text, set large) light up word by word as they scroll through.
    document.querySelectorAll<HTMLElement>("main section p, main section blockquote").forEach((el) => {
      if (skip2(el) || el.children.length || el.hasAttribute("data-words")) return;
      const n = (el.textContent ?? "").trim().length;
      if (n < 40 || n > 420 || parseFloat(getComputedStyle(el).fontSize) < 22) return;
      el.setAttribute("data-words", "");
    });
  };

  const scan = () => {
    autoTag();
    document.querySelectorAll<HTMLElement>("[data-rv],[data-clip],[data-rule]").forEach((el) => {
      if (seen.has(el)) return; seen.add(el);
      const g = el.parentElement?.closest("[data-rv-group]");
      if (g) el.style.setProperty("--d", `${Array.from(g.querySelectorAll("[data-rv]")).indexOf(el) % 8 * 70}ms`);
      if (el.hasAttribute("data-clip") && el.parentElement) { targetOf.set(el.parentElement, el); io.observe(el.parentElement); } else io.observe(el);
    });
    document.querySelectorAll<HTMLElement>("[data-parallax]").forEach((el) => parEls.add(el));
    document.querySelectorAll<HTMLElement>("[data-drift]").forEach((el) => driftEls.add(el));
    document.querySelectorAll<HTMLElement>("[data-words]").forEach((el) => {
      if (el.dataset.split) return;
      el.dataset.split = "1";
      const txt = el.textContent ?? "";
      el.textContent = "";
      txt.split(/\s+/).filter(Boolean).forEach((w, i, a) => {
        const s = document.createElement("span"); s.className = "w"; s.textContent = w + (i < a.length - 1 ? " " : ""); el.appendChild(s);
      });
      wordEls.add(el);
    });
  };

  let raf = 0;
  const frame = () => {
    raf = 0;
    const vh = innerHeight;
    const bar = document.getElementById("scroll-bar");
    if (bar) bar.style.transform = `scaleX(${scrollY / Math.max(1, root.scrollHeight - vh)})`;
    parEls.forEach((el) => {
      if (!el.isConnected) return parEls.delete(el);
      const r = (el.parentElement ?? el).getBoundingClientRect();
      if (r.bottom < -100 || r.top > vh + 100) return;
      const k = ((r.top + r.height / 2) - vh / 2) / vh; // -1..1 around the screen centre
      el.style.transform = `translate3d(0, ${(-k * parseFloat(el.dataset.parallax || ".1") * 100).toFixed(1)}px, 0) scale(1.18)`;
    });
    driftEls.forEach((el) => {
      if (!el.isConnected) return driftEls.delete(el);
      el.style.transform = `translate3d(${(scrollY * parseFloat(el.dataset.drift || "-1") * 0.35).toFixed(0)}px,0,0)`;
    });
    wordEls.forEach((el) => {
      if (!el.isConnected) return wordEls.delete(el);
      const r = el.getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh) return;
      const p = Math.min(1, Math.max(0, (vh * 0.85 - r.top) / (vh * 0.5 + r.height * 0.5)));
      const ws = el.children;
      const lit = p * ws.length;
      for (let i = 0; i < ws.length; i++) (ws[i] as HTMLElement).style.opacity = String(i < lit ? 1 : 0.18);
    });
  };
  const tick = () => { if (!raf) raf = requestAnimationFrame(frame); };

  scan(); frame();
  const mo = new MutationObserver(() => { scan(); tick(); });
  mo.observe(document.getElementById("main-content") ?? document.body, { childList: true, subtree: true });
  addEventListener("scroll", tick, { passive: true });
  addEventListener("resize", tick);
  return () => { io.disconnect(); mo.disconnect(); removeEventListener("scroll", tick); removeEventListener("resize", tick); cancelAnimationFrame(raf); root.classList.remove("js-motion"); };
}
