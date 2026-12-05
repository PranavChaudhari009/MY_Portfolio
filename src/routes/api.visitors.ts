import { createFileRoute } from "@tanstack/react-router";
import { GET } from "../../api/visitors";

// Included in Nitro's Vercel function output as well as the local Vite server.
export const Route = createFileRoute("/api/visitors")({
  server: {
    handlers: {
      GET: () => GET(),
    },
  },
});
