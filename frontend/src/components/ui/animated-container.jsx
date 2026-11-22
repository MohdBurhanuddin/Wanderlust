"use client";

import { motion } from "framer-motion";

// Simple utility function to replace the cn import
function cn(...classes) {
  return classes.filter(Boolean).join(" ");
}

// Animation presets for containers
export const containerAnimations = {
  fadeIn: {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    transition: { duration: 0.5 },
  },
  slideUp: {
    initial: { y: 20, opacity: 0 },
    animate: { y: 0, opacity: 1 },
    transition: { duration: 0.5 },
  },
  slideLeft: {
    initial: { x: -20, opacity: 0 },
    animate: { x: 0, opacity: 1 },
    transition: { duration: 0.5 },
  },
  slideRight: {
    initial: { x: 20, opacity: 0 },
    animate: { x: 0, opacity: 1 },
    transition: { duration: 0.5 },
  },
};

export function AnimatedContainer({
  children,
  className,
  variant = "fadeIn",
  delay = 0,
  motionProps,
  as = "div",
  ...props
}) {
  // Get the animation preset based on the variant
  const animationPreset = containerAnimations[variant];

  // Apply delay if specified
  const transition = delay
    ? { ...animationPreset.transition, delay }
    : animationPreset.transition;

  const MotionComponent = motion[as];

  return (
    <MotionComponent
      className={cn(className)}
      initial={animationPreset.initial}
      animate={animationPreset.animate}
      transition={transition}
      {...motionProps}
      {...props}
    >
      {children}
    </MotionComponent>
  );
}
