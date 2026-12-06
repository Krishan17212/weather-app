import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      // Glass colours are CSS variables (see globals.css), so light/dark and the
      // per-weather accent switch without re-rendering.
      colors: {
        fg: "var(--text)",
        muted: "var(--muted)",
        accent: "var(--accent)",
        "on-accent": "var(--on-accent)",
        card: "var(--card-bg)",
        "card-border": "var(--card-border)",
        chip: "var(--chip-bg)",
        "chip-border": "var(--chip-border)",
        track: "var(--track)",
        divider: "var(--divider)",
      },
      boxShadow: {
        glass: "var(--card-shadow)",
      },
      borderRadius: {
        card: "26px",
        tile: "16px",
      },
      fontFamily: {
        sans: ["var(--font-inter)", "ui-sans-serif", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};

export default config;
