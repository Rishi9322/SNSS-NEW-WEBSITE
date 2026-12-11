import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Link } from "react-router";
import { SERVICES } from "../constants";
import { ZONES } from "./CoveragePlan";

/**
 * The hero object: a day at a client site, 00:00 to 24:00.
 * Drag the handle (a native range input, so keyboard and touch work) and the log shows what Sentinel has handled so far.
 * The events are an illustrative day built from the service promises on the site, not live data.
 */

// Shift windows in hours [start, end). Staffing covers security posts, so it runs round the clock.
const SHIFT: Record<string, [number, number]> = {
  housekeeping: [6, 16], pantry: [7, 19], technical: [8, 20], "data-entry": [9, 18], payroll: [10, 18], staffing: [0, 24],
};

const EVENTS: { t: number; slug: string; text: string }[] = [
  { t: 345, slug: "staffing", text: "Attendance check done. Every deployed guard and driver has reported in." },
  { t: 360, slug: "housekeeping", text: "Floors, washrooms and common areas start. The day's checklist is open." },
  { t: 450, slug: "pantry", text: "Tea and coffee service begins on every floor." },
  { t: 540, slug: "data-entry", text: "Visitor and stock registers updated for the morning." },
  { t: 615, slug: "staffing", text: "One guard is absent. A replacement from our bench is on the way. You make no calls." },
  { t: 690, slug: "technical", text: "Lobby light fault reported. An electrician is assigned." },
  { t: 780, slug: "pantry", text: "Lunch service and cafeteria stock check." },
  { t: 840, slug: "technical", text: "Fault fixed and the ticket closed with a note." },
  { t: 960, slug: "housekeeping", text: "Afternoon round done. Supervisor signs off the checklist." },
  { t: 1020, slug: "payroll", text: "Attendance locked. PF, ESIC and PT are filed on time. Salaries go out by the 7th." },
  { t: 1320, slug: "staffing", text: "Night shift takes over. Security post handover is logged." },
];

const fmt = (m: number) => `${String(Math.floor(m / 60) % 24).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
const ease = (t: number) => 1 - Math.pow(1 - t, 3);

export function DayAtSite() {
  const reduce = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const [min, setMin] = useState(reduce ? 660 : 360);
  const touched = useRef(false);

  // The one load-time motion: the handle travels from 06:00 to 11:00 once, then stays put.
  useEffect(() => {
    if (reduce) return;
    let raf = 0;
    const t0 = performance.now();
    const tick = (now: number) => {
      if (touched.current) return;
      const p = Math.min((now - t0) / 2600, 1);
      setMin(Math.round((360 + 300 * ease(p)) / 15) * 15);
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [reduce]);

  const hour = min / 60;
  const log = EVENTS.filter((e) => e.t <= min).slice(-4).reverse();
  const onDuty = (slug: string) => { const [a, b] = SHIFT[slug]; return hour >= a && hour < b; };
  const pct = (min / 1440) * 100;

  return (
    <div className="border-2 border-ink bg-white">
      <div className="flex items-end justify-between gap-4 border-b-2 border-ink px-5 pb-4 pt-5 sm:px-6">
        <div>
          <p className="text-[14px] font-semibold text-steel">A day at a client site</p>
          <p className="display text-[clamp(3.6rem,8vw,5.2rem)] leading-[0.9] tabular-nums" aria-hidden="true">{fmt(min)}</p>
        </div>
        <p className="max-w-[16ch] pb-1 text-right text-[13px] leading-snug text-steel">Drag the handle to move through the day.</p>
      </div>

      <div className="px-5 pt-3 sm:px-6">
        <label htmlFor="day-range" className="sr-only">Time of day</label>
        <input
          id="day-range" type="range" min={0} max={1440} step={15} value={min}
          aria-valuetext={fmt(min)}
          onChange={(e) => { touched.current = true; setMin(Number(e.target.value)); }}
          className="day-range"
          style={{ "--p": `${pct}%` } as CSSProperties}
        />
        <div aria-hidden="true" className="relative mt-1 h-5 text-[12px] font-semibold text-steel">
          {[0, 6, 12, 18, 24].map((h) => (
            <span key={h} className="absolute -translate-x-1/2 first:translate-x-0 last:-translate-x-full" style={{ left: `${(h / 24) * 100}%` }}>{String(h).padStart(2, "0")}</span>
          ))}
        </div>
      </div>

      <ul className="mt-4 grid grid-cols-2 gap-[2px] sm:grid-cols-3 border-y-2 border-ink bg-ink">
        {ZONES.map((z) => {
          const on = onDuty(z.slug);
          return (
            <li key={z.slug} className="bg-white">
              <Link to={`/services/${z.slug}`} className="flex min-h-[60px] flex-col justify-center px-3 py-2 hover:bg-concrete sm:px-4">
                <span className="flex items-center gap-2 text-[15px] font-bold">
                  <span aria-hidden="true" className={`h-2.5 w-2.5 rounded-full ${on ? "bg-shift" : "border-2 border-steel/50"}`} />
                  {SERVICES.find((s) => s.slug === z.slug)?.shortTitle}
                </span>
                <span className="mt-0.5 pl-[18px] text-[12px] text-steel">{on ? "On shift" : "Off shift"}</span>
              </Link>
            </li>
          );
        })}
      </ul>

      <ol className="min-h-[19rem] divide-y divide-ink/15 px-5 py-2 sm:px-6" aria-label={`What Sentinel has handled by ${fmt(min)}`}>
        {log.length === 0 && (
          <li className="py-4 text-[15px] text-steel">Quiet hours. The night security post is staffed and nothing needs your attention.</li>
        )}
        {log.map((e, i) => (
          <li key={e.t} className={`grid grid-cols-[3.4rem_1fr] gap-x-3 -ml-3 border-l-4 py-3 pl-3 ${i === 0 ? "border-flag" : "border-transparent"}`}>
            <span className="display text-[1.35rem] tabular-nums leading-tight">{fmt(e.t)}</span>
            <span>
              <span className="block text-[15px] font-bold">{SERVICES.find((s) => s.slug === e.slug)?.shortTitle}</span>
              <span className="block text-[15px] leading-snug text-steel">{e.text}</span>
            </span>
          </li>
        ))}
      </ol>
      <p className="border-t-2 border-ink px-5 py-3 text-[13px] text-steel sm:px-6">An example day, built from our service promises. Not live data.</p>
    </div>
  );
}
