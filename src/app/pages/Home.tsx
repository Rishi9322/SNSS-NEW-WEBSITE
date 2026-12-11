import { useEffect, useState } from "react";
import { Link } from "react-router";
import { SERVICES, PROOF_POINTS, CORP_VALUE_PROPS, TESTIMONIALS, INDUSTRIES_SERVED } from "../constants";
import { useSEO } from "../hooks/useSEO";
import { Btn, Container, CtaBand, CountUp, Ticker } from "../components/kit";
import { QuoteEstimator } from "../components/QuoteEstimator";
import { IndiaMap } from "../components/IndiaMap";
import { PinnedServices } from "../components/PinnedServices";
import { DeployTracker, ChapterRail } from "../components/Extras";
import staffing from "../../assets/images/service-staffing.webp";
import housekeeping from "../../assets/images/service-housekeeping.webp";


const HOME_FAQS = [
  { q: "What services does Sentinel IFM provide?", a: "Sentinel provides six integrated facilities management services: housekeeping and janitorial, pantry management, electrical and technical maintenance, data entry and office support, payroll management and labour compliance, and contract staffing including drivers and security personnel." },
  { q: "Which cities does Sentinel operate in?", a: "Sentinel has offices in Mumbai (corporate HQ), Pune, Ahmedabad, and Bhopal, and deploys staff across 7+ states in India." },
  { q: "Is Sentinel ISO certified?", a: "Yes. Sentinel holds six ISO certifications: ISO 9001:2015 (Quality), ISO 14001:2015 (Environment), ISO 45001:2018 (Health & Safety), ISO 27001:2013 (Information Security), ISO 22000:2018 (Food Safety), and ISO 21001:2018 (Educational Organisations)." },
  { q: "Does Sentinel handle PF and ESIC compliance for deployed staff?", a: "Yes. Sentinel manages all statutory compliance for its staff — EPFO (PF), ESIC, Professional Tax, and MLWF — at zero liability to the client organisation. Salaries are credited by the 7th of every month." },
  { q: "How quickly can Sentinel deploy staff for a new facility?", a: "Sentinel maintains a ready bench of trained, background-verified staff and can deploy drivers, housekeeping, and pantry personnel within 48 hours for urgent requirements." },
  { q: "Does Sentinel work with government organisations?", a: "Yes. Sentinel is empanelled on the Government e-Marketplace (GeM) and holds active contracts with central government bodies including EPFO, Sports Authority of India, and Kendriya Vidyalaya Sangathan." },
  { q: "What is Sentinel's replacement policy for absent staff?", a: "Sentinel guarantees same-day replacement from its bench strength if any deployed staff member is absent. The client does not need to make any calls — the replacement is arranged automatically." },
  { q: "How long has Sentinel been operating?", a: "Sentinel was founded in Mumbai in 1999 and has been providing integrated facilities management services for over 25 years, with operations across Maharashtra, Gujarat, and central India." },
  { q: "Can Sentinel manage multiple services under a single contract?", a: "Yes. This is Sentinel's core offering — all six services (housekeeping, pantry, technical, data entry, payroll, staffing) are managed under a single contract, single SLA, and single account manager." },
  { q: "How do I get a quote from Sentinel?", a: "You can request a quote via the contact form at sentinelifm.com/contact, by emailing info@sentinelifm.com, or by calling/WhatsApp at +91 98193 01704. Sentinel responds to all enquiries within 4 business hours." },
];

const CITIES = [
  { name: "Mumbai", tag: "Corporate office", addr: "409, Sej Plaza, Marve Road, Malad (W), Mumbai 400064", hq: true, mapsLink: "https://maps.google.com/?q=409+Sej+Plaza+Marve+Road+Malad+West+Mumbai+400064" },
  { name: "Pune", tag: "Branch office", addr: "Serving Pune metropolitan region and PCMC industrial corridor", hq: false, mapsLink: "https://maps.google.com/?q=Pune+Maharashtra+India" },
  { name: "Ahmedabad", tag: "Branch office", addr: "Serving Ahmedabad and the Gujarat industrial belt", hq: false, mapsLink: "https://maps.google.com/?q=Ahmedabad+Gujarat+India" },
  { name: "Bhopal", tag: "Branch office", addr: "Serving Bhopal and central India corporate clusters", hq: false, mapsLink: "https://maps.google.com/?q=Bhopal+Madhya+Pradesh+India" },
];

