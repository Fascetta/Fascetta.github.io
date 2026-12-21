"use client";

import { useEffect, useRef } from "react";

const ROWS = 16;
const COLS = 24;
const RANK = 2;

type Palette = { ink: string; accent: string; line: string };

function readPalette(): Palette {
  const styles = getComputedStyle(document.documentElement);
  return {
    ink: styles.getPropertyValue("--ink").trim() || "#0f1d33",
    accent: styles.getPropertyValue("--accent").trim() || "#2f5bea",
    line: styles.getPropertyValue("--line").trim() || "rgba(0,0,0,0.1)",
  };
}

/**
 * A live drawing of a low-rank weight update, ΔW = B·A (the shape of a LoRA adapter).
 * B (rows) and A (columns) are slow sinusoids; the pointer adds a rank-1 bump, so it
 * always shows up as the cross-shaped outer product a rank-1 update really is.
 */
export function WeightField() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext("2d");
    if (!context) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let palette = readPalette();
    let width = 0;
    let height = 0;
    let frame = 0;
    let visible = true;
    // Pointer target in grid units, eased toward so the bump glides rather than jumps.
    const pointer = { row: -10, col: -10, strength: 0 };
    const eased = { row: -10, col: -10, strength: 0 };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
    };

    const draw = (time: number) => {
      const t = reduceMotion ? 12 : time / 1000;
      eased.row += (pointer.row - eased.row) * 0.12;
      eased.col += (pointer.col - eased.col) * 0.12;
      eased.strength += (pointer.strength - eased.strength) * 0.08;

      // Low-rank factors: B is ROWS×RANK, A is RANK×COLS.
      const b: number[][] = [];
      const a: number[][] = [];
      for (let k = 0; k < RANK; k += 1) {
        b.push(
          Array.from({ length: ROWS }, (_, i) =>
            Math.sin(i * (0.38 + k * 0.21) + t * (0.35 + k * 0.17) + k * 1.7),
          ),
        );
        a.push(
          Array.from({ length: COLS }, (_, j) =>
            Math.cos(j * (0.27 + k * 0.13) - t * (0.28 + k * 0.11) + k * 0.9),
          ),
        );
      }
      const bumpB = Array.from({ length: ROWS }, (_, i) => Math.exp(-((i - eased.row) ** 2) / 6));
      const bumpA = Array.from({ length: COLS }, (_, j) => Math.exp(-((j - eased.col) ** 2) / 10));

      const labelSpace = 22;
      const gridWidth = width - labelSpace;
      const gridHeight = height - labelSpace;
      const cell = Math.min(gridWidth / COLS, gridHeight / ROWS);
      const offsetX = labelSpace + (gridWidth - cell * COLS) / 2;
      const offsetY = labelSpace + (gridHeight - cell * ROWS) / 2;

      context.clearRect(0, 0, width, height);

      // Factor strips: the first rank component of B down the left, of A across the top.
      for (let i = 0; i < ROWS; i += 1) {
        const value = b[0][i] + bumpB[i] * eased.strength;
        const size = Math.min(1, Math.abs(value)) * (labelSpace - 8);
        context.fillStyle = value >= 0 ? palette.ink : palette.accent;
        context.globalAlpha = 0.5;
        context.fillRect(labelSpace - 6 - size, offsetY + i * cell + cell * 0.3, size, cell * 0.4);
      }
      for (let j = 0; j < COLS; j += 1) {
        const value = a[0][j] + bumpA[j] * eased.strength;
        const size = Math.min(1, Math.abs(value)) * (labelSpace - 8);
        context.fillStyle = value >= 0 ? palette.ink : palette.accent;
        context.globalAlpha = 0.5;
        context.fillRect(offsetX + j * cell + cell * 0.3, labelSpace - 6 - size, cell * 0.4, size);
      }

      for (let i = 0; i < ROWS; i += 1) {
        for (let j = 0; j < COLS; j += 1) {
          let value = bumpB[i] * bumpA[j] * eased.strength * 2.2;
          for (let k = 0; k < RANK; k += 1) value += (b[k][i] * a[k][j]) / RANK;
          const magnitude = Math.min(1, Math.abs(value));
          const size = cell * (0.12 + magnitude * 0.72);
          const x = offsetX + j * cell + (cell - size) / 2;
          const y = offsetY + i * cell + (cell - size) / 2;
          context.globalAlpha = 0.18 + magnitude * 0.82;
          context.fillStyle = value >= 0 ? palette.ink : palette.accent;
          context.fillRect(x, y, size, size);
        }
      }
      context.globalAlpha = 1;

      if (!reduceMotion && visible) frame = requestAnimationFrame(draw);
    };

    const toGrid = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const labelSpace = 22;
      const cell = Math.min((rect.width - labelSpace) / COLS, (rect.height - labelSpace) / ROWS);
      pointer.col = (event.clientX - rect.left - labelSpace) / cell - 0.5;
      pointer.row = (event.clientY - rect.top - labelSpace) / cell - 0.5;
      pointer.strength = 1.4;
      if (reduceMotion) {
        Object.assign(eased, pointer);
        draw(0);
      }
    };
    const release = () => {
      pointer.strength = 0;
      if (reduceMotion) {
        eased.strength = 0;
        draw(0);
      }
    };

    const restart = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(draw);
    };

    const resizeObserver = new ResizeObserver(() => {
      resize();
      if (reduceMotion) draw(0);
    });
    resizeObserver.observe(canvas);

    // Stop animating while scrolled out of view.
    const intersection = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !reduceMotion) restart();
    });
    intersection.observe(canvas);

    // Recolour when the theme flips.
    const themeObserver = new MutationObserver(() => {
      palette = readPalette();
      if (reduceMotion) draw(0);
    });
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

    canvas.addEventListener("pointermove", toGrid);
    canvas.addEventListener("pointerleave", release);
    resize();
    if (reduceMotion) draw(0);
    else restart();

    return () => {
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      intersection.disconnect();
      themeObserver.disconnect();
      canvas.removeEventListener("pointermove", toGrid);
      canvas.removeEventListener("pointerleave", release);
    };
  }, []);

  return (
    <figure className="weight-figure">
      <canvas
        ref={canvasRef}
        className="weight-canvas"
        role="img"
        aria-label="Animated grid showing a low-rank weight update, the outer product of two factor matrices."
      />
      <figcaption className="weight-caption">ΔW = BA</figcaption>
    </figure>
  );
}
