import { readdirSync, readFileSync } from "node:fs"
import { join, relative } from "node:path"
import { fileURLToPath } from "node:url"

const root = fileURLToPath(new URL("../", import.meta.url))
// hsl(var(--token)) references a theme variable and is allowed.
const color = /#[\da-f]{8}\b|#[\da-f]{6}\b|#[\da-f]{4}\b|#[\da-f]{3}\b|\b(?:rgb|rgba|hsl|hsla)\s*\((?!\s*var\(--)/gi
let violations = 0

function scan(directory) {
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name)
    if (entry.isDirectory()) {
      // Official shadcn/ui sources keep their registry classes unchanged.
      if (relative(root, path) !== join("src", "components", "ui")) scan(path)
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
else console.log("src 下的业务 TypeScript 文件（不含 src/components/ui 官方组件）未发现硬编码色值。")
