"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { previousShow as show, upcomingShow as next } from "./live-events";
import styles from "./live-shows.module.css";

export function UpcomingShows() {
  const background = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const video = background.current!;
    const marker = document.getElementById("shows")!;
    const modal = document.querySelector<HTMLDialogElement>("#show-player")!;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false;
    function sync() {
      if (!visible || motion.matches || modal.open || document.hidden || next) {
        video.pause();
        return;
      }
      if (!video.hasAttribute("src")) video.src = show.teaser;
      void video.play().catch(() => {});
    }
    const prepare = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      if (!motion.matches && !next && !video.hasAttribute("src")) {
        video.preload = "metadata";
        video.src = show.teaser;
      }
      prepare.disconnect();
    }, { rootMargin: "100% 0px" });
    prepare.observe(marker);
    // This range enters at the start of the handoff and leaves with the sticky stage.
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.intersectionRatio >= 0.001;
      sync();
    }, { threshold: 0.001 });
    observer.observe(document.querySelector("[data-live-range]")!);
    motion.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);
    modal.addEventListener("close", sync);
    return () => {
      observer.disconnect();
      prepare.disconnect();
      motion.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
      modal.removeEventListener("close", sync);
      video.pause();
    };
  }, []);

  return (
    <section className={styles.upcoming} data-live aria-labelledby="shows-title">
      <div className={styles.footage} data-footage>
        <Image fill unoptimized src={next?.poster ?? show.poster} alt="" />
        <video ref={background} data-atmosphere-video muted loop playsInline preload="none" aria-hidden="true"
          onPlaying={e => { e.currentTarget.style.opacity = "1"; }}
          onError={e => { e.currentTarget.style.opacity = "0"; }} />
      </div>
      <div className={styles.headline} data-headline>
        <p className={styles.label}>HAR MAF® / LIVE EXPERIENCE</p>
        <h2 id="shows-title">UPCOMING<br />SHOWS</h2>
      </div>
      <div className={styles.status} data-status>
        {next ? (
          <>
            <strong>{next.title}</strong>
            <p>{next.date} · {next.time} · {next.venue}</p>
            {next.ticketUrl && <a href={next.ticketUrl}>ТАСАЛБАР ↗</a>}
          </>
        ) : (
          <>
            <strong>COMING SOON</strong>
            <p>Дараагийн тоглолтын мэдээлэл тун удахгүй.</p>
          </>
        )}
      </div>
      <p className={styles.location} data-location>{next?.location ?? "ULAANBAATAR, MONGOLIA"}</p>
    </section>
  );
}

export function PreviousShow() {
  const dialog = useRef<HTMLDialogElement>(null);
  const player = useRef<HTMLVideoElement>(null);
  const watch = useRef<HTMLButtonElement>(null);
  function openPlayer() {
    document.querySelector<HTMLVideoElement>("[data-atmosphere-video]")?.pause();
    dialog.current!.showModal();
    const video = player.current!;
    video.src = show.teaser;
    video.muted = false;
    void video.play().catch(() => {});
  }
  function closePlayer() {
    const video = player.current!;
    video.pause();
    video.removeAttribute("src");
    video.load();
    watch.current?.focus({ preventScroll: true });
  }

  return (
    <section className={styles.previous} aria-labelledby="past-title">
      <Image className={styles.poster} unoptimized width={1254} height={1254}
        src={show.poster} alt={show.title + " — " + show.date} />
      <div className={styles.details}>
        <div className={styles.kicker}><span>001 — PREVIOUS SHOW</span><span>ТОГЛОЛТ ДУУССАН</span></div>
        <h2 id="past-title">{show.title}</h2>
        <div className={styles.facts}>
          <p>{show.date}<span>{show.time}</span></p>
          <p>{show.venue}<span>{show.location}</span></p>
        </div>
        <p className={styles.label}>LIVE PERFORMANCE / DJ SETS</p>
        <p className={styles.description}>{show.description}</p>
        <ul className={styles.lineup}>{show.lineup.map(name => <li key={name}>{name}</li>)}</ul>
        <div className={styles.actions}>
          <button type="button" ref={watch} onClick={openPlayer} aria-haspopup="dialog">WATCH TEASER <span>↗</span></button>
          {show.infoUrl && <a href={show.infoUrl}>ТОГЛОЛТЫН МЭДЭЭЛЭЛ</a>}
        </div>
      </div>
      <dialog id="show-player" className={styles.player} ref={dialog} onClose={closePlayer} aria-label={show.title}>
        <button type="button" onClick={() => dialog.current?.close()} aria-label="Хаах">×</button>
        <video controls playsInline preload="none" ref={player} aria-label={show.title} />
      </dialog>
    </section>
  );
}
