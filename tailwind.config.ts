import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: {
        "2xl": "1400px",
      },
    },
    extend: {
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        // Academic Traditional Medicine Palette
        forest: {
          50: "#f0f7f4",
          100: "#dbece3",
          200: "#b9dbc9",
          300: "#8ec2a8",
          400: "#5ea383",
          500: "#3d8665",
          600: "#2d6b50",
          700: "#255641",
          800: "#1f4535",
          900: "#1b3a2d",
          950: "#0c1f18",
        },
        sage: {
          50: "#f4f7f5",
          100: "#e5ece7",
          200: "#ccdcd2",
          300: "#a7c4b3",
          400: "#84a98c",
          500: "#658f70",
          600: "#4f7357",
          700: "#405d46",
          800: "#364b3a",
          900: "#2f3f33",
        },
        gold: {
          50: "#fbf8ec",
          100: "#f5efce",
          200: "#ecde9d",
          300: "#dfc767",
          400: "#d4af37",
          500: "#b89426",
          600: "#9d761e",
          700: "#7c591a",
          800: "#68481b",
          900: "#583d1c",
        },
        ivory: {
          50: "#fcfbf9",
          100: "#f8f5f0",
          200: "#f2ece2",
          300: "#e9dfd0",
          400: "#dccebc",
          500: "#c7b49f",
        },
        charcoal: {
          50: "#f6f6f6",
          100: "#e7e7e7",
          200: "#d1d1d1",
          300: "#b0b0b0",
          400: "#888888",
          500: "#6d6d6d",
          600: "#5d5d5d",
          700: "#4f4f4f",
          800: "#454545",
          900: "#222625",
          950: "#141716",
        },
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      fontFamily: {
        sans: ["var(--font-sans)", "ui-sans-serif", "system-ui", "sans-serif"],
        serif: ["var(--font-serif)", "Georgia", "Cambria", "serif"],
      },
    },
  },
  plugins: [],
};

export default config;
