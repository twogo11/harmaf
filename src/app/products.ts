const cloudinary = "https://res.cloudinary.com/do7jyitxi/image/upload";

export type HeroDetail = {
  asset: string;
  // Frames use their own source sheet's coordinate system.
  sheet?: { src: string; width: number; height: number };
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

// Layout coordinates were measured on scaled previews of the transparent sheets.
const chrome = { src: `${cloudinary}/c_limit,w_1200,q_auto/v1798494449/Cinematic_Metallic_Water_and_Ribbon_Assets_s0f6yv.png`, width: 620, height: 349 };
const ruby = { src: `${cloudinary}/c_limit,w_1200,q_auto/v1798494425/Ruby_Liquid_Ribbons_with_Ice_Cubes_srj7ct.png`, width: 620, height: 413 };
const splash = { src: `${cloudinary}/c_limit,w_1200,q_auto/v1798494483/Glossy_Red_and_Silver_Splash_Element_Pack_tise6i.png`, width: 620, height: 310 };

const earringDetails: HeroDetail[] = [
  { asset: "wave", sheet: chrome, frame: [10, 1, 196, 83], mask: "0 0,100% 0,100% 87%,39% 80%,22% 100%,0 74%",
    x: 24, y: 24, width: 35, rotation: -21, depth: .54, blur: .5, floatSeconds: 5, enter: .07, exit: .04 },
  { asset: "veil", sheet: chrome, frame: [201, 8, 249, 92], mask: "0 90%,20% 51%,37% 0,100% 0,100% 74%,53% 82%,23% 100%,0 100%",
    x: 63, y: 73, width: 67, rotation: -11, depth: .72, blur: .25, floatSeconds: 4.5, enter: .03, exit: .08 },
  { asset: "star", sheet: chrome, frame: [77, 195, 119, 121], mask: "3% 50%,22% 44%,15% 15%,46% 40%,50% 0,55% 40%,85% 14%,60% 44%,100% 50%,58% 55%,86% 86%,55% 60%,50% 100%,45% 60%,17% 83%,40% 55%",
    x: 81, y: 26, width: 16, rotation: 13, depth: .92, blur: 0, floatSeconds: 3.7, enter: .12, exit: .02 },
  { asset: "drop", sheet: chrome, frame: [184, 292, 32, 29],
    x: 14, y: 66, width: 6, rotation: -21, depth: .86, blur: .2, floatSeconds: 3, enter: .1, exit: .12 },
];

const flaskDetails: HeroDetail[] = [
  { asset: "ruby", sheet: ruby, frame: [52, 34, 531, 366],
    mask: "9% 25%,30% 25%,46% 0,100% 0,100% 57%,84% 57%,76% 65%,58% 68%,66% 74%,60% 100%,0 100%,4% 75%,15% 61%,17% 45%,8% 43%",
    x: 50, y: 51, width: 91, rotation: -6, depth: .68, blur: 0, floatSeconds: 4.5, enter: .04, exit: .04 },
  { asset: "cube", sheet: ruby, frame: [96, 18, 104, 101],
    x: 16, y: 20, width: 16, rotation: 14, depth: .88, blur: .15, floatSeconds: 3.3, enter: .11, exit: .09 },
  { asset: "ice", sheet: ruby, frame: [382, 272, 139, 136],
    x: 84, y: 78, width: 23, rotation: -17, depth: .93, blur: .3, floatSeconds: 3.9, enter: .06, exit: .07 },
  { asset: "silver", sheet: ruby, frame: [514, 244, 47, 38],
    x: 91, y: 11, width: 7, rotation: 11, depth: .52, blur: .85, floatSeconds: 5, enter: .09, exit: .12 },
];

const pinDetails: HeroDetail[] = [
  { asset: "ribbon", sheet: splash, frame: [13, 7, 314, 161],
    mask: "0 0,100% 0,100% 50%,66% 50%,56% 27%,21% 76%,0 100%",
    x: 30, y: 27, width: 52, rotation: -17, depth: .52, blur: .4, floatSeconds: 4.7, enter: .05, exit: .1 },
  { asset: "crimson", sheet: splash, frame: [274, 203, 320, 104],
    mask: "0 55%,47% 49%,69% 42%,78% 0,100% 0,100% 100%,0 100%",
    x: 68, y: 77, width: 54, rotation: -13, depth: .82, blur: 0, floatSeconds: 3.5, enter: .03, exit: .06 },
  { asset: "foam", sheet: splash, frame: [14, 139, 215, 163],
    mask: "0 23%,60% 0,84% 12%,68% 64%,100% 92%,100% 100%,0 100%",
    x: 20, y: 66, width: 33, rotation: 12, depth: .64, blur: .25, floatSeconds: 4.2, enter: .13, exit: .03 },
  { asset: "spray", sheet: splash, frame: [407, 17, 172, 183],
    mask: "25% 0,100% 0,100% 52%,54% 65%,12% 74%,0 100%,0 58%,24% 35%",
    x: 83, y: 30, width: 28, rotation: 10, depth: .9, blur: .3, floatSeconds: 3.6, enter: .09, exit: .12 },
];

const preview = {
  price: null, variants: [], defaultVariant: "", variantLabel: "", finish: "",
};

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
  {
    ...preview,
    id: "earrings", name: "HAR MAF Earrings", category: "Гоёл чимэглэл",
    description: "HAR MAF-ийн шовх өнцөгтэй M эмблемийг хослуулсан мөнгөлөг ээмэг.",
    image: `${cloudinary}/c_crop,w_1490,h_490,g_center/c_limit,w_1000,q_auto/v1797953919/Chrome_M_Spike_Emblems_iqmufr.png`,
    alt: "Мөнгөлөг хос M ээмэг", backdrop: "EARRINGS", typeSize: "24cqw",
    base: "#050507", shade: "#0d0f13", ambient: "#252932", light: "#454953",
    details: earringDetails, accent: "#dce5f3", size: "88%",
  },
  {
    ...preview,
    id: "flask", name: "HAR MAF 206 Flask", category: "Дагалдах хэрэгсэл",
    description: "206 тэмдэглэгээтэй, мөнгөлөг гадаргуутай цуглуулгын сав.",
    image: `${cloudinary}/c_limit,w_900,q_auto/v1798494420/Brushed_Steel_Flask_with_Etched_206_Logo_la0coq_do0xyi.png`,
    alt: "206 тэмдэглэгээтэй сав", backdrop: "206", typeSize: "46cqw",
    base: "#080305", shade: "#180608", ambient: "#520817", light: "#a71323",
    details: flaskDetails, accent: "#f0b0b2", size: "73%", height: "80%",
  },
  {
    ...preview,
    id: "pin", name: "HAR MAF M Pin", category: "Гоёл чимэглэл",
    description: "M эмблемийн давхар хүрээ, алтан шаргал өнгө бүхий энгэрийн тэмдэг.",
    image: `${cloudinary}/c_limit,w_900,q_auto/v1797953920/Gold_Contour_Ring_M_Pin_r2xwa5.png`,
    alt: "Алтан шаргал M энгэрийн тэмдэг", backdrop: "M PIN", typeSize: "39cqw",
    base: "#050303", shade: "#120908", ambient: "#271110", light: "#492016",
    details: pinDetails, accent: "#e7b766", size: "82%",
  },
];

export type Product = (typeof products)[number];

const tugrik = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });

export function priceOf(value: number | null) {
  if (value === null) return "Үнэ зарлаагүй";
  return `${tugrik.format(value)}\u00a0₮`;
}
