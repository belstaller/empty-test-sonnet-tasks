import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/interfaces/nextjs/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/interfaces/components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-geist-sans)", "system-ui", "sans-serif"],
        mono: ["var(--font-geist-mono)", "monospace"],
      },
      colors: {
        brand: {
          50: "#f0f9ff",
          500: "#0ea5e9",
          900: "#0c4a6e",
        },
      },
    },
  },
  plugins: [],
};

export default config;
