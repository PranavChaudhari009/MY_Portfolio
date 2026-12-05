import { useEffect, useState } from "react";

export default function ClosingQuote() {
  const [count, setCount] = useState<number | null>(null);
  useEffect(() => {
    let controller: AbortController | null = null;
    const refresh = async () => {
      if (document.hidden || controller) return;
      controller = new AbortController();
      try {
        const response = await fetch("/api/visitors", { signal: controller.signal });
        if (!response.ok) return;
        const result = await response.json();
        if (Number.isSafeInteger(result.count) && result.count >= 0) setCount(result.count);
      } catch {
        // Retain the last successful count; never invent a zero.
      } finally {
        controller = null;
      }
    };
    const visibility = () => {
      if (document.hidden) controller?.abort();
      else void refresh();
    };
    void refresh();
    const timer = window.setInterval(() => void refresh(), 60_000);
    document.addEventListener("visibilitychange", visibility);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", visibility);
      controller?.abort();
    };
  }, []);
  return (
    <figure className="mx-auto py-12 text-center text-foreground">
      <blockquote className="mx-auto max-w-[50ch] text-base italic leading-relaxed sm:text-lg">
        “You know, hobbies don't always have to be useful. I'm enjoying the uselessness of today,
        and readying my usefulness for tomorrow.”
      </blockquote>
      <figcaption className="mt-5 flex items-center justify-center gap-3 text-xs text-muted-foreground">
        <span aria-hidden="true" className="h-px w-6 shrink-0 bg-border" />
        <span>Gustave · Clair Obscur: Expedition 33</span>
        <span aria-hidden="true" className="h-px w-6 shrink-0 bg-border" />
      </figcaption>
      {count !== null && (
        <p className="mt-4 text-xs text-muted-foreground">
          {count.toLocaleString()} visitors in the last 24 hours
        </p>
      )}
    </figure>
  );
}
