import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import {
  Github,
  Linkedin,
  Mail,
  ExternalLink,
  Menu,
  X,
  Download,
  Globe,
  Twitter,
  FileText,
} from "lucide-react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import HeroIdentity from "@/components/ui/hero-identity";
import TextEffect from "@/components/ui/text-effect";
import BlackHole from "@/components/ui/black-hole";
import Starfield from "@/components/ui/starfield";
import Spacewalk from "@/components/ui/spacewalk";
import ProjectsGrid from "@/components/ui/projects-grid";
import SwitchButton from "@/components/ui/switch-button";
import { BackgroundMusicButton } from "@/components/ui/background-music";
import GitHubContributions from "@/components/ui/github-contributions";
import { GAMES, type Game } from "@/data/games";
import photo from "@/assets/pranav.jpg.asset.json";
import resume from "@/assets/resume.pdf.asset.json";

/** Swap this to change the hero portrait. */
const PROFILE_PHOTO: string = "/pranav1.jpeg";
const RESUME_URL: string = "/Pranav-Chaudhari-Resume.pdf";
const TWITTER_URL = "https://x.com/diplomat175";
const RESUME_VIEW_URL =
  "https://drive.google.com/file/d/10dMiUQ0SA0itBG18SsSBw1Lem_PmAuoX/view?usp=sharing";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Pranav Chaudhari — AI/ML Developer & Backend Engineer" },
      {
        name: "description",
        content:
          "Portfolio of Pranav Chaudhari, B.Tech AI & ML student at Parul University — Python, FastAPI, machine learning and backend engineering projects.",
      },
      { property: "og:title", content: "Pranav Chaudhari — AI/ML Developer & Backend Engineer" },
      {
        property: "og:description",
        content:
          "AI/ML intern at Crelon. Building intelligent browser analytics, RAG systems and end-to-end ML platforms with Python and FastAPI.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Portfolio,
});

const NAV = [
  ["Experience", "experience"],
  ["Skills", "skills"],
  ["Projects", "projects"],
  ["Education & Certifications", "education-certifications"],
  ["Contact", "contact"],
] as const;

const SKILL_CATEGORIES = [
  {
    label: "LANGUAGES",
    technologies: [
      {
        name: "Python",
        icon: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/python/python-original.svg",
      },
      {
        name: "Java",
        icon: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/java/java-original.svg",
      },
      {
        name: "C++",
        icon: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/cplusplus/cplusplus-original.svg",
      },
    ],
  },
  {
    label: "WEB & FRAMEWORKS",
    technologies: [
      {
        name: "HTML5",
        icon: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/html5/html5-original.svg",
      },
      {
        name: "CSS3",
        icon: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/css3/css3-original.svg",
      },
      {
        name: "FastAPI",
        icon: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/fastapi/fastapi-original.svg",
      },
      {
        name: "Flask",
        icon: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/flask/flask-original.svg",
      },
      {
        name: "Django",
        icon: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/django/django-plain.svg",
      },
      {
        name: "Streamlit",
        icon: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/streamlit/streamlit-original.svg",
      },
    ],
  },
  {
    label: "DATA SCIENCE & ML",
    technologies: [
      {
        name: "NumPy",
        icon: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/numpy/numpy-original.svg",
      },
      {
        name: "Pandas",
        icon: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/pandas/pandas-original-wordmark.svg",
      },
      {
        name: "Matplotlib",
        icon: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/matplotlib/matplotlib-original.svg",
      },
      {
        name: "Seaborn",
        icon: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/seaborn/seaborn-original.svg",
      },
      {
        name: "Scikit-learn",
        icon: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/scikitlearn/scikitlearn-original.svg",
      },
      { name: "NLP", icon: "nlp" },
    ],
  },
  {
    label: "DATABASE",
    technologies: [
      {
        name: "PostgreSQL",
        icon: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/postgresql/postgresql-original.svg",
      },
    ],
  },
];

