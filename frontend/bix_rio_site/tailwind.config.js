/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          pink: "#FF2E88",
          pinkDark: "#D6176B",
          violet: "#2B1B4A",
          ink: "rgb(var(--brand-ink) / <alpha-value>)",
          cream: "rgb(var(--brand-cream) / <alpha-value>)",
          mint: "#00C896",
        },
      },
      fontFamily: { sans: ["Poppins", "system-ui", "sans-serif"] },
      boxShadow: {
        soft: "0 10px 30px rgba(23,18,31,.12)",
        glow: "0 0 0 4px rgba(255,46,136,.25)",
      },
      borderRadius: { blob: "24px" },
    },
  },
  plugins: [],
};
