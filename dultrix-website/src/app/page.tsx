import Image from "next/image";
import { site } from "@/config/site";
import Header from "@/components/v2/Header";
import Reveal from "@/components/v2/Reveal";
import Faq from "@/components/v2/Faq";
import ContactForm from "@/components/ContactForm";
import { projects } from "@/data/projects";
import { ProjectShowcase } from "@/components/ProjectShowcase";
import { Icon, type IconName } from "@/components/v2/Icons";

const services: { icon: IconName; title: string; text: string }[] = [
  {
    icon: "web",
    title: "Website development",
    text: "Fast, mobile-friendly company websites that look good on every phone and help customers find you on Google.",
  },
  {
    icon: "mobile",
    title: "Mobile apps",
    text: "Android and iOS apps for your customers or staff, from the first design to publishing on the app stores.",
  },
  {
    icon: "store",
    title: "E-commerce stores",
    text: "Online shops with product catalogue, cart, online payments and an easy admin panel for orders and stock.",
  },
  {
    icon: "enterprise",
    title: "Business systems",
    text: "Custom software for inventory, billing, bookings, HR and reports, built around how your business works.",
  },
  {
    icon: "design",
    title: "UI/UX design",
    text: "Clean, simple screens your customers understand at first look, tested with a clickable prototype first.",
  },
  {
    icon: "automation",
    title: "Integrations & automation",
    text: "Connect payment gateways, SMS, email and other systems, and automate the repetitive work in between.",
  },
];

const industries: { icon: IconName; title: string; text: string }[] = [
  { icon: "hotel", title: "Hotels, villas & tourism", text: "Booking websites and guest systems for the south coast and beyond." },
  { icon: "school", title: "Schools & education", text: "Student, attendance, results and fee management systems." },
  { icon: "store", title: "Shops & retail", text: "Online stores, POS-friendly stock tools and delivery orders." },
  { icon: "health", title: "Clinics & healthcare", text: "Appointment booking and patient record systems." },
  { icon: "people", title: "Small & medium businesses", text: "Websites and tools that save time for growing teams." },
  { icon: "startup", title: "Startups", text: "Turn your idea into a working product you can show investors." },
];

const reasons: { icon: IconName; title: string; text: string }[] = [
  { icon: "people", title: "Talk directly to the developers", text: "No middlemen. The people building your project are on your calls." },
  { icon: "document", title: "Clear written quote", text: "Scope, price and timeline in writing before any work starts." },
  { icon: "speed", title: "Fast & mobile-first", text: "Built for the phones your customers actually use." },
  { icon: "support", title: "Support after launch", text: "We stay on for updates, fixes and new features." },
  { icon: "key", title: "You own everything", text: "Code, designs and accounts are yours from day one." },
  { icon: "check", title: "Progress you can see", text: "A working demo every two weeks so you can give feedback early." },
];

const steps = [
  { title: "Free consultation", text: "Tell us your idea on a call or WhatsApp. We ask questions and understand your needs." },
  { title: "Quote & plan", text: "You receive a written scope, price and timeline." },
  { title: "Design & build", text: "We design, build and show you working progress every two weeks." },
  { title: "Launch & support", text: "We go live, train your team and keep supporting you." },
];

