"use client";

import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ElementType,
  type ReactNode,
} from "react";
import { cn } from "@/lib/utils";

type Variant = "up" | "down" | "left" | "right" | "scale" | "fade";

const variantClass: Record<Variant, string> = {
  up: "reveal-up",
  down: "reveal-down",
  left: "reveal-left",
  right: "reveal-right",
  scale: "reveal-scale",
  fade: "reveal-fade",
};

type RevealProps = {
  children: ReactNode;
  className?: string;
  variant?: Variant;
  delay?: number;
  once?: boolean;
  margin?: string;
  as?: ElementType;
};

/**
 * Scroll-triggered reveal. Content animates in when it enters the viewport.
 */
export function Reveal({
  children,
  className,
  variant = "up",
  delay = 0,
  once = true,
  margin = "0px 0px -8% 0px",
  as: Tag = "div",
}: RevealProps) {
  const ref = useRef<HTMLElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      setVisible(true);
      return;
    }

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          if (once) io.unobserve(el);
        } else if (!once) {
          setVisible(false);
        }
      },
      { threshold: 0.12, rootMargin: margin },
    );

    io.observe(el);
    return () => io.disconnect();
  }, [once, margin]);

  const style = delay
    ? ({ "--reveal-delay": `${delay}ms` } as CSSProperties)
    : undefined;

  return (
    <Tag
      ref={ref}
      style={style}
      className={cn(
        "reveal",
        variantClass[variant],
        visible && "is-visible",
        className,
      )}
    >
      {children}
    </Tag>
  );
}

export function RevealGroup({
  children,
  className,
  variant = "up",
  step = 80,
  baseDelay = 0,
}: {
  children: ReactNode;
  className?: string;
  variant?: Variant;
  step?: number;
  baseDelay?: number;
}) {
  const items = Array.isArray(children) ? children : [children];
  return (
    <div className={className}>
      {items.map((child, i) => (
        <Reveal key={i} variant={variant} delay={baseDelay + i * step}>
          {child}
        </Reveal>
      ))}
    </div>
  );
}
