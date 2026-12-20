const variables = [
  "background", "foreground", "border", "input", "ring",
  "primary", "secondary", "destructive", "muted", "accent", "popover", "card", "success", "positive", "negative",
]

const colors = Object.fromEntries(variables.map((name) => {
  const value = `hsl(var(--${name}) / <alpha-value>)`
  return ["background", "foreground", "border", "input", "ring", "success"].includes(name)
    ? [name, value]
    : [name, { DEFAULT: value, foreground: `hsl(var(--${name}-foreground) / <alpha-value>)` }]
}))

module.exports = {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ...colors,
        sidebar: {
          DEFAULT: "hsl(var(--sidebar-background) / <alpha-value>)",
          foreground: "hsl(var(--sidebar-foreground) / <alpha-value>)",
          primary: "hsl(var(--sidebar-primary) / <alpha-value>)",
          "primary-foreground": "hsl(var(--sidebar-primary-foreground) / <alpha-value>)",
          accent: "hsl(var(--sidebar-accent) / <alpha-value>)",
          "accent-foreground": "hsl(var(--sidebar-accent-foreground) / <alpha-value>)",
          border: "hsl(var(--sidebar-border) / <alpha-value>)",
          ring: "hsl(var(--sidebar-ring) / <alpha-value>)",
        },
        chart: Object.fromEntries([1, 2, 3, 4, 5].map((n) => [n, `hsl(var(--chart-${n}) / <alpha-value>)`])),
      },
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
