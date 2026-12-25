"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, type CSSProperties, type MouseEvent } from "react";
import { artists, portraitSources, type Artist } from "./artists";
import styles from "./artist-archive.module.css";

type Pin = readonly [x: number, y: number];

const layout = {
  "168": [[48, 18], [50, 13]],
  "290": [[21, 21], [18, 16]],
  cili: [[73, 18], [82, 18]],
  bekatrina: [[89, 34], [82, 37]],
  baatarfly: [[11, 48], [18, 36]],
  xomboo: [[30, 44], [18, 57]],
  nma: [[69, 43], [82, 57]],
  mergen: [[34, 74], [18, 79]],
  cozyslashclot: [[54, 73], [50, 78]],
  hxsoyvm: [[76, 71], [82, 79]],
} satisfies Record<Artist["slug"], readonly [Pin, Pin]>;

function Threads({ mobile = false }: { mobile?: boolean }) {
  const [cx, cy] = mobile ? [50, 45] : [51, 50];
  return (
    <svg className={mobile ? styles.mobileThreads : styles.threads}
      viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      {artists.map(({ slug }) => {
        const [x, y] = layout[slug][mobile ? 1 : 0];
        return <path key={slug} data-thread={slug}
          d={`M ${cx} ${cy} Q ${(cx + x) / 2} ${(cy + y) / 2 + 1.1} ${x} ${y}`}
          vectorEffect="non-scaling-stroke" />;
      })}
    </svg>
  );
}

export default function ArtistBoard() {
  const scene = useRef<HTMLDivElement>(null);
  const plane = useRef<HTMLDivElement>(null);
  const perspective = useRef<HTMLDivElement>(null);
  const travel = useRef<Animation | null>(null);
  const router = useRouter();

  useEffect(() => {
    const board = scene.current!;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let intersecting = false;
    let timer = 0;

    function scheduleDip() {
      window.clearTimeout(timer);
      delete board.dataset.dip;
      if (!intersecting || document.hidden || motion.matches) return;
      timer = window.setTimeout(() => {
        board.dataset.dip = "";
        timer = window.setTimeout(scheduleDip, 450);
      }, 15000 + Math.random() * 25000);
    }

    const observer = new IntersectionObserver(([entry]) => {
      intersecting = entry.isIntersecting;
      if (intersecting) board.dataset.lit = "";
      scheduleDip();
    }, { threshold: 0.12 });
    observer.observe(board);
    document.addEventListener("visibilitychange", scheduleDip);
    motion.addEventListener("change", scheduleDip);

    return () => {
      observer.disconnect();
      window.clearTimeout(timer);
      travel.current?.cancel();
      travel.current = null;
      document.removeEventListener("visibilitychange", scheduleDip);
      motion.removeEventListener("change", scheduleDip);
    };
  }, []);

  function highlight(slug: string, active: boolean) {
    plane.current?.querySelectorAll(`[data-thread="${slug}"]`).forEach(thread => {
      thread.toggleAttribute("data-highlighted", active);
    });
  }

  function openPortrait(event: MouseEvent<HTMLAnchorElement>, slug: string) {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    event.preventDefault();
    if (travel.current) return;

    const board = scene.current!.getBoundingClientRect();
    const portrait = event.currentTarget.getBoundingClientRect();
    const scale = 1.28;
    const x = (board.width / 2 - (portrait.left + portrait.width / 2 - board.left)) * scale;
    const y = Math.max(-board.height * .25, Math.min(board.height * .25,
      (board.height / 2 - (portrait.top + portrait.height / 2 - board.top)) * scale));
    const path = `/artists/${slug}`;
    router.prefetch(path);
    const animation = plane.current!.animate([
      { transform: "none" },
      { transform: `translate3d(${x}px, ${y}px, 0) scale(${scale})` },
    ], { duration: 460, easing: "cubic-bezier(.25,.75,.25,1)", fill: "forwards" });
    travel.current = animation;
    animation.onfinish = () => {
      router.push(path);
    };
  }

  return (
    <section className={styles.room} id="artists" aria-labelledby="artists-title">
      <div ref={scene} className={styles.scene}
        onPointerMove={event => {
          if (event.pointerType !== "mouse" || travel.current ||
            window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
          const bounds = event.currentTarget.getBoundingClientRect();
          perspective.current?.style.setProperty("--shift-x", `${(event.clientX - bounds.left - bounds.width / 2) / bounds.width * 10}px`);
          perspective.current?.style.setProperty("--shift-y", `${(event.clientY - bounds.top - bounds.height / 2) / bounds.height * 8}px`);
        }}
        onPointerLeave={() => {
          perspective.current?.style.removeProperty("--shift-x");
          perspective.current?.style.removeProperty("--shift-y");
        }}>
        <div className={styles.lamp} aria-hidden="true"><i /></div>
        <div ref={plane} className={styles.camera}>
          <div ref={perspective} className={styles.board}>
            <h2 className={styles.heading} id="artists-title">HAR MAF <span>АРХИВ</span></h2>
            <span className={styles.artistLabel}>Уран бүтээлчид</span>
            <span className={styles.producerLabel}>Продюсерууд</span>
            <Threads /><Threads mobile />
            <div className={styles.hub}>
              <Image src="/hero/har-maf.webp" width={58} height={36} unoptimized alt="HAR MAF" />
            </div>
            <div className={styles.archiveNote} aria-hidden="true">Улаанбаатар<br />Архив</div>
            <div className={styles.emptyPrint} aria-hidden="true" />
            <div className={styles.emptySleeve} aria-hidden="true" />
            {artists.map((artist, index) => {
              const [[x, y], [mx, my]] = layout[artist.slug];
              return (
                <Link key={artist.slug} href={`/artists/${artist.slug}`} prefetch={false}
                  id={`portrait-${artist.slug}`}
                  className={styles.pin}
                  aria-label={artist.name}
                  data-role={artist.role} data-featured={artist.slug === "168" || undefined}
                  style={{
                    "--x": `${x}%`, "--y": `${y}%`, "--mx": `${mx}%`, "--my": `${my}%`,
                    "--angle": `${[-5, 7, -6, 4, -8, 4, -5, -5, 4, -4][index]}deg`,
                  } as CSSProperties}
                  onClick={event => openPortrait(event, artist.slug)}
                  onMouseEnter={() => highlight(artist.slug, true)}
                  onMouseLeave={event => highlight(artist.slug, event.currentTarget === document.activeElement)}
                  onFocus={() => highlight(artist.slug, true)}
                  onBlur={event => highlight(artist.slug, event.currentTarget.matches(":hover"))}>
                  <div className={styles.print}>
                    {/* Cloudinary serves format and size variants from the supplied original. */}
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={artist.image} srcSet={portraitSources(artist, [160, 320, 480])}
                      sizes="(max-width: 680px) 27vw, 14vw" alt="" loading="lazy" decoding="async"
                      width={240} height={240} />
                    <span>{artist.name}</span>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
        <div className={styles.lighting} aria-hidden="true" />
        <div className={styles.darkness} aria-hidden="true" />
      </div>
    </section>
  );
}
