"use client";

import { PROJECTS } from "@/data/projects";
import { Link, useParams } from "@tanstack/react-router";
import { Github, ExternalLink } from "lucide-react";

export default function ProjectDetail() {
  const { slug } = useParams({ from: "/projects/$slug" });

  const project = PROJECTS.find((p) => p.slug === slug);

  if (!project) {
    return (
      <section id="projects" className="scroll-mt-16 py-6">
        <Container>
          <NotFound />
        </Container>
      </section>
    );
  }

  return (
    <section id="projects" className="scroll-mt-16 py-6">
      <Container>
        {/* Compact header */}
        <div className="mb-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
          <div className="flex items-center gap-2">
            <Link
              to="/"
              hash="projects"
              hashScrollIntoView={{ block: "start" }}
              className="inline-flex items-center justify-center w-8 h-8 rounded-md border border-border bg-background hover:bg-surface hover:border-accent transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              aria-label="Back to projects"
            >
              <span className="text-[12px]">←</span>
            </Link>
            <div>
              <h1 className="section-title text-foreground">{project.title}</h1>
              <p className="mt-0.5 body-copy text-xs text-muted-foreground">
                Projects / {project.slug}
              </p>
            </div>
          </div>
        </div>

        {/* Project preview */}
        <div className="mb-6">
          <div className="aspect-video overflow-hidden rounded-xl border border-border bg-card">
            <img
              src={project.image}
              alt={`${project.title} screenshot`}
              className="size-full object-cover object-center"
              loading="eager"
              onError={(e) => {
                e.currentTarget.style.display = "none";
              }}
            />
          </div>
        </div>

        {/* Source and Live links */}
        <div className="mb-8 flex flex-wrap gap-3">
          {project.githubUrl && (
            <a
              href={project.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-md border border-border bg-background hover:bg-surface hover:border-accent text-foreground font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              <Github className="size-4" /> Source
            </a>
          )}
          {project.liveUrl && (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-md border border-border bg-background hover:bg-surface hover:border-accent text-foreground font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              <ExternalLink className="size-4" /> Live
            </a>
          )}
        </div>

        {/* Overview */}
        <div className="mb-8">
          <h2 className="card-title mb-3 text-foreground">Overview</h2>
          <p className="body-copy leading-relaxed">{project.problem}</p>
        </div>

        {/* Tech Stack */}
        <div className="mb-8">
          <h2 className="card-title mb-3 text-foreground">Tech Stack</h2>
          <div className="flex flex-wrap gap-2">
            {project.tech.map((tech) => (
              <span
                key={tech.name}
                title={tech.name}
                aria-label={tech.name}
                className="flex items-center gap-1 px-3 py-1 rounded-md border border-border bg-background/30 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
              >
                {tech.icon ? (
                  <img
                    src={tech.icon}
                    alt=""
                    className="size-4"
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
        </div>
      </Container>
    </section>
  );
}

function Container({ children }: { children: React.ReactNode }) {
  return <div className="site-container">{children}</div>;
}

function NotFound() {
  return (
    <Container>
      <div className="flex flex-col items-center justify-center min-h-[400px] text-center">
        <h1 className="section-title text-foreground">Project not found</h1>
        <p className="mt-2 body-copy text-muted-foreground">
          The project you&rsquo;re looking for doesn&rsquo;t exist.
        </p>
        <Link
          to="/"
          hash="projects"
          hashScrollIntoView={{ block: "start" }}
          className="mt-4 inline-flex items-center gap-2 text-xs text-muted-foreground hover:text-accent transition-colors focus-visible:outline-2 focus-visible:outline-offset-2"
        >
          ← Back to projects
        </Link>
      </div>
    </Container>
  );
}
