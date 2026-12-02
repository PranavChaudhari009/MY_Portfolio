import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

type Point = { x: number; y: number };
const ASTRONAUT = { width: 32, height: 45 };
const DOCKING_PORT = { x: 0.4, y: 0.565 };
const BACKPACK = { x: 0.84, y: 0.57 };
const INTERACTIVE =
  'a, button, input, textarea, select, option, label, summary, audio, video, iframe, [role], [tabindex], [contenteditable]:not([contenteditable="false"])';
const limit = (n: number, min: number, max: number) => Math.max(min, Math.min(n, max));
const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);

// Read the displayed sprite, including its rotation, in viewport CSS pixels.
function attachment(image: HTMLImageElement | null, anchor: Point): Point | null {
  if (!image?.isConnected) return null;
  const rect = image.getBoundingClientRect();
  const style = getComputedStyle(image);
  if (!rect.width || !rect.height || style.visibility === "hidden" || style.display === "none")
    return null;
  const matrix = new DOMMatrixReadOnly(style.transform === "none" ? undefined : style.transform);
  const x = (anchor.x - 0.5) * image.clientWidth;
  const y = (anchor.y - 0.5) * image.clientHeight;
  const point = {
    x: rect.left + rect.width / 2 + matrix.a * x + matrix.c * y,
    y: rect.top + rect.height / 2 + matrix.b * x + matrix.d * y,
  };
  return Number.isFinite(point.x) && Number.isFinite(point.y) ? point : null;
}

