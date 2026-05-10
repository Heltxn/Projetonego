// Main app: Hero (with variants), Header, Cursor, Lang toggle, Tweaks panel.

const { useState, useEffect, useRef, useMemo, useCallback } = React;

// ----- Defaults stored in JSON marker (host can persist tweaks) -----

const TWEAK_DEFAULTS = /*EDITMODE-BEGIN*/{
  "palette": "forest",
  "displayFont": "instrument",
  "mode": "light",
  "density": "regular",
  "heroVariant": "retrato"
}/*EDITMODE-END*/;

const PALETTES = {
  forest: {
    name: "Forest",
    light: { bg: "#f4ede0", paper: "#ebe1cf", ink: "#0e1a14", muted: "#5b6660", accent: "#4a8a6a", warm: "#c97b5a", line: "#0e1a1422" },
    dark:  { bg: "#0e1a14", paper: "#16241d", ink: "#ece6d8", muted: "#9aa49d", accent: "#7fbf95", warm: "#e09a78", line: "#ece6d822" },
  },
  terracotta: {
    name: "Terracotta",
    light: { bg: "#f6ede2", paper: "#eddfca", ink: "#2a1810", muted: "#6e5946", accent: "#a85a3c", warm: "#d4a574", line: "#2a181022" },
    dark:  { bg: "#2a1810", paper: "#3a241a", ink: "#f6ede2", muted: "#b09c8a", accent: "#d4a574", warm: "#e7b58e", line: "#f6ede222" },
  },
  ocean: {
    name: "Ocean",
    light: { bg: "#eef2ec", paper: "#e2e9e3", ink: "#0d1f24", muted: "#566669", accent: "#2a6f7a", warm: "#c97b5a", line: "#0d1f2422" },
    dark:  { bg: "#0d1f24", paper: "#142c30", ink: "#eef2ec", muted: "#9bacaf", accent: "#7fc4cc", warm: "#e9a07e", line: "#eef2ec22" },
  },
  paper: {
    name: "Paper",
    light: { bg: "#faf6ee", paper: "#f1ebde", ink: "#1c1c1c", muted: "#6b6b6b", accent: "#1c1c1c", warm: "#b54a32", line: "#1c1c1c22" },
    dark:  { bg: "#141414", paper: "#1f1f1f", ink: "#faf6ee", muted: "#9c9c9c", accent: "#faf6ee", warm: "#e58469", line: "#faf6ee22" },
  },
};

const DISPLAY_FONTS = {
  instrument: { name: "Instrument Serif", stack: '"Instrument Serif", Georgia, serif', italic: true },
  newsreader: { name: "Newsreader", stack: '"Newsreader", Georgia, serif', italic: true },
  bricolage:  { name: "Bricolage", stack: '"Bricolage Grotesque", system-ui, sans-serif', italic: false },
  fraunces:   { name: "Fraunces", stack: '"Fraunces", Georgia, serif', italic: false },
};

// ----- Theme provider --------------------------------------------------

function applyTheme(tweaks) {
  const root = document.documentElement;
  const pal = PALETTES[tweaks.palette] || PALETTES.forest;
  const c = pal[tweaks.mode === "dark" ? "dark" : "light"];
  root.style.setProperty("--bg", c.bg);
  root.style.setProperty("--paper", c.paper);
  root.style.setProperty("--ink", c.ink);
  root.style.setProperty("--muted", c.muted);
  root.style.setProperty("--accent", c.accent);
  root.style.setProperty("--warm", c.warm);
  root.style.setProperty("--line", c.line);
  const f = DISPLAY_FONTS[tweaks.displayFont] || DISPLAY_FONTS.instrument;
  root.style.setProperty("--display-font", f.stack);
  root.style.setProperty("--display-italic", f.italic ? "italic" : "normal");
  root.dataset.mode = tweaks.mode;
  root.dataset.density = tweaks.density;
}

// ----- Custom cursor ---------------------------------------------------

