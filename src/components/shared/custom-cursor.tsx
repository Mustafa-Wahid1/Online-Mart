"use client";

import { useEffect, useRef } from "react";

/**
 * Simple smooth following dot cursor.
 * No trail line — just a clean dot with light lag.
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
      const full = h.length === 3 ? h.split("").map((c) => c + c).join("") : h;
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

    const onDown = () => { isClicking = true; };
    const onUp = () => { isClicking = false; };

    const onOver = (e: MouseEvent) => {
      if (isInteractive(e.target as HTMLElement)) isHovering = true;
    };
    const onOut = (e: MouseEvent) => {
      if (isInteractive(e.target as HTMLElement)) isHovering = false;
    };

    window.addEventListener("mousemove", onMove);
    window.addEventListener("mousedown", onDown);
    window.addEventListener("mouseup", onUp);
    document.addEventListener("mouseover", onOver);
    document.addEventListener("mouseout", onOut);

    let raf: number;

    const animate = () => {
      const ease = 0.2;
      posX += (mouseX - posX) * ease;
      posY += (mouseY - posY) * ease;

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const { primary, ring } = getThemeColors();
      const rgb = hexToRgb(isHovering ? ring : primary);
      const { r, g, b } = rgb;

      let size = isHovering ? 6.5 : 5.5;
      if (isClicking) size *= 0.7;

      // Soft glow
      const glow = ctx.createRadialGradient(posX, posY, 0, posX, posY, size * 2.2);
      glow.addColorStop(0, `rgba(${r}, ${g}, ${b}, 0.4)`);
      glow.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);
      ctx.beginPath();
      ctx.arc(posX, posY, size * 2.2, 0, Math.PI * 2);
      ctx.fillStyle = glow;
      ctx.fill();

      // Main dot
      ctx.beginPath();
      ctx.arc(posX, posY, size, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${r}, ${g}, ${b}, 0.95)`;
      ctx.fill();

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
