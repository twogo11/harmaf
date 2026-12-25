"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect, useRef } from "react";
import { previewMotion } from "./motion-preference";
import styles from "./kinetic-type.module.css";

const LETTERS = ["H", "A", "R", "M", "A", "F"] as const;
const FIRST_COLUMN = -13;
const LAST_COLUMN = 19;
const COLUMNS = Array.from({ length: LAST_COLUMN - FIRST_COLUMN + 1 }, (_, i) => FIRST_COLUMN + i);

/** Monotone cubic Hermite interpolation through (t, value) control points. */
function curve(t: number, points: readonly (readonly [number, number])[]): number {
  const x = Math.max(0, Math.min(1, t));
  const n = points.length;
  const h: number[] = [];
  const slope: number[] = [];
  for (let i = 0; i < n - 1; i++) {
    h[i] = points[i + 1][0] - points[i][0];
    slope[i] = (points[i + 1][1] - points[i][1]) / h[i];
  }
  const tangent: number[] = new Array(n);
  tangent[0] = slope[0];
  tangent[n - 1] = slope[n - 2];
  for (let i = 1; i < n - 1; i++) {
    if (slope[i - 1] * slope[i] <= 0) {
      tangent[i] = 0;
    } else {
      const w1 = 2 * h[i] + h[i - 1];
      const w2 = h[i] + 2 * h[i - 1];
      tangent[i] = (w1 + w2) / (w1 / slope[i - 1] + w2 / slope[i]);
    }
  }
  let k = 0;
  while (k < n - 2 && x > points[k + 1][0]) k++;
  const u = (x - points[k][0]) / h[k];
  const u2 = u * u;
  const u3 = u2 * u;
  return (2 * u3 - 3 * u2 + 1) * points[k][1]
    + (u3 - 2 * u2 + u) * h[k] * tangent[k]
    + (-2 * u3 + 3 * u2) * points[k + 1][1]
    + (u3 - u2) * h[k] * tangent[k + 1];
}

const EXPAND_WIDTH = [[0, 0], [0.18, 0.10], [0.55, 0.20], [0.80, 0.45], [0.94, 1], [1, 1]] as const;
const EXPAND_HEIGHT = [[0, 0], [0.25, 0.25], [0.60, 0.72], [0.90, 1], [1, 1]] as const;
const EXPAND_SPACING = [[0, 0], [0.18, 0.20], [0.64, 0.40], [0.90, 0.85], [1, 1]] as const;
const EXPAND_REVEAL = [[0, 0], [0.25, 0.06], [0.64, 0.55], [0.90, 0.95], [1, 1]] as const;
const SHRINK_WIDTH = [[0, 0], [0.20, 0.45], [0.55, 0.82], [1, 1]] as const;
const SHRINK_HEIGHT = [[0, 0], [0.30, 0.50], [0.75, 0.90], [1, 1]] as const;
const SHRINK_SPACING = [[0, 0], [0.35, 0.45], [0.75, 0.85], [1, 1]] as const;
const SHRINK_REVEAL = [[0, 0], [0.35, 0.35], [0.75, 0.92], [1, 1]] as const;
const DISTORTION_IN = [[0, 0], [0.45, 0.45], [1, 1]] as const;
const DISTORTION_OUT = [[0, 0], [1, 1]] as const;

const clamp01 = (value: number) => Math.max(0, Math.min(1, value));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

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

type Metrics = {
  vw: number;
  vh: number;
  capW: number;
  capH: number;
  capInsetX: number;
  capInsetY: number;
  pitch: number;
  deltaTheta: number;
  radius: number;
  perspective: number;
  travelCols: number;
  growth: number;
  letterScales: number[];
  visibleColumns: number;
};

type ColumnRef = { el: HTMLDivElement; visible: boolean };

