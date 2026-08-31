import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        creme: "#FBFAF7",
      },
    },
  },
  plugins: [],
};

export default config;
