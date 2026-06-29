/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{js,ts,jsx,tsx}", "./components/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          purple: "#7F77DD",
          teal: "#1D9E75",
          coral: "#D85A30",
          amber: "#EF9F27",
        }
      }
    }
  },
  plugins: [],
}