export default function Design2() {
  return (
    <>
      <Header />
      <Reveal />

      <main id="main">
        {/* Hero ---------------------------------------------------------- */}
        <section className="d2-hero" id="top">
          <div className="container d2-hero-grid">
            <div className="d2-hero-copy">
              <p className="d2-pill">
                <span className="d2-dot" aria-hidden="true" />
                Software company in {site.location}
              </p>
              <h1>
                Websites, apps and software that help your business <span className="d2-hl">grow</span>
              </h1>
              <p className="d2-hero-lede">
                Dultrix Technologies designs and builds websites, mobile apps and business systems for companies in
                Sri Lanka and around the world.
              </p>
              <div className="d2-hero-actions">
                <a href="#contact" className="d2-btn d2-btn-green d2-btn-lg">
                  Get a free quote
                </a>
                <a href={site.whatsapp} className="d2-btn d2-btn-outline d2-btn-lg" target="_blank" rel="noopener noreferrer">
                  <Icon name="whatsapp" className="d2-ico" />
                  Chat on WhatsApp
                </a>
              </div>
              <ul className="d2-hero-checks">
                <li>
                  <Icon name="check" className="d2-ico-sm" /> Free consultation
                </li>
                <li>
                  <Icon name="check" className="d2-ico-sm" /> Written quote
                </li>
                <li>
                  <Icon name="check" className="d2-ico-sm" /> Support after launch
                </li>
              </ul>
            </div>

            <div className="d2-devices" aria-hidden="true">
              <div className="d2-laptop">
                <div className="d2-laptop-screen">
                  <div className="d2-browser">
                    <span />
                    <span />
                    <span />
                    <i />
                  </div>
                  <div className="d2-dash">
                    <div className="d2-dash-side">
                      <b />
                      <b className="on" />
                      <b />
                      <b />
                      <b />
                    </div>
                    <div className="d2-dash-main">
                      <div className="d2-dash-cards">
                        <div><em /><strong /></div>
                        <div><em /><strong /></div>
                        <div className="green"><em /><strong /></div>
                      </div>
                      <div className="d2-chart">
                        {[42, 64, 50, 78, 58, 88, 70, 96].map((h, i) => (
                          <span key={i} style={{ "--h": `${h}%`, "--i": i } as React.CSSProperties} />
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
                <div className="d2-laptop-base" />
              </div>

              <div className="d2-phone">
                <div className="d2-phone-notch" />
                <div className="d2-phone-head" />
                <div className="d2-phone-hero" />
                <div className="d2-phone-row"><b /><i /></div>
                <div className="d2-phone-row"><b /><i /></div>
                <div className="d2-phone-row"><b /><i /></div>
                <div className="d2-phone-btn" />
              </div>

              <div className="d2-float d2-float-a">
                <span className="d2-float-ico"><Icon name="check" className="d2-ico-sm" /></span>
                <span><strong>Website live</strong><small>Fast on every phone</small></span>
              </div>
              <div className="d2-float d2-float-b">
                <span className="d2-float-ico blue"><Icon name="store" className="d2-ico-sm" /></span>
                <span><strong>New order</strong><small>Paid online</small></span>
              </div>
            </div>
          </div>
          <svg className="d2-wave" viewBox="0 0 1440 80" preserveAspectRatio="none" aria-hidden="true">
            <path d="M0 40c240 40 480 40 720 20S1200-10 1440 30v50H0z" />
          </svg>
        </section>

        {/* Services ------------------------------------------------------ */}
        <section className="d2-section" id="services">
          <div className="container">
            <div className="d2-head" data-reveal>
              <p className="d2-kicker">Our services</p>
              <h2>Everything your business needs online</h2>
              <p>From a simple company website to a full business system, we handle design, development and launch.</p>
            </div>
            <div className="d2-grid d2-grid-3">
              {services.map((s, i) => (
                <article key={s.title} className="d2-card" data-reveal style={{ "--i": i } as React.CSSProperties}>
                  <span className="d2-card-ico">
                    <Icon name={s.icon} />
                  </span>
                  <h3>{s.title}</h3>
                  <p>{s.text}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Industries ---------------------------------------------------- */}
        <section className="d2-section d2-tint" id="industries">
          <div className="container">
            <div className="d2-head" data-reveal>
              <p className="d2-kicker">Industries</p>
              <h2>Solutions for businesses like yours</h2>
              <p>We understand how local businesses work, from family-run shops to hotels and schools.</p>
            </div>
            <div className="d2-grid d2-grid-3">
              {industries.map((s, i) => (
                <div key={s.title} className="d2-industry" data-reveal style={{ "--i": i } as React.CSSProperties}>
                  <span className="d2-industry-ico">
                    <Icon name={s.icon} />
                  </span>
                  <div>
                    <h3>{s.title}</h3>
                    <p>{s.text}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Why us -------------------------------------------------------- */}
        <section className="d2-section d2-why">
          <div className="container d2-why-grid">
            <div className="d2-why-copy" data-reveal>
              <p className="d2-kicker light">Why choose Dultrix</p>
              <h2>A local team you can call, with work that meets global standards</h2>
              <p>
                You get the attention of a small team and the quality of modern software, with clear communication
                in every step.
              </p>
              <a href="#contact" className="d2-btn d2-btn-green">
                Start your project
              </a>
            </div>
            <div className="d2-grid d2-grid-2 d2-why-list">
              {reasons.map((r, i) => (
                <div key={r.title} className="d2-reason" data-reveal style={{ "--i": i } as React.CSSProperties}>
                  <span className="d2-reason-ico">
                    <Icon name={r.icon} />
                  </span>
                  <div>
                    <h3>{r.title}</h3>
                    <p>{r.text}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Process ------------------------------------------------------- */}
        <section className="d2-section" id="process">
          <div className="container">
            <div className="d2-head" data-reveal>
              <p className="d2-kicker">How we work</p>
              <h2>Simple steps from idea to launch</h2>
            </div>
            <ol className="d2-steps">
              {steps.map((s, i) => (
                <li key={s.title} data-reveal style={{ "--i": i } as React.CSSProperties}>
                  <span className="d2-step-num">{i + 1}</span>
                  <h3>{s.title}</h3>
                  <p>{s.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Work ---------------------------------------------------------- */}
        <section className="d2-section d2-tint" id="work">
          <div className="container">
            <div className="d2-head" data-reveal>
              <p className="d2-kicker">Our work</p>
              <h2>Recent projects</h2>
              <p>Real products we have designed, built and shipped, for clients and for ourselves.</p>
            </div>
            <div className="d2-projects">
              {projects.map((p, i) => (
                <article key={p.name} className={`d2-project${i % 2 ? " d2-project-flip" : ""}`} data-reveal>
                  <div className="d2-project-screen">
                    <ProjectShowcase project={p} />
                  </div>
                  <div className="d2-project-body">
                    <p className="d2-project-meta">
                      <span className="d2-tag">{p.kind}</span>
                      <span>{p.client}</span>
                    </p>
                    <h3>{p.name}</h3>
                    <p>{p.text}</p>
                    <ul className="d2-project-features">
                      {p.features.map((f) => (
                        <li key={f}>
                          <Icon name="check" className="d2-ico-sm" />
                          {f}
                        </li>
                      ))}
                    </ul>
                    <ul className="d2-project-stack" aria-label={`${p.name} is built with`}>
                      {p.stack.map((t) => (
                        <li key={t}>{t}</li>
                      ))}
                    </ul>
                    {p.link && (
                      <a
                        href={p.link.href}
                        className="d2-btn d2-btn-primary"
                        {...(p.link.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                      >
                        {p.link.label}
                        <span aria-hidden="true">→</span>
                      </a>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* About --------------------------------------------------------- */}
        <section className="d2-section" id="about">
          <div className="container d2-about">
            <div className="d2-about-photo" data-reveal>
              <Image
                src="/assets/images/Dultrix_Technologies_Hero.png"
                alt="The Dultrix Technologies team working together"
                width={1264}
                height={843}
                sizes="(max-width: 900px) 100vw, 50vw"
              />
              <div className="d2-about-badge">
                <strong>{site.location}</strong>
                <span>Working with clients everywhere</span>
              </div>
            </div>
            <div data-reveal>
              <p className="d2-kicker">About us</p>
              <h2>A small team that stays with your product</h2>
              <p className="d2-about-text">
                Dultrix Technologies is a software company based in Galle. We take on a few projects at a time so
                every client gets senior attention, from the first meeting to long after launch.
              </p>
              <div className="d2-founder">
                <span className="d2-founder-avatar" aria-hidden="true">
                  {site.founder.name
                    .split(" ")
                    .filter((_, i, a) => i === 0 || i === a.length - 1)
                    .map((w) => w[0])
                    .join("")}
                </span>
                <span>
                  <strong>{site.founder.name}</strong>
                  <small>{site.founder.role}</small>
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* FAQ ----------------------------------------------------------- */}
        <section className="d2-section d2-tint" id="faq">
          <div className="container d2-faq-wrap">
            <div className="d2-head" data-reveal>
              <p className="d2-kicker">FAQ</p>
              <h2>Questions people often ask</h2>
              <p>
                Can&apos;t find your answer? Call us on{" "}
                <a href={`tel:${site.phone.tel}`}>{site.phone.display}</a>.
              </p>
            </div>
            <Faq />
          </div>
        </section>

        {/* CTA band ------------------------------------------------------ */}
        <section className="d2-cta">
          <div className="container d2-cta-inner" data-reveal>
            <div>
              <h2>Ready to take your business online?</h2>
              <p>Call or WhatsApp us today for a free consultation.</p>
            </div>
            <div className="d2-cta-actions">
              <a href={`tel:${site.phone.tel}`} className="d2-btn d2-btn-white d2-btn-lg">
                <Icon name="phone" className="d2-ico" />
                {site.phone.display}
              </a>
              <a href={site.whatsapp} className="d2-btn d2-btn-wa d2-btn-lg" target="_blank" rel="noopener noreferrer">
                <Icon name="whatsapp" className="d2-ico" />
                WhatsApp
              </a>
            </div>
          </div>
        </section>

        {/* Contact ------------------------------------------------------- */}
        <section className="d2-section" id="contact">
          <div className="container d2-contact">
            <div data-reveal>
              <p className="d2-kicker">Contact us</p>
              <h2>Get a free quote</h2>
              <p className="d2-contact-lede">
                Tell us what you want to build. We will reply with questions and a rough plan, and there is no cost to
                talk.
              </p>
              <ul className="d2-contact-list">
                <li>
                  <span className="d2-contact-ico"><Icon name="phone" /></span>
                  <span>
                    <small>Call us</small>
                    <a href={`tel:${site.phone.tel}`}>{site.phone.display}</a>
                  </span>
                </li>
                <li>
                  <span className="d2-contact-ico wa"><Icon name="whatsapp" /></span>
                  <span>
                    <small>WhatsApp</small>
                    <a href={site.whatsapp} target="_blank" rel="noopener noreferrer">{site.phone.display}</a>
                  </span>
                </li>
                <li>
                  <span className="d2-contact-ico"><Icon name="mail" /></span>
                  <span>
                    <small>Email</small>
                    <a href={`mailto:${site.contactEmail}`}>{site.contactEmail}</a>
                  </span>
                </li>
                <li>
                  <span className="d2-contact-ico"><Icon name="pin" /></span>
                  <span>
                    <small>Location</small>
                    {site.location}
                  </span>
                </li>
              </ul>
            </div>
            <div className="d2-form-card" data-reveal>
              <ContactForm
                className="d2-form"
                emailButtonClass="d2-btn d2-btn-primary"
                whatsappButtonClass="d2-btn d2-btn-wa"
              />
            </div>
          </div>
        </section>
      </main>

      {/* Footer ---------------------------------------------------------- */}
      <footer className="d2-footer">
        <div className="container d2-footer-grid">
          <div>
            <p className="d2-footer-brand">Dultrix Technologies</p>
            <p>Websites, mobile apps and business software from {site.location}.</p>
            {site.socials.length > 0 && (
              <ul className="d2-socials">
                {site.socials.map((s) => (
                  <li key={s.href}>
                    <a href={s.href} target="_blank" rel="noopener noreferrer">{s.label}</a>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div>
            <h3>Services</h3>
            <ul>
              {services.slice(0, 5).map((s) => (
                <li key={s.title}><a href="#services">{s.title}</a></li>
              ))}
            </ul>
          </div>
          <div>
            <h3>Company</h3>
            <ul>
              <li><a href="#about">About us</a></li>
              <li><a href="#work">Our work</a></li>
              <li><a href="#process">How we work</a></li>
              <li><a href="#faq">FAQ</a></li>
              <li><a href="#contact">Contact</a></li>
            </ul>
          </div>
          <div>
            <h3>Contact</h3>
            <ul>
              <li><a href={`tel:${site.phone.tel}`}>{site.phone.display}</a></li>
              <li><a href={`mailto:${site.contactEmail}`}>{site.contactEmail}</a></li>
              <li>{site.location}</li>
            </ul>
          </div>
        </div>
        <div className="container d2-footer-bottom">
          <span>© {new Date().getFullYear()} {site.name}. All rights reserved.</span>
          <span>Designed & built in Sri Lanka</span>
        </div>
      </footer>

      <a className="d2-wa-float" href={site.whatsapp} target="_blank" rel="noopener noreferrer" aria-label="Chat with us on WhatsApp">
        <Icon name="whatsapp" />
      </a>
    </>
  );
}
