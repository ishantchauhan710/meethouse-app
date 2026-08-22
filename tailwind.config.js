/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./App.tsx",
    "./app/**/*.{js,jsx,ts,tsx}",
    "./src/**/*.{js,jsx,ts,tsx}",
  ],

  presets: [require("nativewind/preset")],

  theme: {
    extend: {
      // ─────────────────────────────────────
      // Fonts
      // ─────────────────────────────────────

      fontFamily: {
        sans: ["Poppins"],
        medium: ["PoppinsMedium"],
        semibold: ["PoppinsSemiBold"],
        bold: ["PoppinsBold"],
      },

      // ─────────────────────────────────────
      // Colors
      // ─────────────────────────────────────

      colors: {
        // Brand
        primary: "var(--primary)",
        "primary-foreground": "var(--primary-foreground)",

        accent: "var(--accent)",
        "accent-foreground": "var(--accent-foreground)",

        // Backgrounds
        background: "var(--background)",
        foreground: "var(--foreground)",

        card: "var(--card)",
        "card-foreground": "var(--card-foreground)",

        secondary: "var(--secondary)",
        "secondary-foreground": "var(--secondary-foreground)",

        muted: "var(--muted)",
        "muted-foreground": "var(--muted-foreground)",

        border: "var(--border)",
        input: "var(--input)",

        // States
        success: "var(--success)",
        warning: "var(--warning)",
        danger: "var(--danger)",

        // Dating
        online: "var(--online)",
        offline: "var(--offline)",
        verified: "var(--verified)",

        like: "var(--like)",
        "super-like": "var(--super-like)",
        boost: "var(--boost)",

        // Chips
        chip: "var(--chip)",
        "chip-border": "var(--chip-border)",
        "chip-text": "var(--chip-text)",

        // Navigation
        "tab-active": "var(--tab-active)",
        "tab-inactive": "var(--tab-inactive)",

        // Progress
        progress: "var(--progress)",

        // Achievement
        "achievement-gold": "var(--achievement-gold)",
        "achievement-silver": "var(--achievement-silver)",
        "achievement-bronze": "var(--achievement-bronze)",

        // Extra
        "gradient-start": "var(--gradient-start)",
        "gradient-end": "var(--gradient-end)",

        "pink-light": "var(--pink-light)",
        pink: "var(--pink)",
        "pink-dark": "var(--pink-dark)",

        "purple-light": "var(--purple-light)",
        purple: "var(--purple)",
        "purple-dark": "var(--purple-dark)",

        "green-light": "var(--green-light)",
        "blue-light": "var(--blue-light)",

        overlay: "var(--overlay)",
      },

      // ─────────────────────────────────────
      // Shadows
      // ─────────────────────────────────────

      boxShadow: {
        DEFAULT: "0 4px 16px var(--shadow)",
        sm: "0 2px 8px var(--shadow)",
        md: "0 6px 20px var(--shadow)",
        lg: "0 10px 30px var(--shadow)",
      },

      // ─────────────────────────────────────
      // Border Radius
      // ─────────────────────────────────────

      borderRadius: {
        xs: "8px",
        sm: "12px",
        md: "16px",
        lg: "20px",
        xl: "24px",
        "2xl": "32px",
      },
    },
  },

  plugins: [],
};