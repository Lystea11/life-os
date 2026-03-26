/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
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
      fontFamily: {
        sans: ["var(--font-inter)", "ui-sans-serif", "system-ui", "sans-serif"],
        jakarta: ["var(--font-jakarta)", "ui-sans-serif", "system-ui", "sans-serif"],
        display: ["var(--font-fraunces)", "ui-serif", "Georgia", "serif"],
      },
      colors: {
        /* ── shadcn semantic colors ── */
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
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

        /* ── Design System Surfaces ── */
        "bg-page":    "var(--color-bg-page)",
        "bg-base":    "var(--color-bg-base)",
        "bg-card":    "var(--color-bg-card)",
        "bg-sunken":  "var(--color-bg-sunken)",
        "ds-border":       "var(--color-border)",
        "ds-border-light": "var(--color-border-light)",

        /* ── Design System Typography ── */
        "text-heading":     "var(--color-text-heading)",
        "text-body":        "var(--color-text-body)",
        "text-secondary":   "var(--color-text-secondary)",
        "text-placeholder": "var(--color-text-placeholder)",

        /* ── Design System Accents ── */
        sage: {
          DEFAULT: "var(--color-sage)",
          tint:    "var(--color-sage-tint)",
          dark:    "var(--color-sage-dark)",
        },
        walnut: {
          DEFAULT: "var(--color-walnut)",
          tint:    "var(--color-walnut-tint)",
          dark:    "var(--color-walnut-dark)",
        },
        "ds-blue": {
          DEFAULT: "var(--color-blue)",
          tint:    "var(--color-blue-tint)",
          dark:    "var(--color-blue-dark)",
        },
        clay: {
          DEFAULT: "var(--color-clay)",
          tint:    "var(--color-clay-tint)",
          dark:    "var(--color-clay-dark)",
        },
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-collapsible-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-collapsible-content-height)" },
          to: { height: "0" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
};
