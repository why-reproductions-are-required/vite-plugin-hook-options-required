// Type-checks the same direct hook calls against vite 8.4.0 and vite 8.4.1.
// Exits with code 0 when the calls pass with 8.4.0 and fail with 8.4.1.
import { spawnSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)
const version = (pkg) =>
  JSON.parse(readFileSync(new URL(`./node_modules/${pkg}/package.json`, import.meta.url), 'utf8')).version

const tsc = require.resolve('typescript/bin/tsc')
const result = spawnSync(process.execPath, [tsc, '-p', 'tsconfig.json', '--pretty', 'false'], {
  encoding: 'utf8',
})
const errors = `${result.stdout}${result.stderr}`
  .split(/\r?\n/)
  .filter((line) => line.includes(': error TS'))

console.log(`typescript ${version('typescript')}, node ${process.version}`)
const report = {}
for (const [file, pkg] of [
  ['vite-8.4.0.ts', 'vite-8.4.0'],
  ['vite-8.4.1.ts', 'vite'],
]) {
  const lines = errors.filter((line) => line.includes(`${file}(`))
  report[pkg] = lines
  console.log(`\nvite ${version(pkg)}: ${lines.length} error(s)`)
  for (const line of lines) console.log(`  ${line}`)
}

const old = report['vite-8.4.0']
const current = report['vite']
const reproduced =
  old.length === 0 && current.length > 0 && current.every((line) => line.includes('error TS2554'))

if (reproduced) {
  console.log('\nReproduced: the hook calls type-check with vite 8.4.0 and fail with vite 8.4.1.')
  process.exit(0)
}
console.log('\nNot reproduced: the hook calls give the same result with both versions.')
process.exit(1)
