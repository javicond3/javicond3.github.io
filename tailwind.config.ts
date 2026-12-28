import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        accent: "#2ecfba",
        dark: "#1c2d2d",
        page: "#fffefa",
        bar: { DEFAULT: "#eceae3", line: "#d8d6cc" }, // header and footer
        ink: "#20211f",
        line: "#deded5",
        teal: { ink: "#0f766e", soft: "#cdf4ee" },
      },
      fontFamily: {
        sans: ["system-ui", "sans-serif"],
        serif: ["Georgia", "serif"],
      },
    },
  },
  plugins: [],
};

export default config;
