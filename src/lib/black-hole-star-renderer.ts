interface StarFrame {
  text: string;
  color: string;
}

/** Draw native moving star samples without passing their glyphs through halftoning. */
export function paintBlackHoleStars(
  canvas: HTMLCanvasElement,
  frame: unknown,
  cols: number,
  rows: number,
  starKeys: readonly string[],
  time: number,
) {
  if (!frame || typeof frame !== "object" || !("color" in frame) || !("text" in frame)) return;
  const { text, color } = frame as StarFrame;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const cell = canvas.width / cols;
  const pixel = canvas.width / canvas.clientWidth;
  const colors = color.split("\n");
  const glyphs = text.split("\n");
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  // Star keys only survive in cells not overwritten by the disk or silhouette.
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const key = colors[y]?.[x];
      if (!starKeys.includes(key)) continue;
      const px = (x + 0.5) * cell;
      const py = ((y + 0.5) * canvas.height) / rows;
      ctx.fillStyle = key === starKeys[1] ? "#bbc3d2" : "#71809c";
      if (glyphs[y]?.[x] === "+") {
        ctx.fillRect(px - 2 * pixel, py - 0.5 * pixel, 4 * pixel, pixel);
        ctx.fillRect(px - 0.5 * pixel, py - 2 * pixel, pixel, 4 * pixel);
      } else {
        ctx.fillRect(px, py, pixel, pixel);
      }
    }
  }
  ctx.globalCompositeOperation = "destination-over";
  ctx.fillStyle = "#000";
  ctx.beginPath();
  ctx.ellipse(
    canvas.width / 2,
    canvas.height / 2,
    9.5 * Math.min(cols / 100, rows / 44) * cell,
    (9.5 * Math.min(cols / 100, rows / 44) * canvas.height) / rows,
    0,
    0,
    Math.PI * 2,
  );
  ctx.fill();
  // Fine, dim field across the full rectangle; use elapsed time, never React state.
  ctx.fillStyle = "#172d50";
  const spacing = 6 * pixel;
  const offset = (((time * pixel) % spacing) + spacing) % spacing;
  for (let y = 2 * pixel; y < canvas.height; y += spacing) {
    for (let x = -offset; x < canvas.width; x += spacing) {
      ctx.fillRect(x, y, 0.65 * pixel, 0.65 * pixel);
    }
  }
  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.restore();
}
