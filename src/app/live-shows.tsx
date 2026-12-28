"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { artists, type Artist } from "./artists";
import { previousShow, upcomingShow } from "./live-events";
import styles from "./live-shows.module.css";

const event = upcomingShow ?? previousShow;
const portraits: Record<string, Artist["slug"]> = {
  COZY: "cozyslashclot", NMA: "nma", "168": "168", BEKATRINA: "bekatrina", CILI: "cili",
};
const performers = event.lineup.flatMap(name => {
  const artist = artists.find(a => a.slug === portraits[name]);
  return artist ? [{ name, image: artist.image }] : [];
});
const resize = (url: string, width: number) =>
  url.replace("/upload/", `/upload/c_limit,w_${width},q_auto/`);

const surfaces = [
  ["left", "HAR MAF", "UNDERGROUND", "LIVE SHOWS"],
  ["right", "HAR MAF LIVE", "MUSIC", "CULTURE"],
  ["ceiling", "LIVE SHOWS", "HAR MAF", "LIVE EXPERIENCE"],
  ["floor", "HAR MAF", "MONGOLIAN HIP HOP", "LIVE SHOWS"],
];

// Each SVG is a texture on a real plane. The first panel always faces the entrance.
function Tunnel() {
  return (
    <div className={styles.lens} aria-hidden="true">
      <div className={styles.camera} data-camera>
        <div className={styles.portal}>
          <Image src={resize(event.poster, 960)} alt="" fill unoptimized />
          <video data-atmosphere-video muted loop playsInline preload="none"
            onPlaying={e => { e.currentTarget.style.opacity = "1"; }}
            onError={e => { e.currentTarget.style.opacity = "0"; }} />
          <div className={styles.seal} data-seal>
            <Image src="/hero/har-maf.webp" width={170} height={106} alt="" unoptimized />
            <span>LIVE SHOWS</span>
          </div>
        </div>
        {surfaces.map(([side, ...words], i) => {
          const wall = i < 2;
          const reverse = i === 1 || i === 3;
          return (
            <div key={side} className={styles.plane} data-plane={side}>
              <svg viewBox={wall ? "0 0 3000 1000" : "0 0 1000 3000"} preserveAspectRatio="none">
                {words.map((word, j) => {
                  const offset = (reverse ? 2 - j : j) * 1000;
                  return (
                    <g key={word} transform={wall ? `translate(${offset} 0)` : `translate(0 ${offset})`}>
                      <path d="M0 18H1000M0 982H1000M18 0V1000M982 0V1000" stroke="#8e161b" strokeWidth="4" />
                      <path d="M46 64h104m700 0h104M46 936h104m700 0h104" stroke="#fa1c24" strokeWidth="12" />
                      <text x="53" y="795" textLength="894" lengthAdjust="spacingAndGlyphs"
                        fontSize="790" fill={j === 1 ? "#991118" : "#eb0815"}>{word}</text>
                      <text x="200" y="939" textLength="600" lengthAdjust="spacingAndGlyphs"
                        fontSize="86" fill={j === 1 ? "#fb1e26" : "#dfd8cd"}>
                        HAR MAF　 /　 ULAANBAATAR　 /　 0{j + 1}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function Lineup() {
  return (
    <section className={styles.lineup} data-lineup aria-label="Lineup">
      <div className={styles.photos} aria-hidden="true">
        {performers.map(({ image, name }) => (
          <figure key={name} data-performer>
            <Image unoptimized width={420} height={460} src={resize(image, 480)} alt="" />
            <figcaption>{name}</figcaption>
          </figure>
        ))}
      </div>
      <div className={styles.roster}>
        <h3 className={styles.label}>LINEUP　 /　 {event.date}</h3>
        <ul>{event.lineup.map(name => <li key={name}>{name}</li>)}</ul>
      </div>
    </section>
  );
}

function watchTeaser(show: typeof event) {
  const dialog = document.querySelector<HTMLDialogElement>("#show-player")!;
  document.querySelector<HTMLVideoElement>("[data-atmosphere-video]")?.pause();
  dialog.showModal();
  const player = dialog.querySelector("video")!;
  dialog.setAttribute("aria-label", show.title);
  player.setAttribute("aria-label", show.title);
  player.src = show.teaser;
  void player.play().catch(() => {});
}

export function LiveShows() {
  const scene = useRef<HTMLElement>(null);
  useEffect(() => {
    const root = scene.current!;
    const video = root.querySelector("video")!;
    const modal = document.querySelector<HTMLDialogElement>("#show-player")!;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false;
    function sync() {
      if (!visible || motion.matches || modal.open || document.hidden || !event.teaser) {
        video.pause();
        return;
      }
      if (!video.src) video.src = event.teaser;
      void video.play().catch(() => {});
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    observer.observe(document.querySelector("[data-live-range]")!);
    motion.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);
    modal.addEventListener("close", sync);
    return () => {
      observer.disconnect();
      motion.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
      modal.removeEventListener("close", sync);
      video.pause();
    };
  }, []);

  return (
    <section className={styles.scene} ref={scene} data-live aria-label="Live shows">
      <Tunnel />
      <div className={styles.shade} data-shade aria-hidden="true" />
      <div className={styles.trim} data-trim aria-hidden="true">
        <span>HAR MAF®　 /　 LIVE</span><span>{event.status === "past" ? "ARCHIVE" : "UPCOMING"}　—　{event.date}</span>
      </div>
      <section className={styles.identity} data-identity>
        <div className={styles.echo} aria-hidden="true" data-echo>HAR MAF</div>
        <div className={styles.cover} data-cover>
          <Image src={resize(event.poster, 1100)} width={1100} height={1100} unoptimized alt={event.title} />
        </div>
        <div className={styles.info} data-info-show>
          <p className={styles.label}>{event.status === "past" ? "ТОГЛОЛТ ДУУССАН" : "UPCOMING"}</p>
          <h2>{event.title}</h2>
          <div className={styles.facts}>
            <strong>{event.date}</strong>
            <div>{event.time}<br />{event.venue}</div>
          </div>
          <p className={styles.description}>{event.description}</p>
          {event.ticketUrl && event.status === "upcoming" && <a href={event.ticketUrl}>ТАСАЛБАР ↗</a>}
        </div>
      </section>
      <Lineup />
      <section className={styles.venue} data-venue>
        <svg className={styles.beams} viewBox="0 0 1000 600" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 0L500 300 1000 0M0 600L500 300 1000 600" />
          {[12, 46, 78, 105, 128, 148].map(d => (
            <rect key={d} x={d} y={d * .6} width={1000 - d * 2} height={600 - d * 1.2} />
          ))}
        </svg>
        <p className={styles.label}>{event.location}</p>
        <h3>{event.venue}</h3>
        <p>{event.date}　 /　 {event.time}</p>
        <div className={styles.actions}>
          {event.teaser && <button type="button" onClick={() => watchTeaser(event)} aria-haspopup="dialog">▶　WATCH TEASER</button>}
          {event.infoUrl && <a href={event.infoUrl} target="_blank" rel="noreferrer">VIEW EVENT ↗</a>}
        </div>
      </section>
    </section>
  );
}

export function ShowArchive() {
  const dialog = useRef<HTMLDialogElement>(null);
  const show = previousShow;
  return (
    <section className={styles.archive} aria-labelledby="past-title">
      <header>
        <h2 id="past-title">PREVIOUS SHOWS</h2>
        {!upcomingShow && <p>NEXT SHOW　 /　 <strong>COMING SOON</strong></p>}
      </header>
      <div className={styles.record}>
        <Image unoptimized width={144} height={144} src={resize(show.poster, 320)} alt={show.title} />
        <div><p className={styles.label}>{show.date}　 /　 {show.time}</p>
          <h3>{show.title}</h3><p>{show.venue} · {show.location}</p></div>
        <div className={styles.actions}>
          <button type="button" onClick={() => watchTeaser(show)} aria-haspopup="dialog">▶　WATCH TEASER</button>
          {show.infoUrl && <a href={show.infoUrl} target="_blank" rel="noreferrer">ТОГЛОЛТЫН МЭДЭЭЛЭЛ ↗</a>}
        </div>
      </div>
      <details className={styles.notes}>
        <summary>LINEUP　 /　 ТОГЛОЛТЫН ТУХАЙ</summary>
        <p>{show.description}</p>
        <p>{show.lineup.join("　/　")}</p>
      </details>
      <dialog id="show-player" className={styles.player} ref={dialog} aria-label={event.title}
        onClose={() => {
          const player = dialog.current!.querySelector("video")!;
          player.pause();
          player.removeAttribute("src");
          player.load();
        }}>
        <button type="button" onClick={() => dialog.current?.close()} aria-label="Хаах">×</button>
        <video controls playsInline preload="none" aria-label={event.title} />
      </dialog>
    </section>
  );
}
