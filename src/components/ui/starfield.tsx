"use client";

import { useEffect, useRef } from "react";

export default function Starfield({
  count = 200,
  color = "#ffffff",
  zIndex = -2,
}: { count?: number; color?: string; zIndex?: number } = {}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d")!;
    const wrapper = canvas.parentElement!;
    let width = wrapper.clientWidth;
    let height = wrapper.clientHeight;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    type Streak = {
      x: number;
      y: number;
      start: number;
      duration: number;
      distance: number;
      length: number;
      angle: number;
    };
    let streaks: Streak[] = [];
    let nextBurst = performance.now() + 2500;
    const launchPair = (now: number) => {
      const mobile = window.innerWidth < 768;
      const distance = Math.min(width * 0.55, mobile ? 150 : 320);
      streaks = [0, 200 + Math.random() * 200].map((delay) => ({
        x: Math.random() * Math.max(0, width - distance - 12) + 6,
        y: Math.random() * Math.max(0, height - distance - 24) + 12,
        start: now + delay,
        duration: 800 + Math.random() * 400,
        distance: distance * (0.8 + Math.random() * 0.2),
        length: (mobile ? 28 : 55) * (0.8 + Math.random() * 0.4),
        angle: Math.PI * (0.18 + Math.random() * 0.08),
      }));
    };

    const stars = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: Math.random() * 1.5 + 0.3,
      opacity: Math.random() * 0.8 + 0.2,
      speed: Math.random() * 0.4 + 0.05,
      twinkle: Math.random() * Math.PI * 2,
      twinkleSpeed: Math.random() * 0.02 + 0.005,
    }));

    const resize = () => {
      const w = wrapper.clientWidth;
      const h = wrapper.clientHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      stars.forEach((s) => {
        s.x = width ? (s.x * w) / width : Math.random() * w;
        s.y = height ? (s.y * h) / height : Math.random() * h;
      });
      width = w;
      height = h;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(wrapper);

    let raf = 0;
    const animate = (now: number) => {
      ctx.clearRect(0, 0, width, height);
      stars.forEach((s) => {
        s.y += s.speed;
        s.twinkle += s.twinkleSpeed;
        if (s.y > height) {
          s.y = 0;
          s.x = Math.random() * width;
        }
        const twinkleOpacity = s.opacity * (0.7 + 0.3 * Math.sin(s.twinkle));
        ctx.globalAlpha = twinkleOpacity;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fillStyle = color;
        ctx.fill();
      });
      if (!motion.matches) {
        if (now >= nextBurst) {
          launchPair(now);
          nextBurst = now + 2500;
        }
        streaks = streaks.filter((s) => now < s.start + s.duration);
        for (const s of streaks) {
          const progress = (now - s.start) / s.duration;
          if (progress < 0) continue;
          const dx = Math.cos(s.angle),
            dy = Math.sin(s.angle);
          const x = s.x + dx * s.distance * progress;
          const y = s.y + dy * s.distance * progress;
          const length = s.length * Math.min(1, progress * 6);
          ctx.save();
          ctx.globalAlpha = Math.sin(Math.PI * progress) * 0.65;
          const tail = ctx.createLinearGradient(x - dx * length, y - dy * length, x, y);
          tail.addColorStop(0, "transparent");
          tail.addColorStop(1, color);
          ctx.strokeStyle = tail;
          ctx.lineWidth = 1;
          ctx.shadowColor = color;
          ctx.shadowBlur = 3;
          ctx.beginPath();
          ctx.moveTo(x - dx * length, y - dy * length);
          ctx.lineTo(x, y);
          ctx.stroke();
          ctx.fillStyle = color;
          ctx.beginPath();
          ctx.arc(x, y, 1.25, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }
      raf = requestAnimationFrame(animate);
    };
    const resetShootingStars = () => {
      streaks = [];
      nextBurst = performance.now() + 2500;
    };
    const visibilityChanged = () => {
      cancelAnimationFrame(raf);
      resetShootingStars();
      ctx.clearRect(0, 0, width, height);
      if (!document.hidden) raf = requestAnimationFrame(animate);
    };
    motion.addEventListener("change", resetShootingStars);
    document.addEventListener("visibilitychange", visibilityChanged);
    if (!document.hidden) raf = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      motion.removeEventListener("change", resetShootingStars);
      document.removeEventListener("visibilitychange", visibilityChanged);
    };
  }, [count, color]);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: "absolute",
        inset: 0,
        zIndex,
        pointerEvents: "none",
        display: "block",
      }}
      aria-hidden="true"
    />
  );
}
