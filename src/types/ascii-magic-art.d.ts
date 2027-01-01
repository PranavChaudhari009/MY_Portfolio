declare module "ascii-magic-art/pieces/black-hole.js" {
  export const meta: { cols: number; rows: number; fps: number };
  export default function create(): (time: number) => unknown;
}

declare module "ascii-magic-art/pieces/ringed-planet.js" {
  export const meta: { cols: number; rows: number; fps: number };
  export default function create(): (time: number) => unknown;
}

declare module "ascii-magic-art/runtime/player.js" {
  export function play(
    element: HTMLPreElement,
    piece: Record<string, unknown>,
    options?: {
      look?: Record<string, unknown>;
      still?: boolean;
      speed?: number;
      t0?: number;
      onFrame?: (frame: unknown, time: number) => void;
      dom?: boolean;
    },
  ): () => void;
}

declare module "ascii-magic-art/runtime/canvas.js" {
  export const CELL_W: number;
  export function cellAspect(meta: Record<string, unknown>): number;
}