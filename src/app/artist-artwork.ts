import type { Artist } from "./artists";

export type Artwork = {
  type: "cover" | "artwork" | "microphone" | "headphones" | "equipment" | "speaker" | "vinyl" | "logo";
  path: string;
  // Center and width in percentages of the portrait group.
  x: number;
  y: number;
  scale: number;
  rotation: number;
  layer: 2 | 3 | 5; // Distant, near, or foreground
  ratio: number;
  parallax: number;
  intensity: number;
  period: number;
  phase: number;
  mobile: boolean;
};

export const artwork: Partial<Record<Artist["slug"], Artwork[]>> = {
  "168": [
    { type: "cover", path: "v1798046839/1900x1900-000000-80-0-0_dztv2u.jpg",
      x: -9, y: 15, scale: 49, rotation: -8, layer: 3, ratio: 1, mobile: true,
      parallax: 0.065, intensity: 1, period: 5.70, phase: 0.00 },
    { type: "cover", path: "v1798046839/0x1900-000000-80-0-0_1_l8ayxe.jpg",
      x: 109, y: 85, scale: 36, rotation: 7, layer: 3, ratio: 1, mobile: true,
      parallax: 0.09, intensity: 0.86, period: 7.07, phase: 0.38 },
    { type: "cover", path: "v1798491714/592x592bb_uela9f.webp",
      x: -10, y: 76, scale: 27, rotation: 10, layer: 2, ratio: 1, mobile: false,
      parallax: 0.14, intensity: 0.94, period: 8.44, phase: 0.76 },
    { type: "microphone", path: "v1798492538/Shure_SM7B_Microphone_Cutout_b6n3pq.png",
      x: 108, y: 14, scale: 37, rotation: 11, layer: 5, ratio: 1, mobile: true,
      parallax: -0.04, intensity: 0.8, period: 6.61, phase: 0.14 },
  ],
  "bekatrina": [
    { type: "cover", path: "v1798046840/1900x1900-000000-80-0-0_2_tq2qvq.jpg",
      x: -11, y: 29, scale: 46, rotation: 7, layer: 3, ratio: 1, mobile: true,
      parallax: 0.065, intensity: 1.1, period: 7.98, phase: 0.52 },
    { type: "cover", path: "v1798046840/1900x1900-000000-80-0-0_3_ojijyb.jpg",
      x: 107, y: 90, scale: 38, rotation: -6, layer: 3, ratio: 1, mobile: true,
      parallax: 0.09, intensity: 1, period: 6.15, phase: 0.91 },
    { type: "cover", path: "v1798491898/592x592bb_6_pwiho9.webp",
      x: 109, y: 7, scale: 29, rotation: 11, layer: 2, ratio: 1, mobile: false,
      parallax: 0.14, intensity: 0.86, period: 7.52, phase: 0.29 },
  ],
  "cozyslashclot": [
    { type: "cover", path: "v1798491988/592x592bb_7_igogyz.webp",
      x: -10, y: 13, scale: 48, rotation: -9, layer: 3, ratio: 1, mobile: true,
      parallax: 0.09, intensity: 0.94, period: 8.89, phase: 0.67 },
    { type: "cover", path: "v1798491898/592x592bb_5_ikoxaj.webp",
      x: 110, y: 66, scale: 39, rotation: 8, layer: 3, ratio: 1, mobile: true,
      parallax: 0.065, intensity: 0.8, period: 7.06, phase: 0.05 },
    { type: "equipment", path: "v1798492890/RGB_Pad_Controller_Studio_Interface_gnf2pb.png",
      x: -6, y: 84, scale: 40, rotation: -12, layer: 5, ratio: 1, mobile: true,
      parallax: -0.04, intensity: 1.1, period: 8.43, phase: 0.43 },
  ],
  "290": [
    { type: "cover", path: "v1798427072/artworks-WWfDTBInSvo8KEtz-xOuX1w-t500x500_anzgbl.jpg",
      x: -9, y: 9, scale: 55, rotation: -6, layer: 3, ratio: 1, mobile: true,
      parallax: 0.065, intensity: 1, period: 6.60, phase: 0.81 },
    { type: "cover", path: "v1798427536/ab67616d0000b273eb58ab2359c3c87acba41c40_dhmfkm.jpg",
      x: 110, y: 90, scale: 46, rotation: 5, layer: 3, ratio: 1, mobile: true,
      parallax: 0.09, intensity: 0.86, period: 7.97, phase: 0.19 },
  ],
  "nma": [
    { type: "cover", path: "v1798491898/592x592bb_5_ikoxaj.webp",
      x: -10, y: 18, scale: 49, rotation: 8, layer: 3, ratio: 1, mobile: true,
      parallax: 0.065, intensity: 0.94, period: 6.14, phase: 0.57 },
    { type: "logo", path: "v1797953918/Distressed_Angular_M_Emblem_Ring_fom9vi.png",
      x: 112, y: 74, scale: 40, rotation: -8, layer: 5, ratio: 1, mobile: true,
      parallax: -0.04, intensity: 0.8, period: 7.51, phase: 0.95 },
  ],
  "xomboo": [
    { type: "cover", path: "v1798046840/0x1900-000000-80-0-0_fwblyx.jpg",
      x: -11, y: 74, scale: 45, rotation: -8, layer: 3, ratio: 1, mobile: true,
      parallax: 0.065, intensity: 1.1, period: 8.88, phase: 0.33 },
    { type: "artwork", path: "v1798490837/xomboogggg_jl0unk.png",
      x: 112, y: 16, scale: 43, rotation: 7, layer: 3, ratio: 1, mobile: true,
      parallax: 0.09, intensity: 1, period: 7.05, phase: 0.71 },
  ],
  "cili": [
    { type: "cover", path: "v1798491862/592x592bb_2_gys9sn.webp",
      x: 110, y: 19, scale: 54, rotation: 9, layer: 3, ratio: 1, mobile: true,
      parallax: 0.065, intensity: 0.86, period: 8.42, phase: 0.10 },
    { type: "cover", path: "v1798491862/592x592bb_3_ncyefu.webp",
      x: -9, y: 88, scale: 36, rotation: -7, layer: 3, ratio: 1, mobile: true,
      parallax: 0.09, intensity: 0.94, period: 6.59, phase: 0.48 },
    { type: "cover", path: "v1798491861/592x592bb_4_xkj5lz.webp",
      x: -12, y: 21, scale: 28, rotation: -12, layer: 2, ratio: 1, mobile: false,
      parallax: 0.14, intensity: 0.8, period: 7.96, phase: 0.86 },
  ],
  "baatarfly": [
    { type: "artwork", path: "v1798493108/avatars-OWNVDPz29bI6NCas-9zoX2g-t240x240_kqvkmq.jpg",
      x: -9, y: 22, scale: 27, rotation: -9, layer: 3, ratio: 1, mobile: true,
      parallax: 0.09, intensity: 1.1, period: 6.13, phase: 0.24 },
    { type: "artwork", path: "v1798493108/maxresdefault_ftm6mg.jpg",
      x: 109, y: 88, scale: 57, rotation: 6, layer: 3, ratio: 16 / 9, mobile: true,
      parallax: 0.065, intensity: 1, period: 7.50, phase: 0.62 },
  ],
};

export function artworkUrl(path: string, width: number) {
  return `https://res.cloudinary.com/do7jyitxi/image/upload/c_limit,w_${width},q_auto/${path}`;
}
