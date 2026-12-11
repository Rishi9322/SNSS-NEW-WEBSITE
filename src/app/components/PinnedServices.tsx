import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import { SERVICES } from "../constants";

const pad = (n: number) => String(n + 1).padStart(2, "0");

/** Desktop only: the section pins to the screen and the scroll steps through the six services, swapping the photo. */
export function PinnedServices() {
  const ref = useRef<HTMLDivElement>(null);
  const [i, setI] = useState(0);
  const [p, setP] = useState(0);

  useEffect(() => {
    let raf = 0;
    const f = () => {
      raf = 0;
      const el = ref.current; if (!el) return;
      const r = el.getBoundingClientRect();
      const k = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - innerHeight)));
      setP(k);
      setI(Math.min(SERVICES.length - 1, Math.floor(k * SERVICES.length)));
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(f); };
    f(); addEventListener("scroll", on, { passive: true }); addEventListener("resize", on);
    return () => { removeEventListener("scroll", on); removeEventListener("resize", on); cancelAnimationFrame(raf); };
  }, []);

  const go = (n: number) => {
    const el = ref.current; if (!el) return;
    const top = el.getBoundingClientRect().top + scrollY;
    scrollTo({ top: top + ((n + 0.5) / SERVICES.length) * (el.offsetHeight - innerHeight), behavior: "smooth" });
  };
  const s = SERVICES[i];

  return (
    <div ref={ref} className="relative mt-14 hidden lg:block" style={{ height: `${SERVICES.length * 70 + 100}vh` }}>
      <div className="sticky top-[84px] grid h-[calc(100vh-84px)] grid-cols-[1.05fr_1fr] items-center gap-14 border-t border-ink">
        <div>
          <ul>
            {SERVICES.map((v, n) => (
              <li key={v.id}>
                <button type="button" onClick={() => go(n)} aria-current={n === i} className="flex w-full items-baseline gap-5 py-[.6vh] text-left">
                  <span className="mono w-8 shrink-0">{pad(n)}</span>
                  <span className="display text-[clamp(1.6rem,2.8vw,2.7rem)] transition-all duration-500" style={{ opacity: n === i ? 1 : 0.22, transform: n === i ? "translateX(10px)" : "none" }}>{v.title}</span>
                </button>
              </li>
            ))}
          </ul>
          <div className="mt-8 max-w-[46ch] pl-[3.25rem]" aria-live="polite">
            <p className="text-[18px] leading-relaxed">{s.outcome}</p>
            <Link to={`/services/${s.slug}`} className="mono mt-5 inline-flex min-h-[44px] items-center font-bold"><span className="ul">View {s.shortTitle} →</span></Link>
          </div>
        </div>

        <div className="relative h-[68vh] max-h-[640px] overflow-hidden border border-ink bg-concrete">
          {SERVICES.map((v, n) => v.image && (
            <img key={v.id} src={v.image} alt={n === i ? v.title : ""} loading="lazy" decoding="async"
              className="absolute inset-0 h-full w-full object-cover transition-all duration-700"
              style={{ opacity: n === i ? 1 : 0, transform: `scale(${n === i ? 1.04 : 1.15})` }} />
          ))}
          <span className="mono absolute left-4 top-4 bg-mist px-2 py-1">{pad(i)} / {pad(SERVICES.length - 1)}</span>
          <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1 origin-left bg-hivis" style={{ transform: `scaleX(${p})` }} />
        </div>
      </div>
    </div>
  );
}
