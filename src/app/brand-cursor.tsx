"use client";

import gsap from "gsap";
import { previewMotion } from "./motion-preference";
import { useEffect } from "react";

export default function BrandCursor() {
  useEffect(() => {
    const mouse = "(any-hover: hover) and (any-pointer: fine)";
    const allowed = window.matchMedia(previewMotion ? mouse : mouse + " and (prefers-reduced-motion: no-preference)");
    const root = document.documentElement;
    const cursor = new Image();
    cursor.alt = "";
    cursor.className = "brand-cursor";
    cursor.src = "/hero/har-maf.webp";
    const follow = { duration: 0.18, ease: "power3.out" };
    const moveX = gsap.quickTo(cursor, "x", follow);
    const moveY = gsap.quickTo(cursor, "y", follow);
    let ready = false;
    let visible = false;
    let scale = 1;
    let disposed = false;
    let pending: PointerEvent | null = null;

    function hide() {
      pending = null;
      if (!visible) return;
      visible = false;
      cursor.style.visibility = "hidden";
      root.classList.remove("has-brand-cursor");
    }

    // A modal dialog is in the browser's top layer, above any body z-index.
    function placeCursor() {
      const surface = document.querySelector("dialog[open]") ?? document.body;
      if (cursor.parentElement !== surface) surface.append(cursor);
    }

    function track(event: PointerEvent) {
      if (!allowed.matches || event.pointerType !== "mouse") return hide();
      if (!ready) {
        pending = event;
        return;
      }
      const target = event.target;
      if (!(target instanceof Element) || target.closest("input,textarea,select,[contenteditable]:not([contenteditable=false]),[role=textbox]")) {
        return hide();
      }
      const { clientX: x, clientY: y } = event;
      if (x < 0 || y < 0 || x >= innerWidth || y >= innerHeight) return hide();
      if (!visible) {
        placeCursor();
        moveX.tween.pause();
        moveY.tween.pause();
        gsap.set(cursor, { x, y, xPercent: -50, yPercent: -50, visibility: "visible" });
        visible = true;
        root.classList.add("has-brand-cursor");
      } else {
        moveX(x);
        moveY(y);
      }
      const hot = target.closest("button,a,[role=button],.product-stage,.drag-hint,.drop-image");
      const next = event.buttons & 1 ? 0.9 : hot ? 1.15 : 1;
      if (scale !== next) {
        scale = next;
        // quickTo uses individual properties. Animate both scale axes together on state changes.
        gsap.to(cursor, { scale, duration: 0.2, ease: "power3.out", overwrite: "auto" });
      }
    }

    const observer = new MutationObserver(() => { if (visible) placeCursor(); });
    observer.observe(document.body, { attributes: true, attributeFilter: ["open"], subtree: true });
    function initialize() {
      if (disposed || ready || !cursor.naturalWidth) return;
      ready = true;
      if (pending) track(pending);
      pending = null;
    }
    cursor.onload = initialize;
    cursor.decode().then(initialize, initialize);
    const events = ["pointermove", "pointerover", "pointerdown", "pointerup"] as const;
    for (const event of events) document.addEventListener(event, track, true);
    root.addEventListener("pointerleave", hide);
    document.addEventListener("pointercancel", hide);
    window.addEventListener("blur", hide);
    allowed.addEventListener("change", hide);
    return () => {
      disposed = true;
      cursor.onload = null;
      hide();
      observer.disconnect();
      for (const event of events) document.removeEventListener(event, track, true);
      root.removeEventListener("pointerleave", hide);
      document.removeEventListener("pointercancel", hide);
      window.removeEventListener("blur", hide);
      allowed.removeEventListener("change", hide);
      gsap.killTweensOf(cursor);
      cursor.remove();
    };
  }, []);
  return null;
}
