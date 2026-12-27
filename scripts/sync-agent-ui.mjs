#!/usr/bin/env node
/** Materialize package-owned Base UI and immersive runtime into standalone templates. */
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, unlinkSync, writeFileSync } from 'node:fs'
import { dirname, join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const source = join(root, 'packages/ui/src')
const skillScripts = join(root, 'skills/hisense-common-shadcn/scripts')
const templates = [{ name: 'immersive-starter', shell: 'immersive' }, { name: 'copilot-starter', shell: 'copilot' }, { name: 'mobile-starter', shell: 'mobile' }, { name: 'classic-starter', shell: 'classic' }]
const check = process.argv.includes('--check')
const files = (dir, pattern) => readdirSync(dir).flatMap((entry) => { const item = join(dir, entry); return statSync(item).isDirectory() ? files(item, pattern) : [item] }).filter((item) => pattern.test(item))

function rewriteForTemplate(sourceFile, content) {
  const packagePath = relative(source, sourceFile).replaceAll('\\', '/')
  if (packagePath === 'copilot/index.ts') return content.replaceAll("'../immersive/agent-layout/", "'@/components/agent-layout/")
  if (packagePath === 'copilot/copilot-app.tsx') {
    return content
      .replaceAll("../immersive/agent-layout/", "@/components/agent-layout/")
      .replaceAll("../immersive/ui/", "@/components/ui/")
      .replaceAll("../immersive/contracts", "@/agent-ui/immersive/contracts")
  }
  if (packagePath === 'copilot/copilot-new-conversation.tsx') {
    return content
      .replaceAll("../immersive/agent-layout/", "@/components/agent-layout/")
      .replaceAll("../immersive/ui/", "@/components/ui/")
  }
  if (packagePath === 'copilot/copilot-home-page.tsx') {
    return content
      .replaceAll("../immersive/agent-layout/", "@/components/agent-layout/")
      .replaceAll("../immersive/contracts", "@/agent-ui/immersive/contracts")
      .replaceAll("../immersive/lib/", "@/lib/")
  }
  if (packagePath === 'copilot/copilot-navigation.tsx') {
    return content
      .replaceAll("../immersive/agent-layout/", "@/components/agent-layout/")
      .replaceAll("../immersive/ui/", "@/components/ui/")
      .replaceAll("../immersive/lib/", "@/lib/")
  }
  if (packagePath === 'copilot/copilot-workspace-header.tsx') {
    return content
      .replaceAll("../immersive/agent-layout/", "@/components/agent-layout/")
      .replaceAll("../immersive/ui/", "@/components/ui/")
      .replaceAll("../immersive/lib/", "@/lib/")
  }
  if (!packagePath.startsWith('immersive/')) {
    if (packagePath === 'conversation/confirm-card.tsx') return content.replace("import { Button } from '../ui/button'", "import { Button } from '@/components/ui/button'")
    return content
  }
  if (packagePath === 'immersive/index.ts') return content.replaceAll("'./agent-layout/", "'@/components/agent-layout/")
  if (packagePath === 'immersive/agent-app.tsx') return content.replace("from './agent-layout/agent-shell'", "from '@/components/agent-layout/agent-shell'")
  return content
    .replaceAll('../ui/', '@/components/ui/')
    .replaceAll('../hooks/', '@/hooks/')
    .replaceAll('../lib/', '@/lib/')
    .replaceAll('../../conversation', '@/agent-ui/conversation')
    .replaceAll('../../script-engine', '@/agent-ui/script-engine')
    .replaceAll('../contracts', '@/agent-ui/immersive/contracts')
}

function materialize(template, sourceFile, destination) {
  const content = rewriteForTemplate(sourceFile, readFileSync(sourceFile, 'utf8'))
  let existing = ''
  try { existing = readFileSync(destination, 'utf8') } catch { /* generated file does not exist yet */ }
  if (existing === content) return 0
  if (check) console.error(`[sync-agent-ui] ${template.name} drift: ${relative(root, destination)}`)
  else { mkdirSync(dirname(destination), { recursive: true }); writeFileSync(destination, content); console.log(`[sync-agent-ui] wrote ${relative(root, destination)}`) }
  return 1
}

let changes = 0
for (const template of templates) {
  const templateRoot = join(root, 'skills/hisense-common-shadcn/templates', template.name)
  const targetRoot = join(templateRoot, 'src/agent-ui')
  if (template.shell !== 'classic') {
    for (const domain of ['conversation', 'script-engine']) {
      const sourceRoot = join(source, domain)
      for (const file of files(sourceRoot, /\.(ts|tsx)$/)) changes += materialize(template, file, join(targetRoot, relative(source, file)))
    }
    if (template.shell === 'copilot') {
      for (const file of files(join(source, 'copilot'), /\.(ts|tsx)$/)) changes += materialize(template, file, join(targetRoot, relative(source, file)))
    }
    const immersiveEntries = template.shell === 'immersive' ? ['agent-app.tsx', 'contracts.ts', 'index.ts'] : ['contracts.ts']
    for (const entry of immersiveEntries) changes += materialize(template, join(source, 'immersive', entry), join(targetRoot, 'immersive', entry))
  }
  const sharedDirectories = [
    ['ui', 'src/components/ui', /\.(ts|tsx)$/],
    ['hooks', 'src/hooks', /\.ts$/],
    ['lib', 'src/lib', /\.ts$/],
  ]
  if (template.shell !== 'classic') sharedDirectories.push(['agent-layout', 'src/components/agent-layout', /\.(ts|tsx)$/])
  for (const [directory, destination, pattern] of sharedDirectories) {
    const from = join(source, 'immersive', directory)
    for (const file of files(from, pattern)) {
      const localPath = relative(from, file)
      const override = join(source, 'mobile', directory, localPath)
      const selected = template.shell === 'mobile' && existsSync(override) ? override : file
      changes += materialize(template, selected, join(templateRoot, destination, localPath))
    }
  }

  const themeDirectory = template.shell === 'immersive' ? join(targetRoot, 'immersive')
    : template.shell === 'copilot' ? targetRoot : join(templateRoot, 'src')
  for (const css of ['theme.css', 'typeset.css']) changes += materialize(template, join(source, 'immersive', css), join(themeDirectory, css))

  if (template.shell === 'mobile') {
    const mobileRoot = join(source, 'mobile')
    // Remove the retired example from previously materialized starters.
    const retiredHome = join(templateRoot, 'src/components/agent-layout/mobile-home.tsx')
    if (existsSync(retiredHome)) {
      changes++
      if (check) console.error(`[sync-agent-ui] ${template.name} obsolete: ${relative(root, retiredHome)}`)
      else unlinkSync(retiredHome)
    }
    for (const [directory, destination] of [
      ...sharedDirectories.map(([name, target]) => [name, target]),
      ['preview', 'src/preview'],
      ['styles', 'src'],
    ]) {
      const from = join(mobileRoot, directory)
      if (!existsSync(from)) continue
      for (const file of files(from, /\.(ts|tsx|css)$/)) {
        const localPath = relative(from, file)
        if (existsSync(join(source, 'immersive', directory, localPath))) continue
        changes += materialize(template, file, join(templateRoot, destination, localPath))
      }
    }
  }
  const gates = template.shell === 'classic'
    ? ['check-tokens.mjs', 'check-icon-buttons.mjs', 'check-contrast.mjs']
    : ['check-tokens.mjs', 'check-scripts.mjs', ...(template.shell === 'mobile' ? ['check-contrast.mjs'] : [])]
  for (const gate of gates) changes += materialize(template, join(skillScripts, gate), join(templateRoot, 'scripts/agent-ux', gate))
}
if (check && changes) process.exitCode = 1
else console.log(`[sync-agent-ui] ${check ? 'passed' : 'complete'}: ${changes} file(s) ${check ? 'would change' : 'written'}.`)
