import { readFileSync } from "node:fs"
import { createRequire } from "node:module"
import { resolve } from "node:path"

const option = process.argv.indexOf("--template-dir")
const directory = process.argv[option + 1]
if (option < 0 || !directory || directory.startsWith("--")) {
  console.error("用法：node check-contrast.mjs --template-dir <目录>")
  process.exit(1)
}

const template = resolve(directory)
const require = createRequire(resolve(template, "package.json"))
const theme = readFileSync(resolve(template, "src/theme.css"), "utf8").replace(/\/\*[\s\S]*?\*\//g, "")
const palette = declarations(readFileSync(require.resolve("tailwindcss/theme.css"), "utf8"))

function declarations(css) {
  return new Map(Array.from(css.matchAll(/(--[\w-]+):\s*([^;]+);/g), ([, key, value]) => [key, value.trim()]))
}

function toSrgb(lightness, chroma, hue) {
  const radians = hue * Math.PI / 180
  const a = chroma * Math.cos(radians)
  const b = chroma * Math.sin(radians)
  const l = (lightness + 0.3963377774 * a + 0.2158037573 * b) ** 3
  const m = (lightness - 0.1055613458 * a - 0.0638541728 * b) ** 3
  const s = (lightness - 0.0894841775 * a - 1.2914855480 * b) ** 3
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s,
  ].map((channel) => {
    const value = Math.max(0, Math.min(1, channel))
    return value <= 0.0031308 ? 12.92 * value : 1.055 * value ** (1 / 2.4) - 0.055
  })
}

function resolveColor(value, tokens, seen = new Set()) {
  const variable = /^var\((--[\w-]+)\)$/.exec(value)
  if (variable) {
    const name = variable[1]
    if (seen.has(name)) throw new Error(`颜色变量循环引用 ${name}`)
    const next = tokens.get(name) ?? palette.get(name)
    if (!next) throw new Error(`颜色变量未定义 ${name}`)
    return resolveColor(next, tokens, new Set([...seen, name]))
  }

  const alpha = /^--alpha\((.+)\s*\/\s*([\d.]+)%\)$/.exec(value)
  if (alpha) {
    const color = resolveColor(alpha[1].trim(), tokens, seen)
    return { ...color, alpha: color.alpha * Number(alpha[2]) / 100 }
  }

  const oklch = /^oklch\(([\d.]+)(%?)\s+([\d.]+)\s+([\d.]+|none)\)$/.exec(value)
  if (oklch) {
    const [, lightness, percent, chroma, hue] = oklch
    return { rgb: toSrgb(Number(lightness) / (percent ? 100 : 1), Number(chroma), hue === "none" ? 0 : Number(hue)), alpha: 1 }
  }

  const hex = /^#([\da-f]{3}|[\da-f]{6})$/i.exec(value)?.[1]
  if (hex) {
    const expanded = hex.length === 3 ? [...hex].map((digit) => digit.repeat(2)).join("") : hex
    return { rgb: expanded.match(/../g).map((channel) => parseInt(channel, 16) / 255), alpha: 1 }
  }

  throw new Error(`不支持的颜色 ${value}`)
}

function over(color, background) {
  return color.rgb.map((channel, index) => channel * color.alpha + background[index] * (1 - color.alpha))
}

function luminance(rgb) {
  const [r, g, b] = rgb.map((channel) => channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4)
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

const pairs = [
  ["foreground", "background", 4.5],
  ["muted-foreground", "background", 4.5],
  ["muted-foreground", "muted", 4.5, { notice: "既有值，仅提示" }],
  ["primary-foreground", "primary", 4.5, { notice: "已确认例外" }],
  ["selected-foreground", "selected", 4.5],
  ["destructive-foreground", "destructive-bg", 4.5],
  ["positive-foreground", "positive", 4.5, { opacity: 0.1 }],
  ["negative-foreground", "negative", 4.5, { opacity: 0.1 }],
  ["sidebar-foreground", "sidebar", 4.5],
  ["success-foreground", "background", 3],
]

for (const [name, selector] of [["亮色", /^:root(?:\s*,\s*\.theme-light)?\s*\{([^}]+)\}/m], ["暗色", /^\.dark\s*\{([^}]+)\}/m]]) {
  const block = selector.exec(theme)
  if (!block) throw new Error(`未找到${name}主题`)
  const tokens = declarations(block[1])
  const color = (token) => resolveColor(`var(--${token})`, tokens)
  const background = color("background")
  if (background.alpha !== 1) throw new Error("页面背景必须为不透明颜色")
  console.log(name)
  for (const [foreground, surface, minimum, { opacity = 1, notice } = {}] of pairs) {
    const base = color(surface)
    const bg = over({ ...base, alpha: base.alpha * opacity }, background.rgb)
    const fg = over(color(foreground), bg)
    const lights = [luminance(bg), luminance(fg)]
    const ratio = (Math.max(...lights) + 0.05) / (Math.min(...lights) + 0.05)
    const result = ratio >= minimum ? "通过" : notice ?? "失败"
    console.log(`  ${foreground} / ${surface}${opacity < 1 ? ` ${opacity * 100}%` : ""}  ${ratio.toFixed(2)}:1（阈值 ${minimum}:1，${result}）`)
    if (ratio < minimum && !notice) process.exitCode = 1
  }
}