// Drop a logo named <slug>.svg/.png/.webp/.jpg into src/assets/clients and it shows up automatically; tiles without one show the name.
const LOGOS = import.meta.glob("../../assets/clients/*.{svg,png,webp,jpg,jpeg}", { eager: true, import: "default" }) as Record<string, string>;
const logoFor = (slug: string) => Object.entries(LOGOS).find(([f]) => f.split("/").pop()!.replace(/\.\w+$/, "") === slug)?.[1];
const CLIENTS = [
  ["western-naval-command", "Western Naval Command"], ["indian-coast-guard", "Indian Coast Guard"], ["npcil", "NPCIL"],
  ["mhada", "MHADA"], ["lic", "Life Insurance Corporation of India"], ["sbi", "State Bank of India"],
  ["csir", "CSIR"], ["dmart", "D-Mart"], ["flyjac", "FLYJAC"], ["malabar-hill-club", "The Malabar Hill Club"],
  ["oberoi-realty", "Oberoi Realty"], ["datamatics", "Datamatics"], ["times-group", "Bennett, Coleman & Co. (The Times Group)"],
  ["ananta-landwise", "Ananta Landwise"], ["embio", "Embio"], ["idbi", "IDBI Bank"], ["sai", "Sports Authority of India"],
  ["epfo", "EPFO"], ["new-india-assurance", "The New India Assurance"], ["sebi", "SEBI"], ["saint-gobain", "Saint-Gobain"],
] as const;

const CLIENT_GROUP: Record<string, string> = {
  "western-naval-command": "gov", "indian-coast-guard": "gov", npcil: "gov", mhada: "gov", csir: "gov", sai: "gov", epfo: "gov", sebi: "gov",
  lic: "fin", sbi: "fin", idbi: "fin", "new-india-assurance": "fin",
};
const GROUPS = [["all", "All"], ["gov", "Defence & government"], ["fin", "Banking & insurance"], ["corp", "Corporate"]] as const;

const pad = (n: number) => String(n + 1).padStart(2, "0");

const PRINCIPLES = [
  { t: "One vendor", d: "Housekeeping, pantry, technical, data entry, payroll and staffing under one contract, one SLA and one account manager. You stop coordinating and start getting on with the business." },
  { t: "Verified fit", d: "Every person arrives with an appointment letter, ID card, uniform, EPFO, ESIC and police verification. A same-day replacement comes from our own bench when someone is absent." },
  { t: "Paid on the 7th", d: "Salaries reach staff by the 7th of every month. PF, ESIC, Professional Tax and MLWF are filed by us, so the compliance liability never lands on your desk." },
];

