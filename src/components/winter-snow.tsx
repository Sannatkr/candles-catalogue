"use client";

import { useEffect, useRef } from "react";

/**
 * Snow over the whole shop in winter: one fixed canvas, no library.
 *
 * Flakes sit at three depths — far ones small, dim and slow, near ones larger
 * and quicker — and each sways on its own sine, so the fall never lines up
 * into rows. Scrolling lifts the flakes a little (near ones more), which is
 * what makes it feel like weather in front of the page rather than a video
 * laid on top. A moving pointer pushes nearby flakes aside.
 *
 * Kept cheap on purpose: one pre-drawn flake sprite stamped with drawImage,
 * 34 flakes on a phone and 70 on a desktop, pixel ratio capped at 1.5, the
 * loop stops while the tab is hidden, and it starts only once the page is
 * idle. Under reduced motion it never starts.
 */
export function WinterSnow() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // A soft, filled flake in a pale ice blue: pure white vanishes on the
    // frost-white page, and a white core with a dark rim reads as a bubble.
    const sprite = document.createElement("canvas");
    sprite.width = sprite.height = 32;
    const s = sprite.getContext("2d")!;
    const g = s.createRadialGradient(16, 16, 0, 16, 16, 16);
    g.addColorStop(0, "rgba(236,243,250,1)");
    g.addColorStop(0.4, "rgba(206,221,238,0.95)");
    g.addColorStop(0.75, "rgba(176,196,222,0.35)");
    g.addColorStop(1, "rgba(176,196,222,0)");
    s.fillStyle = g;
    s.fillRect(0, 0, 32, 32);

    type Flake = { x: number; y: number; r: number; v: number; a: number; phase: number; sway: number; depth: number; dx: number };
    let w = 0;
    let h = 0;
    let flakes: Flake[] = [];
    let raf = 0;
    let last = 0;
    let lastScroll = window.scrollY;
    const pointer = { x: -999, y: -999 };

    const make = (randomY: boolean): Flake => {
      const depth = Math.random() < 0.5 ? 0 : Math.random() < 0.65 ? 1 : 2;
      return {
        x: Math.random() * w,
        y: randomY ? Math.random() * h : -10,
        r: [1.6, 2.6, 3.8][depth] + Math.random() * 1.2,
        v: [14, 24, 38][depth] + Math.random() * 10, // px per second
        a: [0.45, 0.7, 0.9][depth],
        phase: Math.random() * Math.PI * 2,
        sway: 6 + Math.random() * 16,
        depth,
        dx: 0,
      };
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const target = w < 640 ? 34 : 70;
      flakes = flakes.slice(0, target);
      while (flakes.length < target) flakes.push(make(true));
    };

    const frame = (t: number) => {
      const dt = Math.min((t - (last || t)) / 1000, 0.05);
      last = t;
      const scroll = window.scrollY;
      const lift = scroll - lastScroll;
      lastScroll = scroll;

      ctx.clearRect(0, 0, w, h);
      for (const f of flakes) {
        f.phase += dt * 0.8;
        f.y += f.v * dt - lift * (0.15 + f.depth * 0.12);
        // Pointer nudges flakes sideways, then the push fades.
        const px = f.x - pointer.x;
        const py = f.y - pointer.y;
        const d2 = px * px + py * py;
        if (d2 < 90 * 90) f.dx += (px >= 0 ? 1 : -1) * (1 - Math.sqrt(d2) / 90) * 60 * dt;
        f.dx *= 0.96;
        f.x += f.dx;
        const x = f.x + Math.sin(f.phase) * f.sway;

        if (f.y > h + 10) Object.assign(f, make(false));
        else if (f.y < -20) f.y = h + 5;
        if (f.x < -20) f.x = w + 10;
        else if (f.x > w + 20) f.x = -10;

        ctx.globalAlpha = f.a;
        const size = f.r * 2.6;
        ctx.drawImage(sprite, x - size / 2, f.y - size / 2, size, size);
      }
      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(frame);
    };

    const start = () => {
      cancelAnimationFrame(raf);
      last = 0;
      lastScroll = window.scrollY;
      raf = requestAnimationFrame(frame);
    };
    const onVisibility = () => (document.hidden ? cancelAnimationFrame(raf) : start());
    const onPointer = (e: PointerEvent) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
    };
    const onLeave = () => {
      pointer.x = pointer.y = -999;
    };

    const boot = () => {
      resize();
      start();
      window.addEventListener("resize", resize);
      document.addEventListener("visibilitychange", onVisibility);
      window.addEventListener("pointermove", onPointer, { passive: true });
      document.addEventListener("pointerleave", onLeave);
    };
    // Safari has no requestIdleCallback; a short timeout stands in.
    const hasIdle = typeof window.requestIdleCallback === "function";
    const idle = hasIdle ? window.requestIdleCallback(boot, { timeout: 2000 }) : setTimeout(boot, 800);

    return () => {
      if (hasIdle) window.cancelIdleCallback(idle as number);
      else clearTimeout(idle);
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pointermove", onPointer);
      document.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return <canvas ref={ref} aria-hidden className="pointer-events-none fixed inset-0 z-30 h-full w-full" />;
}
