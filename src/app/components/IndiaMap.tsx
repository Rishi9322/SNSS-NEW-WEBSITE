import { useMemo, useState } from "react";

type City = { name: string; tag: string; addr: string; hq: boolean; mapsLink: string };

// Rough outline of India as [lon, lat]. It is only used to place a dot matrix, so it need not be survey-accurate.
const OUTLINE: [number, number][] = [[74.3,34.6],[77.8,35.4],[79.4,32.9],[78.7,31.2],[80.2,30.4],[81.1,30.1],[80,28.9],[82.5,27.7],[84.7,27.2],[87.2,26.4],[88.2,26.5],[88.2,27.9],[89.8,28.2],[92,28],[94.5,29.3],[96.3,29.4],[97.3,28.1],[96.2,27.2],[95.2,26.2],[94.6,24.6],[93.4,23],[92.3,22.9],[92.2,24.4],[91.2,25.2],[89.9,25.2],[89,25.3],[88.5,24.2],[88.9,22.6],[88.1,21.7],[86.8,21],[86.5,20.2],[85.1,19.5],[84,18.3],[82.3,16.7],[81.2,16.2],[80.3,15.5],[80.1,13.2],[79.8,11.7],[79.8,10.3],[78.9,9.2],[77.6,8.1],[76.5,9.1],[75.8,11.2],[74.8,13],[74.1,15],[73.3,16.9],[72.8,19],[72.8,20.5],[72.5,21.4],[72.6,21.9],[71.2,21],[70,20.9],[69,22.1],[70.2,22.9],[68.4,23.3],[68.2,23.8],[70,24.2],[71,24.4],[70.5,25.7],[69.5,26.7],[70.5,28],[72,29.5],[74,30],[74.5,31],[74,32.5]];
const COORD: Record<string, [number, number]> = { Mumbai: [72.88, 19.07], Pune: [73.86, 18.52], Ahmedabad: [72.57, 23.02], Bhopal: [77.41, 23.26] };

const W = 560, H = 600, STEP = 8;
const px = ([lon, lat]: [number, number]): [number, number] => [((lon - 68) / 30) * W, ((35.8 - lat) / 28.3) * H];
const inside = (x: number, y: number, poly: [number, number][]) => {
  let c = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i], [xj, yj] = poly[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
};

/** Dot-matrix map of India with the four offices as pins. Hover, focus or tap a pin or a city to read it. */
export function IndiaMap({ cities }: { cities: readonly City[] }) {
  const [active, setActive] = useState(0);
  const dots = useMemo(() => {
    const poly = OUTLINE.map(px);
    let d = "";
    for (let y = STEP / 2; y < H; y += STEP) for (let x = STEP / 2 + ((y / STEP) % 2 ? STEP / 2 : 0); x < W; x += STEP) if (inside(x, y, poly)) d += `M${x.toFixed(1)} ${y.toFixed(1)}h0`;
    return d;
  }, []);
  const a = cities[active];

  return (
    <div className="grid items-center gap-10 lg:grid-cols-[1fr_1fr] lg:gap-16">
      <div className="relative mx-auto w-full max-w-[520px]">
        <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Map of India with Sentinel offices in Mumbai, Pune, Ahmedabad and Bhopal" className="h-auto w-full">
          <path d={dots} stroke="currentColor" strokeWidth={3.2} strokeLinecap="round" className="text-ink/25" />
          {cities.map((c, i) => {
            const [x, y] = px(COORD[c.name]);
            const on = i === active;
            return (
              <g key={c.name} transform={`translate(${x} ${y})`} className="cursor-pointer" tabIndex={0} role="button" aria-label={`${c.name}, ${c.tag}`}
                onMouseEnter={() => setActive(i)} onFocus={() => setActive(i)} onClick={() => setActive(i)}>
                <circle r={on ? 26 : 16} className="pin-pulse" fill="var(--color-hivis)" opacity={0.35} />
                <circle r={on ? 9 : 6} fill={on ? "var(--color-hivis)" : "var(--color-ink)"} stroke="var(--color-ink)" strokeWidth={2} />
                <text x={i === 1 ? 14 : -14} y={i === 1 ? 20 : -14} textAnchor={i === 1 ? "start" : "end"} className="mono" fontSize={13} fill="currentColor" fontWeight={700}>{c.name}</text>
              </g>
            );
          })}
        </svg>
      </div>

      <div>
        <ul className="border-t border-ink">
          {cities.map((c, i) => (
            <li key={c.name} className="border-b border-ink">
              <button type="button" onClick={() => setActive(i)} onMouseEnter={() => setActive(i)} aria-pressed={i === active}
                className={`flex w-full items-baseline justify-between gap-4 px-2 py-4 text-left transition-colors ${i === active ? "bg-hivis text-[#0C1220]" : "hover:bg-ink/5"}`}>
                <span className="display text-[clamp(1.6rem,3vw,2.4rem)]">{c.name}</span>
                <span className="mono">{c.tag}</span>
              </button>
            </li>
          ))}
        </ul>
        <div className="mt-6 min-h-[120px]" aria-live="polite">
          <p className="max-w-[40ch] text-[17px] leading-relaxed">{a.addr}</p>
          <a href={a.mapsLink} target="_blank" rel="noopener noreferrer" className="mono mt-4 inline-flex min-h-[44px] items-center font-bold"><span className="ul">Open {a.name} in Google Maps ↗</span></a>
        </div>
      </div>
    </div>
  );
}
