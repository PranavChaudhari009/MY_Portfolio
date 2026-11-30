import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import type {} from "@tanstack/react-start";
import ProjectDetail from "@/components/ui/project-detail";

export const Route = createFileRoute("/projects/$slug")({
  component: ProjectDetail,
});
