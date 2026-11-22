// Import from relative paths instead of using @ alias

import { buttonAnimations } from "../components/ui/animated-button";
import { containerAnimations } from "../components/ui/animated-container";
/**
 * Hook to get animation presets for Framer Motion
 *
 * @example
 * // For buttons
 * const buttonAnimation = useAnimationPreset("button", "default");
 * <motion.button {...buttonAnimation}>Click me</motion.button>
 *
 * // For containers
 * const containerAnimation = useAnimationPreset("container", "slideUp", { delay: 0.3 });
 * <motion.div {...containerAnimation}>Content</motion.div>
 */
export function useAnimationPreset(type, variant, options = {}) {
  const { delay = 0, customProps = {} } = options;

  if (type === "button") {
    const preset = buttonAnimations[variant] || buttonAnimations.default;
    return {
      ...preset,
      transition: {
        ...preset.transition,
        ...(delay ? { delay } : {}),
      },
      ...customProps,
    };
  }

  if (type === "container") {
    const preset = containerAnimations[variant] || containerAnimations.fadeIn;
    return {
      initial: preset.initial,
      animate: preset.animate,
      transition: {
        ...preset.transition,
        ...(delay ? { delay } : {}),
      },
      ...customProps,
    };
  }

  return {};
}
