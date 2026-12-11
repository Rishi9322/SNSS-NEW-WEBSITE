import { useEffect, useState } from "react";

/** Short "LOADING 0%" counter on the first visit of a session. Skipped for reduced motion and repeat visits. */
export function Preloader() {
  const skip = typeof window === "undefined" || sessionStorage.getItem("pre") === "1" || navigator.webdriver || matchMedia("(prefers-reduced-motion: reduce)").matches;
  const [n, setN] = useState(skip ? 100 : 0);
  const [gone, setGone] = useState(skip);

  useEffect(() => {
    if (skip) return;
    sessionStorage.setItem("pre", "1");
    const t0 = performance.now();
    let raf = 0;
    const tick = (t: number) => {
      const k = Math.min(1, (t - t0) / 1100);
      setN(Math.round(100 * (1 - Math.pow(1 - k, 2))));
      if (k < 1) raf = requestAnimationFrame(tick); else setTimeout(() => setGone(true), 650);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [skip]);

  if (gone) return null;
  return (
    <div aria-hidden="true" className="fixed inset-0 z-[200] flex flex-col justify-between bg-ink p-6 text-white transition-transform duration-500 ease-in" style={{ transform: n === 100 ? "translateY(-100%)" : "none" }}>
      <span className="mono">Sentinel IFM</span>
      <span className="display text-[clamp(5rem,22vw,18rem)]">{n}%</span>
      <span className="mono text-white/60">Loading</span>
    </div>
  );
}
