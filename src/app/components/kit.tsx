import { Link } from "react-router";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { SERVICES } from "../constants";

/** Shared building blocks for the Sentinel editorial system. Tokens live in src/styles/tailwind.css. */

export function Container({ children, className = "", style }: { children: ReactNode; className?: string; style?: React.CSSProperties }) {
  return <div style={style} className={`mx-auto w-full max-w-[1360px] px-5 sm:px-8 lg:px-12 ${className}`}>{children}</div>;
}

type BtnProps = {
  children: ReactNode;
  to?: string;
  href?: string;
  variant?: "primary" | "ghost" | "ghost-light";
  className?: string;
  type?: "button" | "submit";
  onClick?: () => void;
  disabled?: boolean;
  external?: boolean;
};

/** primary = signal-yellow fill, ink text. ghost variants are outlined for light / dark grounds. One shape: square. */
export function Btn({ children, to, href, variant = "primary", className = "", type = "button", onClick, disabled, external }: BtnProps) {
  const base =
    "mono inline-flex min-h-[48px] items-center justify-center gap-3 px-6 font-bold transition-[background,color,transform] duration-150 disabled:opacity-60 disabled:cursor-not-allowed";
  const look = {
    primary: "bg-hivis text-ink hover:bg-ink hover:text-white",
    ghost: "border border-ink text-ink hover:bg-ink hover:text-white",
    "ghost-light": "border border-white/70 text-white hover:bg-white hover:text-ink",
  }[variant];
  const cls = `${base} ${look} ${className}`;
  if (to) return <Link to={to} className={cls}>{children}</Link>;
  if (href) return <a href={href} className={cls} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>{children}</a>;
  return <button type={type} onClick={onClick} disabled={disabled} className={cls}>{children}</button>;
}

/** Two-letter service code, set in mono like a catalogue number. */
export function Code({ children, tone = "hivis" }: { children: ReactNode; tone?: "hivis" | "ink" | "outline" }) {
  const t = { hivis: "bg-hivis text-ink", ink: "bg-ink text-white", outline: "border border-ink text-ink" }[tone];
  return (
    <span aria-hidden="true" className={`mono inline-flex h-10 w-10 shrink-0 items-center justify-center font-bold ${t}`}>
      {children}
    </span>
  );
}

export type Crumb = { label: string; to?: string };

/** Page header: mono breadcrumb, very large title, optional framed image. */
export function PageHeader({
  path, title, lede, image, imageAlt = "", imageRatio = 4 / 3, cropTop = 0, children,
}: {
  path: Crumb[]; title: ReactNode; lede?: ReactNode; image?: string; imageAlt?: string;
  /** width / height of the image file. The frame uses it, so the picture is never cropped at the sides. */
  imageRatio?: number;
  /** Fraction (0-1) of the image height to trim from the top, e.g. to hide text baked into the picture. */
  cropTop?: number;
  children?: ReactNode;
}) {
  const wide = !!image && imageRatio >= 2.3; // panoramic banners go full-width under the title
  return (
    <header data-enter className="relative overflow-hidden border-b border-ink bg-mist">
      {!image && <div aria-hidden="true" className="ph-mark display pointer-events-none absolute -bottom-6 right-4 select-none whitespace-nowrap text-[clamp(5rem,18vw,16rem)]">{path[path.length - 1].label}</div>}
      <Container className={`relative z-10 grid gap-10 pb-16 pt-10 sm:pt-14 ${image && !wide ? "lg:grid-cols-[1.15fr_0.85fr] lg:items-end lg:gap-14" : ""}`}>
        <div>
          <nav aria-label="Breadcrumb" className="mono mb-8 text-steel">
            <ol className="flex flex-wrap items-center gap-x-2">
              {path.map((c, i) => (
                <li key={c.label} className="flex items-center gap-x-2">
                  {i > 0 && <span aria-hidden="true">/</span>}
                  {c.to ? <Link to={c.to} className="ul">{c.label}</Link> : <span aria-current="page" className="text-ink">{c.label}</span>}
                </li>
              ))}
            </ol>
          </nav>
          <h1 className="display max-w-[16ch] text-[clamp(2.6rem,7.4vw,6rem)]">
            <span className="line-mask"><span>{title}</span></span>
          </h1>
          {lede && <p className="enter-fade mt-7 max-w-[58ch] text-[18px] leading-relaxed text-ink/80">{lede}</p>}
          {children}
        </div>
        {image && (
          <div className="enter-fade zoom border border-ink bg-concrete" style={{ aspectRatio: imageRatio / (1 - cropTop), "--d": "400ms" } as React.CSSProperties}>
            <img src={image} alt={imageAlt} width={1200} height={Math.round(1200 / imageRatio)} decoding="async" fetchPriority="high" className="h-full w-full object-cover" style={{ objectPosition: cropTop ? "bottom" : "center" }} />
          </div>
        )}
      </Container>
    </header>
  );
}

