"use client";

import gsap from "gsap";
import { useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import { preloadHeroVideo } from "./hero-video";
import { liveLogo } from "./live-events";
import styles from "./crt-intro.module.css";

const sounds = [
  process.env.NEXT_PUBLIC_CRT_CLICK,
  process.env.NEXT_PUBLIC_CRT_SIGNAL,
  process.env.NEXT_PUBLIC_CRT_OFF,
];

// Use the same responsive slices for the casing, live picture and interference.
function Picture() {
  return (
    <div className={styles.picture} aria-hidden="true">
      <div className={styles.top}><i /></div>
      <div className={styles.gap} />
      <div className={styles.title} />
      <div className={styles.controls} />
      <div className={styles.bottom} />
    </div>
  );
}

export default function CrtIntro() {
  const router = useRouter();
  const pathname = usePathname();
  const root = useRef<HTMLDivElement>(null);
  const start = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (pathname !== "/") return;
    const intro = root.current!;
    const button = start.current!;
    const select = gsap.utils.selector(intro);
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const fine = matchMedia("(hover: hover) and (pointer: fine)");
    const elements = [document.documentElement, document.body];
    const previous = elements.map(el => el.style.overflow);
    elements.forEach(el => { el.style.overflow = "hidden"; });
    const video = preloadHeroVideo();
    const logo = new Image();
    logo.src = liveLogo;
    router.prefetch("/home");

    let locked = false;
    let timeline: gsap.core.Timeline | undefined;
    const audio: HTMLAudioElement[] = [];
    function cue(index: number) {
      const url = sounds[index];
      if (!url || video.volume === 0 || navigator.userActivation?.hasBeenActive === false) return;
      const sound = new Audio(url);
      sound.volume = .12;
      audio.push(sound);
      void sound.play().catch(() => {});
    }

    const reflection = select("[data-reflection]")[0];
    const moveX = gsap.quickTo(reflection, "xPercent", { duration: .65, ease: "power2.out" });
    const moveY = gsap.quickTo(reflection, "yPercent", { duration: .78, ease: "power2.out" });
    function reflect(event: PointerEvent) {
      if (locked || reduced.matches || !fine.matches || event.pointerType !== "mouse") return;
      moveX((event.clientX / innerWidth - .5) * 6);
      moveY((event.clientY / innerHeight - .5) * 5);
    }

    function activate() {
      if (locked) return;
      locked = true;
      button.disabled = true;
      intro.dataset.closing = "true";
      void video.play().catch(() => {});
      const enter = () => router.replace("/home");
      timeline = gsap.timeline();
      if (reduced.matches) {
        timeline.to(intro, { opacity: 0, duration: .18 }).call(enter);
        return;
      }
      cue(0);
      const raster = select("[data-raster]");
      const tear = select("[data-tear]");
      timeline
        .to(button, { scale: .975, duration: .08 }, 0)
        .to(button, { scale: 1, duration: .07 }, .08)
        .call(() => cue(1), [], .15)
        .set(select("[data-prompt]"), { opacity: 0 }, .15)
        .set(select("[data-status]"), { textContent: "ХОЛБОГДОЖ БАЙНА..." }, .15)
        .to(select("[data-boost]"), { opacity: .32, duration: .18 }, .15)
        .to(tear, { opacity: 1, x: 7, duration: .04 }, .15)
        .to(tear, { x: -4, duration: .04, repeat: 3, yoyo: true }, .19)
        .to(tear, { x: 0, opacity: 0, duration: .1 }, .35)
        .to(raster, { x: -2, duration: .05, repeat: 3, yoyo: true }, .2)
        .to(select("[data-secondary]"), { opacity: 0, duration: .19 }, .45)
        .to(select("[data-dim]"), { opacity: 1, duration: .23 }, .45)
        .call(() => cue(2), [], .7)
        .to(raster, { scaleY: .004, duration: .27, ease: "power3.in" }, .7)
        .to(select("[data-beam]"), { opacity: .93, duration: .075 }, .895)
        .set(raster, { opacity: 0 }, .975)
        .to(select("[data-beam]"), { scaleX: .006, duration: .185, ease: "power3.in" }, .98)
        .to(select("[data-beam]"), { opacity: 0, duration: .08 }, 1.13)
        // Prepare the destination while the compositor finishes fading the casing.
        .set(intro, { attr: { "data-fading": "" } }, 1.2)
        .call(enter, [], 1.26);
    }
    function key(event: KeyboardEvent) {
      if (event.key !== "Enter" || event.isComposing || event.altKey || event.ctrlKey || event.metaKey) return;
      event.preventDefault();
      if (!event.repeat) activate();
    }
    button.addEventListener("click", activate);
    window.addEventListener("keydown", key);
    intro.addEventListener("pointermove", reflect);
    return () => {
      button.removeEventListener("click", activate);
      window.removeEventListener("keydown", key);
      intro.removeEventListener("pointermove", reflect);
      timeline?.revert();
      button.disabled = false;
      delete intro.dataset.closing;
      delete intro.dataset.fading;
      moveX.tween.kill();
      moveY.tween.kill();
      audio.forEach(sound => sound.pause());
      elements.forEach((el, i) => { el.style.overflow = previous[i]; });
    };
  }, [pathname, router]);

  return (
    <div className={styles.intro} ref={root}>
      <div className={styles.monitor}><Picture /></div>
      <div className={styles.screen}>
        <div className={styles.raster} data-raster>
          <Picture />
          <div className={styles.boost} data-boost><Picture /></div>
          <div className={styles.tear} data-tear><Picture /></div>
          <div className={styles.dim} data-dim />
          <div className={styles.terminal} data-secondary role="group" aria-label="HAR MAF">
            <p lang="en">UNDERGROUND TRANSMISSION</p>
            <button ref={start} type="button" aria-label="ЭХЛЭХ" aria-describedby="crt-hint">
              <span data-prompt>
                <svg viewBox="0 0 51 7" fill="currentColor" aria-hidden="true">
                  <defs>
                    <path id="crt-e" d="M1 0h4v1H1zM0 1h1v1H0zM5 1h1v5H5V4H2V3h3zM0 5h1v1H0zM1 6h4v1H1z"/>
                    <path id="crt-x" d="M0 0h1v2H0zM5 0h1v2H5zM1 2h1v1H1zM4 2h1v1H4zM2 3h2v1H2zM1 4h1v1H1zM4 4h1v1H4zM0 5h1v2H0zM5 5h1v2H5z"/>
                  </defs>
                  <path d="M0 0h1v1H0zM1 1h1v1H1zM2 2h1v1H2zM3 3h1v1H3zM2 4h1v1H2zM1 5h1v1H1zM0 6h1v1H0z"/>
                  <use href="#crt-e" x="9"/><use href="#crt-x" x="18"/>
                  <path d="M27 6h1V5h1V0h5v7h-1V1h-3v5h-1v1h-2z"/>
                  <use href="#crt-e" x="36"/><use href="#crt-x" x="45"/>
                </svg>
              </span>
              <span data-status role="status" />
            </button>
            <small id="crt-hint">ENTER ДАРЖ ЭХЛЭЭРЭЙ</small>
          </div>
          <div className={styles.band} />
          <div className={styles.scan} />
        </div>
        <div className={styles.reflection} data-reflection />
        <div className={styles.beam} data-beam />
      </div>
    </div>
  );
}