export function Home() {
  useSEO({
    title: "Sentinel IFM | Integrated Facilities Management — Mumbai, Pune, Ahmedabad, Bhopal",
    description: "Sentinel provides integrated facilities management — housekeeping, pantry, technical maintenance, payroll compliance, and staffing — for corporate India. ISO certified. 25+ years. 700+ staff.",
    path: "/",
  });

  useEffect(() => {
    const id = "home-faq-schema";
    document.getElementById(id)?.remove();
    const el = document.createElement("script");
    el.id = id;
    el.type = "application/ld+json";
    el.textContent = JSON.stringify({
      "@context": "https://schema.org",
      "@type": "FAQPage",
      "mainEntity": HOME_FAQS.map(({ q, a }) => ({ "@type": "Question", "name": q, "acceptedAnswer": { "@type": "Answer", "text": a } })),
    });
    document.head.appendChild(el);
    return () => { document.getElementById(id)?.remove(); };
  }, []);

  const [group, setGroup] = useState<string>("all");
  const shownClients = CLIENTS.filter(([slug]) => group === "all" || (CLIENT_GROUP[slug] ?? "corp") === group);
  const featured = TESTIMONIALS[0];
  const others = TESTIMONIALS.slice(1);

  return (
    <>
      <ChapterRail />
      {/* 01 Hero: the headline alone on the first screen */}
      <section id="top" data-label="Intro" data-enter className="relative flex min-h-[min(calc(100svh-68px),860px)] flex-col justify-between border-b border-ink lg:min-h-[min(calc(100svh-84px),860px)]">
        <Container className="flex flex-wrap items-center justify-between gap-3 pt-6">
          <ul className="mono flex flex-wrap gap-2 font-semibold">
            <li className="enter-fade border border-ink px-3 py-1.5" style={{ "--d": "500ms" } as React.CSSProperties}>Facilities_management</li>
            <li className="enter-fade border border-ink px-3 py-1.5" style={{ "--d": "600ms" } as React.CSSProperties}>Staffing_compliance</li>
          </ul>
          <p className="mono enter-fade flex items-center gap-2" style={{ "--d": "700ms" } as React.CSSProperties}><span aria-hidden="true" className="pulse-dot h-2 w-2 bg-shift" />Mumbai · Pune · Ahmedabad · Bhopal</p>
        </Container>

        <Container className="py-10">
          <h1 className="display text-[clamp(2.8rem,7.4vw,8.6rem)] leading-[.9]">
            <span className="line-mask" style={{ "--i": 0 } as React.CSSProperties}><span style={{ "--i": 0 } as React.CSSProperties}>We run the site.</span></span>
            <span className="line-mask"><span style={{ "--i": 1 } as React.CSSProperties}>You run the <em>business.</em></span></span>
          </h1>
        </Container>

        <Container className="enter-fade grid items-end gap-8 pb-8 lg:grid-cols-[1fr_auto]" style={{ "--d": "800ms" } as React.CSSProperties}>
          <div>
            <p className="max-w-[48ch] text-[19px] leading-relaxed">
              Integrated facilities management for corporate, government and institutional sites across 7+ states. Staffing, compliance and daily coordination off your plate, since 1999.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Btn to="/contact">Request a quote →</Btn>
              <Btn to="/compliance" variant="ghost">View credentials</Btn>
            </div>
          </div>
          <p className="mono hidden items-center gap-3 text-steel lg:flex">Scroll down <span aria-hidden="true" className="bob">↓</span></p>
        </Container>
      </section>

      {/* 02 Intro + photograph */}
      <section className="py-20 lg:py-32">
        <Container className="grid gap-12 lg:grid-cols-[0.5fr_1.5fr] lg:gap-20">
          <p className="mono">(01) Sentinel IFM</p>
          <div>
            <p data-words className="display max-w-[26ch] text-[clamp(1.8rem,3.6vw,3rem)] !font-bold !leading-[1.08] !tracking-[-0.025em]">
              A facilities company that treats your site like its own. Six services, one team, one invoice, and a reply within four business hours.
            </p>
            <div data-clip className="zoom mt-12 border border-ink">
              <img data-parallax=".12" src={housekeeping} alt="Sentinel housekeeping team cleaning an open-plan office" width={900} height={328} loading="lazy" decoding="async" className="aspect-[16/7] w-full object-cover" />
            </div>
          </div>
        </Container>
      </section>

      {/* Scroll-driven outline lines */}
      <section aria-hidden="true" className="overflow-hidden border-y border-ink py-8">
        <div data-drift="-1" className="display outline-text w-max text-[clamp(4rem,12vw,11rem)] !leading-[.95]">Facilities ✦ Staffing ✦ Compliance ✦ Facilities ✦ Staffing ✦ Compliance</div>
        <div data-drift="1" className="display w-max -translate-x-[40%] text-[clamp(4rem,12vw,11rem)] !leading-[.95] text-ink">Since 1999 ✦ 700+ people ✦ 7 states ✦ Since 1999 ✦ 700+ people ✦ 7 states</div>
      </section>

      {/* 03 We are: three principles */}
      <section id="we-are" data-label="Principles" className="border-y border-ink bg-concrete py-20 lg:py-32">
        <Container>
          <p className="mono">(02) We are</p>
          <ol className="mt-12 divide-y divide-ink border-y border-ink">
            {PRINCIPLES.map((p, n) => (
              <li key={p.t} data-rv className="grid gap-4 py-10 lg:grid-cols-[0.5fr_1.1fr_1.2fr] lg:gap-12 lg:py-14">
                <span className="mono">({n + 1})</span>
                <h2 data-rv className="display text-[clamp(2.4rem,5.6vw,5rem)]">{p.t}</h2>
                <p className="max-w-[52ch] text-[17px] leading-relaxed text-ink/80 lg:pt-3">{p.d}</p>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      {/* 04 Numbers: the page's dealt moment (count-up) */}
      <section className="bg-ink py-20 text-white lg:py-28">
        <Container>
          <p className="mono text-white/60">(03) In numbers</p>
          <div data-rv-group className="mt-12 grid grid-cols-2 gap-x-6 gap-y-12 lg:grid-cols-4">
            {[PROOF_POINTS[0], PROOF_POINTS[2], PROOF_POINTS[4], PROOF_POINTS[1]].map((pt) => (
              <div key={pt.label} data-rv className="border-t border-white/40 pt-5">
                <div className="display text-[clamp(2.2rem,3.9vw,3.9rem)] text-hivis whitespace-nowrap"><CountUp value={pt.stat} /></div>
                <p className="mt-3 max-w-[22ch] text-[15px] text-white/80">{pt.label}</p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* 05 Services index */}
      <section id="services" data-label="Services" className="py-20 lg:py-32">
        <Container>
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="mono mb-5">(04) What we do</p>
              <h2 data-rv className="display max-w-[14ch] text-[clamp(2.4rem,6vw,5.4rem)]">Six services. One accountable partner.</h2>
            </div>
            <Btn to="/services" variant="ghost">All services →</Btn>
          </div>
          <ul data-rv-group className="mt-14 border-t border-ink lg:hidden">
            {SERVICES.map((svc, n) => (
              <li key={svc.id} data-rv className="svc-row border-b border-ink">
                <Link to={`/services/${svc.slug}`} className="group block py-6 lg:py-8">
                  <div className="grid items-baseline gap-x-8 gap-y-2 lg:grid-cols-[4rem_1.2fr_1fr_auto]">
                    <span className="mono num">{pad(n)}</span>
                    <h3 className="display text-[clamp(1.8rem,3.8vw,3.4rem)]"><span className="ul">{svc.title}</span></h3>
                    <p className="max-w-[44ch] text-[16px] leading-relaxed text-steel">{svc.outcome}</p>
                    <span aria-hidden="true" className="display hidden text-[2.4rem] transition-transform duration-300 group-hover:translate-x-2 lg:block">→</span>
                  </div>
                  {svc.image && (
                    <div className="row-photo">
                      <div>
                        <div className="zoom mt-6 lg:ml-[calc(4rem+2rem)]">
                          <img src={svc.image} alt="" loading="lazy" decoding="async" className="h-[150px] w-full object-cover object-center sm:h-[220px]" />
                        </div>
                      </div>
                    </div>
                  )}
                </Link>
              </li>
            ))}
          </ul>
          <PinnedServices />
        </Container>
      </section>

      <Ticker />
      <QuoteEstimator />
      <DeployTracker />

      {/* 06 Before / with Sentinel */}
      <section className="py-20 lg:py-32">
        <Container className="grid gap-12 lg:grid-cols-[0.5fr_1.5fr] lg:gap-20">
          <p className="mono">(07) What changes</p>
          <div>
            <h2 data-rv className="display max-w-[16ch] text-[clamp(2.2rem,5vw,4.4rem)]">What changes when you hand it over.</h2>
            <ul className="mt-12 border-t border-ink">
              {CORP_VALUE_PROPS.map((row, i) => (
                <li key={i} data-rv className="grid gap-3 border-b border-ink py-6 md:grid-cols-2 md:gap-10">
                  <p className="text-[16px] leading-relaxed text-steel line-through decoration-1">{row.problem}</p>
                  <p className="text-[17px] font-semibold leading-relaxed">{row.solution}</p>
                </li>
              ))}
            </ul>
          </div>
        </Container>
      </section>

      {/* 07 Industries: flat tag index */}
      <section className="border-y border-ink bg-concrete py-16 lg:py-24">
        <Container>
          <p className="mono">(08) Where we work</p>
          <ul data-rv-group className="display mt-8 flex flex-wrap gap-x-5 gap-y-1 text-[clamp(1.3rem,2.5vw,2.3rem)] uppercase !tracking-[-0.02em]">
            {INDUSTRIES_SERVED.map((t) => <li key={t} data-rv className="after:ml-5 after:text-hivis after:content-['✦'] last:after:content-none">{t}</li>)}
          </ul>
        </Container>
      </section>

      {/* Clients */}
      <section id="clients" data-label="Clients" className="py-20 lg:py-28">
        <Container>
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="mono mb-5">(09) Clients</p>
              <h2 data-rv className="display max-w-[16ch] text-[clamp(2.2rem,5vw,4.4rem)]">Trusted by defence, government and industry.</h2>
            </div>
            <p className="mono text-steel">{CLIENTS.length} organisations</p>
          </div>
          <div role="group" aria-label="Filter clients" className="mt-10 flex flex-wrap gap-2">
            {GROUPS.map(([k, label]) => (
              <button key={k} type="button" aria-pressed={group === k} onClick={() => setGroup(k)}
                className={`mono min-h-[44px] border border-ink px-4 font-semibold transition-colors ${group === k ? "bg-hivis text-[#0C1220]" : "hover:bg-ink/5"}`}>{label}</button>
            ))}
          </div>
          <ul className="mt-8 grid grid-cols-2 border-l border-t border-ink sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
            {shownClients.map(([slug, name]) => {
              const logo = logoFor(slug);
              return (
                <li key={slug} className="client-tile tile-in flex min-h-[150px] flex-col items-center justify-center gap-3 border-b border-r border-ink p-5 text-center">
                  {logo && <img src={logo} alt="" loading="lazy" decoding="async" className="h-16 w-auto max-w-[80%] object-contain" />}
                  <span className={logo ? "mono text-[11px] text-steel" : "display text-[1.15rem] !leading-[1.05]"}>{name}</span>
                </li>
              );
            })}
          </ul>
        </Container>
      </section>

      {/* 08 Testimonials */}
      <section className="py-20 lg:py-32">
        <Container>
          <p className="mono">(10) Testimonials</p>
          <figure className="mt-10 grid gap-10 lg:grid-cols-[1.4fr_1fr] lg:gap-16">
            <div>
              <blockquote className="display text-[clamp(1.7rem,3.4vw,3rem)] !font-bold !leading-[1.1] !tracking-[-0.025em]">&ldquo;{featured.quote}&rdquo;</blockquote>
              <figcaption className="mono mt-8">
                {featured.author} · {featured.role}, {featured.company}
              </figcaption>
            </div>
            <div data-clip className="zoom self-start border border-ink">
              <img data-parallax=".1" src={staffing} alt="Sentinel staff on deployment" width={900} height={600} loading="lazy" decoding="async" className="aspect-[4/3] w-full object-cover" />
            </div>
          </figure>
          <div className="mt-16 grid gap-10 border-t border-ink pt-10 md:grid-cols-2">
            {others.map((t) => (
              <figure key={t.author} data-rv>
                <blockquote className="text-[17px] leading-relaxed">&ldquo;{t.quote}&rdquo;</blockquote>
                <figcaption className="mono mt-4 text-steel">{t.author} · {t.role}, {t.company}</figcaption>
              </figure>
            ))}
          </div>
        </Container>
      </section>

      {/* 09 Presence */}
      <section id="offices" data-label="Offices" className="border-y border-ink bg-concrete py-20 lg:py-28">
        <Container>
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="mono mb-5">(11) Offices</p>
              <h2 data-rv className="display text-[clamp(2.2rem,5vw,4.4rem)]">Four cities. Seven states.</h2>
            </div>
            <Link to="/contact#locations" className="mono inline-flex min-h-[44px] items-center font-bold"><span className="ul">See offices on the map →</span></Link>
          </div>
          <div className="mt-14"><IndiaMap cities={CITIES} /></div>
        </Container>
      </section>

      {/* 10 FAQ: native details/summary */}
      <section className="py-20 lg:py-32">
        <Container className="grid gap-12 lg:grid-cols-[0.8fr_1.4fr] lg:gap-20">
          <div>
            <p className="mono mb-5">(12) Questions</p>
            <h2 data-rv className="display max-w-[12ch] text-[clamp(2.2rem,5vw,4.4rem)]">What buyers ask us first.</h2>
          </div>
          <div className="border-t border-ink">
            {HOME_FAQS.map((faq) => (
              <details key={faq.q} className="group border-b border-ink">
                <summary className="flex min-h-[68px] cursor-pointer list-none items-center justify-between gap-6 py-4 text-[18px] font-bold [&::-webkit-details-marker]:hidden">
                  {faq.q}
                  <span aria-hidden="true" className="display text-[2rem] leading-none transition-transform group-open:rotate-45">+</span>
                </summary>
                <p className="max-w-[62ch] pb-6 text-[16px] leading-relaxed text-steel">{faq.a}</p>
              </details>
            ))}
          </div>
        </Container>
      </section>

      <CtaBand
        title="Tell us about your site."
        text="A real person calls or WhatsApps you within 4 business hours. No auto-responders."
        primary={{ label: "Request a quote", to: "/contact" }}
        secondary={{ label: "WhatsApp us", href: "https://wa.me/919819301704" }}
      />
    </>
  );
}
