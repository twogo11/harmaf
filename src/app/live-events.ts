export type LiveEvent = {
  id: string;
  title: string;
  status: "past" | "upcoming";
  date: string;
  time: string;
  venue: string;
  location: string;
  description: string;
  poster: string;
  teaser: string;
  lineup: string[];
  infoUrl?: string;
  ticketUrl?: string;
};

export const liveLogo = "https://res.cloudinary.com/do7jyitxi/image/upload/v1793716338/590b9c53-4856-4932-a5ae-42d3b58dc6b2_1_vtd76b.png";

export const upcomingShow: LiveEvent | null = null;

export const previousShow: LiveEvent = {
  id: "xap-2026",
  status: "past",
  title: "ХАР МАФ LIVE SHOW",
  date: "26.11.2026",
  time: "19:00 — 01:00",
  venue: "On'n Off Production House",
  location: "Ulaanbaatar, Mongolia",
  description: "Улаанбаатар хотын андерграунд урсгалын өвөрмөц өнгө төрх, дуугаралттай артистууд нэг тайзнаа нэгдсэн LIVE PERFORMANCE & DJ SETS үдэш.",
  poster: "https://res.cloudinary.com/do7jyitxi/image/upload/v1798313762/hrmff_yqyf3y.png",
  teaser: "https://res.cloudinary.com/do7jyitxi/video/upload/v1798026960/GET_READY_FOR_THE_NEXT_BATTLE_Harmaf_11-26-2026_fcm68x.mp4",
  lineup: ["QUAD", "COZY", "TOYGIRL", "SINUSOID", "BRIM SQUAD", "2006", "NMA", "KADE X GREY", "168", "BEKATRINA", "CILI", "BUSKA"],
  infoUrl: "https://portal.mn/events/xap",
};
