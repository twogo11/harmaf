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
  // Select once so the CRT preload and the hero share one decoder.
  const mobile = matchMedia("(pointer: coarse) and (max-width: 1024px)").matches;
  if (mobile) {
    video.addEventListener("error", () => {
      if (!video) return;
      video.src = source;
      if (video.isConnected) void video.play().catch(() => {});
    }, { once: true });
  }
  video.src = mobile
    ? source.replace("/upload/", "/upload/c_scale,w_1280,fps_30,vc_h264,ac_none,q_auto:good/")
    : source;
  return video;
}
