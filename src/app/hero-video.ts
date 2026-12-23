const source = "https://res.cloudinary.com/do7jyitxi/video/upload/v1798040750/lv_0_20261223234435_qmr0bp.mp4";
let video: HTMLVideoElement | undefined;

export function preloadHeroVideo() {
  if (video) return video;

  video = document.createElement("video");
  video.preload = "auto";
  video.defaultMuted = true;
  video.muted = true;
  video.autoplay = true;
  video.loop = true;
  video.playsInline = true;
  video.setAttribute("aria-hidden", "true");
  video.src = source;
  return video;
}
