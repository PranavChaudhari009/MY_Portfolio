declare module "ascii-magic-art/pieces/black-hole.js" {
  export const meta: { cols: number; rows: number; fps: number };
  export default function create(): (time: number) => unknown;
}

declare module "ascii-magic-art/runtime/player.js" {
  export function play(
    element: HTMLPreElement,
    piece: typeof import("ascii-magic-art/pieces/black-hole.js"),
    options: {
      look: { look: "dots"; mono: boolean };
      still: boolean;
      t0: number;
      onFrame: (frame: unknown, time: number) => void;
    },
  ): () => void;
}
