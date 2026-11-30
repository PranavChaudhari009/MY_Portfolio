// Adapted from ascii-magic-art/pieces/black-hole.js (MIT, ASCII Magic).
// Keep the original palette and physics, but render a responsive scene grid.
import { meta as original } from "ascii-magic-art/pieces/black-hole.js";
import { Grid, KEYS, fbm, rng, clamp } from "ascii-magic-art/lib/kit.js";

export function createBannerPiece(width, height) {
  const cols = Math.max(100, Math.round(width / 3));
  const rows = Math.max(38, Math.round((cols * height) / width));
  const meta = { ...original, cols, rows, cell: "square" };
  return {
    meta,
    starKeys: [KEYS[8], KEYS[9]],
    default() {
      const g = new Grid(cols, rows);
      const cx = cols / 2,
        cy = rows / 2;
      // Uniform world-space scale: protect both the outer disk and lensed halo.
      const scale = Math.min(cols / 100, rows / 44);
      const RS = 9.5,
        RIN = 13,
        ROUT = 46,
        S = 0.2;
      const cr = Math.cos(-0.08),
        sr = Math.sin(-0.08);
      // Original seeded star map and native world-space motion.
      const random = rng(3);
      const SW = 220,
        SHH = 90;
      const stars = new Uint8Array(SW * SHH);
      for (let i = 0; i < 520; i++) {
        stars[Math.floor(random() * SW) + Math.floor(random() * SHH) * SW] =
          1 + Math.floor(random() * 3);
      }
      const background = new Float32Array(cols * rows);
      for (let y = 0; y < rows; y++)
        for (let x = 0; x < cols; x++) {
          background[x + y * cols] = fbm(x * 0.03, y * 0.04, 4, 8);
        }
      const tex = (rd, ph, t) => {
        let value = 0;
        for (let k = 0; k < 2; k++) {
          const f = (t / 7 + k * 0.5) % 1;
          const a = ph - f * 7 * 1.7 * Math.pow(RIN / rd, 1.5);
          value +=
            (1 - Math.abs(f * 2 - 1)) *
            fbm(Math.cos(a) * rd * 0.22 + k * 30, Math.sin(a) * rd * 0.22, 3, 2);
        }
        return value;
      };
      return (t) => {
        g.clear();
        for (let y = 0; y < rows; y++)
          for (let x = 0; x < cols; x++) {
            const dx = (x + 0.5 - cx) / scale,
              dy = (y + 0.5 - cy) / scale;
            const u = dx * cr + dy * sr,
              w = -dx * sr + dy * cr;
            const rr = Math.hypot(u, w);
            let intensity = -1;
            if (rr > RS) {
              const bend = 1 + (RS * RS * 1.4) / (rr * rr);
              // The original scene is centered at (50, 19.5), with two
              // world units per vertical text cell. Keep those sampling units
              // independent of our responsive square-cell rendering grid.
              const sx = Math.floor((((50 + dx * bend + t * 3) % SW) + SW) % SW);
              const sy = Math.floor(((39 + dy * bend) / 2 + 30 + SHH) % SHH);
              const v = clamp(
                background[x + y * cols] * 0.9 - 0.18 + Math.exp(-(rr - RS) / 20) * 0.35,
              );
              g.set(x, y, v > 0.42 ? "▒" : "░", KEYS[Math.min(7, Math.floor(v * 8))]);
              const star = stars[sx + sy * SW];
              if (star) {
                g.set(x, y, star === 3 ? "+" : star === 2 ? "·" : ".", KEYS[star > 1 ? 9 : 8]);
              }
            } else g.set(x, y, " ");
            if (rr > RS && rr < RS * 2) {
              const a = Math.atan2(w, u);
              const top = 0.55 + 0.45 * Math.max(0, -Math.sin(a));
              const profile = Math.exp(-(((rr - RS * 1.18) / (RS * 0.32)) ** 2));
              intensity = Math.max(
                intensity,
                profile *
                  top *
                  (0.55 + 0.75 * tex(RIN + (rr - RS) * 3, a, t)) *
                  (1 - 0.35 * Math.cos(a)),
              );
            }
            const ring = Math.exp(-(((rr - RS * 1.04) / 0.7) ** 2));
            if (ring > 0.2) intensity = Math.max(intensity, ring * 1.05);
            const rz = w / S,
              rd = Math.hypot(u, rz);
            if (rd > RIN && rd < ROUT && (rz > 0 || rr > RS * 1.05)) {
              const disk =
                Math.pow(RIN / rd, 0.9) *
                clamp((rd - RIN) / 2) *
                clamp((ROUT - rd) / 10) *
                (1 - (0.5 * u) / rd) *
                (0.45 + 0.9 * tex(rd, Math.atan2(rz, u), t));
              intensity = Math.max(intensity, rz < 0 && rr < RS * 2.1 ? disk * 0.6 : disk);
            }
            if (intensity > 0.06) {
              const v = clamp(intensity);
              g.set(
                x,
                y,
                " ░▒▓█"[1 + Math.min(3, Math.floor(v * 4.5))],
                KEYS[10 + Math.min(17, Math.floor(v * 18))],
              );
            }
          }
        return g.frame();
      };
    },
  };
}
