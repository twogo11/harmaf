"use client";

import { liveLogo } from "./live-events";
import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { preloadHeroVideo } from "./hero-video";
import { artists } from "./artists";
import styles from "./video-hero.module.css";

const introduction = [
  "HAR MAF бол Монголын уран бүтээлчдийн нэгдэл.",
  "Бид 2020 оноос HAR MAF нэрээр бүтээлээ гаргаж эхэлсэн.",
  "Хип хоп, Memphis, G-funk, электро, поп урсгалаар уран бүтээл туурвидаг.",
];
const members = artists.map(({ name }) => name);


export default function VideoHero({ navigation }: { navigation: ReactNode }) {
  const media = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  const [showChrome, setShowChrome] = useState(false);

  useEffect(() => {
    const host = media.current!;
    const video = preloadHeroVideo();
    const reveal = () => {
      setReady(true);
      setShowChrome(true);
    };
    const fallback = window.setTimeout(() => setShowChrome(true), 2500);
    video.addEventListener("loadeddata", reveal);
    host.append(video);
    if (video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA) reveal();
    void video.play().catch(() => undefined);

    // Pause the hero video when it is offscreen to stop decode/compositing work,
    // resume when it comes back into view. This avoids wasting GPU cycles on a
    // video the user cannot see while scrolling through the rest of the page.
    let observer: IntersectionObserver | null = null;
    if ("IntersectionObserver" in window) {
      observer = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          if (!entry) return;
          const visible = entry.intersectionRatio >= 0.001;
          host.parentElement?.toggleAttribute("data-offscreen", !visible);
          if (visible) {
            void video.play().catch(() => undefined);
          } else {
            video.pause();
          }
        },
        { threshold: 0.001 },
      );
      observer.observe(video);
    }

    return () => {
      clearTimeout(fallback);
      video.removeEventListener("loadeddata", reveal);
      if (observer) observer.disconnect();
      if (video.parentElement === host) {
        video.pause();
        video.remove();
      }
    };
  }, []);

  return (
    <section data-video-hero className={styles.hero} aria-label="HAR MAF" data-ready={ready} data-reveal={showChrome}>
      <div data-hero-media className={styles.media} ref={media} />
      <div className={styles.navigation}>{navigation}</div>
      <div data-brand className={styles.brand}>
        <Image src={liveLogo} width={736} height={745} loading="eager" unoptimized alt="HAR MAF" />
      </div>
      <div className={styles.intro} id="works">
        <h2>БИДНИЙ ТУХАЙ</h2>
        {introduction.map((line, index) => <p key={line} style={{ "--order": index } as CSSProperties}>{line}</p>)}
      </div>
      <div className={styles.members} id="members">
        <h2>ГИШҮҮД</h2>
        <ul>{members.map((name, index) => <li key={name} style={{ "--order": index } as CSSProperties}>{name}</li>)}</ul>
      </div>
      <div className={styles.corners}>
        <span>ULAANBAATAR, MONGOLIA</span>
        <span>HAR MAF © 2026</span>
      </div>
      <a className={styles.prompt} href="#artists">
        ЦААШ ҮЗЭХ <span aria-hidden="true">↓</span>
      </a>
    </section>
  );
}
