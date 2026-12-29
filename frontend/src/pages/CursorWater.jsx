import { useEffect, useRef } from "react";

const SCALE = 6;      // screen pixels per water cell (higher = faster, softer)
const DAMPING = 0.955; // closer to 1 = ripples last longer
const FORCE = 110;     // ripple strength

export default function CursorWater() {
  const canvasRef = useRef(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    let w, h, current, previous, image, frame = 0, last = null;

    const resize = () => {
      w = canvas.width = Math.ceil(window.innerWidth / SCALE);
      h = canvas.height = Math.ceil(window.innerHeight / SCALE);
      current = new Float32Array(w * h);
      previous = new Float32Array(w * h);
      image = ctx.createImageData(w, h);
      last = null;
    };

    const drop = (x, y, force) => {
      for (let dy = -2; dy <= 2; dy++)
        for (let dx = -2; dx <= 2; dx++) {
          const px = x + dx, py = y + dy;
          if (px > 0 && px < w - 1 && py > 0 && py < h - 1 && dx * dx + dy * dy <= 4)
            current[py * w + px] += force / (1 + dx * dx + dy * dy);
        }
    };

    const animate = () => {
      let moving = false;
      for (let y = 1; y < h - 1; y++)
        for (let x = 1; x < w - 1; x++) {
          const i = y * w + x;
          const next = ((current[i - 1] + current[i + 1] + current[i - w] + current[i + w]) / 2 - previous[i]) * DAMPING;
          previous[i] = next;
          const strength = Math.abs(next);
          if (strength > 0.5) moving = true;
          const p = i * 4;
          image.data[p] = 46;      // #2ee6a6
          image.data[p + 1] = 230;
          image.data[p + 2] = 166;
          image.data[p + 3] = Math.min(150, strength * 3);
        }
      [current, previous] = [previous, current];
      ctx.putImageData(image, 0, 0);
      // Sleep when the water is still, to save battery
      frame = moving ? requestAnimationFrame(animate) : 0;
      if (!moving) ctx.clearRect(0, 0, w, h);
    };

    const move = (e) => {
      const x = Math.round(e.clientX / SCALE);
      const y = Math.round(e.clientY / SCALE);
      const from = last ?? { x, y };
      // Fill the gaps when the cursor moves fast
      const steps = Math.max(1, Math.ceil(Math.hypot(x - from.x, y - from.y) / 2));
      for (let s = 1; s <= steps; s++)
        drop(Math.round(from.x + ((x - from.x) * s) / steps), Math.round(from.y + ((y - from.y) * s) / steps), FORCE / 3);
      last = { x, y };
      if (!frame) frame = requestAnimationFrame(animate);
    };

    const press = (e) => {
      drop(Math.round(e.clientX / SCALE), Math.round(e.clientY / SCALE), FORCE * 3); // splash
      if (!frame) frame = requestAnimationFrame(animate);
    };
    const leave = () => { last = null; };

    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerdown", press);
    document.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerdown", press);
      document.removeEventListener("pointerleave", leave);
    };
  }, []);

  return <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none fixed inset-0 z-50 h-full w-full mix-blend-screen blur-[2px]" />;
}