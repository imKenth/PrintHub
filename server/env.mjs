import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const envPath = resolve(root, '.env')

export function loadRootEnv({ env = process.env, path = envPath } = {}) {
  const sources = {}
  let contents
  try {
    contents = readFileSync(path, 'utf8').replace(/^\uFEFF/, '')
  } catch (error) {
    if (error?.code === 'ENOENT') return sources
    throw error
  }

  for (const line of contents.split(/\r?\n/)) {
    const match = line.match(/^\s*(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*?)\s*$/)
    if (!match) continue

    const [, name] = match
    if (env[name] !== undefined) {
      sources[name] = 'process environment'
      continue
    }

    let value = match[2]
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1)
    } else {
      value = value.replace(/\s+#.*$/, '').trim()
    }
    env[name] = value
    sources[name] = '.env'
  }
  return sources
}
