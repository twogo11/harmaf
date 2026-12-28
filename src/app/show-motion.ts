import gsap from "gsap";

// Timeline time is measured in viewport heights after the artist handoff.
export const showScreens = 5.65;

export function createShowMotion(root: HTMLElement) {
  const select = gsap.utils.selector(root);
  const camera = select("[data-camera]")[0] as HTMLElement;
  const travel = { progress: 0 };
  let length = 0;
  function project() {
    camera.style.transform = `translateZ(${(travel.progress - 1) * length}px)`;
  }
  function resize(width: number, height: number) {
    const focal = Math.min(width * .86, height * .9);
    length = focal * 3.6;
    root.style.setProperty("--focal", focal + "px");
    root.style.setProperty("--length", length + "px");
    project();
  }
  const context = gsap.context(() => {}, root);
  const timeline = gsap.timeline({ paused: true, defaults: { ease: "sine.inOut" } });
  context.add(() => {
    const identity = select("[data-identity]");
    const cover = select("[data-cover] img");
    const lineup = select("[data-lineup]");
    const venue = select("[data-venue]");
    timeline
      .to(travel, { progress: 1, duration: 1.9, ease: "power1.inOut", onUpdate: project }, 0)
      .to(select("[data-seal]"), { autoAlpha: 0, scale: 1.16, duration: .34 }, 1.26)
      .fromTo(select("[data-shade]"), { opacity: 0 }, { opacity: .82, duration: .85 }, 1.42)
      .fromTo(select("[data-trim]"), { autoAlpha: 0 }, { autoAlpha: 1, duration: .4 }, 1.76)
      .fromTo(identity, { autoAlpha: 0 }, { autoAlpha: 1, duration: .46 }, 1.54)
      .fromTo(cover, { scale: .36, rotationY: 14 }, { scale: 1, rotationY: 0, duration: .76 }, 1.54)
      .fromTo(select("[data-echo]"), { xPercent: 10, opacity: 0 }, { xPercent: 0, opacity: 1, duration: .7 }, 1.88)
      .to(select("[data-cover]"), { "--move": 1, duration: .56 }, 2.32)
      .to(cover, { scale: .78, rotationY: -5, duration: .56 }, 2.32)
      .fromTo(select("[data-info-show] > *"), { y: 26, autoAlpha: 0 },
        { y: 0, autoAlpha: 1, duration: .36, stagger: .065 }, 2.55)
      .to(identity, { autoAlpha: 0, scale: 1.08, duration: .42 }, 3.49)
      .fromTo(lineup, { autoAlpha: 0 }, { autoAlpha: 1, duration: .32 }, 3.76)
      .fromTo(select("[data-performer]"), {
        xPercent: i => i % 2 ? 68 : -68, scale: .69,
      }, { xPercent: 0, scale: 1, duration: .53, stagger: .045 }, 3.72)
      .fromTo(select("[data-lineup] li"), { yPercent: 50, opacity: 0 },
        { yPercent: 0, opacity: 1, duration: .26, stagger: .029 }, 3.8)
      .to(select("[data-performer]"), { yPercent: i => i % 2 ? 7 : -6, duration: .75 }, 4.42)
      .to(lineup, { autoAlpha: 0, scale: 1.12, duration: .4 }, 4.84)
      .to(select("[data-shade]"), { opacity: .61, duration: .46 }, 4.96)
      .fromTo(venue, { autoAlpha: 0 }, { autoAlpha: 1, duration: .35 }, 5.13)
      .fromTo(select("[data-venue] > :not(svg)"), { y: 32, opacity: 0 },
        { y: 0, opacity: 1, duration: .34, stagger: .06 }, 5.13);
  });
  return {
    resize,
    render(time: number) { timeline.time(Math.max(0, time), false); },
    destroy() {
      timeline.revert();
      context.revert();
      camera.style.removeProperty("transform");
    },
  };
}
