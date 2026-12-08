export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: { extend: { colors: {
    bg: "rgb(var(--bg) / <alpha-value>)", surface: "rgb(var(--surface) / <alpha-value>)",
    line: "rgb(var(--line) / <alpha-value>)", ink: "rgb(var(--ink) / <alpha-value>)",
    muted: "rgb(var(--muted) / <alpha-value>)", brand: "rgb(var(--brand) / <alpha-value>)",
    navy: "rgb(var(--navy) / <alpha-value>)" } } },
};
