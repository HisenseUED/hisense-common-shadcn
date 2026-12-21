import { readdirSync, readFileSync } from "node:fs"
import { join, relative, resolve } from "node:path"

const option = process.argv.indexOf("--template-dir")
const directory = process.argv[option + 1]
if (option < 0 || !directory || directory.startsWith("--")) {
  console.error("用法：node check-icon-buttons.mjs --template-dir <目录>")
  process.exit(1)
}
const root = resolve(directory)
const officialComponents = join("src", "components", "ui")
const iconButton = join("src", "components", "icon-button.tsx")
let violations = 0

function scan(directory) {
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name)
    const file = relative(root, path)
    if (entry.isDirectory()) {
      if (file !== officialComponents) scan(path)
      continue
    }
    if (!entry.isFile() || !file.endsWith(".tsx") || file === iconButton) continue

    const source = readFileSync(path, "utf8")
    for (const tag of source.matchAll(/<Button(?=[\s/>])[^>]*>/g)) {
      if (!/\ssize\s*=\s*(["'])icon(?:-sm|-xs|-lg)?\1/.test(tag[0])) continue
      const line = source.slice(0, tag.index).split("\n").length
      console.error(`${file}:${line} 请使用 IconButton 渲染纯图标按钮。`)
      violations++
    }
  }
}

scan(join(root, "src"))
if (violations > 0) process.exitCode = 1
else console.log("未发现直接使用图标尺寸的业务 Button。")