export default function Spacewalk({
  photoRef,
  shipAnchorRef,
}: {
  photoRef: React.RefObject<HTMLImageElement>;
  shipAnchorRef: React.RefObject<HTMLSpanElement>;
}) {
  const layerRef = useRef<HTMLDivElement>(null);
  const astronautRef = useRef<HTMLImageElement>(null);
  const shipRef = useRef<HTMLImageElement>(null);
  const cableRef = useRef<SVGPathElement>(null);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  useEffect(() => {
    const layer = layerRef.current;
    const image = astronautRef.current;
    const cable = cableRef.current;
    if (!mounted || !layer || !image || !cable) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const viewport = () => ({
      left: window.visualViewport?.offsetLeft ?? 0,
      top: window.visualViewport?.offsetTop ?? 0,
      width: window.visualViewport?.width ?? window.innerWidth,
      height: window.visualViewport?.height ?? window.innerHeight,
    });
    const clamp = (p: Point): Point => {
      const v = viewport();
      const inset = Math.hypot(ASTRONAUT.width, ASTRONAUT.height) / 2 + 4;
      return {
        x: limit(p.x, v.left + inset, v.left + v.width - inset),
        y: limit(p.y, v.top + inset, v.top + v.height - inset),
      };
    };
    const anchorRect = shipAnchorRef.current?.getBoundingClientRect();
    const initial = anchorRect ? { x: anchorRect.left, y: anchorRect.bottom - 33 } : null;
    let position = clamp(
      initial
        ? { x: initial.x - 60, y: initial.y + 20 }
        : {
            x: viewport().width / 2,
            y: viewport().height / 2,
          },
    );
    let target = { ...position };
    let velocity = { x: 0, y: 0 };
    let angle = 0;
    let elapsed = 0;
    let previous = 0;
    let frame = 0;
    let gesture: (Point & { id: number }) | null = null;

    const paintSprites = () => {
      image.style.transform = `translate3d(${position.x - ASTRONAUT.width / 2}px, ${position.y - ASTRONAUT.height / 2}px, 0) rotate(${angle}deg)`;
      if (shipRef.current) {
        const anchor = shipAnchorRef.current;
        if (!anchor?.isConnected) {
          shipRef.current.style.visibility = "hidden";
          return;
        }
        const rect = anchor.getBoundingClientRect();
        shipRef.current.style.visibility = "visible";
        const bob = motion.matches ? 0 : Math.sin(elapsed * 0.7) * 2;
        shipRef.current.style.transform = `translate3d(${rect.left - shipRef.current.clientWidth / 2}px, ${rect.bottom - shipRef.current.clientHeight + bob}px, 0)`;
      }
    };
    const paintCable = () => {
      const from = attachment(shipRef.current, DOCKING_PORT);
      const to = attachment(astronautRef.current, BACKPACK);
      const v = viewport();
      const header = document.querySelector("header")?.getBoundingClientRect();
      const behindHeader =
        from &&
        header &&
        from.x >= header.left &&
        from.x <= header.right &&
        from.y >= header.top &&
        from.y <= header.bottom;
      if (
        !from ||
        !to ||
        behindHeader ||
        from.x < v.left ||
        from.x > v.left + v.width ||
        from.y < v.top ||
        from.y > v.top + v.height
      ) {
        cable.setAttribute("d", "");
        return;
      }
      // Stateless bend: reentry always starts with today's endpoints, never
      // offscreen rope momentum. A quadratic cannot overshoot its control hull.
      const dx = to.x - from.x;
      const dy = to.y - from.y;
      const length = distance(from, to);
      const bend = Math.min(length * 0.18, 90);
      const cx = (from.x + to.x) / 2 - (dy / (length || 1)) * bend;
      const cy = (from.y + to.y) / 2 + (dx / (length || 1)) * bend;
      cable.setAttribute("d", `M ${from.x} ${from.y} Q ${cx} ${cy} ${to.x} ${to.y}`);
    };
    const animate = (now: number) => {
      frame = 0;
      const dt = previous ? Math.min((now - previous) / 1000, 1 / 30) : 1 / 60;
      previous = now;
      elapsed += dt;
      if (motion.matches) {
        position = { ...target };
        velocity = { x: 0, y: 0 };
        angle = 0;
      } else {
        const idle = Math.max(0, 1 - distance(position, target) / 24);
        const goal = clamp({
          x: target.x + Math.sin(elapsed * 0.7) * 2 * idle,
          y: target.y + Math.sin(elapsed * 1.1) * 3 * idle,
        });
        const damping = 2 * Math.sqrt(5.5);
        const ax = (goal.x - position.x) * 5.5 - velocity.x * damping;
        const ay = (goal.y - position.y) * 5.5 - velocity.y * damping;
        const scale = Math.min(1, 232 / Math.max(1, Math.hypot(ax, ay)));
        velocity.x += ax * scale * dt;
        velocity.y += ay * scale * dt;
        const speed = Math.hypot(velocity.x, velocity.y);
        if (speed > 145) {
          velocity.x *= 145 / speed;
          velocity.y *= 145 / speed;
        }
        position = clamp({ x: position.x + velocity.x * dt, y: position.y + velocity.y * dt });
        const tilt = limit(velocity.x * 0.06, -8, 8) + Math.sin(elapsed * 0.8) * 2.5 * idle;
        angle += (tilt - angle) * (1 - Math.exp(-5 * dt));
      }
      paintSprites();
      paintCable();
      // One loop also watches layout shifts and anchor removal while idle.
      if (!document.hidden) frame = requestAnimationFrame(animate);
    };
    const schedule = () => {
      if (!frame && !document.hidden) frame = requestAnimationFrame(animate);
    };
    const cancelGesture = () => {
      gesture = null;
    };
    const recalcLayout = () => {
      cancelGesture();
      const width = Math.max(
        40,
        Math.min(64, (photoRef.current?.getBoundingClientRect().width ?? 64) * 0.92),
      );
      if (shipRef.current) {
        shipRef.current.style.width = `${width}px`;
        shipRef.current.style.height = `${(width * 66) / 64}px`;
      }
      target = clamp(target);
      position = clamp(position);
      paintSprites();
      paintCable();
      schedule();
    };
    const scroll = () => {
      cancelGesture();
      paintSprites();
      paintCable(); // Clear synchronously, without waiting for the next RAF.
      schedule();
    };
    const interactive = (event: PointerEvent) =>
      event.composedPath().some((node) => node instanceof Element && node.matches(INTERACTIVE));
    const down = (event: PointerEvent) => {
      cancelGesture();
      if (event.isPrimary && event.button === 0 && !interactive(event))
        gesture = { id: event.pointerId, x: event.clientX, y: event.clientY };
    };
    const move = (event: PointerEvent) => {
      if (
        gesture?.id === event.pointerId &&
        distance(gesture, { x: event.clientX, y: event.clientY }) >= 8
      )
        cancelGesture();
    };
    const up = (event: PointerEvent) => {
      const start = gesture;
      cancelGesture();
      if (
        !start ||
        start.id !== event.pointerId ||
        interactive(event) ||
        distance(start, { x: event.clientX, y: event.clientY }) >= 8
      )
        return;
      target = clamp({ x: event.clientX, y: event.clientY });
      schedule();
    };
    const visibility = () => {
      cancelGesture();
      cancelAnimationFrame(frame);
      frame = 0;
      previous = 0;
      paintCable();
      schedule();
    };
    recalcLayout();
    layer.style.visibility = "visible";
    const observer = new ResizeObserver(recalcLayout);
    observer.observe(layer);
    if (photoRef.current) observer.observe(photoRef.current);
    window.addEventListener("scroll", scroll, { passive: true, capture: true });
    window.visualViewport?.addEventListener("scroll", scroll);
    window.visualViewport?.addEventListener("resize", recalcLayout);
    window.addEventListener("pointerdown", down, { passive: true });
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerup", up, { passive: true });
    window.addEventListener("pointercancel", cancelGesture);
    window.addEventListener("blur", cancelGesture);
    document.addEventListener("visibilitychange", visibility);
    motion.addEventListener("change", recalcLayout);
    return () => {
      cancelAnimationFrame(frame);
      cable.setAttribute("d", "");
      observer.disconnect();
      window.removeEventListener("scroll", scroll, true);
      window.visualViewport?.removeEventListener("scroll", scroll);
      window.visualViewport?.removeEventListener("resize", recalcLayout);
      window.removeEventListener("pointerdown", down);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", cancelGesture);
      window.removeEventListener("blur", cancelGesture);
      document.removeEventListener("visibilitychange", visibility);
      motion.removeEventListener("change", recalcLayout);
    };
  }, [mounted, photoRef, shipAnchorRef]);

  if (!mounted) return null;
  return createPortal(
    <div ref={layerRef} className="spacewalk-layer" aria-hidden="true">
      <svg className="spacewalk-cable" width="100%" height="100%" aria-hidden="true">
        <path ref={cableRef} className="spacewalk-cable-line" />
      </svg>
      <img
        ref={shipRef}
        className="spacewalk-sprite spacewalk-ship"
        src="/space/ring-ship.png"
        width={64}
        height={66}
        alt=""
        draggable={false}
      />
      <img
        ref={astronautRef}
        className="spacewalk-sprite spacewalk-astronaut"
        src="/space/astronaut-pixel.png"
        width={ASTRONAUT.width}
        height={ASTRONAUT.height}
        alt=""
        draggable={false}
        style={{ imageRendering: "pixelated" }}
      />
    </div>,
    // Share the navbar's stacking context: artwork < sprites (40) < nav (50).
    document.querySelector("[data-spacewalk-root]") ?? document.body,
  );
}
