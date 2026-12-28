import gsap from "gsap";
import { previewMotion } from "./motion-preference";
import { products } from "./products";

type Selection = { index: number; direction: number };

async function decode(image: HTMLImageElement) {
  try {
    await image.decode();
    return true;
  } catch {
    // Allow the product image's error handler to switch to its Cloudinary source.
    await new Promise((resolve) => requestAnimationFrame(resolve));
    return image.decode().then(() => true, () => false);
  }
}

export function createHeroMotion(root: HTMLElement, onSelect: (index: number) => void) {
  const motion = window.matchMedia(previewMotion ? "not all" : "(prefers-reduced-motion: reduce)");
  let generation = 0;
  const progress = root.querySelector<HTMLElement>(".progress-fill")!;
  const slides = products.map((product, index) => {
    const part = (name: string) => root.querySelector<HTMLElement>(`[data-${name}="${index}"]`)!;
    const art = part("art");
    const word = part("word");
    const atmosphere = part("atmosphere");
    const panels = [part("info"), part("buy")];
    const pieces = product.details.map((detail) => ({
      ...detail,
      element: root.querySelector<HTMLElement>(`[data-piece="${index}-${detail.asset}"]`)!,
    }));
    const count = part("count");
    const images = [art, ...pieces.map((piece) => piece.element)]
      .map((element) => element.querySelector("img")!);
    return {
      art, word, panels, count, pieces, images, atmosphere,
      thumb: part("thumb"),
      letters: Array.from(word.querySelectorAll("span")),
      fields: panels.flatMap((panel) => Array.from(panel.querySelectorAll("[data-reveal]"))),
      layers: [atmosphere, art, word, count, ...panels, ...pieces.map((piece) => piece.element)],
      ready: null as Promise<boolean[]> | null,
    };
  });

  function prepare(slide: typeof slides[number]) {
    if (!slide.ready) {
      slide.images.forEach(image => { image.loading = "eager"; });
      slide.ready = Promise.all(slide.images.map(decode));
    }
    return slide.ready;
  }
  let visible = false;
  let active = 0;
  let busy = false;
  let disposed = false;
  let queued: Selection | null = null;
  let master: gsap.core.Timeline | null = null;
  const idle: gsap.core.Tween[][] = [];
  const movers = slides.map(({ art, pieces }) =>
    [art, ...pieces.map(piece => piece.element)].map(parent => {
      const layer = parent.querySelector<HTMLElement>("[data-depth]")!;
      const depth = Number(layer.dataset.depth);
      const options = { duration: 0.36 - depth * 0.07, ease: "power3.out" };
      const x = gsap.quickTo(layer, "x", options);
      const y = gsap.quickTo(layer, "y", options);
      return {
        move(dx: number, dy: number) {
          x(dx * depth);
          y(dy * depth);
        },
        center() {
          x(0);
          y(0);
          x.tween.progress(1);
          y.tween.progress(1);
        },
        destroy() {
          x.tween.kill();
          y.tween.kill();
        },
      };
    })
  );
  const context = gsap.context(() => {
    for (const slide of slides) {
      const float = (target: Element, y: number, duration: number, rotation = 0) =>
        gsap.to(target, { y, rotation, duration, ease: "sine.inOut", yoyo: true, repeat: -1, paused: true });
      idle.push([
        float(slide.art.querySelector(".product-float")!, -7, 3.2),
        ...slide.pieces.map((piece) => float(
          piece.element.querySelector(".detail-float")!, -9 * piece.depth, piece.floatSeconds, piece.depth * 2,
        )),
      ]);
    }
  }, root);

  function move(x: number, y: number) {
    if (busy || motion.matches) return;
    for (const layer of movers[active]) layer.move(x, y);
  }

  function syncIdle() {
    idle.forEach((tweens, index) => {
      for (const tween of tweens) {
        if (motion.matches || index !== active) tween.pause(0);
        else if (visible) tween.play();
        else tween.pause();
      }
    });
  }

  // Reset percentages as well as pixels. GSAP caches both independently.
  function settle(index: number, visible: boolean) {
    const slide = slides[index];
    const neutral = { x: 0, y: 0, xPercent: 0, yPercent: 0, rotation: 0, rotationX: 0, scale: 1 };
    gsap.set(slide.layers, { ...neutral, autoAlpha: visible ? 1 : 0 });
    gsap.set([...slide.fields, ...slide.letters], { ...neutral, opacity: 1 });
    gsap.set(slide.thumb, { "--thumb-active": visible ? 1 : 0 });
    for (const mover of movers[index]) mover.center();
  }

  function reset() {
    generation++;
    queued = null;
    master?.kill();
    master = null;
    busy = false;
    active = 0;
    slides.forEach((_, index) => settle(index, index === 0));
    idle.flat().forEach(tween => tween.pause(0));
    gsap.set(progress, { scaleX: 1 / slides.length });
    gsap.set(root, { "--accent": products[0].accent });
    onSelect(0);
    syncIdle();
  }

  function finish() {
    master = null;
    busy = false;
    const next = queued;
    queued = null;
    if (next) void select(next);
  }

  async function select(request: Selection) {
    if (busy) {
      queued = request;
      return;
    }
    const { index, direction } = request;
    if (index === active) return;
    busy = true;
    const ticket = generation;
    const from = slides[active];
    const to = slides[index];
    const product = products[index];
    const previous = active;
    for (const mover of movers[previous]) mover.move(0, 0);
    active = index;
    const [, destination] = await Promise.all([prepare(from), prepare(to)]);
    if (disposed || ticket !== generation) return;
    if (!destination[0]) {
      // Keep the current product on screen if both local and remote sources failed.
      active = previous;
      to.ready = Promise.all(to.images.map(decode));
      finish();
      return;
    }

    const palette = { "--accent": product.accent };
    const fraction = (index + 1) / slides.length;
    const done = () => {
      settle(previous, false);
      settle(index, true);
      master = null;
      syncIdle();
      finish();
    };

    gsap.set(from.atmosphere, { zIndex: -3 });
    gsap.set(to.atmosphere, { zIndex: -2 });
    const timeline = gsap.timeline({ paused: true, defaults: { ease: "power3.out" }, onComplete: done });
    master = timeline;
    if (motion.matches) {
      timeline
        .to(from.layers, { autoAlpha: 0, duration: 0.22, ease: "sine.in" }, 0)
        .to(to.layers, { autoAlpha: 1, duration: 0.22, ease: "sine.out" }, 0)
        .set(root, palette, 0.11)
        .set(from.thumb, { "--thumb-active": 0 }, 0.11)
        .set(to.thumb, { "--thumb-active": 1 }, 0.11)
        .set(progress, { scaleX: fraction }, 0.11)
        .call(() => onSelect(index), [], 0.11)
        .play();
      return;
    }

    const order = direction > 0 ? "start" : "end";
    timeline
      .to(from.letters, {
        yPercent: 116, rotationX: -24, rotation: -4 * direction,
        duration: (i) => 0.39 + (i % 3) * 0.035,
        ease: "power3.in", stagger: { each: 0.058, from: order },
      }, 0)
      .set(from.art, { zIndex: 1 }, 0)
      .set(to.art, { zIndex: 2 }, 0)
      .to(from.art, {
        xPercent: -31 * direction, y: 26, rotation: -10 * direction,
        scale: 0.78, duration: 0.65, ease: "power3.inOut",
      }, 0.12)
      .to(from.art, { autoAlpha: 0, duration: 0.36, ease: "sine.inOut" }, 0.37)
      .set(root, palette, 0.54)
      .to(to.atmosphere, { autoAlpha: 1, duration: 0.92, ease: "sine.inOut" }, 0.16)
      .fromTo(to.art, { xPercent: 41 * direction, y: 30, rotation: 12 * direction, scale: 0.76 },
        { xPercent: -1 * direction, y: -3, rotation: -0.7 * direction, scale: 1.014, ease: "power4.out", duration: 0.68 }, 0.32)
      .to(to.art, { autoAlpha: 1, duration: 0.29, ease: "sine.out" }, 0.32)
      .to(to.art, { xPercent: 0, y: 0, rotation: 0, scale: 1, duration: 0.23, ease: "sine.inOut" }, 1)
      .set(to.word, { autoAlpha: 1 }, 0.40)
      .fromTo(to.letters, { yPercent: 114, rotationX: 29, rotation: 3 * direction },
        { yPercent: 0, rotationX: 0, rotation: 0, duration: 0.49, stagger: { each: 0.062, from: order }, ease: "expo.out" }, 0.40)
      .to(from.fields, { y: -16, opacity: 0, duration: 0.30, stagger: 0.019, ease: "power2.in" }, 0.09)
      .set(from.panels, { autoAlpha: 0 }, 0.54)
      .call(() => onSelect(index), [], 0.54)
      .set(to.panels, { autoAlpha: 1 }, 0.55)
      .fromTo(to.fields, { opacity: 0, y: 18 },
        { opacity: 1, y: 0, duration: 0.45, stagger: 0.032 }, 0.55)
      .to(from.thumb, { "--thumb-active": 0, duration: 0.32 }, 0.20)
      .to(to.thumb, { "--thumb-active": 1, duration: 0.46 }, 0.28)
      .to(from.count, { y: -12 * direction, autoAlpha: 0, duration: 0.21 }, 0.22)
      .fromTo(to.count, { y: 12 * direction, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.32 }, 0.43)
      .to(progress, { scaleX: fraction, duration: 0.76, ease: "power3.inOut" }, 0.18);

    for (const piece of from.pieces) {
      timeline.to(piece.element, {
        x: (piece.x - 50) * 2.5 - 36 * direction * piece.depth,
        y: (piece.y - 50) * 2.7, rotation: -32 * direction * piece.depth,
        scale: 0.64, autoAlpha: 0, duration: 0.54 - piece.depth * 0.1, ease: "power2.in",
      }, 0.08 + piece.exit);
    }
    for (const piece of to.pieces) {
      timeline.fromTo(piece.element, {
        x: (piece.x - 50) * 2.1 + 50 * direction * piece.depth, y: (piece.y - 50) * 2,
        rotation: 38 * direction * piece.depth, scale: 0.56, autoAlpha: 0,
      }, {
        x: 0, y: 0, rotation: 0, scale: 1, autoAlpha: 1,
        duration: 0.82 - 0.12 * piece.depth - piece.enter * 0.45,
        ease: piece.depth > 1 ? "power3.out" : "power2.out",
      }, 0.45 + piece.enter);
    }
    timeline.play();
  }

  function step(direction: number) {
    const base = queued?.index ?? active;
    void select({ index: (base + direction + slides.length) % slides.length, direction });
  }

  function onKey(event: KeyboardEvent) {
    if (!visible) return;
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    if (event.altKey || event.metaKey || event.ctrlKey || event.defaultPrevented) return;
    if (event.target !== document.body && !root.contains(event.target as Node)) return;
    if (root.getBoundingClientRect().bottom < window.innerHeight * 0.35) return;
    event.preventDefault();
    if (!event.repeat) step(event.key === "ArrowLeft" ? -1 : 1);
  }

  function followSystem() {
    master?.progress(1);
    movers[active].forEach(mover => mover.center());
    syncIdle();
  }

  syncIdle();
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    syncIdle();
  });
  observer.observe(root);
  const preload = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    slides.forEach(prepare);
    preload.disconnect();
  }, { rootMargin: "100% 0px" });
  preload.observe(root);
  motion.addEventListener("change", followSystem);
  document.addEventListener("keydown", onKey);
  return {
    step, move, reset,
    selectIndex: (index: number) => void select({ index, direction: Math.sign(index - active) || 1 }),
    destroy() {
      disposed = true;
      observer.disconnect();
      preload.disconnect();
      master?.kill();
      movers.flat().forEach(mover => mover.destroy());
      motion.removeEventListener("change", followSystem);
      document.removeEventListener("keydown", onKey);
      context.revert();
    },
  };
}
