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
// official: true marks pairs that use shadcn/ui default values. They are reported but not enforced,
// because the project keeps official component styles unchanged.
const pairs = [
  ["positive-foreground / positive 10% 叠白底（向好徽标）", rgb("positive-foreground"), blend(rgb("positive"), background, 0.1)],
  ["negative-foreground / negative 10% 叠白底（向差徽标）", rgb("negative-foreground"), blend(rgb("negative"), background, 0.1)],
  ["primary / background（正文链接）", primary, background],
  ["primary / primary-foreground（主按钮）", primary, rgb("primary-foreground")],
  ["primary/90 / primary-foreground（主按钮悬停，官方类名）", blend(primary, background, 0.9), rgb("primary-foreground"), true],
  ["foreground / background", rgb("foreground"), background, true],
  ["muted-foreground / background", rgb("muted-foreground"), background, true],
  ["muted-foreground / muted", rgb("muted-foreground"), rgb("muted"), true],
  ["secondary-foreground / secondary", rgb("secondary-foreground"), rgb("secondary"), true],
  ["accent-foreground / accent", rgb("accent-foreground"), rgb("accent"), true],
  ["destructive / background（字段错误）", rgb("destructive"), background, true],
  ["destructive / destructive-foreground", rgb("destructive"), rgb("destructive-foreground"), true],
  ["sidebar-foreground / sidebar-background", rgb("sidebar-foreground"), rgb("sidebar-background"), true],
  ["sidebar-accent-foreground / sidebar-accent（选中菜单）", rgb("sidebar-accent-foreground"), rgb("sidebar-accent"), true],
  ["sidebar-foreground/70 / sidebar-background（分组标题）", blend(rgb("sidebar-foreground"), rgb("sidebar-background"), 0.7), rgb("sidebar-background"), true],
]
// Chart series are graphical objects (WCAG 1.4.11): 3:1 against the card background.
const graphics = [1, 2, 3, 4, 5].map((n) => [`chart-${n} / background（图表系列）`, rgb(`chart-${n}`), background])
function check(list, minimum) {
  for (const [name, first, second, official] of list) {
    const [high, low] = [luminance(first), luminance(second)].sort((a, b) => b - a)
    const ratio = (high + 0.05) / (low + 0.05)
    const below = ratio < minimum
    const note = below ? (official ? `  低于 ${minimum}:1（官方默认值，仅提示）` : `  低于 ${minimum}:1`) : ""
    console.log(`${name}  ${ratio.toFixed(2)}:1${note}`)
    if (below && !official) process.exitCode = 1
  }
}
check(pairs, 4.5)
check(graphics, 3)
