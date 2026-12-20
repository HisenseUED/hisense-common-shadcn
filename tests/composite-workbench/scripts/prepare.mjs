import { cpSync, mkdirSync, rmSync, readFileSync, writeFileSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createHash } from 'node:crypto'
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const template = resolve(root, '../../skills/hisense-common-shadcn/templates/copilot-starter')
rmSync(resolve(root, 'fixture/generated'), { recursive: true, force: true })
mkdirSync(resolve(root, 'fixture/generated'), { recursive: true })
cpSync(resolve(template, 'src'), resolve(root, 'fixture/generated/src'), { recursive: true })
const section = 'src/components/agent-layout/conversation-section.tsx'
mkdirSync(resolve(root, 'results'), { recursive: true })
writeFileSync(resolve(root, 'results/provenance.json'), JSON.stringify({ template: 'copilot-starter', sectionSha256: createHash('sha256').update(readFileSync(resolve(template, section))).digest('hex'), generatedRuntime: 'unmodified synchronized template source; fixture directly consumes public ConversationSection', preparedAt: new Date().toISOString() }, null, 2))
console.log('Prepared isolated Copilot template source; original template untouched.')
