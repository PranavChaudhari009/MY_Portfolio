"use client";

import { useNavigate } from "@tanstack/react-router";
import { PROJECTS } from "@/data/projects";
import { motion, useReducedMotion } from "framer-motion";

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

      <div className="projects-grid">
        {PROJECTS.map((project) => (
          <ProjectCard
            key={project.slug}
            project={project}
            reducedMotion={reducedMotion}
            onViewProject={goToProject}
          />
        ))}
      </div>
    </section>
  );
}

function ProjectCard({
  project,
  reducedMotion,
  onViewProject,
}: {
  project: (typeof PROJECTS)[number];
  reducedMotion: boolean;
  onViewProject: (slug: string) => void;
}) {
  const inViewProps = reducedMotion
    ? {}
    : {
        whileInView: { opacity: 1, y: 0 },
        initial: { opacity: 0, y: 8 },
      };

  const href = `/projects/${project.slug}`;

  return (
    <motion.div
      key={project.slug}
      className="projects-card group relative overflow-hidden rounded-xl border border-border/60 bg-card/30 transition-colors hover:bg-card/50 focus-within:ring-2 focus-within:ring-accent focus-within:ring-offset-2 focus-within:ring-offset-background outline-none"
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      {...inViewProps}
    >
      {/* Preview + title link */}
      <a
        href={href}
        className="block h-full"
        onClick={(e) => {
          e.preventDefault();
          onViewProject(project.slug);
        }}
      >
        <div className="projects-preview aspect-video overflow-hidden rounded-lg border border-border/60 bg-black/40">
          <img
            src={project.image}
            alt={`${project.title} screenshot`}
            className="size-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
            loading="lazy"
            onError={(e) => {
              e.currentTarget.style.display = "none";
            }}
          />
        </div>

        <div className="mt-3 flex flex-col gap-2">
          <h3 className="card-title text-foreground">{project.title}</h3>
          <p className="body-copy text-sm leading-relaxed text-muted-foreground line-clamp-3">
            {project.problem}
          </p>
        </div>
      </a>

      {/* Bottom action row: tech icons + View Project */}
      <div className="mt-3 pt-3 border-t border-border/40 flex items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {project.tech.map((tech) => (
            <span
              key={tech.name}
              title={tech.name}
              aria-label={tech.name}
              className="flex items-center gap-1 px-2 py-0.5 rounded-md border border-border/50 bg-background/30 text-[11px] font-medium text-muted-foreground hover:text-foreground transition-colors"
            >
              {tech.icon ? (
                <img
                  src={tech.icon}
                  alt=""
                  className="size-3.5"
                  loading="lazy"
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                  }}
                />
              ) : null}
              {tech.name}
            </span>
          ))}
        </div>
        <a
          href={href}
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onViewProject(project.slug);
          }}
          className="inline-flex items-center gap-1 px-3 py-1 rounded-md border border-border bg-background/30 text-[11px] font-medium text-muted-foreground hover:bg-accent/10 hover:text-accent hover:border-accent transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          View Project <span className="text-[9px]">↗</span>
        </a>
      </div>
    </motion.div>
  );
}
