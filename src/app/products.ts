const cloudinary = "https://res.cloudinary.com/do7jyitxi/image/upload";

export type HeroDetail = {
  asset: string;
  // Hand-positioned windows into the original transparent 810 × 455 design grid.
  frame?: [left: number, top: number, width: number, height: number];
  mask?: string;
  x: number;
  y: number;
  width: number;
  rotation: number;
  depth: number;
  blur: number;
  floatSeconds: number;
  enter: number;
  exit: number;
};

// Coordinates and widths are percentages of the stage. Depth 1 is the product plane.
const hoodieDetails: HeroDetail[] = [
  { asset: "droplet", x: 68, y: 12, width: 4.5, rotation: -24, depth: 0.42, blur: 1.3, floatSeconds: 4.4, enter: 0.08, exit: 0.10 },
  { asset: "cord", x: 16, y: 78, width: 26, rotation: -24, depth: 0.7, blur: 0.6, floatSeconds: 3.7, enter: 0.04, exit: 0.06 },
  { asset: "zipper", x: 19, y: 23, width: 11, rotation: -12, depth: 0.94, blur: 0, floatSeconds: 3.1, enter: 0.02, exit: 0.04 },
  { asset: "emblem", x: 84, y: 25, width: 19, rotation: 16, depth: 0.86, blur: 0, floatSeconds: 3.5, enter: 0.10, exit: 0.08 },
  { asset: "crimson", x: 87, y: 78, width: 28, rotation: -30, depth: 1.5, blur: 1.5, floatSeconds: 2.8, enter: 0, exit: 0 },
  { asset: "shard", x: 6, y: 58, width: 9, rotation: 45, depth: 1.8, blur: 2.4, floatSeconds: 2.4, enter: 0.14, exit: 0.02 },
];

const frozenDetails: HeroDetail[] = [
  { asset: "ribbon", frame: [4, 17, 281, 140], mask: "0 0, 100% 0, 100% 43%, 0 100%", x: 27, y: 74, width: 42, rotation: -36, depth: 0.36, blur: 2.5, floatSeconds: 4.9, enter: 0.11, exit: 0.09 },
  { asset: "crystal", frame: [311, 13, 125, 115], mask: "0 0, 100% 0, 100% 100%, 15% 100%, 0 70%", x: 12, y: 53, width: 8, rotation: 17, depth: 0.48, blur: 1.1, floatSeconds: 4.1, enter: 0.05, exit: 0.12 },
  { asset: "splash", frame: [428, 89, 222, 241], mask: "0 0, 25% 0, 59% 9%, 72% 24%, 100% 31%, 100% 85%, 69% 87%, 49% 100%, 0 100%, 0 94%, 50% 68%, 74% 42%, 47% 19%, 0 10%", x: 76, y: 55, width: 34, rotation: 7, depth: 0.8, blur: 0.3, floatSeconds: 3.7, enter: 0.03, exit: 0.04 },
  { asset: "ice", frame: [94, 113, 145, 133], mask: "25% 0, 100% 0, 100% 93%, 59% 100%, 0 100%, 0 20%", x: 19, y: 26, width: 16, rotation: -8, depth: 0.92, blur: 0, floatSeconds: 3.3, enter: 0.08, exit: 0.06 },
  { asset: "silver-m", frame: [594, 7, 208, 153], mask: "0 67%, 30% 0, 100% 0, 100% 100%, 0 100%", x: 78, y: 21, width: 15, rotation: 13, depth: 0.95, blur: 0, floatSeconds: 3.8, enter: 0.12, exit: 0.02 },
  { asset: "droplet", frame: [490, 62, 35, 27], x: 37, y: 11, width: 4, rotation: -21, depth: 0.61, blur: 0.6, floatSeconds: 3.9, enter: 0.17, exit: 0.05 },
  { asset: "ice-tip", frame: [253, 104, 72, 54], x: 18, y: 82, width: 10, rotation: 26, depth: 1.45, blur: 1.5, floatSeconds: 2.8, enter: 0.16, exit: 0.02 },
  { asset: "front-ice", frame: [657, 245, 126, 118], mask: "0 0, 100% 0, 100% 100%, 44% 100%, 0 81%", x: 84, y: 79, width: 17, rotation: -16, depth: 1.68, blur: 1.9, floatSeconds: 2.6, enter: 0, exit: 0 },
];

