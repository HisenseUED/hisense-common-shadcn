import { readFileSync } from "node:fs"

const css = readFileSync(new URL("../src/index.css", import.meta.url), "utf8")
const tokens = new Map([...css.matchAll(/^\s*--([\w-]+):\s*([^;]+);/gm)].map(([, key, value]) => [key, value.trim()]))

function rgb(token) {
  const value = tokens.get(token) ?? ""
  const alias = /^var\(--([\w-]+)\)$/.exec(value)
  if (alias) return rgb(alias[1])
  const hsl = /^([\d.]+)\s+([\d.]+)%\s+([\d.]+)%$/.exec(value)
  if (!hsl) throw new Error(`主题变量 --${token} 缺少 HSL 色值`)
  const [, h, s, l] = hsl.map(Number)
  const lightness = l / 100
  const amplitude = (s / 100) * Math.min(lightness, 1 - lightness)
  return [0, 8, 4].map((n) => {
    const k = (n + h / 30) % 12
    return lightness - amplitude * Math.max(-1, Math.min(k - 3, 9 - k, 1))
  })
}

function luminance(channels) {
  const [red, green, blue] = channels.map((channel) => channel <= 0.04045
    ? channel / 12.92
    : ((channel + 0.055) / 1.055) ** 2.4)
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue
}

function blend(ink, backdrop, opacity) {
  return ink.map((channel, index) => channel * opacity + backdrop[index] * (1 - opacity))
}

const background = rgb("background")
const primary = rgb("primary")
const pairs = [
  ["primary / background（正文链接）", primary, background],
  ["primary / primary-foreground（主按钮）", primary, rgb("primary-foreground")],
  ["primary/95 / primary-foreground（主按钮悬停，白底）", blend(primary, background, 0.95), rgb("primary-foreground")],
  ["foreground / background", rgb("foreground"), background],
  ["muted-foreground / background", rgb("muted-foreground"), background],
  ["muted-foreground / muted", rgb("muted-foreground"), rgb("muted")],
  ["secondary-foreground / secondary", rgb("secondary-foreground"), rgb("secondary")],
  ["accent-foreground / accent", rgb("accent-foreground"), rgb("accent")],
  ["destructive / background（字段错误）", rgb("destructive"), background],
  ["destructive / destructive-foreground", rgb("destructive"), rgb("destructive-foreground")],
]

for (const [name, first, second] of pairs) {
  const [high, low] = [luminance(first), luminance(second)].sort((a, b) => b - a)
  const ratio = (high + 0.05) / (low + 0.05)
  console.log(`${name}  ${ratio.toFixed(2)}:1`)
  if (ratio < 4.5) process.exitCode = 1
}
