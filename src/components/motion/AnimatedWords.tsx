"use client";

import { motion } from "motion/react";

interface AnimatedWordsProps {
  text: string;
  as?: "h1" | "h2";
  className?: string;
}

/**
 * Masked split-word kinetic reveal used on Hero and section headings.
 */
export function AnimatedWords({
  text,
  as = "h2",
  className = "",
}: AnimatedWordsProps) {
  const words = text.split(" ");

  const content = words.map((word, idx) => (
    <span
      key={`${word}-${idx}`}
      className="mr-[0.26em] inline-block overflow-hidden align-bottom"
    >
      <motion.span
        className="inline-block"
        initial={{ y: "105%", opacity: 0 }}
        whileInView={{ y: "0%", opacity: 1 }}
        viewport={{ once: true, amount: 0.4 }}
        transition={{
          duration: 0.55,
          delay: Math.min(idx * 0.045, 0.45),
          ease: [0.22, 1, 0.36, 1],
        }}
      >
        {word}
      </motion.span>
    </span>
  ));

  if (as === "h1") {
    return <h1 className={className}>{content}</h1>;
  }
  return <h2 className={className}>{content}</h2>;
}
