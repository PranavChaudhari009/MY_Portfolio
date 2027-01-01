import { useEffect, useRef, useState } from "react";
import IndiaClock from "@/components/ui/india-clock";
import { paintBlackHoleStars } from "@/lib/black-hole-star-renderer";
import { RingedPlanet } from "@/components/ui/ringed-planet";

export default function BlackHole() {
  const hostRef = useRef<HTMLDivElement>(null);
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const restartRef = useRef(() => {});

  // --- Theme tracking (reuses the same `dark` class on <html> that SwitchButton toggles) ---
  useEffect(() => {
    const root = document.documentElement;
    const read = () => setTheme(root.classList.contains("dark") ? "dark" : "light");
    read();
    const observer = new MutationObserver(read);
    observer.observe(root, { attributes: true, attributeFilter: ["class"] });
    return () => observer.disconnect();
  }, []);

  // --- Existing black hole animation ---
  // Mounts once on mount; `restartRef.current()` is invoked whenever the theme flips
  // so the animation starts (dark) or stops (light) without unmounting the DOM nodes,
  // which allows a CSS crossfade instead of a sudden swap.
  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    let disposed = false;
    let stop: (() => void) | undefined;
    let ro: ResizeObserver | undefined;
    let elapsed = 0;
    let restart = () => {};
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const refresh = () => restart();
    document.addEventListener("visibilitychange", refresh);
    motion.addEventListener("change", refresh);

    void Promise.all([
      import("ascii-magic-art/runtime/player.js"),
      import("@/lib/black-hole-banner"),
    ])
      .then(([{ play }, { createBannerPiece }]) => {
        if (disposed) return;
        restart = () => {
          stop?.();
          stop = undefined;
          // Only paint in dark mode. In light mode we stop but keep the DOM so the
          // crossfade opacity transition can fade it out smoothly.
          if (!document.documentElement.classList.contains("dark")) return;
          if (document.hidden) return;
          host.replaceChildren();
          const piece = createBannerPiece(host.clientWidth, host.clientHeight);
          const pre = document.createElement("pre");
          // The local scene uses square cells and fills the measured rectangle.
          const fontSize = host.clientWidth / (piece.meta.cols * 0.602);
          pre.style.fontSize = `${fontSize}px`;
          pre.style.margin = "0";
          host.append(pre);
          try {
            stop = play(pre, piece, {
              look: { look: "dots", mono: false },
              still: motion.matches,
              t0: elapsed,
              onFrame: (frame, time) => {
                elapsed = time;
                const canvas = host.querySelector("canvas");
                if (canvas) {
                  paintBlackHoleStars(
                    canvas,
                    frame,
                    piece.meta.cols,
                    piece.meta.rows,
                    piece.starKeys,
                    time,
                  );
                }
              },
            });
            const canvas = host.querySelector("canvas");
            if (canvas) {
              canvas.style.width = "100%";
              canvas.style.height = "100%";
              canvas.style.maxWidth = "none";
            }
          } catch {
            host.replaceChildren();
          }
        };
        restartRef.current = restart;
        ro = new ResizeObserver(refresh);
        ro.observe(host);
        restart();
      })
      .catch(() => {
        // The reserved banner stays quiet if the optional artwork cannot load.
      });

    return () => {
      disposed = true;
      stop?.();
      ro?.disconnect();
      document.removeEventListener("visibilitychange", refresh);
      motion.removeEventListener("change", refresh);
      host.replaceChildren();
    };
  }, []);

  // Re-start / stop the black hole whenever the theme flips.
  useEffect(() => {
    restartRef.current();
  }, [theme]);

  return (
    <div data-black-hole-banner className="pointer-events-none relative mb-6 h-[120px] w-full overflow-hidden bg-black sm:h-[190px]">
      <div className="absolute inset-0 w-full h-full overflow-hidden">
        {/* Existing black hole — visible in dark mode, crossfaded out in light mode. */}
        <div
          ref={hostRef}
          className={`absolute inset-0 flex items-center justify-center text-white transition-opacity duration-500 ease-in-out motion-reduce:transition-none ${
            theme === "dark" ? "opacity-100" : "opacity-0"
          }`}
        />
        {/* ASCII ringed planet — visible in light mode, crossfaded out in dark mode. */}
        <div
          className={`absolute inset-0 w-full h-full overflow-hidden flex items-center justify-center transition-opacity duration-500 ease-in-out motion-reduce:transition-none ${
            theme === "light" ? "opacity-100" : "opacity-0"
          }`}
        >
          <RingedPlanet active={theme === "light"} />
        </div>
      </div>
      <div className="absolute inset-x-0 bottom-0 z-10 flex h-7 items-center justify-end gap-3 bg-black sm:h-8">
        <IndiaClock className="text-zinc-300" />
      </div>
    </div>
  );
}
