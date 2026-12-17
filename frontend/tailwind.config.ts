import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // Per-institution accent. Set via CSS variable so every tenant gets its own colour.
        brand: "rgb(var(--brand) / <alpha-value>)",
        ink: { 950: "#07070b", 900: "#0c0c12", 800: "#12121a", 700: "#1a1a24", 600: "#262633" },
      },
      fontFamily: { sans: ["var(--font-inter)", "system-ui", "sans-serif"] },
      keyframes: {
        rise: { "0%": { opacity: "0", transform: "translateY(8px)" }, "100%": { opacity: "1", transform: "none" } },
        blink: { "0%,80%,100%": { opacity: ".2" }, "40%": { opacity: "1" } },
      },
      animation: { rise: "rise .35s ease-out both", blink: "blink 1.2s infinite" },
    },
  },
  plugins: [],
};
export default config;
