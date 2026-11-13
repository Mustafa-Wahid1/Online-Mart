"use client";

import { useEffect, useRef } from "react";

/**
 * Smooth trailing cursor matched to OnlineMart theme.
 * - Trail on normal areas
 * - Native pointer cursor on buttons / links / add-to-cart
 * - Stronger trail glow still shows on hover
 */
export default function CustomCursor() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (window.matchMedia("(pointer: coarse)").matches) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    const getThemeColors = () => {
      const styles = getComputedStyle(document.documentElement);
      const primary = styles.getPropertyValue("--primary").trim() || "#45811b";
      const ring = styles.getPropertyValue("--ring").trim() || "#86c45a";
      return { primary, ring };
    };

    const hexToRgb = (hex: string) => {
      const h = hex.replace("#", "");
      const full =
        h.length === 3
          ? h
              .split("")
              .map((c) => c + c)
              .join("")
          : h;
      const num = parseInt(full, 16);
      return {
        r: (num >> 16) & 255,
        g: (num >> 8) & 255,
        b: num & 255,
      };
    };

    let mouseX = -100;
    let mouseY = -100;
    let posX = -100;
    let posY = -100;

    const trail: { x: number; y: number }[] = [];
    const maxTrail = 22;

    let isHovering = false;
    let isClicking = false;

    const isInteractive = (el: HTMLElement | null) => {
      if (!el) return false;
      return Boolean(
        el.closest("button") ||
          el.closest("a") ||
          el.closest(".add-to-cart") ||
          el.closest("[data-cursor='hover']") ||
          el.closest("[role='button']") ||
          el.closest("input[type='submit']") ||
          el.closest("input[type='button']") ||
          el.closest("label") ||
          el.closest("select")
      );
    };

    const onMove = (e: MouseEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
    };

    const onDown = () => {
      isClicking = true;
    };
    const onUp = () => {
      isClicking = false;
    };

    const onOver = (e: MouseEvent) => {
      if (isInteractive(e.target as HTMLElement)) {
        isHovering = true;
      }
    };

    const onOut = (e: MouseEvent) => {
      if (isInteractive(e.target as HTMLElement)) {
        isHovering = false;
      }
    };

    window.addEventListener("mousemove", onMove);
    window.addEventListener("mousedown", onDown);
    window.addEventListener("mouseup", onUp);
    document.addEventListener("mouseover", onOver);
    document.addEventListener("mouseout", onOut);

    let raf: number;

    const animate = () => {
      const ease = 0.18;
      posX += (mouseX - posX) * ease;
      posY += (mouseY - posY) * ease;

      trail.push({ x: posX, y: posY });
      if (trail.length > maxTrail) trail.shift();

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      if (trail.length < 3) {
        raf = requestAnimationFrame(animate);
        return;
      }

      const { primary, ring } = getThemeColors();
      const rgb = hexToRgb(isHovering ? ring : primary);
      const { r, g, b } = rgb;

      ctx.lineCap = "round";
      ctx.lineJoin = "round";

      // Trail line
      for (let i = 1; i < trail.length - 1; i++) {
        const p0 = trail[i - 1];
        const p1 = trail[i];
        const p2 = trail[i + 1];

        const cpx = (p0.x + p1.x) / 2;
        const cpy = (p0.y + p1.y) / 2;
        const x = (p1.x + p2.x) / 2;
        const y = (p1.y + p2.y) / 2;

        const progress = i / trail.length;

        // On buttons: keep subtle trail, slightly stronger
        const width = isHovering
          ? 1.2 + progress * 4.5
          : 1.2 + progress * 3.8;

        const alpha = isHovering
          ? 0.1 + progress * 0.45
          : 0.08 + progress * 0.45;

        ctx.beginPath();
        ctx.moveTo(cpx, cpy);
        ctx.quadraticCurveTo(p1.x, p1.y, x, y);

        ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${alpha})`;
        ctx.lineWidth = isClicking ? width * 0.55 : width;
        ctx.shadowBlur = isHovering ? 10 : 7;
        ctx.shadowColor = `rgba(${r}, ${g}, ${b}, ${alpha * 0.7})`;
        ctx.stroke();
      }

      // Head dot — smaller when on button so native pointer is clearer
      const head = trail[trail.length - 1];
      if (head) {
        const size = isHovering
          ? isClicking
            ? 2.5
            : 4
          : isClicking
            ? 3.5
            : 5.5;

        ctx.beginPath();
        ctx.arc(head.x, head.y, size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${isHovering ? 0.75 : 0.9})`;
        ctx.shadowBlur = isHovering ? 12 : 11;
        ctx.shadowColor = `rgba(${r}, ${g}, ${b}, 0.45)`;
        ctx.fill();
      }

      raf = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      window.removeEventListener("resize", resize);
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mousedown", onDown);
      window.removeEventListener("mouseup", onUp);
      document.removeEventListener("mouseover", onOver);
      document.removeEventListener("mouseout", onOut);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <>
      {/* 
        Normal areas → hide cursor (custom trail shows)
        Buttons / links → show native pointer cursor
      */}
      <style jsx global>{`
        @media (hover: hover) and (pointer: fine) {
          body {
            cursor: none !important;
          }

          a,
          button,
          [role="button"],
          .add-to-cart,
          [data-cursor="hover"],
          input[type="submit"],
          input[type="button"],
          label,
          select,
          summary {
            cursor: pointer !important;
          }
        }
      `}</style>

      <canvas
        ref={canvasRef}
        className="pointer-events-none fixed inset-0 z-[9999]"
        style={{ width: "100vw", height: "100vh" }}
      />
    </>
  );
}
