import { useEffect, useState } from "react";

/** Side rail on the home page: a dot per section, the current one is named. */
export function ChapterRail() {
  const [items, setItems] = useState<{ id: string; label: string }[]>([]);
  const [cur, setCur] = useState("");
  useEffect(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>("main section[id][data-label]"));
    setItems(els.map((e) => ({ id: e.id, label: e.dataset.label! })));
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) setCur(e.target.id); }), { rootMargin: "-45% 0px -50% 0px" });
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, []);
  if (!items.length) return null;
  return (
    <nav aria-label="Page sections" className="fixed right-5 top-1/2 z-40 hidden -translate-y-1/2 xl:block">
      <ul className="flex flex-col items-end gap-3">
        {items.map((it) => (
          <li key={it.id}>
            <a href={`#${it.id}`} aria-label={it.label} aria-current={cur === it.id} className="group flex items-center gap-3">
              <span className={`mono bg-mist px-2 py-0.5 transition-opacity ${cur === it.id ? "opacity-100" : "opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100"}`}>{it.label}</span>
              <span className={`block border border-ink transition-all ${cur === it.id ? "h-3 w-8 bg-hivis" : "h-3 w-3 bg-mist group-hover:bg-ink"}`} />
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/** Round back-to-top button whose ring fills with the scroll. */
export function BackToTop() {
  const [p, setP] = useState(0);
  useEffect(() => {
    const f = () => setP(scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight));
    f(); addEventListener("scroll", f, { passive: true });
    return () => removeEventListener("scroll", f);
  }, []);
  if (p < 0.06) return null;
  return (
    <button type="button" aria-label="Back to top" onClick={() => scrollTo({ top: 0, behavior: "smooth" })}
      className="fixed bottom-5 left-5 z-50 flex h-14 w-14 items-center justify-center bg-mist text-ink">
      <svg viewBox="0 0 56 56" className="absolute inset-0 -rotate-90" aria-hidden="true">
        <circle cx="28" cy="28" r="25" fill="none" stroke="currentColor" strokeOpacity=".2" strokeWidth="3" />
        <circle cx="28" cy="28" r="25" fill="none" stroke="var(--color-hivis)" strokeWidth="3" strokeDasharray={157} strokeDashoffset={157 * (1 - p)} />
      </svg>
      <span aria-hidden="true" className="display text-[1.4rem]">↑</span>
    </button>
  );
}

/** Copies a value and says so. */
export function CopyButton({ value, className = "" }: { value: string; className?: string }) {
  const [done, setDone] = useState(false);
  return (
    <button type="button" className={`mono min-h-[44px] border border-white/40 px-4 font-bold transition-colors hover:bg-white hover:text-[#0C1220] ${className}`}
      onClick={() => { navigator.clipboard?.writeText(value).then(() => { setDone(true); setTimeout(() => setDone(false), 1800); }); }}>
      <span aria-live="polite">{done ? "Copied ✓" : "Copy email"}</span>
    </button>
  );
}

const STEPS = [
  { t: "Enquiry", d: "You send the form or WhatsApp us. A real person replies within 4 business hours." },
  { t: "Shortlist", d: "We pick trained people from our ready bench for your site and roster." },
  { t: "Verified", d: "Appointment letter, photo ID, uniform, EPFO, ESIC and police verification, done before they arrive." },
  { t: "On site", d: "Urgent roles are deployed within 48 hours. If anyone is absent, a replacement comes the same day." },
];

/** Four-step deployment path. Pick a step to read it. */
export function DeployTracker() {
  const [i, setI] = useState(0);
  return (
    <section id="deploy" data-label="Deployment" className="py-20 lg:py-28">
      <div className="mx-auto w-full max-w-[1360px] px-5 sm:px-8 lg:px-12">
        <p className="mono mb-5">(06) How it starts</p>
        <h2 data-rv className="display max-w-[16ch] text-[clamp(2.2rem,5vw,4.4rem)]">From enquiry to on site in 48 hours.</h2>
        <div className="relative mt-14">
          <div aria-hidden="true" className="absolute left-0 right-0 top-[22px] hidden h-px bg-ink/25 md:block" />
          <div aria-hidden="true" className="absolute left-0 top-[21px] hidden h-[3px] bg-hivis transition-all duration-500 md:block" style={{ width: `${(i / (STEPS.length - 1)) * 100}%` }} />
          <ol className="grid gap-4 md:grid-cols-4">
            {STEPS.map((s, n) => (
              <li key={s.t}>
                <button type="button" onClick={() => setI(n)} onMouseEnter={() => setI(n)} aria-pressed={n === i} className="group relative block w-full text-left">
                  <span className={`mono relative z-10 flex h-11 w-11 items-center justify-center border border-ink font-bold transition-colors ${n <= i ? "bg-hivis text-[#0C1220]" : "bg-mist"}`}>{n + 1}</span>
                  <span className={`display mt-5 block text-[1.8rem] transition-opacity ${n === i ? "opacity-100" : "opacity-45"}`}>{s.t}</span>
                </button>
              </li>
            ))}
          </ol>
          <p className="mt-6 min-h-[3.5rem] max-w-[54ch] text-[18px] leading-relaxed" aria-live="polite">{STEPS[i].d}</p>
        </div>
      </div>
    </section>
  );
}
