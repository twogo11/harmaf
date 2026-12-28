"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { artwork, artworkUrl } from "./artist-artwork";
import { artists, type Artist } from "./artists";
import { LiveShows } from "./live-shows";
import { createShowMotion, showScreens } from "./show-motion";
import { previewMotion } from "./motion-preference";
import styles from "./kinetic-type.module.css";

const sequence: [Artist["slug"], string][] = [
  ["168", "168"], ["bekatrina", "BEKATRINA"], ["cozyslashclot", "COZY"],
  ["290", "290"], ["nma", "NMA"], ["xomboo", "XOMBOO"], ["cili", "CILI"],
  ["baatarfly", "BAATARFLY"],
  // ["mergen", "MERGEN"], ["hxsoyvm", "HYSOM"],
];
// Preserve 190svh of entry, 66.5svh per artist, and 95svh of exit.
const screens = 1.9 + sequence.length * .665 + .95;
const timing = { screens, handoff: .7, land: 1.14 / screens, wall: 1.9 / screens, exit: 1 - .95 / screens };
const showStart = screens + timing.handoff;
const totalScreens = showStart + showScreens;
// Signed viewport-height fractions for each portrait's incoming position.
const elevations = [-.15, .13, -.17, .14, -.12, .17, -.14, .16, -.16, .13];
const portraits = sequence.map(([slug, name]) => ({
  name, image: artists.find(a => a.slug === slug)!.image, assets: artwork[slug] ?? [],
}));
const LETTERS = ["H", "A", "R", "M", "A", "F"];
const COLUMNS = Array.from({ length: 46 }, (_, i) => i - 16);
const clamp01 = (value: number) => Math.max(0, Math.min(1, value));
function smooth(value: number) {
  const t = clamp01(value);
  return t * t * (3 - 2 * t);
}

/**
 * Scroll-linked horizontal travel with a smooth ramp into and out of a constant
 * velocity middle. Reaches a whole number of column intervals so the periodic
 * typography resolves directly into center alignment without a reset or reversal.
 */
function travelFraction(p: number, start: number, end: number): number {
  const t = clamp01((p - start) / (end - start));
  const ramp = 0.18;
  const area = 1 - ramp;
  if (t <= ramp) {
    return (t / 2 - (ramp / (2 * Math.PI)) * Math.sin(Math.PI * t / ramp)) / area;
  }
  if (t <= 1 - ramp) {
    return (ramp / 2 + (t - ramp)) / area;
  }
  const u = t - (1 - ramp);
  const remaining = (ramp - u) / 2 - (ramp / (2 * Math.PI)) * Math.sin(Math.PI * u / ramp);
  return (area - remaining) / area;
}

