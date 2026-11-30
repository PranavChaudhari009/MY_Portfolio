"use client";

import { useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface SkillMarqueeProps {
  groups: { group: string; items: string[] }[];
  gap?: number;
  className?: string;
  children?: React.ReactNode;
}

export function SkillMarquee({ groups, gap = 24, className = "", children }: SkillMarqueeProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [showLeft, setShowLeft] = useState(false);
  const [showRight, setShowRight] = useState(true);

  const scrollLeft = () => {
    if (containerRef.current) {
      containerRef.current.scrollBy({ left: -320, behavior: "smooth" });
    }
  };

  const scrollRight = () => {
    if (containerRef.current) {
      containerRef.current.scrollBy({ left: 320, behavior: "smooth" });
    }
  };

  const handleScroll = () => {
    if (containerRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = containerRef.current;
      setShowLeft(scrollLeft > 10);
      setShowRight(scrollLeft + clientWidth < scrollWidth - 10);
    }
  };

  return (
    <div className={`relative ${className}`}>
      <div
        ref={containerRef}
        onScroll={handleScroll}
        className="hide-scrollbar overflow-x-auto pb-4"
      >
        <div className="flex gap-6" style={{ gap: `${gap}px`, width: "max-content" }}>
          {groups.map((g) => (
            <div
              key={g.group}
              className="flex-shrink-0 rounded-xl border border-border bg-card p-5 min-w-[280px] max-w-[380px]"
            >
              <h3 className="text-xs uppercase tracking-widest text-accent mb-3">{g.group}</h3>
              <ul className="flex flex-wrap gap-2">
                {g.items.map((item) => (
                  <li
                    key={item}
                    className="rounded-md border border-border bg-secondary px-3 py-1.5 text-xs text-foreground transition-all hover:glow-cyan hover:text-accent whitespace-nowrap"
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

      {showLeft && (
        <button
          onClick={scrollLeft}
          className="absolute left-0 top-1/2 -translate-y-1/2 z-10 rounded-full bg-background/80 backdrop-blur-sm border border-border p-2 text-foreground hover:bg-background hover:border-primary transition-all opacity-0 group-hover:opacity-100"
          aria-label="Scroll left"
        >
          <ChevronLeft className="size-5" />
        </button>
      )}

      {showRight && (
        <button
          onClick={scrollRight}
          className="absolute right-0 top-1/2 -translate-y-1/2 z-10 rounded-full bg-background/80 backdrop-blur-sm border border-border p-2 text-foreground hover:bg-background hover:border-primary transition-all opacity-0 group-hover:opacity-100"
          aria-label="Scroll right"
        >
          <ChevronRight className="size-5" />
        </button>
      )}

      <style>{`
        .group:hover .opacity-0 {
          opacity: 1;
        }
      `}</style>
    </div>
  );
}