/** Closing call to action: a big statement on ink, one yellow action. */
export function CtaBand({ title, text, primary, secondary }: { title: string; text?: string; primary: { label: string; to: string }; secondary?: { label: string; href: string } }) {
  return (
    <section className="bg-ink text-white">
      <Container className="flex flex-col gap-8 py-14 lg:flex-row lg:items-end lg:justify-between lg:py-20">
        <div className="max-w-[24ch]">
          <h2 className="display text-[clamp(2rem,4.6vw,3.8rem)]">{title}</h2>
          {text && <p className="mt-4 max-w-[52ch] text-[16px] leading-relaxed text-white/75">{text}</p>}
        </div>
        <div className="flex flex-wrap gap-3">
          <Btn to={primary.to}>{primary.label} →</Btn>
          {secondary && <Btn href={secondary.href} variant="ghost-light" external>{secondary.label}</Btn>}
        </div>
      </Container>
    </section>
  );
}

/** Section title: mono index label above a display headline and an optional intro. */
export function SectionTitle({ title, intro, light = false, className = "", index }: { title: ReactNode; intro?: ReactNode; light?: boolean; className?: string; index?: string }) {
  return (
    <div className={className}>
      {index && <p className={`mono mb-5 ${light ? "text-white/60" : "text-steel"}`}>({index})</p>}
      <h2 className={`display max-w-[18ch] text-[clamp(2.1rem,5vw,4rem)] ${light ? "text-white" : "text-ink"}`}>{title}</h2>
      {intro && <p className={`mt-5 max-w-[60ch] text-[17px] leading-relaxed ${light ? "text-white/75" : "text-steel"}`}>{intro}</p>}
    </div>
  );
}

/** Endless ticker of the services we run, set large. */
export function Ticker({ dark = true }: { dark?: boolean }) {
  return (
    <div className={`marquee overflow-hidden py-5 ${dark ? "bg-ink text-white" : "border-y border-ink bg-mist text-ink"}`} aria-hidden="true">
      <div className="marquee-track flex w-max gap-10 whitespace-nowrap">
        {[...SERVICES, ...SERVICES, ...SERVICES, ...SERVICES].map((svc, n) => (
          <span key={n} className="display flex items-center gap-10 text-[clamp(1.6rem,3vw,2.6rem)]">{svc.title}<span className="text-hivis">✦</span></span>
        ))}
      </div>
    </div>
  );
}

/** Counts up to the number inside a stat like "700+" or "₹2.04 Cr+" when it scrolls into view. Non-numeric stats render as-is. */
export function CountUp({ value }: { value: string }) {
  const m = value.match(/\d+(\.\d+)?/);
  const ref = useRef<HTMLSpanElement>(null);
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!m || !ref.current) return;
    const target = parseFloat(m[0]);
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const t0 = performance.now();
      const tick = (t: number) => {
        const k = Math.min(1, (t - t0) / 1600);
        setN(target * (1 - Math.pow(1 - k, 3)));
        if (k < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
    io.observe(ref.current);
    return () => io.disconnect();
  }, [value]);
  if (!m) return <>{value}</>;
  const dec = m[1] ? 2 : 0;
  return <span ref={ref}>{value.slice(0, m.index)}{n.toFixed(dec)}{value.slice((m.index ?? 0) + m[0].length)}</span>;
}
