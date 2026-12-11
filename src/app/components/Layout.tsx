import { useState, useEffect, useRef } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router";
import { SERVICES, WA_PATH } from "../constants";
import { Btn, Container, Ticker } from "./kit";
import { Preloader } from "./Preloader";
import { initMotion } from "./motion";
import { ThemeToggle } from "./ThemeToggle";
import { BackToTop, CopyButton } from "./Extras";
import { LEGAL_NAME } from "../site";
import logo from "../../assets/images/sentinel-logo.webp";

const NAV = [
  { label: "About", to: "/about" },
  { label: "Compliance", to: "/compliance" },
  { label: "Careers", to: "/careers" },
  { label: "Contact", to: "/contact" },
];

const pad = (n: number) => String(n + 1).padStart(2, "0");

const REGISTRATIONS = [
  { k: "CIN", v: "U74999MH2019PTC323363" },
  { k: "GST", v: "27ABBCS8372G1Z2" },
  { k: "MSME", v: "UDYAM-MH-18-0067937" },
  { k: "DIPP", v: "DIPP115148" },
];

export function Layout() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [servicesOpen, setServicesOpen] = useState(false);
  const [fabOpen, setFabOpen] = useState(false);
  const fabRef = useRef<HTMLDivElement>(null);
  const menuBtnRef = useRef<HTMLButtonElement>(null);
  const location = useLocation();
  // The floating contact button would sit on top of form fields on phones, so these pages go without it.
  const showFab = !["/contact", "/careers", "/assist"].includes(location.pathname);

  useEffect(() => { setMenuOpen(false); setServicesOpen(false); setFabOpen(false); window.scrollTo(0, 0); }, [location.pathname]);
  useEffect(() => {
    const away = (e: MouseEvent) => { if (fabRef.current && !fabRef.current.contains(e.target as Node)) setFabOpen(false); };
    const esc = (e: KeyboardEvent) => {
      if (e.key === "Escape") { setFabOpen(false); setServicesOpen(false); setMenuOpen((open) => { if (open) menuBtnRef.current?.focus(); return false; }); }
    };
    document.addEventListener("mousedown", away);
    document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("mousedown", away); document.removeEventListener("keydown", esc); };
  }, []);


  useEffect(() => initMotion(), []);

  // Stop the page scrolling behind the open mobile menu.
  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [menuOpen]);

  const navLink = ({ isActive }: { isActive: boolean }) =>
    `mono relative px-3 py-2 font-semibold text-ink hover:bg-ink/5 ${isActive ? "underline decoration-2 underline-offset-8" : ""}`;

  return (
    <div className="flex min-h-screen flex-col bg-mist text-ink">
      <a href="#main-content" className="sr-only focus:not-sr-only focus:fixed focus:left-2 focus:top-2 focus:z-[100] focus:bg-hivis focus:px-4 focus:py-3 focus:text-sm focus:font-bold focus:text-ink">
        Skip to main content
      </a>
      {location.pathname === "/" && <Preloader />}
      <div id="scroll-bar" aria-hidden="true" />

      <header className="sticky top-0 z-50 border-b border-ink bg-mist/95 backdrop-blur">
        <Container className="flex h-[68px] items-center justify-between lg:h-[84px]">
          <Link to="/" className="flex items-center gap-3" aria-label="Sentinel IFM home (formerly SNSS Global Services)">
            <img src={logo} alt="Sentinel Security Services & Integrated Facility Management" className="logo-plate h-[44px] w-auto lg:h-[58px]" width={141} height={56} decoding="async" fetchPriority="high" />
          </Link>

          <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
            <div
              className="relative"
              onMouseEnter={() => setServicesOpen(true)}
              onMouseLeave={() => setServicesOpen(false)}
              onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setServicesOpen(false); }}
            >
              <Link
                to="/services"
                aria-haspopup="true"
                aria-expanded={servicesOpen}
                onFocus={() => setServicesOpen(true)}
                className={`mono relative flex items-center gap-1.5 px-3 py-2 font-semibold hover:bg-ink/5 ${location.pathname.startsWith("/services") ? "underline decoration-2 underline-offset-8" : ""}`}
              >
                Services
                <svg aria-hidden="true" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth={2} className={`h-3 w-3 transition-transform ${servicesOpen ? "rotate-180" : ""}`}><path d="M2 4l4 4 4-4" /></svg>
              </Link>
              {servicesOpen && (
                <div className="absolute left-0 top-full z-50 w-80 pt-2">
                  <ul className="border border-ink bg-mist">
                    {SERVICES.map((s, n) => (
                      <li key={s.slug} className="border-b border-ink/15 last:border-0">
                        <Link to={`/services/${s.slug}`} className="flex items-center gap-4 px-4 py-3 text-[15px] font-semibold hover:bg-hivis">
                          <span aria-hidden="true" className="mono w-6 text-steel">{pad(n)}</span>
                          {s.title}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
            {NAV.map((l) => <NavLink key={l.to} to={l.to} className={navLink}>{l.label}</NavLink>)}
            <Btn to="/contact" className="ml-4 !min-h-[44px]">Request a quote</Btn>
            <ThemeToggle className="ml-2" />
          </nav>

          <div className="flex items-center gap-2 lg:hidden">
          <ThemeToggle />
          <button
            ref={menuBtnRef}
            type="button"
            className="mono flex min-h-[48px] items-center justify-center gap-3 px-3 font-bold"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
          >
            {menuOpen ? "Close" : "Menu"}
            <span className="flex w-6 flex-col gap-[6px]" aria-hidden="true">
              <span className={`h-[2px] bg-ink transition-transform ${menuOpen ? "translate-y-[4px] rotate-45" : ""}`} />
              <span className={`h-[2px] bg-ink transition-transform ${menuOpen ? "-translate-y-[4px] -rotate-45" : ""}`} />
            </span>
          </button>
          </div>
        </Container>

        {menuOpen && (
          <div id="mobile-menu" className="fixed inset-x-0 bottom-0 top-[68px] overflow-y-auto bg-mist lg:hidden">
            <Container className="flex flex-col py-4">
              <ul>
                {[{ label: "Home", to: "/" }, { label: "Services", to: "/services" }, ...NAV].map((l, n) => (
                  <li key={l.to} className="border-b border-ink/20">
                    <Link to={l.to} className="flex min-h-[64px] items-baseline gap-4 py-3">
                      <span className="mono text-steel">{pad(n)}</span>
                      <span className="display text-[2.2rem]">{l.label}</span>
                    </Link>
                  </li>
                ))}
              </ul>
              <Btn to="/contact" className="my-6 w-full">Request a quote</Btn>
            </Container>
          </div>
        )}
      </header>

      <BackToTop />
      <main id="main-content" className="flex-1"><Outlet /></main>

      {location.pathname !== "/" && <Ticker />}
      <footer className="bg-ink text-white">
        <Container className="pb-8 pt-16 lg:pt-24">
          <p className="mono text-white/60">(Contact)</p>
          <a href="mailto:info@sentinelifm.com" className="display ul mt-4 inline-block break-words text-[clamp(2.2rem,8.2vw,8rem)]">info@sentinelifm.com</a>
          <div className="mt-5 flex flex-wrap items-center gap-4"><p className="text-[18px] text-white/75">Every enquiry gets a reply within 4 business hours.</p><CopyButton value="info@sentinelifm.com" /></div>

          <div className="mt-16 grid gap-12 border-t border-white/20 pt-12 sm:grid-cols-2 lg:grid-cols-[1.2fr_1fr_1.2fr_1.2fr]">
            <div>
              <p className="mono text-white/60">Sentinel IFM</p>
              <p className="mt-4 max-w-[30ch] text-[15px] leading-relaxed text-white/80">
                Integrated facilities management for corporate India. Since 1999. 700+ staff. ISO certified.
              </p>
              <dl className="mono mt-6 space-y-1.5">
                {REGISTRATIONS.map((r) => (
                  <div key={r.k} className="flex gap-3">
                    <dt className="w-12 shrink-0 text-white/60">{r.k}</dt>
                    <dd className="normal-case tracking-normal text-white/85">{r.v}</dd>
                  </div>
                ))}
              </dl>
            </div>

            <nav aria-label="Company">
              <h2 className="mono text-white/60">Company</h2>
              <ul className="mt-4 space-y-1">
                {[["Home", "/"], ["About", "/about"], ["Services", "/services"], ["Compliance", "/compliance"], ["Careers", "/careers"], ["Contact", "/contact"], ["Labour Law Assist", "/assist"], ["Privacy policy", "/privacy"], ["Terms of service", "/terms"]].map(([label, to]) => (
                  <li key={to}><Link to={to} className="slide inline-flex min-h-[36px] items-center text-[15px] text-white/80 hover:text-white">{label}</Link></li>
                ))}
              </ul>
            </nav>

            <nav aria-label="Services">
              <h2 className="mono text-white/60">Services</h2>
              <ul className="mt-4 space-y-1">
                {SERVICES.map((s, n) => (
                  <li key={s.slug}>
                    <Link to={`/services/${s.slug}`} className="slide flex min-h-[36px] items-center gap-3 text-[15px] text-white/80 hover:text-white">
                      <span aria-hidden="true" className="mono w-6 text-hivis">{pad(n)}</span>{s.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            <div>
              <h2 className="mono text-white/60">Reach us</h2>
              <address className="mt-4 text-[15px] not-italic leading-relaxed text-white/80">
                409, Sej Plaza, Marve Road<br />Malad (W), Mumbai 400064
              </address>
              <ul className="mt-4 space-y-1 text-[15px]">
                <li><a href="tel:+919819301704" className="inline-flex min-h-[36px] items-center text-white underline underline-offset-4 hover:text-hivis">+91 98193 01704</a></li>
              </ul>
              <p className="mt-4 text-[15px] text-white/80">Offices in Mumbai, Pune, Ahmedabad and Bhopal.</p>
            </div>
          </div>

          <div className="mono mt-14 flex flex-col gap-3 border-t border-white/20 pt-6 text-white/65 sm:flex-row sm:items-center sm:justify-between">
            <p>© {new Date().getFullYear()} Sentinel IFM. ISO certified.</p>
            <p className="normal-case tracking-normal">Registered as {LEGAL_NAME}</p>
          </div>
        </Container>
      </footer>

      {showFab && <div ref={fabRef} className="fixed bottom-5 right-5 z-50 flex flex-col items-end gap-3">
        {fabOpen && (
          <>
            <Link to="/assist" className="flex min-h-[48px] items-center gap-2 rounded-full bg-hivis px-5 text-sm font-bold text-ink border border-ink">
              <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} className="h-4 w-4"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" /></svg>
              Ask Labour Law Assist
            </Link>
            <a href="https://wa.me/919819301704" target="_blank" rel="noopener noreferrer" className="flex min-h-[48px] items-center gap-2 rounded-full bg-white px-5 text-sm font-bold text-ink border border-ink">
              <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4"><path d={WA_PATH} /></svg>
              WhatsApp us
            </a>
          </>
        )}
        <button
          type="button"
          onClick={() => setFabOpen((o) => !o)}
          aria-label="Contact options"
          aria-expanded={fabOpen}
          className="flex h-14 w-14 items-center justify-center rounded-full bg-ink text-white border-2 border-hivis transition-transform hover:-translate-y-0.5"
        >
          {fabOpen
            ? <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} className="h-5 w-5"><path d="M18 6L6 18M6 6l12 12" /></svg>
            : <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="h-6 w-6"><path d="M21 12c0 4.4-4 8-9 8a9.9 9.9 0 01-4.3-.9L3 20l1.4-3.7C3.5 15 3 13.6 3 12c0-4.4 4-8 9-8s9 3.6 9 8z" /></svg>}
        </button>
      </div>}
    </div>
  );
}