export default function KineticType() {
  const stage = useRef<HTMLElement>(null);
  const capsule = useRef<HTMLDivElement>(null);
  const columnRefs = useRef<(ColumnRef | null)[]>([]);

  useEffect(() => {
    const root = stage.current!;
    const cap = capsule.current!;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches && !previewMotion;
    if (reduced) return;

    gsap.registerPlugin(ScrollTrigger);

    // Phase 01 layout is static (no images, no dynamic content), so trigger
    // positions never change after the initial measurement. Disable ScrollTrigger's
    // auto-refresh listeners (resize/visibilitychange) which trigger redundant
    // layout reads during scrolling. This was the primary source of main-thread
    // long tasks. We explicitly call ScrollTrigger.refresh() on resize and font
    // load instead.
    ScrollTrigger.config({ autoRefreshEvents: "none" });

    let metrics: Metrics | null = null;
    let progress = 0;
    let disposed = false;

    function measure() {
      const vw = root.clientWidth || window.innerWidth;
      const vh = root.clientHeight || window.innerHeight;
      const mobile = vw < 680;
      const tablet = vw < 1000;

      const capW = mobile ? Math.max(0.28 * vw, 96) : Math.max(0.13 * vw, 120);
      const capH = 0.82 * vh;
      const capInsetX = (vw - capW) / 2;
      const capInsetY = (vh - capH) / 2;

      const pitch = mobile ? 0.27 * vw : tablet ? 0.145 * vw : 0.095 * vw;
      const deltaTheta = mobile ? 0.15 : tablet ? 0.105 : 0.072;
      const radius = pitch / deltaTheta;
      const perspective = 1.25 * radius;
      const travelCols = mobile ? 4 : tablet ? 5 : 6;

      // Calibrate the display face against real glyph metrics for optical alignment.
      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d");
      let capRatio = 0.8;
      let advances = [0.485, 0.478, 0.477, 0.745, 0.478, 0.406];
      if (ctx) {
        ctx.font = '900 100px "Big Shoulders Display"';
        const h = ctx.measureText("H");
        const measuredCap = h.actualBoundingBoxAscent + h.actualBoundingBoxDescent;
        if (measuredCap > 0) capRatio = measuredCap / 100;
        advances = LETTERS.map(letter => ctx.measureText(letter).width / 100);
      }

      const initialTypeH = 0.86 * capH;
      const linePitch = initialTypeH / LETTERS.length;
      const capTarget = linePitch * 0.94;
      const fontSize = capTarget / capRatio;
      const lineRatio = linePitch / fontSize;
      const colW = capTarget * 0.66;
      const letterScales = advances.map(advance => colW / (advance * fontSize));
      const growth = (0.94 * vh) / initialTypeH;

      root.style.setProperty("--type-font-size", `${fontSize.toFixed(2)}px`);
      root.style.setProperty("--type-line", lineRatio.toFixed(4));
      root.style.setProperty("--col-w", `${colW.toFixed(2)}px`);
      root.style.setProperty("--perspective", `${perspective.toFixed(1)}px`);
      LETTERS.forEach((_, i) => root.style.setProperty(`--sx-${i}`, letterScales[i].toFixed(4)));

      metrics = {
        vw, vh, capW, capH, capInsetX, capInsetY, pitch, deltaTheta,
        radius, perspective, travelCols, growth, letterScales,
        visibleColumns: Math.ceil(0.68 / deltaTheta) + 2,
      };
    }

    function render(p: number) {
      progress = p;
      const m = metrics;
      if (!m) return;

      const expand = clamp01((p - 0.08) / 0.22);
      const shrink = clamp01((p - 0.78) / 0.16);
      const widthFactor = p < 0.78 ? curve(expand, EXPAND_WIDTH) : 1 - curve(shrink, SHRINK_WIDTH);
      const heightFactor = p < 0.78 ? curve(expand, EXPAND_HEIGHT) : 1 - curve(shrink, SHRINK_HEIGHT);
      const spacing = p < 0.78 ? curve(expand, EXPAND_SPACING) : 1 - curve(shrink, SHRINK_SPACING);
      const reveal = p < 0.78 ? curve(expand, EXPAND_REVEAL) : 1 - curve(shrink, SHRINK_REVEAL);
      const distortion = p < 0.72
        ? curve(clamp01((p - 0.16) / 0.18), DISTORTION_IN)
        : 1 - curve(clamp01((p - 0.72) / 0.14), DISTORTION_OUT);

      const currentW = lerp(m.capW, m.vw * 1.16, widthFactor);
      const currentH = lerp(m.capH, m.vh * 1.16, heightFactor);
      const insetX = (m.vw - currentW) / 2;
      const insetY = (m.vh - currentH) / 2;
      const corner = Math.min(
        currentW / 2, currentH / 2,
        0.14 * m.vw * Math.pow(1 - widthFactor, 1.8),
      );
      cap.style.clipPath = `inset(${insetY.toFixed(2)}px ${insetX.toFixed(2)}px round ${corner.toFixed(2)}px)`;

      const offset = -m.travelCols * travelFraction(p, 0.26, 0.78);
      const growth = 1 + (m.growth - 1) * spacing;
      const duplicateCompression = 0.04 + 0.96 * reveal;
      const duplicateOpacity = reveal < 0.06 ? reveal / 0.06 : 1;
      const spreadFlat = spacing * (1 - distortion);
      const spreadCyl = spacing * distortion;

      for (let idx = 0; idx < COLUMNS.length; idx++) {
        const ref = columnRefs.current[idx];
        if (!ref) continue;
        const s = COLUMNS[idx] + offset;
        const isCenter = Math.abs(s) < 0.5;
        const visible = Math.abs(s) <= m.visibleColumns;
        if (visible !== ref.visible) {
          ref.el.style.visibility = visible ? "visible" : "hidden";
          ref.visible = visible;
        }
        if (!visible) continue;

        const angle = s * m.deltaTheta * spreadCyl;
        const worldX = m.radius * Math.sin(angle) + s * m.pitch * spreadFlat;
        const z = -m.radius * (1 - Math.cos(angle));
        const scaleX = growth * (isCenter ? 1 : duplicateCompression);
        const opacity = isCenter ? 1 : duplicateOpacity;

        ref.el.style.opacity = opacity.toFixed(3);
        ref.el.style.transform = `translate3d(${worldX.toFixed(2)}px, -50%, ${z.toFixed(2)}px) rotateY(${(angle * 57.29578).toFixed(2)}deg) scale(${scaleX.toFixed(4)}, ${growth.toFixed(4)})`;
      }
    }

    measure();
    render(0);

    const state = { p: 0 };
    const context = gsap.context(() => {
      const timeline = gsap.timeline({
        scrollTrigger: {
          trigger: root,
          start: "top top",
          end: () => `+=${Math.round(window.innerHeight * (window.innerWidth < 680 ? 3 : 4))}`,
          pin: true,
          pinSpacing: true,
          scrub: 0.9,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      });
      timeline
        .addLabel("initial", 0)
        .addLabel("expand", 0.08)
        .addLabel("multiply", 0.20)
        .addLabel("cylindrical", 0.30)
        .addLabel("align", 0.72)
        .addLabel("contract", 0.78)
        .addLabel("restored", 0.94)
        .to(state, {
          p: 1,
          duration: 1,
          ease: "none",
          onUpdate: () => render(state.p),
        }, 0);
    }, root);

    const refresh = () => {
      measure();
      render(progress);
      ScrollTrigger.refresh();
    };
    let resizeFrame = 0;
    const onResize = () => {
      window.cancelAnimationFrame(resizeFrame);
      resizeFrame = window.requestAnimationFrame(refresh);
    };
    window.addEventListener("resize", onResize, { passive: true });
    document.fonts.ready.then(() => {
      if (disposed) return;
      measure();
      render(progress);
    });

    return () => {
      disposed = true;
      window.cancelAnimationFrame(resizeFrame);
      window.removeEventListener("resize", onResize);
      context.revert();
      columnRefs.current = [];
    };
  }, []);

  return (
    <section className={styles.stage} id="artists" ref={stage} aria-label="HAR MAF">
      <div className={styles.capsule} ref={capsule}>
        <div className={styles.field}>
          {COLUMNS.map((columnIndex, index) => (
            <div
              key={columnIndex}
              data-column={columnIndex}
              className={styles.column}
              ref={el => {
                columnRefs.current[index] = el ? { el, visible: true } : null;
              }}
              aria-hidden="true"
            >
              {LETTERS.map((letter, i) => (
                <span className={styles.letter} data-i={i} key={i}>{letter}</span>
              ))}
            </div>
          ))}
        </div>
        <div className={styles.galleryLayer} aria-hidden="true" />
      </div>
    </section>
  );
}
