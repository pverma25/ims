/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,jsx}",
    "./components/**/*.{js,jsx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: {
          950: "#070B18",
          900: "#0A0E1E",
          800: "#111731",
          700: "#1A2243",
          600: "#273156",
        },
        amber: { signal: "#FFB454" },
        peri: { DEFAULT: "#8B9DFF", deep: "#5D6FE0" },
        mint: "#5EE0A0",
        coral: "#FF6B7A",
        fog: { DEFAULT: "#EDF0FF", muted: "#8A93B5" },
      },
      fontFamily: {
        display: ["var(--font-sora)", "sans-serif"],
        body: ["var(--font-inter)", "sans-serif"],
        mono: ["var(--font-jetbrains)", "monospace"],
      },
      boxShadow: {
        glow: "0 0 40px -10px rgba(139,157,255,0.45)",
        "glow-amber": "0 0 40px -10px rgba(255,180,84,0.4)",
      },
      keyframes: {
        rise: {
          "0%": { opacity: 0, transform: "translateY(16px)" },
          "100%": { opacity: 1, transform: "translateY(0)" },
        },
        pulseSoft: {
          "0%, 100%": { opacity: 1 },
          "50%": { opacity: 0.55 },
        },
      },
      animation: {
        rise: "rise .6s cubic-bezier(.2,.7,.2,1) both",
        pulseSoft: "pulseSoft 2.4s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};
