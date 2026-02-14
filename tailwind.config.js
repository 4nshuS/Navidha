module.exports = {
  content: ["./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      animation: {
        float: "float 8s linear infinite",
      },
      keyframes: {
        float: {
          "0%": { transform: "translateY(100vh)", opacity: "0" },
          "10%": { opacity: "0.6" },
          "100%": { transform: "translateY(-10vh)", opacity: "0" },
        },
      },
    },
  },
  plugins: [],
};
