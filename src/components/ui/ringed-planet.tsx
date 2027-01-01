// npm install ascii-magic-art
import { useEffect, useRef } from "react";
import { play } from "ascii-magic-art/runtime/player.js";
import * as piece from "ascii-magic-art/pieces/ringed-planet.js";
import { CELL_W } from "ascii-magic-art/runtime/canvas.js";

interface RingedPlanetProps {
  /** When false the animation is stopped but the DOM is retained for crossfade. */
  active: boolean;
}

type StarColor = "#ffffff" | "#e5e7eb" | "#fef3c7" | "#ffedd5";

interface Star {
  x: number;
  y: number;
  size: number;
  brightness: number;
  color: StarColor;
  twinkleSpeed: number;
  twinklePhase: number;
  driftSpeed: number;
  driftAxis: "x" | "y";
}

/**
 * Animated ASCII ringed planet using ascii-magic-art, with a subtle canvas
 * starfield behind it that fills the empty space on both sides of Saturn.
 *
 * Starts/stops based on `active` so the parent can crossfade without leaks.
 * Sizes itself responsively to fit the parent frame without overflow.
 */
export function RingedPlanet({ active }: RingedPlanetProps) {
  const preRef = useRef<HTMLPreElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  let stop: (() => void) | undefined;
  let raf: number | undefined;
  let observer: ResizeObserver | undefined;

  // --- Starfield ---

  const starsRef = useRef<Star[]>([]);

  const createStars = (width: number, height: number): Star[] => {
    const stars: Star[] = [];
    const count = Math.min(120, Math.floor((width * height) / 4000));
    const colors: StarColor[] = ["#ffffff", "#e5e7eb", "#fef3c7", "#ffedd5"];

    for (let i = 0; i < count; i++) {
      stars.push({
        x: Math.random() * width,
        y: Math.random() * height,
        size: Math.random() * 1.5 + 0.5,
        brightness: Math.random() * 0.6 + 0.3,
        color: colors[Math.floor(Math.random() * colors.length)],
        twinkleSpeed: Math.random() * 0.02 + 0.005,
        twinklePhase: Math.random() * Math.PI * 2,
        driftSpeed: Math.random() * 0.2 + 0.02,
        driftAxis: Math.random() < 0.5 ? "x" : "y",
      });
    }
    return stars;
  };

  let drawFrame: (() => void) | undefined;
  let startTime = 0;

  const startStarfield = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const parent = canvas.parentElement!;
    const resize = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const rect = parent.getBoundingClientRect();
      canvas.width = Math.ceil(rect.width * dpr);
      canvas.height = Math.ceil(rect.height * dpr);
      canvas.style.width = `${rect.width}px`;
      canvas.style.height = `${rect.height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      starsRef.current = createStars(rect.width, rect.height);
    };

    resize();

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    startTime = performance.now();

    drawFrame = () => {
      if (!canvas || !ctx) return;

      const now = performance.now();
      const t = (now - startTime) / 1000;

      // Clear to pure black background.
      ctx.clearRect(0, 0, canvas.width / (Math.min(2, window.devicePixelRatio || 1)), canvas.height / (Math.min(2, window.devicePixelRatio || 1)));

      for (const star of starsRef.current) {
        // Twinkle: opacity oscillates gently.
        let opacity = star.brightness;
        if (!reduced) {
          opacity *= 0.5 + 0.5 * Math.sin(t * star.twinkleSpeed + star.twinklePhase);
        }
        if (opacity <= 0) continue;

        // Subtle drift for a few stars.
        let x = star.x;
        let y = star.y;
        if (!reduced && star.driftSpeed > 0.15) {
          const drift = Math.sin(t * star.driftSpeed + star.twinklePhase) * 12;
          x = star.driftAxis === "x" ? star.x + drift : star.x;
          y = star.driftAxis === "y" ? star.y + drift : star.y;
        }

        ctx.fillStyle = star.color;
        ctx.globalAlpha = opacity;
        ctx.beginPath();
        ctx.arc(x, y, star.size, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.globalAlpha = 1;

      raf = requestAnimationFrame(drawFrame);
    };

    raf = requestAnimationFrame(drawFrame);
  };

  const stopStarfield = () => {
    if (raf !== undefined) {
      cancelAnimationFrame(raf);
      raf = undefined;
    }
  };

  // --- Saturn ASCII animation ---

  // play() draws the piece on a canvas in your look and returns stop(),
  // which React runs on unmount / when `active` flips.
  useEffect(() => {
    const pre = preRef.current;
    const canvas = canvasRef.current;
    if (!pre || !canvas) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const parent = pre.parentElement!;

    const start = () => {
      stop?.();
      stop = undefined;
      if (!active) return;
      // Cell height ≈ fontSize for circle-mode pieces; size to fit the frame.
      const fontSizeByWidth = parent.clientWidth / (piece.meta.cols * CELL_W);
      const fontSizeByHeight = parent.clientHeight / piece.meta.rows;
      const fontSize = Math.max(6, Math.min(fontSizeByWidth, fontSizeByHeight));
      pre.style.fontSize = `${fontSize}px`;
      pre.style.fontFamily = "Menlo, Consolas, monospace";
      stop = play(pre, piece, {
        look: { look: "dots", gamma: 0.55, size: 0.42, density: 1.4 },
        still: reduced,
      });
      startStarfield();
    };

    if (active) {
      start();
    }

    observer = new ResizeObserver(() => {
      if (active) start();
    });
    observer.observe(parent);

    return () => {
      stop?.();
      stopStarfield();
      observer?.disconnect();
    };
  }, [active]);

  return (
    <div className="absolute inset-0 w-full h-full overflow-hidden flex items-center justify-center">
      {/* Starfield canvas behind Saturn — fills the entire frame. */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="absolute inset-0 w-full h-full block"
      />
      <pre ref={preRef} aria-hidden="true" className="m-0 p-0 leading-none relative z-10" />
    </div>
  );
}
