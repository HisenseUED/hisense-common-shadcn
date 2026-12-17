const variables = [
  "background", "foreground", "border", "input", "ring",
  "primary", "secondary", "destructive", "muted", "accent", "popover", "card",
]

const colors = Object.fromEntries(variables.map((name) => {
  const value = `hsl(var(--${name}) / <alpha-value>)`
  return ["background", "foreground", "border", "input", "ring"].includes(name)
    ? [name, value]
    : [name, { DEFAULT: value, foreground: `hsl(var(--${name}-foreground) / <alpha-value>)` }]
}))

module.exports = {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors,
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      fontFamily: {
        sans: ['"PingFang SC"', '"Hiragino Sans GB"', '"Microsoft YaHei"', "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
}
