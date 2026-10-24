import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        primary: {
          DEFAULT: "#ff5a36",
          foreground: "#ffffff",
          50: "#fff5f2",
          100: "#ffe8e2",
          200: "#ffd5ca",
          300: "#ffb4a2",
          400: "#ff8466",
          500: "#ff5a36",
          600: "#f03e18",
          700: "#c82e0d",
          800: "#a3290f",
          900: "#842713",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        brand: {
          coral: "#ff5a36",
          "coral-light": "#ff7c5e",
          "coral-dark": "#e03713",
          amber: "#f59e0b",
          "amber-light": "#fbbf24",
          emerald: "#10b981",
          onyx: "#0c0e14",
          charcoal: "#161822",
        },
        neutral: {
          50: "#fafafb",
          100: "#f4f5f7",
          200: "#e6e8ec",
          300: "#d3d6de",
          400: "#9fa4b2",
          500: "#6e7485",
          600: "#505667",
          700: "#3d4251",
          800: "#242733",
          900: "#14161f",
          950: "#0b0d13",
        },
      },
      borderRadius: {
        lg: "0.875rem",
        md: "0.625rem",
        sm: "0.375rem",
        xl: "1.125rem",
        "2xl": "1.5rem",
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "-apple-system", "sans-serif"],
        script: ["'Dancing Script'", "'Satisfy'", "cursive"],
      },
      boxShadow: {
        "glow-sm": "0 0 14px rgba(255, 90, 54, 0.16)",
        "glow": "0 0 24px rgba(255, 90, 54, 0.24)",
        "glow-lg": "0 0 36px rgba(255, 90, 54, 0.32)",
        "ticket": "0 10px 30px -5px rgba(12, 14, 20, 0.08), 0 4px 6px -2px rgba(12, 14, 20, 0.04)",
        "premium": "0 1px 3px rgba(0, 0, 0, 0.08), 0 1px 2px rgba(0, 0, 0, 0.04)",
        "premium-lg": "0 12px 24px -4px rgba(0, 0, 0, 0.08), 0 4px 8px -2px rgba(0, 0, 0, 0.03)",
        "premium-xl": "0 20px 32px -6px rgba(0, 0, 0, 0.12), 0 8px 16px -4px rgba(0, 0, 0, 0.04)",
      },
      backgroundImage: {
        "gradient-premium": "linear-gradient(135deg, #FF5A36 0%, #FF744A 55%, #FFA033 100%)",
        "gradient-premium-subtle": "linear-gradient(135deg, #FF5A36 0%, #FF8466 100%)",
        "gradient-coral": "linear-gradient(135deg, #FF5A36 0%, #E83F1A 100%)",
        "gradient-dark": "linear-gradient(180deg, #14161F 0%, #0C0E14 100%)",
        "gradient-dark-elevated": "linear-gradient(145deg, #1C1F2B 0%, #12141D 100%)",
      },
      keyframes: {
        "fade-in": {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        "slide-up": {
          "0%": { transform: "translateY(12px)", opacity: "0" },
          "100%": { transform: "translateY(0)", opacity: "1" },
        },
      },
      animation: {
        "fade-in": "fade-in 0.3s ease-out",
        "slide-up": "slide-up 0.4s cubic-bezier(0.16, 1, 0.3, 1)",
      },
    },
  },
  plugins: [],
};

export default config;
