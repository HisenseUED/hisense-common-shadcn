import { readdirSync, readFileSync } from "node:fs"
import { join, relative } from "node:path"
import { fileURLToPath } from "node:url"

const root = fileURLToPath(new URL("../", import.meta.url))
const color = /#[\da-f]{8}\b|#[\da-f]{6}\b|#[\da-f]{4}\b|#[\da-f]{3}\b|\b(?:rgb|rgba|hsl|hsla)\s*\(/gi
let violations = 0

function scan(directory) {
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name)
    if (entry.isDirectory()) {
      scan(path)
      continue
    }
    if (!entry.isFile() || !/\.tsx?$/.test(entry.name)) continue

    const lines = readFileSync(path, "utf8").split(/\r?\n/)
    for (const [index, line] of lines.entries()) {
      for (const match of line.matchAll(color)) {
        console.error(`${relative(root, path)}:${index + 1}:${match.index + 1} 色值字面量 ${match[0]}`)
        violations++
      }
    }
  }
}

scan(join(root, "src"))
if (violations > 0) process.exitCode = 1
else console.log("src 下的 TypeScript 文件未发现硬编码色值。")
