"use client";

// Adapted from https://www.akshitr.com/components/text-effect.mdx.
import { useEffect, useState } from "react";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  type Transition,
  type Variants,
} from "framer-motion";
import { cn } from "@/lib/utils";

const defaultVariants: Variants = {
  initial: { y: 8, opacity: 0, filter: "blur(8px)" },
  animate: { y: 0, opacity: 1, filter: "blur(0px)" },
  exit: { y: -8, opacity: 0, filter: "blur(8px)" },
};
const defaultTransition: Transition = { type: "spring", stiffness: 60 };

interface TextEffectProps {
  words: string[];
  interval?: number;
  loop?: boolean;
  autoPlay?: boolean;
  pauseOnHover?: boolean;
  className?: string;
  transition?: Transition;
  variants?: Variants;
}

export default function TextEffect({
  words,
  interval = 2,
  loop = true,
  autoPlay = true,
  pauseOnHover = false,
  className,
  transition = defaultTransition,
  variants = defaultVariants,
}: TextEffectProps) {
  const reducedMotion = useReducedMotion();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [entered, setEntered] = useState(false);
  const index = currentIndex % Math.max(1, words.length);
  const word = words[index] ?? "";
  const chars = Array.from(word);

  // Start the three-second hold after the final character has entered.
  useEffect(() => {
    if (
      reducedMotion ||
      !autoPlay ||
      !entered ||
      words.length < 2 ||
      (pauseOnHover && hovered) ||
      (!loop && index === words.length - 1)
    )
      return;
    const timer = window.setTimeout(() => {
      setEntered(false);
      setCurrentIndex((previous) => (previous + 1) % words.length);
    }, interval * 1000);
    return () => window.clearTimeout(timer);
  }, [
    autoPlay,
    entered,
    hovered,
    index,
    interval,
    loop,
    pauseOnHover,
    reducedMotion,
    words.length,
  ]);

  return (
    <span
      className={cn("relative inline-grid align-bottom", className)}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* All titles share one grid cell so switching never changes its size. */}
      {words.map((title, i) => (
        <span
          key={i}
          aria-hidden="true"
          className="invisible col-start-1 row-start-1 whitespace-nowrap"
        >
          {title}
        </span>
      ))}
      <span className="sr-only">{words.join(" & ")}</span>
      {reducedMotion ? (
        <span aria-hidden="true" className="col-start-1 row-start-1">
          {words[0]}
        </span>
      ) : (
        <AnimatePresence mode="wait">
          <motion.span
            key={`${index}-${word}`}
            aria-hidden="true"
            className="relative col-start-1 row-start-1 inline-flex whitespace-nowrap"
          >
            {chars.map((char, i) => (
              <motion.span
                key={`${index}-${i}`}
                className="inline-block"
                style={{ whiteSpace: char === " " ? "pre" : "normal" }}
                initial="initial"
                animate="animate"
                exit="exit"
                variants={variants}
                transition={{ ...transition, delay: i * 0.03 }}
                custom={i}
                onAnimationComplete={(definition) => {
                  if (definition === "animate" && i === chars.length - 1) setEntered(true);
                }}
              >
                {char}
              </motion.span>
            ))}
          </motion.span>
        </AnimatePresence>
      )}
    </span>
  );
}