const CERTS = [
  {
    title: "Python",
    issuer: "IBM",
    url: "https://courses.etrain.skillsnetwork.site/certificates/87a743830f254c7694d24926a08941d3",
  },
  {
    title: "Data Analysis with Python",
    issuer: "IBM",
    url: "https://www.credly.com/badges/48329df3-54b2-4abc-922c-a2a773df0274/public_url",
  },
  {
    title: "Cloud Foundations",
    issuer: "AWS",
    url: "https://www.credly.com/badges/e8e6c2e6-c97c-4e51-b218-1cf6b5613435/public_url",
  },
  {
    title: "Data Foundations",
    issuer: "AWS",
    url: "https://www.credly.com/badges/218af130-8a37-4d45-81d4-1b9dd5b20ace/public_url",
  },
];

function useDarkTheme() {
  const [dark, setDark] = useState(true);
  useEffect(() => {
    const root = document.documentElement;
    const read = () => {
      const isDark = root.classList.contains("dark");
      setDark(isDark);
      try {
        localStorage.setItem("theme", isDark ? "dark" : "light");
      } catch {
        // Storage can be unavailable (private mode); the class still applies.
      }
    };
    read();
    const observer = new MutationObserver(read);
    observer.observe(root, { attributes: true, attributeFilter: ["class"] });
    return () => observer.disconnect();
  }, []);
  return dark;
}

function SectionTitle({
  title,
  subtitle,
  compact = false,
}: {
  title: string;
  subtitle?: string;
  compact?: boolean;
}) {
  return (
    <div className={`section-heading-band ${compact ? "mb-4 py-2" : "mb-6 py-4"}`}>
      <div className="flex items-center gap-4">
        <h2 className="section-title">{title}</h2>
      </div>
      {subtitle && <p className={`body-copy ${compact ? "mt-1" : "mt-2"}`}>{subtitle}</p>}
    </div>
  );
}

function TechBadge({ tech }: { tech: { name: string; icon: string } }) {
  const reducedMotion = useReducedMotion();
  const inViewProps = reducedMotion
    ? {}
    : {
        whileInView: { opacity: 1, y: 0 },
        initial: { opacity: 0, y: 6 },
      };

  return (
    <motion.div
      key={tech.name}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      {...inViewProps}
      className="ui-text flex items-center gap-2 rounded-[7px] border border-zinc-800 bg-[#0a0a0a] px-[14px] py-1.5 text-zinc-400 transition-all duration-200 ease-out hover:bg-[#171717] hover:border-zinc-600 hover:text-zinc-200"
      style={{ height: "41px" }}
    >
      {tech.icon === "nlp" ? (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="size-[17px] text-zinc-400 hover:text-zinc-200"
          aria-hidden="true"
        >
          <path d="M12 2a3 3 0 0 1 3 3v3a3 3 0 0 1-3 3H9a3 3 0 0 1-3-3V5a3 3 0 0 1 3-3h3z" />
          <ellipse cx="12" cy="12" rx="2" ry="2" />
        </svg>
      ) : (
        <img
          src={tech.icon}
          alt=""
          loading="lazy"
          className="size-[17px] object-contain text-zinc-400 invert grayscale opacity-70 hover:text-zinc-200 hover:opacity-100"
          onError={(e) => {
            e.currentTarget.style.display = "none";
          }}
        />
      )}
      <span className="leading-none">{tech.name}</span>
    </motion.div>
  );
}

