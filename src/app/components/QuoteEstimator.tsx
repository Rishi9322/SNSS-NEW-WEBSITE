import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import { SERVICES } from "../constants";

/* PLACEHOLDER RATE CARD: indicative figures so the tool works. Replace with Sentinel's real rates before launch.
   Rupees per person per month (payroll: per employee processed per month), general single shift. */
const RATE: Record<string, number> = { housekeeping: 22000, pantry: 23000, technical: 32000, "data-entry": 26000, payroll: 250, staffing: 28000 };
const CITY: Record<string, number> = { Mumbai: 1, Pune: 0.95, Ahmedabad: 0.92, Bhopal: 0.88, Other: 0.95 };
const SHIFT: Record<string, { label: string; k: number }> = { general: { label: "General shift", k: 1 }, extended: { label: "12-hour cover", k: 1.35 }, round: { label: "24 x 7 cover", k: 2.6 } };

const inr = (n: number) => "₹" + Math.round(n).toLocaleString("en-IN");
const short = (n: number) => (n >= 1e7 ? `₹${(n / 1e7).toFixed(2)} Cr` : n >= 1e5 ? `₹${(n / 1e5).toFixed(2)} L` : inr(n));

/** Eases a displayed number toward its target. */
function useTween(target: number) {
  const [v, setV] = useState(target);
  const from = useRef(target);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { setV(target); return; }
    const a = from.current, t0 = performance.now();
    let raf = 0;
    const tick = (t: number) => {
      const k = Math.min(1, (t - t0) / 500);
      const x = a + (target - a) * (1 - Math.pow(1 - k, 3));
      setV(x); from.current = x;
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target]);
  return v;
}

const pill = (on: boolean) =>
  `mono min-h-[44px] border border-ink px-4 text-left font-semibold transition-colors ${on ? "bg-hivis text-ink" : "hover:bg-ink/5"}`;

export function QuoteEstimator() {
  const [svc, setSvc] = useState("housekeeping");
  const [city, setCity] = useState("Mumbai");
  const [shift, setShift] = useState("general");
  const [n, setN] = useState(25);

  const isPayroll = svc === "payroll";
  const base = RATE[svc] * n * CITY[city] * (isPayroll ? 1 : SHIFT[shift].k);
  const lo = useTween(base * 0.92), hi = useTween(base * 1.08);
  const title = SERVICES.find((s) => s.id === svc)?.title ?? svc;

  const qs = new URLSearchParams({
    service: svc, city,
    message: `Estimate request: ${title}, ${n} ${isPayroll ? "employees" : "staff"}, ${isPayroll ? "" : SHIFT[shift].label + ", "}${city}. Indicative ${short(base * 0.92)} to ${short(base * 1.08)} per month.`,
  }).toString();

  return (
    <section id="estimate" data-label="Estimate" className="border-y border-ink bg-concrete py-20 lg:py-28">
      <div className="mx-auto w-full max-w-[1360px] px-5 sm:px-8 lg:px-12">
        <p className="mono mb-5">(05) Estimate</p>
        <h2 data-rv className="display max-w-[14ch] text-[clamp(2.2rem,5vw,4.4rem)]">What would it cost you?</h2>
        <p className="mt-5 max-w-[56ch] text-[17px] leading-relaxed text-steel">Move the sliders for an indicative monthly range. Send it to us and a real person confirms it after a site visit.</p>

        <div className="mt-12 grid gap-10 lg:grid-cols-[1.25fr_1fr] lg:gap-16">
          <div className="space-y-9">
            <fieldset>
              <legend className="mono mb-3 text-steel">1 · Service</legend>
              <div className="grid gap-2 sm:grid-cols-2">
                {SERVICES.map((s) => (
                  <button key={s.id} type="button" aria-pressed={svc === s.id} onClick={() => setSvc(s.id)} className={pill(svc === s.id)}>{s.shortTitle}</button>
                ))}
              </div>
            </fieldset>

            <div>
              <label htmlFor="est-n" className="mono mb-3 flex items-baseline justify-between text-steel">
                <span>2 · {isPayroll ? "Employees to pay" : "People on site"}</span>
                <span className="display !text-[2.4rem] normal-case tracking-normal text-ink">{n}</span>
              </label>
              <input id="est-n" type="range" min={1} max={isPayroll ? 500 : 150} value={n} onChange={(e) => setN(+e.target.value)} className="est-range w-full" />
              <div className="mono mt-1 flex justify-between text-steel"><span>1</span><span>{isPayroll ? 500 : 150}</span></div>
            </div>

            <fieldset>
              <legend className="mono mb-3 text-steel">3 · City</legend>
              <div className="flex flex-wrap gap-2">
                {Object.keys(CITY).map((c) => <button key={c} type="button" aria-pressed={city === c} onClick={() => setCity(c)} className={pill(city === c)}>{c}</button>)}
              </div>
            </fieldset>

            {!isPayroll && (
              <fieldset>
                <legend className="mono mb-3 text-steel">4 · Cover</legend>
                <div className="flex flex-wrap gap-2">
                  {Object.entries(SHIFT).map(([k, v]) => <button key={k} type="button" aria-pressed={shift === k} onClick={() => setShift(k)} className={pill(shift === k)}>{v.label}</button>)}
                </div>
              </fieldset>
            )}
          </div>

          <div className="self-start bg-ink p-7 text-white lg:sticky lg:top-28 lg:p-9">
            <p className="mono text-white/60">Indicative per month</p>
            <p className="display mt-4 text-hivis text-[clamp(2.2rem,4.4vw,3.8rem)] !leading-[1]" aria-live="polite">{short(lo)}<span className="text-white/50"> – </span>{short(hi)}</p>
            <ul className="mt-6 space-y-2 border-t border-white/20 pt-5 text-[15px] text-white/80">
              <li>{title}</li>
              <li>{n} {isPayroll ? "employees" : "people"} · {city}{isPayroll ? "" : ` · ${SHIFT[shift].label}`}</li>
              <li>Includes PF, ESIC, replacement cover and one account manager</li>
            </ul>
            <Link to={`/contact?${qs}`} className="mono mt-7 inline-flex min-h-[48px] w-full items-center justify-center bg-hivis px-6 font-bold text-[#0C1220] transition-colors hover:bg-white">Send this to us →</Link>
            <p className="mt-4 text-[13px] leading-relaxed text-white/60">An estimate, not a quote. Final pricing depends on the site, the roster and the contract term.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
