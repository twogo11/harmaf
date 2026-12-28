"use client";

import { useRef } from "react";
import Image from "next/image";
import { ArrowUp, ArrowUpRight } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import styles from "./site-footer.module.css";

const email = process.env.NEXT_PUBLIC_HAR_MAF_EMAIL?.trim();
const social = [
  ["Instagram", "https://www.instagram.com/harmaf_entertainment/"],
  ["YouTube", "https://www.youtube.com/@harmaf"],
  ["SoundCloud", "https://soundcloud.com/tengis-khangal"],
];

export default function SiteFooter() {
  const footer = useRef<HTMLElement>(null);
  useGSAP(() => {
    gsap.registerPlugin(ScrollTrigger);
    const root = footer.current!;
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const select = gsap.utils.selector(root);
      const merch = document.querySelector<HTMLElement>(".merch-track .hero")!;
      // Only the backdrop fades. The carousel controls remain interactive.
      gsap.to(merch, {
        "--outro": 1, ease: "none",
        scrollTrigger: { trigger: root, start: "top bottom", end: "top 50%", scrub: true },
      });
      const intro = gsap.timeline({
        scrollTrigger: { trigger: root, start: "top 94%", once: true },
      });
      intro.from(select("[data-intro]"), { opacity: 0, y: 12, duration: .62, stagger: .08, ease: "power2.out" })
        .from(select("nav a"), { opacity: 0, y: 10, duration: .5, stagger: .07, ease: "power2.out" }, .22)
        .from(select("hr"), { scaleX: 0, duration: .85, stagger: .1, ease: "power3.out" }, .3);
      // Wait for the lettering itself on tall footers and short screens.
      gsap.from(select("svg[data-signature]"), {
        yPercent: 102, duration: .95, ease: "power3.out",
        scrollTrigger: { trigger: select("[data-mask]")[0], start: "top 98%", once: true },
      });
      const reveal = () => { intro.progress(1); };
      root.addEventListener("focusin", reveal);
      return () => root.removeEventListener("focusin", reveal);
    });
    return () => media.revert();
  }, { scope: footer });

  return (
    <footer className={styles.footer} ref={footer}>
      <div className={styles.inner}>
        <div className={styles.mast} data-intro>
          <Image src="/hero/har-maf.webp" width={86} height={54} alt="HAR MAF" unoptimized />
          <span lang="en">ULAANBAATAR, MONGOLIA</span>
        </div>
        <hr />
        <div className={styles.columns}>
          <section data-intro>
            <h2>ХОЛБОО БАРИХ</h2>
            {email && <a className={styles.email} href={`mailto:${email}`}>{email}</a>}
            <p lang="en">HAR MAF ENTERTAINMENT</p>
          </section>
          <nav aria-labelledby="social-title">
            <h2 id="social-title" data-intro>СОШИАЛ СУВГУУД</h2>
            {social.map(([name, href]) => (
              <a key={name} href={href} target="_blank" rel="noopener noreferrer" lang="en">
                {name}<ArrowUpRight aria-hidden="true" strokeWidth={1.7} />
              </a>
            ))}
          </nav>
        </div>
        <hr />
        <div className={styles.credits}>
          <p>© 2026 HAR MAF ENTERTAINMENT. Бүх эрх хуулиар хамгаалагдсан.</p>
          <a href="#home" aria-label="Дээш буцах"><ArrowUp aria-hidden="true" strokeWidth={1.6} /></a>
        </div>
      </div>
      <div className={styles.mask} data-mask>
        <svg data-signature viewBox="0 0 1200 190" role="img" aria-label="HAR MAF 2026">
          <text x="6" y="178" textLength="1188" lengthAdjust="spacingAndGlyphs">HAR MAF 2026</text>
        </svg>
      </div>
    </footer>
  );
}
