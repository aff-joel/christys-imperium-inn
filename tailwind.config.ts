import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        ivory: {
          50: "#FDFCF9",
          100: "#F9F6F0",
          200: "#F2ECE1",
          300: "#E6DDD0",
        },
        charcoal: {
          900: "#1C1917",
          800: "#292524",
          700: "#44403C",
          500: "#78716C",
        },
        bronze: {
          300: "#D4B88C",
          400: "#C09A6B",
          500: "#A67C52",
          600: "#8B633C",
          700: "#6F4E2E",
        },
      },
      fontFamily: {
        serif: ["var(--font-playfair)", "Georgia", "serif"],
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};

export default config;
