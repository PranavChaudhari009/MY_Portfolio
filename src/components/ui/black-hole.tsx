import { useEffect, useRef } from "react";
import IndiaClock from "@/components/ui/india-clock";
import { paintBlackHoleStars } from "@/lib/black-hole-star-renderer";

export default function BlackHole() {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    let disposed = false;
    let stop: (() => void) | undefined;
    let observer: ResizeObserver | undefined;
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
        observer = new ResizeObserver(refresh);
        observer.observe(host);
        restart();
      })
      .catch(() => {
        // The reserved banner stays quiet if the optional artwork cannot load.
      });

    return () => {
      disposed = true;
      stop?.();
      observer?.disconnect();
      document.removeEventListener("visibilitychange", refresh);
      motion.removeEventListener("change", refresh);
      host.replaceChildren();
    };
  }, []);

  return (
    <div data-black-hole-banner className="pointer-events-none relative mb-6 h-[120px] w-full overflow-hidden bg-black sm:h-[190px]">
      <div
        aria-hidden="true"
        ref={hostRef}
        className="absolute inset-0 flex items-center justify-center text-white"
      />
      <div className="absolute inset-x-0 bottom-0 z-10 flex h-7 items-center justify-end gap-3 bg-black sm:h-8">
        <IndiaClock className="text-zinc-300" />
      </div>
    </div>
  );
}
