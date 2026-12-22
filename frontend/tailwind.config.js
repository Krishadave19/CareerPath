export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        midnight: {
          950: "#06090e",
          900: "#090f17",
          800: "#0e1724",
          700: "#152133",
        },
        pearl: {
          50: "#f8fafb",
          100: "#f1f5f7",
          200: "#e3eaee",
        },
        iris: {
          300: "#c4b5fd",
          400: "#a78bfa",
          500: "#8b5cf6",
          600: "#7c3aed",
        },
        mint: {
          300: "#5eead4",
          400: "#2dd4bf",
          500: "#14b8a6",
          600: "#0d9488",
        },
      },
      fontFamily: {
        sans: ['"DM Sans"', '"Noto Sans Devanagari"', '"Noto Sans Gujarati"', "system-ui", "sans-serif"],
        display: ['"Space Grotesk"', '"DM Sans"', '"Noto Sans Devanagari"', '"Noto Sans Gujarati"', "system-ui", "sans-serif"],
      },
      boxShadow: {
        glow: "0 0 44px -8px rgba(20, 184, 166, 0.5)",
        "glow-iris": "0 0 44px -8px rgba(139, 92, 246, 0.48)",
        "btn-3d": "0 4px 0 #0f766e, 0 12px 24px -8px rgba(20, 184, 166, 0.55)",
        "btn-3d-hover": "0 5px 0 #0f766e, 0 18px 32px -8px rgba(20, 184, 166, 0.65)",
      },
      keyframes: {
        float: {
          "0%, 100%": { transform: "translateY(0px) rotate(0deg)" },
          "50%": { transform: "translateY(-12px) rotate(0.8deg)" },
        },
        "float-alt": {
          "0%, 100%": { transform: "translateY(0px) rotate(0deg)" },
          "50%": { transform: "translateY(-9px) rotate(-0.9deg)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
        marquee: {
          "0%": { transform: "translateX(0%)" },
          "100%": { transform: "translateX(-50%)" },
        },
        "pulse-glow": {
          "0%, 100%": { opacity: "0.42", transform: "scale(1)" },
          "50%": { opacity: "0.82", transform: "scale(1.08)" },
        },
        aurora: {
          "0%, 100%": { transform: "translate(0%, 0%) rotate(0deg) scale(1)" },
          "33%": { transform: "translate(4%, -3%) rotate(2deg) scale(1.06)" },
          "66%": { transform: "translate(-3%, 4%) rotate(-2deg) scale(0.96)" },
        },
        "gradient-x": {
          "0%, 100%": { backgroundPosition: "0% 50%" },
          "50%": { backgroundPosition: "100% 50%" },
        },
        "spin-slow": {
          "0%": { transform: "rotate(0deg)" },
          "100%": { transform: "rotate(360deg)" },
        },
      },
      animation: {
        float: "float 5.8s ease-in-out infinite",
        "float-slow": "float-alt 7.8s ease-in-out infinite",
        "float-delayed": "float 6.8s ease-in-out 1.4s infinite",
        shimmer: "shimmer 2.2s linear infinite",
        marquee: "marquee 32s linear infinite",
        "pulse-glow": "pulse-glow 4.8s ease-in-out infinite",
        aurora: "aurora 16s ease-in-out infinite",
        "gradient-x": "gradient-x 6s ease infinite",
        "spin-slow": "spin-slow 24s linear infinite",
      },
    },
  },
  plugins: [],
};
