import type { Artist } from "./artists";

export type Artwork = {
  type: "cover" | "artwork" | "microphone" | "headphones" | "equipment" | "speaker" | "vinyl" | "logo";
  path: string;
  // Center and width in percentages of the portrait group.
  x: number;
  y: number;
  scale: number;
  rotation: number;
  depth: number; // Fraction of the group's travel to follow.
  intensity: number;
  period: number;
  phase: number;
};

export const artwork: Partial<Record<Artist["slug"], Artwork[]>> = {
  "168": [
    { type: "cover", path: "v1798046839/1900x1900-000000-80-0-0_dztv2u.jpg",
      x: -8, y: 21, scale: 42, rotation: -7, depth: .92, intensity: 1, period: 6.4, phase: .13 },
    { type: "cover", path: "v1798046840/1900x1900-000000-80-0-0_1_bsqrtg.jpg",
      x: 107, y: 81, scale: 32, rotation: 5, depth: .89, intensity: .9, period: 5.3, phase: .62 },
  ],
  bekatrina: [
    { type: "cover", path: "v1798046839/0x1900-000000-80-0-0_1_l8ayxe.jpg",
      x: -9, y: 34, scale: 39, rotation: -5, depth: .91, intensity: .85, period: 5.8, phase: .38 },
    { type: "cover", path: "v1798046840/1900x1900-000000-80-0-0_2_tq2qvq.jpg",
      x: 106, y: 87, scale: 34, rotation: 7, depth: .94, intensity: 1, period: 6.9, phase: .81 },
  ],
  nma: [
    { type: "cover", path: "v1798046840/1900x1900-000000-80-0-0_3_ojijyb.jpg",
      x: -7, y: 16, scale: 44, rotation: 5, depth: .93, intensity: 1.1, period: 6.1, phase: .71 },
    { type: "cover", path: "v1798046840/0x1900-000000-80-0-0_fwblyx.jpg",
      x: 108, y: 75, scale: 30, rotation: -6, depth: .9, intensity: .8, period: 4.9, phase: .25 },
  ],
  xomboo: [
    { type: "artwork", path: "v1798490837/xomboogggg_jl0unk.png",
      x: 110, y: 28, scale: 45, rotation: 6, depth: .92, intensity: 1, period: 6.7, phase: .47 },
  ],
};

export function artworkUrl(path: string, width: number) {
  return `https://res.cloudinary.com/do7jyitxi/image/upload/c_limit,w_${width},q_auto/${path}`;
}
