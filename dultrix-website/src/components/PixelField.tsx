"use client";

import { useEffect, useRef } from "react";

// A field of slanted pixels that thickens toward the right edge, echoing the
// pixel trail breaking off the "D" in the Dultrix mark. Pixels near the
// pointer light up green.

const NAVY: [number, number, number] = [13, 37, 87];
const GREEN: [number, number, number] = [79, 216, 30];
const CELL = 14;
const GAP = 6;
const SLANT = 0.24; // matches the lean of the logo's pixels
const RADIUS = 110;

type Cell = {
  x: number;
  y: number;
  alpha: number;
  green: boolean;
  delay: number;
  heat: number;
  glint: number;
};

const smoothstep = (a: number, b: number, t: number) => {
  const x = Math.min(1, Math.max(0, (t - a) / (b - a)));
  return x * x * (3 - 2 * x);
};

const easeOut = (t: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3);

export default function PixelField() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let cells: Cell[] = [];
    let width = 0;
    let height = 0;
    let frame = 0;
    let visible = true;
    let start = performance.now();
    let introDone = reduceMotion;
    const pointer = { x: -9999, y: -9999, active: false };

    const build = () => {
      const rect = canvas.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Seeded random so the pattern is stable between resizes.
      let seed = 20260;
      const rand = () => {
        seed = (seed * 16807) % 2147483647;
        return (seed - 1) / 2147483646;
      };

      const step = CELL + GAP;
      const cols = Math.ceil(width / step) + 1;
      const rows = Math.ceil(height / step) + 1;
      const narrow = width < 640;
      cells = [];

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const x = c * step;
          const y = r * step;
          const t = x / width;
          const v = y / height;
          // Sparse trail toward the text, densest around the green mark.
          const mx = narrow ? 0.72 : 0.74;
          const my = narrow ? 0.55 : 0.52;
          const dx = (t - mx) * (width / Math.max(height, 1));
          const dist = Math.sqrt(dx * dx + (v - my) * (v - my));
          const cluster = 1 - smoothstep(0.05, narrow ? 0.75 : 0.6, dist);
          const trail = narrow ? smoothstep(0.0, 1.0, t) * 0.5 : smoothstep(0.35, 1.0, t) * 0.45;
          const density = Math.max(cluster, trail);
          if (rand() > density * 0.7) continue;

          cells.push({
            x,
            y,
            alpha: 0.08 + rand() * 0.6 * density + (density > 0.85 ? 0.25 : 0),
            green: rand() < 0.045,
            delay: (1 - t) * 900 + rand() * 450,
            heat: 0,
            glint: 0,
          });
        }
      }
    };

    const drawCell = (cell: Cell, now: number) => {
      const intro = introDone ? 1 : easeOut((now - start - 250 - cell.delay) / 500);
      if (intro <= 0) return;

      const heat = cell.heat;
      const glint = cell.glint;
      const base = cell.green ? GREEN : NAVY;
      const r = base[0] + (GREEN[0] - base[0]) * heat;
      const g = base[1] + (GREEN[1] - base[1]) * heat;
      const b = base[2] + (GREEN[2] - base[2]) * heat;
      const alpha = Math.min(1, Math.max(cell.alpha + glint * 0.35, heat * 0.95)) * intro;

      const size = CELL * (0.35 + 0.65 * intro) * (1 + heat * 0.18);
      const cx = cell.x + CELL / 2 + (1 - intro) * -40;
      const cy = cell.y + CELL / 2 - heat * 3;
      const half = size / 2;
      const lean = size * SLANT;

      ctx.fillStyle = `rgba(${r | 0}, ${g | 0}, ${b | 0}, ${alpha})`;
      ctx.beginPath();
      ctx.moveTo(cx - half + lean / 2, cy - half);
      ctx.lineTo(cx + half + lean / 2, cy - half);
      ctx.lineTo(cx + half - lean / 2, cy + half);
      ctx.lineTo(cx - half - lean / 2, cy + half);
      ctx.closePath();
      ctx.fill();
    };

    const render = (now: number) => {
      ctx.clearRect(0, 0, width, height);

      for (const cell of cells) {
        if (pointer.active) {
          const dx = cell.x + CELL / 2 - pointer.x;
          const dy = cell.y + CELL / 2 - pointer.y;
          const d = Math.sqrt(dx * dx + dy * dy);
          if (d < RADIUS) cell.heat = Math.max(cell.heat, 1 - d / RADIUS);
        }
        cell.heat = cell.heat > 0.01 ? cell.heat * 0.93 : 0;
        cell.glint = cell.glint > 0.01 ? cell.glint * 0.96 : 0;
        drawCell(cell, now);
      }

      if (!introDone && now - start > 2400) introDone = true;
    };

    const loop = (now: number) => {
      if (!visible) {
        frame = 0;
        return;
      }
      // Occasional glints keep the field quietly alive.
      if (introDone && cells.length && Math.random() < 0.12) {
        cells[(Math.random() * cells.length) | 0].glint = 1;
      }
      render(now);
      frame = requestAnimationFrame(loop);
    };

    const kick = () => {
      if (!frame && visible && !reduceMotion) frame = requestAnimationFrame(loop);
    };

    build();
    if (reduceMotion) render(performance.now());
    else kick();

    const resize = new ResizeObserver(() => {
      build();
      introDone = true;
      if (reduceMotion) render(performance.now());
    });
    resize.observe(canvas);

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) kick();
    });
    io.observe(canvas);

    const onMove = (e: PointerEvent) => {
      if (reduceMotion || e.pointerType === "touch") return;
      const rect = canvas.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
      pointer.active = pointer.x >= -RADIUS && pointer.x <= width + RADIUS && pointer.y >= -RADIUS && pointer.y <= height + RADIUS;
    };
    const onLeave = () => {
      pointer.active = false;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);

    start = performance.now();

    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      io.disconnect();
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return <canvas ref={canvasRef} className="pixel-field" />;
}
