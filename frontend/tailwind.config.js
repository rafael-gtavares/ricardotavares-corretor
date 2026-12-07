/** @type {import('tailwindcss').Config} */
// Tokens de design do site. As cores ficam em variáveis CSS
// (src/index.css) para permitir ajustes de identidade em um único lugar.
const rgb = (name) => `rgb(var(--${name}) / <alpha-value>)`;

export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    container: { center: true, padding: { DEFAULT: "1rem", sm: "1.5rem", lg: "2rem" }, screens: { "2xl": "1280px" } },
    extend: {
      colors: {
        ink: { DEFAULT: rgb("ink"), soft: rgb("ink-soft") },
        brand: { DEFAULT: rgb("brand"), dark: rgb("brand-dark"), light: rgb("brand-light") },
        sand: { DEFAULT: rgb("sand"), light: rgb("sand-light") },
        surface: { DEFAULT: rgb("surface"), muted: rgb("surface-muted") },
        line: rgb("line"),
        muted: rgb("muted"),
        success: rgb("success"),
        warning: rgb("warning"),
        danger: rgb("danger"),
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', "system-ui", "-apple-system", "Segoe UI", "sans-serif"],
      },
      borderRadius: { DEFAULT: "6px", sm: "4px", md: "6px", lg: "8px" },
      boxShadow: {
        card: "0 1px 2px rgb(15 23 42 / 0.06)",
        raised: "0 8px 24px -12px rgb(15 23 42 / 0.25)",
      },
      keyframes: {
        "fade-in": { from: { opacity: 0 }, to: { opacity: 1 } },
        "slide-up": { from: { opacity: 0, transform: "translateY(8px)" }, to: { opacity: 1, transform: "none" } },
      },
      animation: {
        "fade-in": "fade-in 200ms ease-out",
        "slide-up": "slide-up 220ms ease-out",
      },
    },
  },
  plugins: [],
};
