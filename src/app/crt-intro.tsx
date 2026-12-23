"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { preloadHeroVideo } from "./hero-video";
import styles from "./crt-intro.module.css";

export default function CrtIntro() {
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (pathname !== "/") return;
    const elements = [document.documentElement, document.body];
    const previous = elements.map(element => ({
      value: element.style.getPropertyValue("overflow"),
      priority: element.style.getPropertyPriority("overflow"),
    }));
    elements.forEach(element => element.style.setProperty("overflow", "hidden"));
    return () => elements.forEach((element, index) => {
      const { value, priority } = previous[index];
      if (value) element.style.setProperty("overflow", value, priority);
      else element.style.removeProperty("overflow");
    });
  }, [pathname]);
  const [closing, setClosing] = useState(false);

  useEffect(() => {
    if (pathname !== "/") return;
    preloadHeroVideo();
    router.prefetch("/home");
    function onKey(event: KeyboardEvent) {
      if (event.key === "Enter" && !event.isComposing) {
        event.preventDefault();
        setClosing(true);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [router, pathname]);

  return (
    <div className={styles.intro} data-closing={closing}
      onAnimationEnd={event => {
        if (event.target === event.currentTarget && closing) router.replace("/home");
      }}>
      <div className={styles.monitor} aria-hidden="true">
        <div className={styles.top} />
        <div className={styles.gap} />
        <div className={styles.title} />
        <div className={styles.controls} />
        <div className={styles.bottom} />
      </div>
      <div className={styles.screen}>
        <div className={styles.signal} aria-label="HAR MAF" role="group">
          <div className={styles.top}><i /></div>
          <div className={styles.gap} />
          <div className={styles.title} />
          <div className={styles.controls}>
            <button type="button" aria-label="ЭХЛЭХ" onClick={() => setClosing(true)}>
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
            </button>
          </div>
          <div className={styles.bottom} />
        </div>
      </div>
    </div>
  );
}
