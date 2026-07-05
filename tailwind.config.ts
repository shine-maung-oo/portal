import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        navy: "#032F5B",
        primary: "#115A9D",
        primaryLight: "#2A81C6",
        sidebar: "#032F5B",
        sidebarMuted: "#8FA9C3",
        canvas: "#F5F7FA",
        ink: "#16213B",
        muted: "#6B6D6E",
        line: "#E3E8EE",
        success: "#1E9E6C",
        danger: "#D64545",
        warning: "#D98C1F",
      },
      fontFamily: {
        sans: ["Inter", "sans-serif"],
        display: ["Space Grotesk", "sans-serif"],
        mono: ["JetBrains Mono", "monospace"],
      },
    },
  },
  plugins: [],
};
export default config;
