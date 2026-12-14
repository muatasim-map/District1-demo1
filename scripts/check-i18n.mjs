// Localisation check: namespace collisions, English/Arabic parity and keys used in code.
// Usage: npm run check:i18n  (exits 1 on problems)
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'

const root = new URL('..', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')
const PLURAL = new Set(['zero', 'one', 'two', 'few', 'many', 'other'])
const problems = []

async function load(lang) {
  const dir = join(root, 'src/i18n/locales', lang)
  const merged = {}
  for (const file of readdirSync(dir).filter(name => name.endsWith('.ts')).sort()) {
    const module = await import(pathToFileURL(join(dir, file)).href)
    for (const namespace of Object.values(module)) for (const [key, value] of Object.entries(namespace)) {
      if (key in merged) problems.push(`${lang}: top-level key "${key}" defined twice (${file})`)
      merged[key] = value
    }
  }
  return merged
}
// Plural objects count as one key so English strings may pair with Arabic plural forms.
function flatten(tree, prefix = '', out = new Map()) {
  for (const [key, value] of Object.entries(tree)) {
    const path = prefix ? prefix + '.' + key : key
    if (typeof value === 'object' && Object.keys(value).every(k => PLURAL.has(k))) out.set(path, 'plural')
    else if (typeof value === 'object') flatten(value, path, out)
    else out.set(path, 'string')
  }
  return out
}

const en = flatten(await load('en'))
const ar = flatten(await load('ar'))
for (const key of en.keys()) if (!ar.has(key)) problems.push(`ar: missing ${key}`)
for (const key of ar.keys()) if (!en.has(key)) problems.push(`ar: extra ${key}`)

// Static t('…') / tNodes('…') keys in source must exist (plural parents count).
const files = []
const walk = dir => { for (const name of readdirSync(dir)) { const path = join(dir, name); if (statSync(path).isDirectory()) { if (name !== 'i18n') walk(path) } else if (/\.(jsx?|tsx?)$/.test(name)) files.push(path) } }
walk(join(root, 'src'))
const used = new Set()
for (const file of files) for (const match of readFileSync(file, 'utf8').matchAll(/\bt(?:Nodes)?\(\s*'([a-zA-Z][\w.-]*)'/g)) used.add(match[1])
const known = key => en.has(key) || [...en.keys()].some(k => k.startsWith(key + '.')) || (en.get(key.slice(0, key.lastIndexOf('.'))) === 'plural' && PLURAL.has(key.slice(key.lastIndexOf('.') + 1)))
for (const key of used) if (!key.endsWith('.') && !known(key)) problems.push(`missing key used in code: ${key}`)

console.log(`i18n: ${en.size} English keys, ${ar.size} Arabic keys, ${used.size} static keys used in code.`)
if (problems.length) { console.log(problems.join('\n')); process.exit(1) }
console.log('i18n: OK')
