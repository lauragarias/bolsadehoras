import type { Config } from "tailwindcss";

// Paleta y tipografías de la marca Laura G.Arias
const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        navy: "#222C58",
        indigo: "#354091",
        pink: "#E9619E",
        yellow: "#FFCF00",
        ink: "#010101",
        base: "#F0F0F0",
        base2: "#F7F8F9",
        grayText: "#575760",
        grayMuted: "#B2B2BE",
        link: "#1E73BE",
      },
      fontFamily: {
        display: ["var(--font-display)", "sans-serif"],
        text: ["var(--font-text)", "sans-serif"],
      },
      borderRadius: {
        pill: "25px",
      },
    },
  },
  plugins: [],
};

export default config;