// Demo prices in MNT and provisional product variants.
// Development copy only. Verify material, construction and sizing claims before publication.
export const products = [
  {
    id: "hoodie",
    name: "HARMAF 2025",
    category: "Гадуур хувцас",
    finish: "Хар",
    description: "100% хөвөн даавуун материал. Өндөр нягтралтай, зузаан бүтэцтэй бөгөөд хүчитгэсэн давхар оёдолтой. Сул эсгүүр, металл цахилгаан, цээжин хэсэгт HAR MAF эмблемтэй.",
    price: 250_000,
    image: `${cloudinary}/c_limit,w_1100,f_auto,q_auto:good/v1797953920/Black_Oversized_Hoodie_with_Angular_Emblem_uffks2.png`,
    localImage: "/products/hoodie.webp",
    alt: "Цээжиндээ HAR MAF эмблемтэй хар худи",
    backdrop: "HOODIE",
    typeSize: "32cqw",
    base: "#0c090a",
    shade: "#240d12",
    ambient: "#601120",
    light: "#a32336",
    details: hoodieDetails,
    accent: "#d5bd8e",
    size: "94%",
    variantLabel: "Хэмжээ",
    variants: ["S", "M", "L", "XL"],
    defaultVariant: "M",
  },
  {
    id: "beanie",
    name: "MOTR BEANIE",
    category: "Малгай",
    finish: "Хар",
    description: "70% акрил, 30% ноосон утасны хослолтой. Уян хатан, давхар нэхээстэй бүтэц нь толгойд эвтэйхэн сууж, хэт барихгүй. 54–62 см тойрогт тохирох чөлөөт хэмжээтэй.",
    price: 107_000,
    image: `${cloudinary}/c_limit,w_1100,f_auto,q_auto:good/v1797953920/Geometric_Emblem_Black_Beanie_lhkiyu.png`,
    localImage: "/products/beanie.webp",
    alt: "Нугалаасан дээрээ эмблемтэй хар сүлжмэл малгай",
    backdrop: "BEANIE",
    typeSize: "34cqw",
    base: "#080C12",
    shade: "#101C2B",
    ambient: "#29475D",
    light: "#547F99",
    details: frozenDetails,
    accent: "#DCECF5",
    size: "74%",
    height: "82%",
    variantLabel: "Хэмжээ",
    variants: ["Нэг размер"],
    defaultVariant: "Нэг размер",
  },
  {
    id: "ring",
    name: "HAR MAF RING",
    category: "Гоёл чимэглэл",
    finish: "Мөнгөлөг",
    description: "316L зэвэрдэггүй гангаар урласан, өнгөлсөн мөнгөлөг гадаргуутай. HAR MAF-ийн өнцөгт эмблемийг шингээсэн, хурц геометр хэлбэр бүхий металл хийц.",
    price: 290_000,
    image: `${cloudinary}/c_limit,w_1100,f_auto,q_auto:good/v1797953918/Distressed_Angular_M_Emblem_Ring_fom9vi.png`,
    localImage: "/products/ring.webp",
    alt: "Хуучруулсан өнгөлгөөтэй M хэлбэрийн мөнгөлөг бөгж",
    backdrop: "RING",
    typeSize: "44cqw",
    base: "#080809",
    shade: "#1a1a1b",
    ambient: "#363739",
    light: "#77787a",
    details: [
      { asset: "orbit", x: 50, y: 50, width: 97, rotation: -5, depth: 0.72, blur: 0, floatSeconds: 4, enter: 0.06, exit: 0.03 },
    ] as HeroDetail[],
    accent: "#e1e1df",
    size: "65%",
    variantLabel: "Өнгөлгөө",
    variants: ["Хуучруулсан мөнгөлөг"],
    defaultVariant: "Хуучруулсан мөнгөлөг",
  },
];

export type Product = (typeof products)[number];

const tugrik = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });

export function priceOf(value: number) {
  return `${tugrik.format(value)}\u00a0₮`;
}