function TechnicalSkills() {
  const reducedMotion = useReducedMotion();

  return (
    <section className="py-20">
      {/* Section Header */}
      <SectionTitle
        title="Technical Skills"
        subtitle="A collection of technologies and tools I've worked with throughout my journey as a developer."
      />

      {/* Category Groups */}
      <div className="grid grid-cols-1 gap-[28px]">
        {SKILL_CATEGORIES.map((category) => (
          <div key={category.label}>
            <h3 className="category-label mb-4 text-muted-foreground">{category.label}</h3>
            <div className="flex flex-wrap gap-2.5">
              {category.technologies.map((tech) => (
                <TechBadge key={tech.name} tech={tech} />
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function ExperienceAccordion() {
  const [open, setOpen] = useState(false);
  const reducedMotion = useReducedMotion();
  const bullets = [
    "Contributed to AI application development and backend engineering initiatives focused on building practical, data-driven solutions.",
    "Worked on product testing and quality analysis to identify functional issues and improve overall software reliability.",
    "Analyzed and processed real-world data to support intelligent analytics, automation, and AI-driven workflows.",
    "Explored and applied modern AI/LLM concepts to develop and improve intelligent software solutions.",
    "Contributed to automation and structured research workflows involving business and CRM-related data.",
    "Collaborated across multiple technical initiatives, gaining hands-on experience in AI engineering, backend development, data analytics, and product improvement.",
  ];
  return (
    <div className="w-full rounded-xl border border-border/60 bg-card/70">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="flex w-full items-center gap-4 rounded-xl p-4 text-left transition-colors hover:bg-muted/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:p-6"
        aria-expanded={open}
        aria-controls="crelon-experience-details"
      >
        <div className="flex size-12 shrink-0 items-center justify-center rounded-lg border border-border/60 bg-background/60 text-xl font-semibold text-foreground sm:size-[60px]">
          C
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="text-[22px] font-bold leading-tight text-foreground">Crelon</h3>
          <p className="mt-1 text-[17px] font-medium leading-snug text-foreground/90">
            AI/ML Intern
          </p>
          <p className="mt-1 text-sm font-normal leading-relaxed text-muted-foreground">
            Vadodara · Remote
          </p>
          <p className="mt-1 text-sm font-medium leading-relaxed text-muted-foreground sm:hidden">
            Jul 2026 – Sep 2026
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-3">
          <span className="hidden text-sm font-medium text-muted-foreground sm:block">
            Jul 2026 – Sep 2026
          </span>
          <svg
            className={`size-4 text-muted-foreground transition-transform duration-300 motion-reduce:transition-none ${open ? "rotate-180" : ""}`}
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <polyline points="6 9 12 15 18 9" />
          </svg>
        </div>
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id="crelon-experience-details"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={reducedMotion ? { duration: 0 } : { duration: 0.28, ease: "easeOut" }}
            className="overflow-hidden"
          >
            <div className="px-4 pb-4 sm:pb-6 sm:pl-[100px] sm:pr-6">
              <ul className="body-copy space-y-3" style={{ lineHeight: 1.65 }}>
                {bullets.map((bullet, i) => (
                  <li key={i} className="flex gap-2">
                    <span aria-hidden="true" className="shrink-0 text-muted-foreground">
                      •
                    </span>
                    <span>{bullet}</span>
                  </li>
                ))}
              </ul>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function ProjectsSection() {
  return <ProjectsGrid />;
}

function SkillMarquee({
  groups = [],
  gap = 24,
  className = "",
  children,
}: {
  groups?: { group: string; items?: string[] }[];
  gap?: number;
  className?: string;
  children?: React.ReactNode;
}) {
  return (
    <div className={`hide-scrollbar overflow-x-auto ${className}`}>
      <div className="flex gap-6 pb-4" style={{ gap: `${gap}px`, width: "max-content" }}>
        {groups.map((g) => (
          <div
            key={g.group}
            className="flex-shrink-0 rounded-xl border border-border bg-card p-5 min-w-[280px] max-w-[380px]"
          >
            <h3 className="text-xs uppercase tracking-widest text-accent mb-3">{g.group}</h3>
            <ul className="flex flex-wrap gap-2">
              {g.items?.map((item) => (
                <li
                  key={item}
                  className="rounded-md border border-border bg-secondary px-3 py-1.5 text-xs text-foreground transition-colors hover:border-accent hover:text-accent whitespace-nowrap"
                >
                  {item}
                </li>
              ))}
            </ul>
          </div>
        ))}
        {children}
      </div>
    </div>
  );
}

function Container({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={`site-container ${className ?? ""}`}>{children}</div>;
}

function SectionDivider({ dark }: { dark: boolean }) {
  return (
    <div
      className="relative z-0 h-[2px] w-full shrink-0 pointer-events-none"
      style={{
        backgroundImage: `radial-gradient(circle at 1px 1px, ${dark ? "rgba(255, 255, 255, 0.14)" : "rgba(0, 0, 0, 0.14)"} 0.7px, transparent 0.85px)`,
        backgroundSize: "8px 2px",
        backgroundRepeat: "repeat-x",
      }}
      aria-hidden="true"
    />
  );
}

function GameCover({ game, className = "" }: { game: Game; className?: string }) {
  const [imageFailed, setImageFailed] = useState(false);

  return (
    <div
      className={`group min-w-0 w-full rounded-md outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background ${className}`}
      tabIndex={0}
      title={game.title}
      aria-label={game.title}
    >
      <div className="relative aspect-[2/3] w-full overflow-hidden rounded-md border border-border bg-surface shadow-sm">
        {game.coverUrl && !imageFailed ? (
          <img
            src={game.coverUrl}
            alt={`${game.title} cover`}
            loading="lazy"
            width={100}
            height={150}
            className="size-full object-cover transition duration-300 group-hover:scale-[1.03]"
            onError={() => setImageFailed(true)}
          />
        ) : (
          <div
            className="flex size-full items-center justify-center bg-gradient-to-br from-surface via-card to-bg text-2xl text-accent/60"
            role="img"
            aria-label={`${game.title} cover placeholder`}
          >
            <span aria-hidden="true">✦</span>
          </div>
        )}
      </div>
      <p className="mt-1.5 line-clamp-2 text-[11px] leading-[14px] text-muted-foreground transition-colors group-hover:text-foreground group-focus:text-foreground">
        {game.title}
      </p>
    </div>
  );
}

function GamesSection() {
  const [showAll, setShowAll] = useState(false);

  useEffect(() => {
    if (!showAll) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setShowAll(false);
    };
    const lockBody = window.matchMedia("(min-width: 768px)").matches;
    const previousOverflow = document.body.style.overflow;
    if (lockBody) document.body.style.overflow = "hidden";
    window.addEventListener("keydown", closeOnEscape);
    return () => {
      if (lockBody) document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [showAll]);

  return (
    <section id="games" className="scroll-mt-16 py-4">
      <Container>
        <div className="games-panel rounded-xl border border-border/80 bg-card/30 p-4 sm:p-5">
          <SectionTitle compact title="Games" subtitle="Everything I’ve played" />
          <div className="hidden grid-cols-2 gap-x-3 gap-y-4 min-[768px]:grid min-[768px]:grid-cols-6 min-[900px]:grid-cols-8">
            {GAMES.slice(0, 8).map((game) => (
              <GameCover key={game.title} game={game} />
            ))}
          </div>
          {!showAll && (
            <div
              className="hide-scrollbar flex min-w-0 snap-x snap-mandatory gap-3 overflow-x-auto overscroll-x-contain pb-1 touch-pan-x min-[768px]:hidden"
              aria-label="Preview of games"
            >
              {GAMES.slice(0, 8).map((game) => (
                <GameCover key={game.title} game={game} className="!w-[90px] shrink-0 snap-start" />
              ))}
            </div>
          )}
          {showAll && (
            <div className="grid grid-cols-2 gap-3 min-[390px]:grid-cols-3 min-[768px]:hidden">
              {GAMES.map((game) => (
                <GameCover key={game.title} game={game} />
              ))}
            </div>
          )}
          <div className="mt-4 flex items-center justify-between gap-4 border-t border-dotted border-border pt-3">
            <p className="category-label text-muted-foreground">{GAMES.length} games · played</p>
            <button
              type="button"
              onClick={() => setShowAll((value) => !value)}
              aria-expanded={showAll}
              className="ui-text rounded-md border border-border px-3 py-1.5 text-muted-foreground transition-colors hover:border-accent hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              {showAll ? "Show less" : "View all"}
            </button>
          </div>
        </div>
      </Container>
      <AnimatePresence>
        {showAll && (
          <motion.div
            className="fixed inset-0 z-[60] hidden items-center justify-center bg-background/75 p-4 backdrop-blur-sm min-[768px]:flex sm:p-6"
            role="presentation"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) setShowAll(false);
            }}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="games-dialog-title"
              className="w-full max-w-[760px] overflow-hidden rounded-xl border border-border bg-card shadow-2xl"
              initial={{ opacity: 0, y: 16, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 16, scale: 0.98 }}
              transition={{ duration: 0.2 }}
            >
              <div className="flex items-center justify-between gap-4 border-b border-dotted border-border px-4 py-3 sm:px-5">
                <div>
                  <h3 id="games-dialog-title" className="card-title">
                    Games
                  </h3>
                  <p className="category-label mt-0.5 text-muted-foreground">
                    {GAMES.length} games · played
                  </p>
                </div>
                <button
                  type="button"
                  aria-label="Close games window"
                  onClick={() => setShowAll(false)}
                  className="rounded-md border border-border p-2 text-muted-foreground transition-colors hover:border-accent hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                  <X className="size-4" />
                </button>
              </div>
              <div className="hide-scrollbar max-h-[min(70vh,560px)] overflow-y-auto p-4 sm:p-5">
                <div className="grid grid-cols-2 gap-x-3 gap-y-4 min-[500px]:grid-cols-3 min-[640px]:grid-cols-4 min-[768px]:grid-cols-6 min-[900px]:grid-cols-8">
                  {GAMES.map((game) => (
                    <GameCover key={game.title} game={game} />
                  ))}
                </div>
              </div>
              <div className="flex justify-end border-t border-dotted border-border px-4 py-3 sm:px-5">
                <button
                  type="button"
                  onClick={() => setShowAll(false)}
                  className="ui-text rounded-md border border-border px-3 py-1.5 text-muted-foreground transition-colors hover:border-accent hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                  Show less
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

function Portfolio() {
  const [menuOpen, setMenuOpen] = useState(false);
  const dark = useDarkTheme();
  const photoRef = useRef<HTMLImageElement>(null);
  const shipAnchorRef = useRef<HTMLSpanElement>(null);

  return (
    <div data-spacewalk-root className="relative isolate min-h-screen text-foreground">
      <Spacewalk photoRef={photoRef} shipAnchorRef={shipAnchorRef} />
      {/* Decorative column edges, separate from the clipped particle layer. */}
      <div
        aria-hidden="true"
        className="site-column-edges site-column-frame pointer-events-none absolute inset-y-0 left-1/2 z-0 -translate-x-1/2"
        style={{
          backgroundImage: `radial-gradient(circle at 1px 1px, ${dark ? "rgba(255, 255, 255, 0.14)" : "rgba(0, 0, 0, 0.14)"} 0.7px, transparent 0.85px), radial-gradient(circle at 1px 1px, ${dark ? "rgba(255, 255, 255, 0.14)" : "rgba(0, 0, 0, 0.14)"} 0.7px, transparent 0.85px)`,
          backgroundSize: "2px 8px",
          backgroundPosition: "left top, right top",
          backgroundRepeat: "repeat-y",
        }}
      />
      {/* Space Background */}
      <div
        aria-hidden="true"
        className="site-column-frame pointer-events-none fixed inset-y-0 left-1/2 -z-10 -translate-x-1/2 overflow-hidden"
      >
        <Starfield count={250} color={dark ? "#ffffff" : "#0a0a0a"} zIndex={0} />
      </div>

      {/* Nav */}
      <header className="fixed inset-x-0 top-0 z-50 border-b border-border bg-bg/95 backdrop-blur-xl">
        <Container>
          <div className="flex h-12 items-center justify-between gap-4">
            <nav className="hidden flex-1 items-center justify-center gap-6 lg:flex">
              {NAV.map(([label, id]) => (
                <a
                  key={id}
                  href={`#${id}`}
                  className="ui-text text-muted-foreground transition-colors hover:text-accent"
                >
                  {label}
                </a>
              ))}
            </nav>
            <div className="flex shrink-0 items-center gap-2">
              <SwitchButton showLabel={false} size="sm" />
              <BackgroundMusicButton />
              <button
                aria-label="Toggle menu"
                onClick={() => setMenuOpen((v) => !v)}
                className="rounded-md border border-border p-2 text-muted-foreground lg:hidden"
              >
                {menuOpen ? <X className="size-4" /> : <Menu className="size-4" />}
              </button>
            </div>
          </div>
        </Container>
        {menuOpen && (
          <nav className="grid gap-1 border-t border-border bg-bg/95 py-4 backdrop-blur-xl lg:hidden">
            <Container>
              {NAV.map(([label, id]) => (
                <a
                  key={id}
                  href={`#${id}`}
                  onClick={() => setMenuOpen(false)}
                  className="ui-text rounded-md px-2 py-2 text-muted-foreground hover:bg-surface hover:text-accent"
                >
                  {label}
                </a>
              ))}
            </Container>
          </nav>
        )}
      </header>

      {/* Hero */}
      <section id="top" className="relative pt-[59px] pb-6">
        <Container>
          <BlackHole />
          <div className="w-full">
            <HeroIdentity photo={PROFILE_PHOTO} ref={photoRef} shipAnchorRef={shipAnchorRef} />

            <div className="mt-5 flex w-full flex-col gap-4">
              <p
                style={{ fontFamily: '"DM Sans", ui-sans-serif, system-ui, sans-serif' }}
                className="min-h-8 text-xl sm:text-2xl font-medium text-accent leading-8"
              >
                <TextEffect
                  words={["AI/ML Developer", "Backend Engineer"]}
                  interval={3}
                  loop={true}
                  autoPlay={true}
                  pauseOnHover={false}
                />
              </p>
              <div className="body-copy space-y-3">
                <p>
                  I build intelligent applications and scalable backend systems using Python,
                  FastAPI, and PostgreSQL. I&apos;m particularly interested in LLMs, RAG, AI agents,
                  and turning ideas into practical software solutions.
                </p>
                <p>
                  I believe in learning by building, experimenting with new technologies, and
                  creating projects that solve real-world problems.
                </p>
              </div>
              <div className="w-full">
                <p className="text-sm text-muted-foreground">
                  Here are my <span className="font-semibold text-foreground">socials</span>
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {[
                    {
                      label: "GitHub",
                      href: "https://github.com/PranavChaudhari009",
                      icon: Github,
                      external: true,
                    },
                    {
                      label: "LinkedIn",
                      href: "https://linkedin.com/in/pranavchaudhari009",
                      icon: Linkedin,
                      external: true,
                    },
                    {
                      label: "Twitter",
                      href: TWITTER_URL ?? undefined,
                      icon: Twitter,
                      external: true,
                    },
                    {
                      label: "Gmail",
                      href: "mailto:chaudharipranav175@gmail.com",
                      icon: Mail,
                      external: false,
                    },
                    {
                      label: "Résumé",
                      href: RESUME_VIEW_URL,
                      icon: FileText,
                      external: true,
                    },
                  ].map(({ label, href, icon: Icon, external }) => (
                    <a
                      key={label}
                      href={href}
                      target={external && href ? "_blank" : undefined}
                      rel={external && href ? "noopener noreferrer" : undefined}
                      aria-label={href ? label : `${label} URL not configured`}
                      aria-disabled={!href}
                      onClick={(event) => {
                        if (!href) event.preventDefault();
                      }}
                      className={`inline-flex h-9 items-center gap-2 rounded-[6px] border border-zinc-800 bg-[#0a0a0a] px-3 text-sm font-medium text-zinc-400 transition-colors hover:border-zinc-600 hover:bg-[#171717] hover:text-zinc-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${!href ? "cursor-not-allowed opacity-50" : ""}`}
                    >
                      <Icon className="size-4" aria-hidden="true" />
                      {label}
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </Container>
      </section>

      <SectionDivider dark={dark} />

      <main>
        {/* Experience */}
        <section id="experience" className="scroll-mt-16 py-6">
          <Container>
            <SectionTitle title="Experience" />
            <ExperienceAccordion />
          </Container>
        </section>

        <SectionDivider dark={dark} />

        {/* Projects */}
        <section id="projects" className="scroll-mt-16 py-6">
          <Container>
            <ProjectsSection />
          </Container>
        </section>

        <SectionDivider dark={dark} />

        {/* Skills */}
        <section id="skills" className="scroll-mt-16 py-6">
          <Container>
            <TechnicalSkills />
          </Container>
        </section>

        <SectionDivider dark={dark} />

        {/* GitHub Contributions */}
        <section id="github-contributions" className="scroll-mt-16 py-6">
          <Container>
            <GitHubContributions username="PranavChaudhari009" />
          </Container>
        </section>

        <SectionDivider dark={dark} />

        {/* Education & Certifications */}
        <section id="education-certifications" className="scroll-mt-16 py-6">
          <Container>
            <SectionTitle title="Education & Certifications" />
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <article
                aria-label="Education"
                className="min-w-0 rounded-xl border border-border p-1"
              >
                <div className="h-full rounded-lg border border-border/50 bg-card p-5 sm:p-6">
                  <h3 className="card-title">Parul University</h3>
                  <p className="mt-2 text-sm text-muted-foreground">2024 – 2028</p>
                  <div className="my-5">
                    <SectionDivider dark={dark} />
                  </div>
                  <h4 className="category-label mb-4 text-muted-foreground">Relevant Coursework</h4>
                  <ul className="flex flex-wrap gap-2">
                    {[
                      "Data Structures and Algorithms",
                      "Operating Systems",
                      "Computer Networks",
                      "Database Management Systems",
                      "Machine Learning",
                      "Software Engineering",
                    ].map((subject) => (
                      <li
                        key={subject}
                        className="max-w-full rounded-md border border-border px-3 py-1.5 text-sm leading-relaxed text-muted-foreground"
                      >
                        {subject}
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
              <article
                aria-labelledby="certifications-heading"
                className="min-w-0 rounded-xl border border-border p-1"
              >
                <div className="h-full rounded-lg border border-border/50 bg-card p-5 sm:p-6">
                  <h3 id="certifications-heading" className="card-title">
                    Certifications
                  </h3>
                  <div className="mt-5">
                    <SectionDivider dark={dark} />
                  </div>
                  <ul>
                    {CERTS.map((cert, i) => (
                      <li key={cert.title}>
                        {i > 0 && <SectionDivider dark={dark} />}
                        <div className="py-4">
                          <h4 className="card-title">
                            {cert.title}{" "}
                            <span className="font-normal text-muted-foreground">
                              ({cert.issuer})
                            </span>
                          </h4>
                          <a
                            href={cert.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`Verify ${cert.title} certificate (opens in a new tab)`}
                            className="mt-1 inline-block rounded-sm text-sm text-muted-foreground underline decoration-dotted underline-offset-4 transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
                          >
                            Verify
                          </a>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            </div>
          </Container>
        </section>

        <SectionDivider dark={dark} />

        {/* Games */}
        <GamesSection />

        <SectionDivider dark={dark} />

        {/* Contact */}
        <section id="contact" className="scroll-mt-16 py-6">
          <Container>
            <SectionTitle title="Contact" />
            <div className="grid gap-4 text-sm">
              <a
                href="mailto:chaudharipranav175@gmail.com"
                className="flex items-center gap-3 rounded-xl border border-border bg-card p-4 transition-colors hover:border-accent hover:text-accent"
              >
                <Mail className="size-5 text-primary shrink-0" />
                <div className="min-w-0">
                  <p className="text-xs text-muted-foreground">Email</p>
                  <p className="font-medium truncate">chaudharipranav175@gmail.com</p>
                </div>
              </a>
              <a
                href="https://github.com/PranavChaudhari009"
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-3 rounded-xl border border-border bg-card p-4 transition-colors hover:border-accent hover:text-accent"
              >
                <Github className="size-5 text-primary shrink-0" />
                <div className="min-w-0">
                  <p className="text-xs text-muted-foreground">GitHub</p>
                  <p className="font-medium truncate">PranavChaudhari009</p>
                </div>
              </a>
              <a
                href="https://linkedin.com/in/pranavchaudhari009"
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-3 rounded-xl border border-border bg-card p-4 transition-colors hover:border-accent hover:text-accent"
              >
                <Linkedin className="size-5 text-primary shrink-0" />
                <div className="min-w-0">
                  <p className="text-xs text-muted-foreground">LinkedIn</p>
                  <p className="font-medium truncate">pranavchaudhari009</p>
                </div>
              </a>
            </div>
          </Container>
        </section>
      </main>

      <SectionDivider dark={dark} />
      <footer className="py-6">
        <Container>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <p className="text-xs text-muted-foreground">
              © {new Date().getFullYear()} Pranav Chaudhari
            </p>
            <a
              href={RESUME_URL}
              download="Pranav-Chaudhari-Resume.pdf"
              className="inline-flex items-center gap-2 rounded-md border border-accent px-4 py-2 text-xs text-accent transition-colors hover:bg-accent hover:text-bg"
            >
              <Download className="size-4" /> Download Resume (PDF)
            </a>
          </div>
        </Container>
      </footer>
    </div>
  );
}