function CustomCursor() {
  const dotRef = useRef(null);
  const ringRef = useRef(null);
  const labelRef = useRef(null);
  const state = useRef({ x: 0, y: 0, rx: 0, ry: 0 });

  useEffect(() => {
    if (matchMedia("(pointer: coarse)").matches) return;
    document.body.classList.add("has-custom-cursor");

    const onMove = (e) => {
      state.current.x = e.clientX;
      state.current.y = e.clientY;
      if (dotRef.current) {
        dotRef.current.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`;
      }
    };

    let raf;
    const tick = () => {
      const s = state.current;
      s.rx += (s.x - s.rx) * 0.18;
      s.ry += (s.y - s.ry) * 0.18;
      if (ringRef.current) {
        ringRef.current.style.transform = `translate(${s.rx}px, ${s.ry}px)`;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    const onOver = (e) => {
      const t = e.target.closest('[data-cursor], a, button, .exp-card, .vol-card, .tcc-card, .pub, .lang-card, .course-row, .contact-email');
      if (t) {
        ringRef.current?.classList.add("hover");
        const label = t.dataset.cursor;
        if (label && labelRef.current) {
          labelRef.current.textContent = label;
          ringRef.current?.classList.add("with-label");
        } else {
          ringRef.current?.classList.remove("with-label");
        }
      } else {
        ringRef.current?.classList.remove("hover", "with-label");
      }
    };
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseover", onOver);
    window.addEventListener("mousedown", () => ringRef.current?.classList.add("press"));
    window.addEventListener("mouseup",   () => ringRef.current?.classList.remove("press"));

    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseover", onOver);
      cancelAnimationFrame(raf);
      document.body.classList.remove("has-custom-cursor");
    };
  }, []);

  return (
    <React.Fragment>
      <div ref={dotRef}  className="cursor-dot"  aria-hidden="true" />
      <div ref={ringRef} className="cursor-ring" aria-hidden="true">
        <span ref={labelRef} className="cursor-label" />
      </div>
    </React.Fragment>
  );
}

// ----- Header / Nav ----------------------------------------------------

function Header({ lang, setLang, nav }) {
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState("hero");

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 30);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const ids = ["hero", "about", "education", "experience", "skills", "research", "contact"];
    const els = ids.map((id) => document.getElementById(id)).filter(Boolean);
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting && e.intersectionRatio > 0.4) {
            setActiveSection(e.target.id);
          }
        });
      },
      { threshold: [0.4] }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  const items = [
    ["about", nav.about],
    ["education", nav.education],
    ["experience", nav.experience],
    ["skills", nav.skills],
    ["research", nav.research],
    ["contact", nav.contact],
  ];

  return (
    <header className={`site-header ${scrolled ? "scrolled" : ""}`}>
      <div className="container header-inner">
        <a href="#hero" className="brand" data-cursor="início">
          <span className="brand-monogram">H</span>
          <span className="brand-name">Helton<span className="brand-dot">.</span></span>
        </a>
        <nav className="nav">
          {items.map(([id, label]) => (
            <a
              key={id}
              href={`#${id}`}
              className={`nav-link ${activeSection === id ? "active" : ""}`}
              data-cursor="ir"
            >
              {label}
            </a>
          ))}
        </nav>
        <div className="header-actions">
          <button
            className="lang-toggle"
            onClick={() => setLang(lang === "pt" ? "en" : "pt")}
            data-cursor="trocar idioma"
            aria-label="Toggle language"
          >
            <span className={lang === "pt" ? "on" : ""}>PT</span>
            <span className="lt-divider" />
            <span className={lang === "en" ? "on" : ""}>EN</span>
          </button>
        </div>
      </div>
    </header>
  );
}

// ----- Hero variants ---------------------------------------------------

