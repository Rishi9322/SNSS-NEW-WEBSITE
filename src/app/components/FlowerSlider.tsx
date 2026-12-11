import { useEffect, useState } from "react";

// Demo images: drop real ones into src/assets/images/flowers/ (and delete these) - all are picked up, sorted by filename.
const slides = Object.values(
  import.meta.glob("../../assets/images/flowers/*.{webp,jpg,jpeg,png,avif}", { eager: true, import: "default" }),
) as string[];

const MS = 4500;
// Full-screen auto-sliding hero: left-to-right slide between slides, slow zoom, progress bars.
export function FlowerSlider() {
  const [i, setI] = useState(0);
  const [prev, setPrev] = useState(-1);

  useEffect(() => {
    const t = setTimeout(() => {
      setPrev(i);
      setI((n) => (n + 1) % slides.length);
    }, MS);
    return () => clearTimeout(t);
  }, [i]);

  return (
    <section className="relative h-[75svh] min-h-[460px] w-full overflow-hidden bg-black text-white">
      <style>{`
        @keyframes fs-zoom { from { transform: scale(1.02) translate(0,0) } to { transform: scale(1.18) translate(-1.5%,-1%) } }
        @keyframes fs-zoom2 { from { transform: scale(1.18) translate(1.5%,1%) } to { transform: scale(1.02) translate(0,0) } }
        @keyframes fs-up { from { opacity:0; transform: translateY(40px) } to { opacity:1; transform:none } }
        @keyframes fs-bar { from { transform: scaleX(0) } to { transform: scaleX(1) } }
        @keyframes fs-bob { 0%,100% { transform: translateY(0) } 50% { transform: translateY(8px) } }
        @keyframes fs-in { from { transform: translateX(-100%) } to { transform: none } }
        @keyframes fs-out { from { transform: none } to { transform: translateX(100%) } }
        @media (prefers-reduced-motion: reduce) { .fs-a { animation: none !important } }
      `}</style>

      {slides.map((src, n) => {
        const active = n === i;
        const leaving = n === prev;
        return (
          <div
            key={src}
            className="fs-a absolute inset-0"
            style={{
              zIndex: active ? 2 : leaving ? 1 : 0,
              visibility: active || leaving ? "visible" : "hidden",
              animation: active && prev >= 0 ? "fs-in 1.1s cubic-bezier(.77,0,.18,1) both" : leaving ? "fs-out 1.1s cubic-bezier(.77,0,.18,1) both" : undefined,
            }}
          >
            <img
              src={src}
              alt=""
              className="fs-a h-full w-full object-cover"
              style={{ animation: `${n % 2 ? "fs-zoom2" : "fs-zoom"} ${MS + 1500}ms ease-out both` }}
            />
          </div>
        );
      })}

      {/* readability + mood */}
      <div className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-t from-black/75 via-black/20 to-black/50" />

      <div className="relative z-20 flex h-full flex-col items-center justify-center px-6 text-center">
        <p key={`a${i}`} className="fs-a text-sm uppercase tracking-[0.35em] text-white/80" style={{ animation: "fs-up .9s .5s both" }}>
          Sentinel
        </p>
        <h2 key={`b${i}`} className="fs-a mt-4 max-w-4xl text-[clamp(2.6rem,7vw,6rem)] font-bold leading-[1.05]" style={{ animation: "fs-up .9s .7s both" }}>
          Spotless spaces, every single day.
        </h2>
        <p key={`c${i}`} className="fs-a mt-5 max-w-xl text-lg text-white/85" style={{ animation: "fs-up .9s .9s both" }}>
          Professional cleaning and housekeeping, delivered on schedule.
        </p>
      </div>

      <div className="absolute bottom-6 left-0 right-0 z-20 mx-auto flex max-w-3xl items-center gap-3 px-6">
        <span className="tabular-nums text-sm text-white/80">{String(i + 1).padStart(2, "0")}</span>
        <div className="flex flex-1 gap-2">
          {slides.map((_, n) => (
            <button key={n} aria-label={`Show slide ${n + 1}`} onClick={() => { setPrev(i); setI(n); }} className="h-1 flex-1 overflow-hidden rounded bg-white/30">
              <span
                key={n === i ? `on${i}` : "off"}
                className="fs-a block h-full origin-left bg-white"
                style={{
                  transform: n < i ? "scaleX(1)" : "scaleX(0)",
                  animation: n === i ? `fs-bar ${MS}ms linear both` : undefined,
                }}
              />
            </button>
          ))}
        </div>
        <span className="tabular-nums text-sm text-white/50">{String(slides.length).padStart(2, "0")}</span>
      </div>
      <div className="fs-a absolute bottom-16 left-1/2 z-20 -translate-x-1/2 text-white/70" style={{ animation: "fs-bob 1.8s ease-in-out infinite" }} aria-hidden>↓</div>
    </section>
  );
}
