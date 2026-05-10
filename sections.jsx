// Section components for Helton's portfolio.
// Reads bilingual content from window.PORTFOLIO[lang].

const { useState, useEffect, useRef, useMemo } = React;

// ----- shared utilities -----------------------------------------------

function useInView(threshold = 0.15) {
  const ref = useRef(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    if (!ref.current || seen) return;
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            setSeen(true);
            io.disconnect();
          }
        });
      },
      { threshold, rootMargin: "0px 0px -10% 0px" }
    );
    io.observe(ref.current);
    return () => io.disconnect();
  }, [threshold, seen]);
  return [ref, seen];
}

function Reveal({ children, delay = 0, as: As = "div", className = "", ...rest }) {
  const [ref, seen] = useInView(0.1);
  return (
    <As
      ref={ref}
      className={`reveal ${seen ? "in" : ""} ${className}`}
      style={{ transitionDelay: `${delay}ms` }}
      {...rest}
    >
      {children}
    </As>
  );
}

function SectionHead({ kicker, title, align = "left" }) {
  return (
    <header className={`section-head ${align === "center" ? "center" : ""}`}>
      <Reveal as="span" className="kicker">{kicker}</Reveal>
      <Reveal as="h2" className="section-title" delay={80}>{title}</Reveal>
    </header>
  );
}

// ----- About ----------------------------------------------------------

