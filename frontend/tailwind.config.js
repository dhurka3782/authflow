/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        // Matches the Flutter app's seed colour, #4A00E0 (brand-600).
        brand: {
          50: "#f3eeff",
          100: "#e7ddff",
          200: "#d0bcff",
          300: "#b190fb",
          400: "#8b58f2",
          500: "#5f1ae6",
          600: "#4a00e0",
          700: "#3c00b8",
          800: "#2f0090",
          900: "#22006a",
        },
      },
      fontFamily: {
        sans: ["Roboto", "ui-sans-serif", "system-ui", "sans-serif"],
      },
      borderRadius: {
        xl2: "16px",
      },
      boxShadow: {
        soft: "0 1px 2px rgba(15, 23, 42, 0.04), 0 4px 12px rgba(15, 23, 42, 0.06)",
      },
    },
  },
  plugins: [],
};
