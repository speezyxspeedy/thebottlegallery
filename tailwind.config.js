/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        porcelain: "#fbf5ea",
        parchment: "#eadcc3",
        champagne: "#d5b56f",
        bronze: "#8a6038",
        espresso: "#211814",
        ink: "#0f0c0a",
        plum: "#74639a",
        petal: "#e993cf",
        verdigris: "#67b9b5",
      },
      fontFamily: {
        display: ['"Playfair Display"', "Georgia", "serif"],
        body: ['"Inter"', "system-ui", "sans-serif"],
      },
      boxShadow: {
        premium: "0 28px 80px rgba(33, 24, 20, 0.16)",
        glow: "0 18px 55px rgba(213, 181, 111, 0.22)",
      },
      backgroundImage: {
        "boho-radial":
          "radial-gradient(circle at top left, rgba(233,147,207,.24), transparent 26%), radial-gradient(circle at 82% 18%, rgba(103,185,181,.22), transparent 24%), linear-gradient(135deg, #fbf5ea, #eadcc3 58%, #f8efe0)",
      },
    },
  },
  plugins: [],
};