function About({ data, photo }) {
  return (
    <section
      id="about"
      className="section about"
      data-screen-label="02 About"
    >
      <div className="container">
        <SectionHead kicker={data.kicker} title={data.title} />
        <div className="about-grid">
          <Reveal className="about-portrait">
            <div className="portrait-frame">
              <img src={photo} alt="Helton" loading="lazy" />
              <span className="portrait-tag">
                <span className="dot live" /> em plantão
              </span>
            </div>
            <dl className="facts">
              {data.facts.map(([k, v]) => (
                <div key={k} className="fact">
                  <dt>{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
          </Reveal>
          <Reveal className="about-copy" delay={120}>
            <p className="lede">{data.lede}</p>
            {data.paragraphs.map((p, i) => (
              <p key={i} className="body">{p}</p>
            ))}
            <div className="signature">— Helton</div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

// ----- Education ------------------------------------------------------

function Education({ data }) {
  return (
    <section id="education" className="section education" data-screen-label="03 Education">
      <div className="container">
        <SectionHead kicker={data.kicker} title={data.title} />
        <ol className="timeline">
          {data.items.map((it, i) => (
            <Reveal as="li" className="tl-item" key={i} delay={i * 60}>
              <div className="tl-marker">
                <span className="tl-dot" />
                <span className="tl-line" />
              </div>
              <div className="tl-card">
                <div className="tl-period">{it.period}</div>
                <h3 className="tl-title">{it.title}</h3>
                <div className="tl-place">{it.place}</div>
                <p className="tl-detail">{it.detail}</p>
                {it.tags && (
                  <div className="chips">
                    {it.tags.map((t, j) => (
                      <span className="chip" key={j}>{t}</span>
                    ))}
                  </div>
                )}
              </div>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}

// ----- Experience -----------------------------------------------------

function Experience({ data }) {
  return (
    <section id="experience" className="section experience" data-screen-label="04 Experience">
      <div className="container">
        <SectionHead kicker={data.kicker} title={data.title} />
        <div className="exp-grid">
          {data.items.map((e, i) => (
            <Reveal as="article" className="exp-card" key={i} delay={i * 80}>
              <div className="exp-card-top">
                <span className="exp-period">{e.period}</span>
                <span className="exp-hours">{e.hours}</span>
              </div>
              <h3 className="exp-place">{e.place}</h3>
              <div className="exp-role">{e.role}</div>
              <ul className="exp-bullets">
                {e.bullets.map((b, j) => (
                  <li key={j}>{b}</li>
                ))}
              </ul>
              <div className="exp-corner" aria-hidden="true">
                <svg viewBox="0 0 24 24" width="18" height="18"><path fill="none" stroke="currentColor" strokeWidth="1.6" d="M7 17 17 7M9 7h8v8" /></svg>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

// ----- Skills ---------------------------------------------------------

function Skills({ data }) {
  return (
    <section id="skills" className="section skills" data-screen-label="05 Skills">
      <div className="container">
        <SectionHead kicker={data.kicker} title={data.title} />
        <div className="skills-grid">
          <div className="skills-hard">
            <Reveal as="h3" className="skills-sublabel">{data.hard.label}</Reveal>
            <div className="hard-grid">
              {data.hard.groups.map((g, i) => (
                <Reveal className="hard-group" key={i} delay={i * 60}>
                  <div className="hard-group-name">
                    <span className="hash">{String(i + 1).padStart(2, "0")}</span>
                    {g.name}
                  </div>
                  <ul className="hard-items">
                    {g.items.map((it, j) => (
                      <li key={j}>{it}</li>
                    ))}
                  </ul>
                </Reveal>
              ))}
            </div>
          </div>
          <div className="skills-soft">
            <Reveal as="h3" className="skills-sublabel">{data.soft.label}</Reveal>
            <ul className="soft-list">
              {data.soft.items.map((s, i) => (
                <Reveal as="li" className="soft-item" key={i} delay={i * 50}>
                  <div className="soft-row">
                    <span className="soft-name">{s.name}</span>
                    <span className="soft-pct">{s.level}</span>
                  </div>
                  <div className="soft-bar">
                    <span style={{ width: `${s.level}%` }} />
                  </div>
                </Reveal>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

// ----- Courses --------------------------------------------------------

function Courses({ data }) {
  return (
    <section id="courses" className="section courses" data-screen-label="06 Courses">
      <div className="container">
        <SectionHead kicker={data.kicker} title={data.title} />
        <ul className="courses-list">
          {data.items.map((c, i) => (
            <Reveal as="li" className="course-row" key={i} delay={i * 40}>
              <span className="course-num">{String(i + 1).padStart(2, "0")}</span>
              <span className="course-name">{c.name}</span>
              <span className="course-org">{c.org}</span>
              <span className="course-meta">
                <span className="course-year">{c.year}</span>
                <span className="course-hours">{c.hours}</span>
              </span>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}

// ----- Volunteer ------------------------------------------------------

function Volunteer({ data }) {
  return (
    <section id="volunteer" className="section volunteer" data-screen-label="07 Volunteer">
      <div className="container">
        <SectionHead kicker={data.kicker} title={data.title} />
        <div className="vol-grid">
          {data.items.map((v, i) => (
            <Reveal as="article" className="vol-card" key={i} delay={i * 70}>
              <div className="vol-period">{v.period}</div>
              <h3 className="vol-name">{v.name}</h3>
              <div className="vol-role">{v.role}</div>
              <p className="vol-detail">{v.detail}</p>
              <div className="vol-glyph" aria-hidden="true">
                <svg viewBox="0 0 32 32" width="40" height="40">
                  <path
                    d="M16 27s-9-5.4-9-12.5C7 10 10 7 13.5 7c1.7 0 3.3.7 4.5 2 1.2-1.3 2.8-2 4.5-2C26 7 29 10 29 14.5 29 21.6 16 27 16 27z"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.4"
                  />
                </svg>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

// ----- Research -------------------------------------------------------

function Research({ data }) {
  return (
    <section id="research" className="section research" data-screen-label="08 Research">
      <div className="container">
        <SectionHead kicker={data.kicker} title={data.title} />
        <div className="research-grid">
          <Reveal className="tcc-card">
            <div className="tcc-label">{data.tcc.label}</div>
            <h3 className="tcc-title">{data.tcc.title}</h3>
            <div className="tcc-meta">
              <div>
                <span className="tcc-key">Método</span>
                <span className="tcc-val">{data.tcc.method}</span>
              </div>
              <div>
                <span className="tcc-key">Orientação</span>
                <span className="tcc-val">{data.tcc.advisor}</span>
              </div>
              <div>
                <span className="tcc-key">Status</span>
                <span className="tcc-val">{data.tcc.status}</span>
              </div>
            </div>
          </Reveal>
          <ul className="pubs-list">
            {data.pubs.map((p, i) => (
              <Reveal as="li" className="pub" key={i} delay={i * 60}>
                <span className="pub-type">{p.type}</span>
                <div className="pub-body">
                  <h4 className="pub-title">{p.title}</h4>
                  <div className="pub-venue">{p.venue} · {p.year}</div>
                </div>
              </Reveal>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

// ----- Languages ------------------------------------------------------

function Languages({ data }) {
  return (
    <section id="languages" className="section languages" data-screen-label="09 Languages">
      <div className="container">
        <SectionHead kicker={data.kicker} title={data.title} />
        <div className="lang-grid">
          {data.items.map((l, i) => {
            const r = 54;
            const c = 2 * Math.PI * r;
            const offset = c * (1 - l.pct / 100);
            return (
              <Reveal as="article" className="lang-card" key={i} delay={i * 100}>
                <div className="lang-arc">
                  <svg viewBox="0 0 140 140" width="140" height="140">
                    <circle cx="70" cy="70" r={r} fill="none" stroke="currentColor" strokeOpacity="0.15" strokeWidth="6" />
                    <circle
                      cx="70" cy="70" r={r}
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="6"
                      strokeLinecap="round"
                      strokeDasharray={c}
                      strokeDashoffset={offset}
                      transform="rotate(-90 70 70)"
                      style={{ transition: "stroke-dashoffset 1.4s cubic-bezier(.2,.8,.2,1)" }}
                    />
                    <text x="70" y="76" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="22" fill="currentColor">{l.code}</text>
                  </svg>
                </div>
                <div className="lang-name">{l.name}</div>
                <div className="lang-level">{l.level}</div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}

// ----- Contact --------------------------------------------------------

function Contact({ data }) {
  return (
    <section id="contact" className="section contact" data-screen-label="10 Contact">
      <div className="container">
        <SectionHead kicker={data.kicker} title={data.title} align="center" />
        <Reveal className="contact-lede">{data.lede}</Reveal>
        <Reveal className="contact-cta-wrap" delay={120}>
          <a className="contact-email" href={`mailto:${data.email}`}>
            <span className="ce-label">{data.cta}</span>
            <span className="ce-value">{data.email}</span>
            <span className="ce-arrow">
              <svg viewBox="0 0 24 24" width="22" height="22"><path fill="none" stroke="currentColor" strokeWidth="1.6" d="M5 12h14M13 6l6 6-6 6" /></svg>
            </span>
          </a>
        </Reveal>
        <Reveal className="contact-aux" delay={200}>
          <div className="ca-phone">{data.phone}</div>
          <ul className="ca-links">
            {data.links.map((l, i) => (
              <li key={i}>
                <a href={l.href}>
                  <span className="ca-label">{l.label}</span>
                  <span className="ca-value">{l.value}</span>
                </a>
              </li>
            ))}
          </ul>
        </Reveal>
        <footer className="footer">{data.footer}</footer>
      </div>
    </section>
  );
}

// expose
Object.assign(window, {
  About, Education, Experience, Skills, Courses,
  Volunteer, Research, Languages, Contact, Reveal, useInView,
});
