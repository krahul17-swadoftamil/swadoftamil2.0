// tailwind.config.js
/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: [
    "./index.html",
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      /* ================= FONTS ================= */
      fontFamily: {
        heading: ["Playfair Display", "serif"],
        "heading-alt": ["Merriweather", "serif"],

        body: ["Inter", "sans-serif"],
        "body-alt": ["Poppins", "sans-serif"],

        sans: [
          "Inter",
          "system-ui",
          "-apple-system",
          "BlinkMacSystemFont",
          "Segoe UI",
          "Roboto",
          "sans-serif",
        ],
      },

      /* ================= TYPOGRAPHY SCALE ================= */
      fontSize: {
        // Title: 20–22px (600 weight)
        'title': ['1.375rem', { lineHeight: '1.4', letterSpacing: '-0.01em', fontWeight: '600' }], // 22px
        'title-sm': ['1.25rem', { lineHeight: '1.4', letterSpacing: '-0.01em', fontWeight: '600' }], // 20px
        
        // Section head: 16–18px (600 weight)  
        'section': ['1.125rem', { lineHeight: '1.4', letterSpacing: '-0.005em', fontWeight: '600' }], // 18px
        'section-sm': ['1rem', { lineHeight: '1.4', letterSpacing: '-0.005em', fontWeight: '600' }], // 16px
        
        // Body: 14–15px (400 weight)
        'body': ['0.9375rem', { lineHeight: '1.5', letterSpacing: '0.01em', fontWeight: '400' }], // 15px
        'body-sm': ['0.875rem', { lineHeight: '1.5', letterSpacing: '0.01em', fontWeight: '400' }], // 14px
        
        // Meta: 12–13px (400 weight)
        'meta': ['0.8125rem', { lineHeight: '1.4', letterSpacing: '0.01em', fontWeight: '400' }], // 13px
        'meta-sm': ['0.75rem', { lineHeight: '1.4', letterSpacing: '0.01em', fontWeight: '400' }], // 12px
      },

      /* ================= COLORS (CSS VARIABLES) ================= */
      colors: {
        /* Backgrounds */
        background: "var(--bg-main)",
        surface: "var(--bg-surface)",
        card: "var(--bg-card)",
        popover: "var(--bg-surface)",
        muted: "var(--bg-surface)",

        /* Foreground */
        foreground: "var(--text-main)",
        "muted-foreground": "var(--text-muted)",
        "card-foreground": "var(--text-main)",
        "popover-foreground": "var(--text-main)",

        /* Primary */
        primary: "var(--accent)",
        "primary-foreground": "var(--text-main)",

        /* Secondary */
        secondary: "var(--bg-surface)",
        "secondary-foreground": "var(--text-main)",

        /* Accent */
        accent: "var(--accent)",
        "accent-foreground": "var(--text-main)",
        "accent-hover": "var(--accent)",
        "accent-light": "var(--accent)",
        "accent-dark": "var(--accent)",
        "accent-strong": "var(--accent)",

        /* Destructive / Status */
        destructive: "var(--error)",
        "destructive-foreground": "var(--text-main)",

        success: "var(--success)",
        "success-light": "var(--success)",
        warning: "var(--warning)",
        "warning-light": "var(--warning)",
        error: "var(--error)",
        "error-light": "var(--error)",

        /* Borders & Inputs */
        border: "var(--border)",
        input: "var(--bg-surface)",
        ring: "var(--accent)",

        /* Gold colors for brand philosophy */
        gold: "var(--gold)",

        /* Legacy aliases (safe & non-duplicated) */
        "bg-main": "var(--bg-main)",
        "bg-surface": "var(--bg-surface)",
        "bg-card": "var(--bg-card)",
        "text-primary": "var(--text-main)",
        "text-secondary": "var(--text-secondary)",
        "text-inverse": "var(--text-main)",
      },

      /* ================= SHADOWS ================= */
      boxShadow: {
        sm: "var(--shadow-sm)",
        DEFAULT: "var(--shadow)",
        md: "var(--shadow-md)",
        lg: "var(--shadow-lg)",
        xl: "var(--shadow-xl)",
      },

      /* ================= GRADIENTS ================= */
      backgroundImage: {
        "gradient-primary": "var(--gradient-primary)",
        "gradient-accent": "var(--gradient-accent)",
        "gradient-surface": "var(--gradient-surface)",
      },
    },
  },
  plugins: [],
};
