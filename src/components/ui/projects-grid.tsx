"use client";

import { useNavigate } from "@tanstack/react-router";
import { PROJECTS } from "@/data/projects";
import { motion, useReducedMotion } from "framer-motion";
import {
  Database,
  BarChart3,
  Table,
  Sparkles,
  Lock,
  Save,
  FileCode,
  Cpu,
  Brain,
  Globe,
  Layers,
  Shield,
  Rocket,
  Palette,
  Monitor,
  Smartphone,
  Wifi,
  Server,
  Code,
  GitBranch,
  Terminal,
  Layout,
} from "lucide-react";

// Map tech names to lucide symbol icons. Symbols only — no text inside the icon.
const TECH_ICONS: Record<string, React.ElementType> = {
  Python: FileCode,
  FastAPI: Server,
  PostgreSQL: Database,
  ChromaDB: Database,
  "Google Gemini AI": Sparkles,
  React: Code,
  TailwindCSS: Palette,
  Recharts: BarChart3,
  "Scikit-learn": Brain,
  Pandas: Table,
  NumPy: Layout,
  Streamlit: Terminal,
  Joblib: Save,
  SQLAlchemy: Database,
  JWT: Lock,
};

const STATUS_STYLE: Record<string, { label: string; bg: string; text: string }> = {
  Live: { label: "Live", bg: "bg-accent", text: "text-accent-foreground" },
  Building: { label: "Building", bg: "bg-muted", text: "text-muted-foreground" },
};

function TechIcon({ tech }: { tech: (typeof PROJECTS)[number]["tech"][number] }) {
  const Icon = TECH_ICONS[tech.name];
  if (!Icon) return null;
  return (
    <span
      title={tech.name}
      aria-label={tech.name}
      className="inline-flex items-center justify-center size-4 shrink-0 cursor-default"
    >
      <Icon className="size-3.5" />
    </span>
  );
}

export default function ProjectsGrid() {
  const reducedMotion = useReducedMotion() ?? false;
  const navigate = useNavigate();

  const goToProject = (slug: string) => {
    navigate({ to: `/projects/${slug}` });
    window.scrollTo(0, 0);
  };

  return (
    <section id="projects" className="scroll-mt-16 py-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h2 className="section-title">Projects</h2>
        <p className="body-copy mt-1">
          A selection of full-stack development, machine learning, and backend engineering projects.
        </p>
      </div>

      <div className="projects-list">
        {PROJECTS.map((project) => {
          const topTechs = project.tech.slice(0, 4);
          const href = `/projects/${project.slug}`;
          const status = project.status ? STATUS_STYLE[project.status] : null;

          return (
            <motion.a
              key={project.slug}
              href={href}
              className="projects-card block"
              onClick={(e) => {
                e.preventDefault();
                goToProject(project.slug);
              }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.5, ease: "easeOut" }}
              whileInView={reducedMotion ? {} : { opacity: 1, y: 0 }}
              initial={reducedMotion ? {} : { opacity: 0, y: 8 }}
            >
              <div className="projects-image-wrap relative">
                <img
                  src={project.image}
                  alt={`${project.title} screenshot`}
                  className="projects-image size-full object-cover object-center"
                  loading="lazy"
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                  }}
                />
                {/* Mobile: status badge over the image */}
                {status && (
                  <span
                    className={`absolute top-3 right-3 z-10 md:hidden px-2 py-0.5 rounded-md border border-white/60 text-[10px] font-medium ${status.bg} ${status.text} shadow-sm`}
                  >
                    {status.label}
                  </span>
                )}
              </div>

              <div className="projects-body">
                <div className="projects-header">
                  <h3 className="projects-title">{project.title}</h3>
                  {/* Desktop: status badge next to title */}
                  {status && (
                    <span
                      className={`hidden md:flex ml-2 px-2 py-0.5 rounded-md border border-white/60 text-[10px] font-medium ${status.bg} ${status.text} shadow-sm`}
                    >
                      {status.label}
                    </span>
                  )}
                </div>
                <p className="projects-description">{project.problem}</p>
                <div className="projects-tech">
                  {topTechs.map((tech) => (
                    <TechIcon key={tech.name} tech={tech} />
                  ))}
                </div>
              </div>
            </motion.a>
          );
        })}
      </div>
    </section>
  );
}
