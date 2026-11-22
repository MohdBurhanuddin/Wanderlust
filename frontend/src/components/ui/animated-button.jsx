"use client";

import { motion } from "framer-motion";

// Simple utility function to replace the cn import
function cn(...classes) {
  return classes.filter(Boolean).join(" ");
}

// Animation presets
export const buttonAnimations = {
  default: {
    whileHover: { scale: 1.05 },
    whileTap: { scale: 0.95 },
    transition: { duration: 0.2 },
  },
  subtle: {
    whileHover: { scale: 1.03 },
    whileTap: { scale: 0.97 },
    transition: { duration: 0.2 },
  },
  pulse: {
    whileHover: { scale: 1.05, boxShadow: "0 0 8px rgba(0, 0, 0, 0.2)" },
    whileTap: { scale: 0.95 },
    transition: { duration: 0.2 },
  },
};

export function AnimatedButton({
  children,
  className,
  variant = "default",
  motionProps,
  ...props
}) {
  // Get the animation preset based on the variant
  const animationPreset = buttonAnimations[variant];

  return (
    <motion.button
      className={cn(className)}
      {...animationPreset}
      {...motionProps}
      {...props}
    >
      {children}
    </motion.button>
  );
}
