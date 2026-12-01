import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

const WIDTH = 32;
const HEIGHT = 32;
const INTERACTIVE =
  'a, button, input, textarea, select, option, label, summary, audio, video, iframe, [role], [tabindex], [contenteditable]:not([contenteditable="false"])';

type Point = { x: number; y: number };

export default function PixelAstronaut() {
  const layerRef = useRef<HTMLDivElement>(null);
  const spriteRef = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(false);

  // Keep server rendering and the first hydration render identical.
  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!mounted) return;
    const layer = layerRef.current;
    const sprite = spriteRef.current;
    const banner = document.querySelector("[data-black-hole-banner]");
    if (!layer || !sprite || !banner) return;

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let position: Point = { x: 0, y: 0 };
    let destination = position;
    let hop: {
      start: Point;
      end: Point;
      height: number;
      started: number;
      phase: "flight" | "landing";
    } | null = null;
    let gesture: (Point & { id: number }) | null = null;
    const clamp = ({ x, y }: Point): Point => ({
      x: Math.max(
        0,
        Math.min(
          x,
          Math.min(layer.clientWidth, window.visualViewport?.width ?? window.innerWidth) - WIDTH,
        ),
      ),
      y: Math.max(
        0,
        Math.min(
          y,
          Math.min(layer.clientHeight, window.visualViewport?.height ?? window.innerHeight) -
            HEIGHT,
        ),
      ),
    });
    const paint = (point: Point) => {
      position = clamp(point);
      sprite.style.transform = `translate3d(${position.x}px, ${position.y}px, 0)`;
    };
    const resetPose = () => {
      sprite.dataset.pose = "idle";
    };
    const placeInitially = () => {
      const art = banner.getBoundingClientRect();
      // Empty left corner of the artwork, away from its center and right-hand clock.
      paint({ x: art.left + 12, y: art.bottom - HEIGHT - 8 });
      destination = position;
    };
    // The only travel loop. Input only changes destination; an active hop owns
    // its immutable endpoint until it lands and completes its ground pause.
    const animate = (now: number) => {
      frame = 0;
      if (motion.matches) {
        hop = null;
        sprite.style.setProperty("--astronaut-facing", destination.x < position.x ? "-1" : "1");
        paint(destination);
        resetPose();
        return;
      }
      if (hop?.phase === "landing") {
        if (now - hop.started < 70) {
          sprite.dataset.pose = now - hop.started < 40 ? "landing" : "bend";
          frame = requestAnimationFrame(animate);
          return;
        }
        hop = null;
      }
      if (!hop) {
        const start = { ...position };
        const distance = Math.hypot(destination.x - start.x, destination.y - start.y);
        if (distance < 0.01) {
          resetPose();
          return;
        }
        const step = Math.min(70, distance);
        const ratio = step / distance;
        const end = {
          x: start.x + (destination.x - start.x) * ratio,
          y: start.y + (destination.y - start.y) * ratio,
        };
        hop = { start, end, height: 16 * (step / 70), started: now, phase: "flight" };
        sprite.style.setProperty("--astronaut-facing", end.x < start.x ? "-1" : "1");
      }
      const t = Math.min(1, (now - hop.started) / 300);
      paint({
        x: hop.start.x + (hop.end.x - hop.start.x) * t,
        y: hop.start.y + (hop.end.y - hop.start.y) * t - 4 * hop.height * t * (1 - t),
      });
      sprite.dataset.pose = t < 0.65 ? "tucked" : "extended";
      if (t === 1) {
        hop.phase = "landing";
        hop.started = now;
        sprite.dataset.pose = "landing";
      }
      frame = requestAnimationFrame(animate);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(animate);
    };
    const jump = (target: Point) => {
      destination = clamp(target);
      schedule();
    };
    const isInteractive = (event: PointerEvent) =>
      event.composedPath().some((node) => node instanceof Element && node.matches(INTERACTIVE));
    const cancelGesture = () => {
      gesture = null;
    };
    const down = (event: PointerEvent) => {
      gesture = null;
      if (!event.isPrimary || event.button !== 0 || isInteractive(event)) return;
      gesture = { id: event.pointerId, x: event.clientX, y: event.clientY };
    };
    const move = (event: PointerEvent) => {
      if (
        gesture?.id === event.pointerId &&
        Math.hypot(event.clientX - gesture.x, event.clientY - gesture.y) >= 8
      )
        cancelGesture();
    };
    const up = (event: PointerEvent) => {
      const start = gesture;
      cancelGesture();
      if (
        !start ||
        start.id !== event.pointerId ||
        isInteractive(event) ||
        Math.hypot(event.clientX - start.x, event.clientY - start.y) >= 8
      )
        return;
      // The fixed portal and pointer coordinates share the viewport origin.
      jump({ x: event.clientX - WIDTH / 2, y: event.clientY - HEIGHT });
    };
    const resized = () => {
      cancelGesture();
      cancelAnimationFrame(frame);
      frame = 0;
      hop = null;
      paint(position);
      destination = clamp(destination);
      schedule();
    };
    const motionChanged = () => {
      if (!motion.matches) return;
      schedule();
    };

    placeInitially();
    const observer = new ResizeObserver(resized);
    observer.observe(layer);
    window.visualViewport?.addEventListener("resize", resized);
    window.addEventListener("pointerdown", down, { passive: true });
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerup", up, { passive: true });
    window.addEventListener("pointercancel", cancelGesture, { passive: true });
    window.addEventListener("blur", cancelGesture);
    motion.addEventListener("change", motionChanged);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.visualViewport?.removeEventListener("resize", resized);
      window.removeEventListener("pointerdown", down);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", cancelGesture);
      window.removeEventListener("blur", cancelGesture);
      motion.removeEventListener("change", motionChanged);
    };
  }, [mounted]);

  if (!mounted) return null;

  return createPortal(
    <div ref={layerRef} className="pixel-astronaut-layer" aria-hidden="true">
      <div ref={spriteRef} className="pixel-astronaut" data-pose="idle">
        <svg width="32" height="32" viewBox="0 0 16 16" shapeRendering="crispEdges">
          <g className="astronaut-facing">
            <g className="astronaut-upper">
              {/* Narrow backpack behind the shoulder, then one shared helmet for every pose. */}
              <path fill="var(--astronaut-outline)" d="M2 8h3v5H2z" />
              <path fill="var(--astronaut-pack)" d="M3 9h1v3H3z" />
              <path
                fill="var(--astronaut-outline)"
                d="M5 0h6v1h2v1h1v2h1v3h-1v2h-2v1H5V9H3V7H2V3h1V1h2zM5 9h7v4H5z"
              />
              <path
                fill="var(--astronaut-suit)"
                d="M5 1h6v1h2v2h1v3h-1v1h-2v1H5V8H4V7H3V3h1V2h1zM6 10h5v3H6z"
              />
              <path fill="#101c35" d="M6 3h6v1h1v3h-1v1H6V7H5V4h1z" />
              <path fill="#dbeafe" d="M6 4h3v1H6z" />
              <path fill="var(--astronaut-pack)" d="M8 10h2v1H8z" />
            </g>
            <g className="astronaut-arms" fill="var(--astronaut-outline)">
              <path d="M3 10h2v4H3zM12 10h2v4h-2z" />
              <path fill="var(--astronaut-suit)" d="M3 11h1v2H3zM13 11h1v2h-1z" />
            </g>
            <g className="astronaut-legs" fill="var(--astronaut-outline)">
              <path d="M4 12h3v4H3v-2h1zM9 12h3v2h1v2H9z" />
              <path
                fill="var(--astronaut-suit)"
                d="M5 12h1v2H5zM4 14h2v1H4zM10 12h1v2h-1zM10 14h2v1h-2z"
              />
            </g>
          </g>
        </svg>
      </div>
    </div>,
    document.body,
  );
}
