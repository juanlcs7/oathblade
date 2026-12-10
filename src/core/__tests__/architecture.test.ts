import { readdirSync, readFileSync } from 'node:fs'
import { join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'
import { expect, it } from 'vitest'

const core = fileURLToPath(new URL('../', import.meta.url))

function sourceFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) return entry.name === '__tests__' ? [] : sourceFiles(path)
    return entry.isFile() && /\.tsx?$/.test(entry.name) ? [path] : []
  })
}

it('mantém o núcleo independente de React e do DOM', () => {
  const files = sourceFiles(core)
  expect(files.length).toBeGreaterThan(0)
  const forbidden = /\b(?:from\s*|import\s*(?:\(\s*)?|require\s*\(\s*)['"]react(?:-dom)?(?:\/[^'"]*)?['"]|\b(?:window|document|HTMLElement|HTMLCanvasElement)\b/g
  const violations = files.flatMap(path => {
    const source = readFileSync(path, 'utf8')
    return Array.from(source.matchAll(forbidden), match => {
      const line = source.slice(0, match.index).split('\n').length
      return `${relative(core, path)}:${line} — ${match[0]}`
    })
  })
  expect(violations).toEqual([])
})