export default function KineticType({ children }: { children: ReactNode }) {
  const track = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = track.current!;
    const stage = root.querySelector<HTMLElement>("[data-stage]")!;
    const hero = root.querySelector<HTMLElement>("[data-video-hero]")!;
    const media = hero.querySelector<HTMLElement>("[data-hero-media]")!;
    const logo = hero.querySelector<HTMLElement>("[data-brand]")!;
    const live = stage.querySelector<HTMLElement>("[data-live]")!;
    const field = stage.querySelector<HTMLElement>("[data-field]")!;
    const columns = Array.from(root.querySelectorAll<HTMLElement>("[data-column]"));
    const images = Array.from(root.querySelectorAll<HTMLImageElement>("[data-portrait]"));
    const cards = Array.from(root.querySelectorAll<HTMLElement>("[data-card]"));
    const fronts = cards.map(card => card.querySelector("figure")!);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches && !previewMotion;
    if (reduced) {
      root.dataset.static = "";
      root.querySelector("[data-show-anchor]")!.removeAttribute("id");
      live.id = "shows";
      images.forEach((img, i) => {
        cards[i].hidden = false;
        img.loading = "lazy";
        img.src = portraits[i].image;
      });
      return;
    }

    gsap.registerPlugin(ScrollTrigger);
    const shows = createShowMotion(live);
    const sleeves = cards.map((card, i) =>
      Array.from(card.querySelectorAll<HTMLElement>("[data-sleeve]"), (el, j) => ({
        el, group: el.parentElement!, image: el.querySelector("img")!,
        asset: portraits[i].assets[j],
      }))
    );
    const visibility = new IntersectionObserver(entries => {
      for (const entry of entries) {
        entry.target.toggleAttribute("data-floating", entry.isIntersecting);
      }
    });
    sleeves.forEach(group => group.forEach(({ el }) => visibility.observe(el)));
    // Only refresh on explicit resize. All gallery slots have fixed geometry.
    ScrollTrigger.config({ autoRefreshEvents: "none" });
    let disposed = false;

    function measure() {
      const vw = stage.clientWidth;
      const vh = stage.clientHeight;
      shows.resize(vw, vh);
      const mobile = vw < 680;
      // Halve both intervals to keep the same cylinder radius and travel.
      const pitch = vw * (mobile ? .27 : vw < 1000 ? .145 : .095) / 2;
      const delta = (mobile ? .08 : vw < 1000 ? .105 : .072) / 2;
      const radius = pitch / delta;
      const perspective = 1.25 * radius;
      const line = vh * .82 * .86 / LETTERS.length;
      const width = Math.min(line * .94 * .66 / 2, pitch * .65);
      const ctx = document.createElement("canvas").getContext("2d")!;
      ctx.font = '900 100px "Big Shoulders Display"';
      const h = ctx.measureText("H");
      const fontSize = line * 94 / (h.actualBoundingBoxAscent + h.actualBoundingBoxDescent || 80);
      stage.style.setProperty("--type-font-size", fontSize + "px");
      stage.style.setProperty("--type-line", line + "px");
      stage.style.setProperty("--col-w", width + "px");
      stage.style.setProperty("--perspective", perspective + "px");
      LETTERS.forEach((letter, i) => {
        stage.style.setProperty("--sx-" + i, String(width * 100 / (ctx.measureText(letter).width * fontSize)));
      });
      return {
        vw, vh, mobile, pitch, delta, radius, perspective, line, width,
        heroHeight: hero.offsetHeight, logoWidth: logo.offsetWidth,
        startX: logo.offsetLeft + logo.offsetWidth / 2,
        startY: logo.offsetTop + logo.offsetHeight / 2,
        travel: mobile ? 8 : 12, limit: Math.ceil(.65 * vw / pitch) + 1,
      };
    }

    let m = measure();
    let progress = 0;
    // Keep only a short lookahead on phones while the hero is playing.
    // Prioritize the focal area when a visitor jumps directly into the sequence.
    const slot = (timing.exit - timing.wall) / portraits.length;
    let pending = 0;
    let remaining = images.length;
    function prepare() {
      if (disposed) return;
      const focus = (progress * totalScreens / timing.screens - timing.wall) / slot - .5;
      while (pending < 2) {
        let next = -1;
        images.forEach((img, i) => {
          if (img.hasAttribute("src") || (i >= 2 && (!progress || (m.mobile && i > focus + 3)))) return;
          if (next < 0 || Math.abs(i - focus) < Math.abs(next - focus)) next = i;
        });
        if (next < 0) return;
        const img = images[next];
        pending++;
        remaining--;
        img.src = portraits[next].image;
        void img.decode().catch(() => {}).finally(() => {
          pending--;
          prepare();
        });
      }
    }

    function render(value: number) {
      const previous = progress;
      progress = value;
      const screens = value * totalScreens;
      if (screens >= showStart || previous * totalScreens >= showStart) {
        shows.render(screens - showStart);
        if (screens >= showStart && previous * totalScreens >= showStart) return;
      }
      const p = clamp01(screens / timing.screens);
      const t = clamp01((screens - timing.screens) / timing.handoff);
      const centerLogo = smooth(t / .52);
      if (t > 0 || live.style.visibility === "visible") {
        live.style.visibility = t > 0 ? "visible" : "hidden";
        field.style.opacity = String(1 - smooth(t / .38));
        live.style.opacity = String(smooth((t - .16) / .84));
      }
      const { land, wall, exit } = timing;
      const transfer = smooth(p / land);
      const lift = m.heroHeight * smooth(p / (land * .78));
      media.style.opacity = String(1 - smooth(p / (land * .74)));
      hero.style.transform = `translateY(${-lift}px)`;
      if (p > 0 && !hero.hasAttribute("data-moving")) hero.setAttribute("data-moving", "");
      const spread = smooth((p - land * .36) / (wall - land * .36)) * (1 - smooth((p - exit) / (1 - exit)));
      const reveal = smooth((p / land - .78) / .22);
      const offset = m.travel * travelFraction(p, land, exit);
      const growth = 1 + (.94 / (.82 * .86) - 1) * spread;
      const markWidth = 2 * m.width * growth * 1.3 * 282 / 277;
      // After the wall travels, a different column returns to center.
      const landingColumn = p < exit ? 0 : m.travel;
      const glyphMix = p < exit
        ? smooth((p - land) / (wall - land))
        : smooth((1 - p) / (1 - exit));
      columns.forEach((el, i) => {
        const s = COLUMNS[i] - offset;
        const distance = Math.abs(s);
        const center = distance < .5;
        const alpha = center ? reveal : smooth((spread * (m.limit + 1) - distance + .65) / 1.5);
        const visible = distance <= m.limit && alpha > 0;
        if (el.hidden === visible) el.hidden = !visible;
        if (!visible && COLUMNS[i] !== landingColumn) return;
        const angle = s * m.delta * spread;
        // Leave room for the central glyph as its neighbors unfold.
        const gap = Math.max(0, m.width * growth * .72 - m.pitch * spread);
        const x = m.radius * Math.sin(angle) + Math.sign(s) * gap;
        const z = -m.radius * (1 - Math.cos(angle));
        const sx = growth * (center ? 1 : spread);
        if (visible) {
          el.style.opacity = String(alpha);
          el.style.transform = `translate3d(${x}px,-50%,${z}px) rotateY(${angle}rad) scale(${sx},${growth})`;
          if (COLUMNS[i] === 0 || COLUMNS[i] === m.travel) {
            el.style.setProperty("--m-opacity", String(COLUMNS[i] === landingColumn ? glyphMix : 1));
          }
        }
        if (COLUMNS[i] !== landingColumn) return;
        const projection = m.perspective / (m.perspective - z);
        const dx = (m.vw / 2 + x * projection - m.startX) * transfer;
        const dy = (m.vh / 2 + m.line * growth * projection * (1 - centerLogo) / 2 - m.startY) * transfer;
        const scale = 1 + (markWidth * (1 + .45 * centerLogo) * projection / m.logoWidth - 1) * transfer;
        logo.style.transform = `translate3d(${dx}px,${lift + dy}px,0) rotateY(${angle}rad) scale(${scale})`;
        logo.style.opacity = String((1 - glyphMix) * (1 - smooth((t - .4) / .23)));
        logo.style.visibility = glyphMix === 1 ? "hidden" : "visible";
      });

      if (pending < 2 && remaining > 0) prepare();
      const position = (p - wall) / slot - .5 - smooth((wall - p) / (slot / 2));
      cards.forEach((card, i) => {
        const d = i - position;
        const active = Math.abs(d) < 1.65;
        if (card.hidden === active) card.hidden = !active;
        if (!active) return;
        const travel = d - .095 * Math.sin(2 * Math.PI * d);
        const depth = smooth(Math.abs(travel));
        const x = travel * m.vw * (m.mobile ? .68 : .445);
        const y = m.vh * elevations[i] * depth * (travel < 0 ? -.85 : 1);
        const rotation = m.mobile ? 0 : -7 * Math.sign(travel) * depth;
        const transform = `translate(-50%, -50%) perspective(1600px) translate3d(${x}px,${y}px,0) rotateY(${rotation}deg) scale(${1 - .25 * depth})`;
        fronts[i].style.zIndex = String(400 + Math.round(99 * (1 - depth)));
        fronts[i].style.transform = transform;
        for (const { el, group, image, asset } of sleeves[i]) {
          if (m.mobile && !asset.mobile) continue;
          // Prepare the adjacent groups before their artwork unfolds.
          if (!image.srcset) image.srcset = image.dataset.sources!;
          group.style.transform = transform;
          const distance = Math.abs(travel);
          const fold = smooth((distance - .08) / (.76 + asset.phase * .17));
          const pull = fold * (m.mobile ? 27 : 44);
          const lag = asset.parallax * (m.mobile ? .4 : 1);
          const dx = Math.sign(50 - asset.x) * pull;
          const dy = Math.sign(50 - asset.y) * pull * .52;
          el.style.transform = `translate3d(calc(${dx}% - ${x * lag}px),calc(${dy}% - ${y * lag}px),0) scale(${1 - fold * .17})`;
          group.style.opacity = String(1 - smooth((distance - .26) / (asset.layer === 5 ? .29 : .62)));
        }
      });
    }

    render(0);
    const trigger = ScrollTrigger.create({
      trigger: root, start: "top top", end: () => "+=" + (root.offsetHeight - stage.offsetHeight),
      onUpdate: self => render(self.progress),
      onRefresh: self => render(self.progress),
    });
    let frame = 0;
    const resize = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        m = measure();
        ScrollTrigger.refresh();
      });
    };
    window.addEventListener("resize", resize, { passive: true });
    document.fonts.ready.then(() => {
      if (disposed) return;
      m = measure();
      render(progress);
    });
    return () => {
      disposed = true;
      visibility.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      trigger.kill();
      shows.destroy();
    };
  }, []);

  return (
    <div ref={track} className={styles.track} style={{ height: `${100 * (1 + totalScreens)}svh` }}>
      <div id="artists" className={styles.anchor} style={{ top: `${100 * timing.screens * timing.wall}svh` }} />
      <div id="shows" data-show-anchor className={styles.showsAnchor} style={{ top: `${100 * showStart}svh` }} />
      <div data-live-range className={styles.showsAnchor} style={{ height: `${100 * (timing.handoff + showScreens)}svh` }} />
      <section data-stage className={styles.stage} aria-label="HAR MAF">
        {children}
        <div data-field className={styles.field} aria-hidden="true">
          {COLUMNS.map(column => (
            <div key={column} data-column={column} className={styles.column} hidden>
              {LETTERS.map((letter, i) => (
                <span className={styles.letter} data-i={i} key={i}>
                  {letter}
                </span>
              ))}
            </div>
          ))}
        </div>
        <div className={styles.galleryLayer}>
          {portraits.map(({ name, assets }, i) => (
            <div key={name} data-card className={styles.card} hidden>
              {assets.map(asset => (
                <div key={asset.path} className={styles.artwork} aria-hidden="true"
                  data-mobile={asset.mobile} style={{ zIndex: asset.layer * 100 }}>
                  <div data-sleeve={asset.type} className={styles.sleeve}
                    style={{
                      "--x": `${asset.x}%`, "--y": `${asset.y}%`,
                      "--mx": asset.x < 50 ? "4%" : "96%",
                      "--my": asset.y < 50 ? "-4%" : "104%",
                      width: `${asset.scale}%`, aspectRatio: asset.ratio,
                      "--rotation": `${asset.rotation}deg`,
                      "--drift": asset.intensity, "--period": `${asset.period}s`,
                      "--delay": `${-asset.period * asset.phase}s`,
                    } as CSSProperties}>
                    <div>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img alt="" decoding="async"
                        data-sources={[160, 240, 320, 480, 640].map(w => `${artworkUrl(asset.path, w)} ${w}w`).join(", ")}
                        sizes="(max-width: 679px) 23vw, min(24vw, 31svh)" />
                    </div>
                  </div>
                </div>
              ))}
              <figure>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img data-portrait alt={name} decoding="async" />
                <figcaption>
                  <span>{name}</span>
                  <span>{String(i + 1).padStart(2, "0")} / {String(portraits.length).padStart(2, "0")}</span>
                </figcaption>
              </figure>
            </div>
          ))}
        </div>
        <LiveShows />
      </section>
    </div>
  );
}