function HeroRetrato({ data, photo }) {
  const photoRef = useRef(null);
  useEffect(() => {
    const onScroll = () => {
      if (!photoRef.current) return;
      const y = Math.min(window.scrollY, 600);
      photoRef.current.style.transform = `translate3d(0, ${y * 0.08}px, 0)`;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <section id="hero" className="hero hero-retrato" data-screen-label="01 Hero">
      <div className="hero-bgline" aria-hidden="true">
        <svg viewBox="0 0 1200 100" preserveAspectRatio="none">
          <path d="M0 60 Q 200 10 400 50 T 800 40 T 1200 70" fill="none" stroke="currentColor" strokeOpacity="0.18" strokeWidth="1" />
        </svg>
      </div>
      <div className="container hero-grid">
        <div className="hero-text">
          <div className="hero-eyebrow">
            <span className="ey-bullet" />
            {data.eyebrow}
          </div>
          <h1 className="hero-name">
            {data.name.map((line, i) => (
              <span key={i} className="hero-name-line" style={{ animationDelay: `${i * 120}ms` }}>
                {line}
              </span>
            ))}
          </h1>
          <div className="hero-role">
            <span className="hero-role-pill">{data.role}</span>
            <span className="hero-role-loc">{data.location}</span>
          </div>
          <p className="hero-tagline">{data.tagline}</p>
          <div className="hero-status">
            <span className="dot live" /> {data.status}
          </div>
          <div className="hero-meta">
            {data.meta.map(([k, v], i) => (
              <div className="hm" key={i}>
                <span className="hm-k">{k}</span>
                <span className="hm-v">{v}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="hero-portrait">
          <div className="hp-frame" ref={photoRef}>
            <div className="hp-tag-corner">
              <span className="mono">EST · ENF · 26</span>
            </div>
            <img src={photo} alt="Helton Vasconcelos" />
            <div className="hp-bar">
              <span>UFBA</span>
              <span>·</span>
              <span>BAHIA</span>
              <span>·</span>
              <span>2026</span>
            </div>
          </div>
          <div className="hp-stamp">
            <svg viewBox="0 0 120 120" width="120" height="120">
              <defs>
                <path id="cir" d="M60,60 m-46,0 a46,46 0 1,1 92,0 a46,46 0 1,1 -92,0" />
              </defs>
              <text fontFamily="JetBrains Mono, monospace" fontSize="9" letterSpacing="2" fill="currentColor">
                <textPath href="#cir">CARE · EVIDENCE · PRESENCE · CARE · EVIDENCE · PRESENCE · </textPath>
              </text>
              <circle cx="60" cy="60" r="8" fill="currentColor" />
            </svg>
          </div>
        </div>
      </div>
      <div className="hero-scroll" data-cursor="role">
        <span>{data.scroll}</span>
        <svg viewBox="0 0 24 24" width="14" height="14"><path fill="none" stroke="currentColor" strokeWidth="1.6" d="M12 5v14M6 13l6 6 6-6" /></svg>
      </div>
    </section>
  );
}

function HeroEditorial({ data, photo }) {
  return (
    <section id="hero" className="hero hero-editorial" data-screen-label="01 Hero">
      <div className="container">
        <div className="he-top">
          <span className="he-eyebrow">{data.eyebrow}</span>
          <span className="he-meta-line">
            {data.meta.map(([k, v], i) => (
              <span key={i} className="he-meta">
                <b>{k}</b> {v}
              </span>
            ))}
          </span>
        </div>
        <div className="he-stack">
          <h1 className="he-name">
            {data.name.join(" ")}
          </h1>
          <div className="he-portrait">
            <img src={photo} alt="Helton" />
          </div>
        </div>
        <div className="he-bottom">
          <p className="he-tagline">{data.tagline}</p>
          <div className="he-status">
            <span className="dot live" /> {data.status}
          </div>
        </div>
      </div>
    </section>
  );
}

function HeroCartao({ data, photo }) {
  return (
    <section id="hero" className="hero hero-cartao" data-screen-label="01 Hero">
      <div className="container hc-grid">
        <article className="hc-card">
          <div className="hc-photo">
            <img src={photo} alt="Helton" />
          </div>
          <div className="hc-meta">
            <div className="hc-row">
              <span className="hc-k">Nome</span>
              <span className="hc-v">{data.name.join(" ")}</span>
            </div>
            <div className="hc-row">
              <span className="hc-k">Função</span>
              <span className="hc-v">{data.role}</span>
            </div>
            <div className="hc-row">
              <span className="hc-k">Local</span>
              <span className="hc-v">{data.location}</span>
            </div>
            <div className="hc-row">
              <span className="hc-k">Status</span>
              <span className="hc-v"><span className="dot live" /> {data.status}</span>
            </div>
            {data.meta.map(([k, v], i) => (
              <div className="hc-row" key={i}>
                <span className="hc-k">{k}</span>
                <span className="hc-v">{v}</span>
              </div>
            ))}
          </div>
        </article>
        <div className="hc-text">
          <h1 className="hc-name">
            {data.name.map((l, i) => <span key={i}>{l}</span>)}
          </h1>
          <p className="hc-tagline">{data.tagline}</p>
        </div>
      </div>
    </section>
  );
}

function Hero({ variant, data, photo }) {
  if (variant === "editorial") return <HeroEditorial data={data} photo={photo} />;
  if (variant === "cartao")    return <HeroCartao    data={data} photo={photo} />;
  return <HeroRetrato data={data} photo={photo} />;
}

// ----- Tweaks panel ----------------------------------------------------

function PortfolioTweaks({ tweaks, setTweak }) {
  // Map palette ids to the swatch the user sees
  const paletteIdByHex = {
    "#4a8a6a": "forest",
    "#c97b5a": "terracotta",
    "#2a6f7a": "ocean",
    "#1c1c1c": "paper",
  };
  const paletteHexById = Object.fromEntries(
    Object.entries(paletteIdByHex).map(([h, id]) => [id, h])
  );
  return (
    <TweaksPanel title="Tweaks">
      <TweakSection label="Paleta" />
      <TweakColor
        label="Cor"
        value={paletteHexById[tweaks.palette] || "#4a8a6a"}
        options={["#4a8a6a", "#c97b5a", "#2a6f7a", "#1c1c1c"]}
        onChange={(v) => setTweak("palette", paletteIdByHex[v] || "forest")}
      />
      <TweakSection label="Aparência" />
      <TweakRadio
        label="Modo"
        value={tweaks.mode}
        options={["light", "dark"]}
        onChange={(v) => setTweak("mode", v)}
      />
      <TweakRadio
        label="Densidade"
        value={tweaks.density}
        options={["airy", "regular", "compact"]}
        onChange={(v) => setTweak("density", v)}
      />
      <TweakSection label="Tipografia" />
      <TweakSelect
        label="Fonte de display"
        value={tweaks.displayFont}
        options={Object.keys(DISPLAY_FONTS)}
        onChange={(v) => setTweak("displayFont", v)}
      />
      <TweakSection label="Hero" />
      <TweakRadio
        label="Variante"
        value={tweaks.heroVariant}
        options={["retrato", "editorial", "cartao"]}
        onChange={(v) => setTweak("heroVariant", v)}
      />
    </TweaksPanel>
  );
}

// ----- Root App --------------------------------------------------------

function App() {
  const [tweaks, setTweak] = useTweaks(TWEAK_DEFAULTS);
  const [lang, setLang] = useState("pt");
  const photo = "assets/helton.png";

  useEffect(() => { applyTheme(tweaks); }, [tweaks]);

  const t = window.PORTFOLIO[lang];

  // Smooth scroll for in-page anchors
  useEffect(() => {
    const onClick = (e) => {
      const a = e.target.closest('a[href^="#"]');
      if (!a) return;
      const id = a.getAttribute("href").slice(1);
      const el = document.getElementById(id);
      if (!el) return;
      e.preventDefault();
      const top = el.getBoundingClientRect().top + window.scrollY - 60;
      window.scrollTo({ top, behavior: "smooth" });
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  return (
    <React.Fragment>
      <CustomCursor />
      <Header lang={lang} setLang={setLang} nav={t.nav} />
      <main>
        <Hero variant={tweaks.heroVariant} data={t.hero} photo={photo} />
        <About data={t.about} photo={photo} />
        <Education data={t.education} />
        <Experience data={t.experience} />
        <Skills data={t.skills} />
        <Courses data={t.courses} />
        <Volunteer data={t.volunteer} />
        <Research data={t.research} />
        <Languages data={t.languages} />
        <Contact data={t.contact} />
      </main>
      <PortfolioTweaks tweaks={tweaks} setTweak={setTweak} />
    </React.Fragment>
  );
}

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(<App />);
