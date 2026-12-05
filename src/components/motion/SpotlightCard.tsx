"use client";

import { useRef, type MouseEvent, type ReactNode } from "react";
import { motion, useMotionTemplate, useMotionValue, useSpring } from "motion/react";

interface SpotlightCardProps {
  children: ReactNode;
  className?: string;
  tiltStrength?: number;
}

/**
 * Interactive 3D-tilt card with a cursor-tracking radial spotlight border/surface sheen.
 */
export function SpotlightCard({
  children,
  className = "",
  tiltStrength = 6,
}: SpotlightCardProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const spotX = useMotionValue(0);
  const spotY = useMotionValue(0);
  const rawRotateX = useMotionValue(0);
  const rawRotateY = useMotionValue(0);

  const rotateX = useSpring(rawRotateX, { stiffness: 260, damping: 24 });
  const rotateY = useSpring(rawRotateY, { stiffness: 260, damping: 24 });

  const spotlightBg = useMotionTemplate`radial-gradient(280px circle at ${spotX}px ${spotY}px, rgba(232, 93, 42, 0.16), transparent 75%)`;

  const handleMouseMove = (event: MouseEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    spotX.set(x);
    spotY.set(y);

    const px = (x / rect.width - 0.5) * 2;
    const py = (y / rect.height - 0.5) * 2;
    rawRotateY.set(px * tiltStrength);
    rawRotateX.set(-py * tiltStrength);
  };

  const handleMouseLeave = () => {
    rawRotateX.set(0);
    rawRotateY.set(0);
  };

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        rotateX,
        rotateY,
        transformPerspective: 900,
        transformStyle: "preserve-3d",
      }}
      className={`group/spot relative overflow-hidden ${className}`}
    >
      <motion.div
        aria-hidden="true"
        style={{ background: spotlightBg }}
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover/spot:opacity-100"
      />
      <div className="relative z-10 h-full">{children}</div>
    </motion.div>
  );
}
