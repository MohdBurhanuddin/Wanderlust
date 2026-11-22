/** @type {import('tailwindcss').Config} */
// tailwind.config.js

// One brand palette for the whole app: Royal Blue (#4169E1 at 500).
// The old accent palettes (teal, emerald, cyan, indigo, sky, blue, purple)
// are mapped onto it so every page shares the same theme without editing
// each component. Green / red / yellow / orange stay for success, error,
// warning and "deal" badges.
const royal = {
  50: "#eef2fd",
  100: "#dce5fb",
  200: "#b9cbf7",
  300: "#8fa9f0",
  400: "#6688e8",
  500: "#4169e1",
  600: "#2f52c9",
  700: "#2541a3",
  800: "#1f3784",
  900: "#1c2f6b",
  950: "#131e45",
};

module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}", // This ensures Tailwind scans all JS/JSX files in the src folder
  ],
  theme: {
    extend: {
      colors: {
        royal,
        teal: royal,
        emerald: royal,
        cyan: royal,
        indigo: royal,
        sky: royal,
        blue: royal,
        purple: royal,
      },
      fontFamily: {
        sans: [
          "Inter",
          "ui-sans-serif",
          "system-ui",
          "Segoe UI",
          "Roboto",
          "Arial",
          "sans-serif",
        ],
        // headings that used the browser serif now use the same brand display font
        serif: ["Poppins", "Inter", "ui-sans-serif", "system-ui", "sans-serif"],
        display: ["Poppins", "Inter", "ui-sans-serif", "system-ui", "sans-serif"],
      },
      animation: {
        "fade-in-up": "fadeInUp 0.5s ease-out both",
      },
      keyframes: {
        fadeInUp: {
          "0%": { opacity: 0, transform: "translateY(20px)" },
          "100%": { opacity: 1, transform: "translateY(0)" },
        },
      },
    },
  },
  plugins: [],
};
