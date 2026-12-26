// Every VITE_* setting the code reads is documented in .env.example and can be given to an image build, and the Dockerfile offers no setting that nothing reads.
// A setting missing from the Dockerfile is ignored without a word: the build succeeds and the page keeps the default.
import { describe, it, expect } from 'vitest'
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

const root = join(import.meta.dirname, '..')

/** One file of the repository, as text. */
const read = (file: string) => readFileSync(join(root, file), 'utf8')

/** The .ts and .vue files under a directory, recursively. */
function sourceFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? sourceFiles(join(dir, e.name)) : /\.(ts|vue)$/.test(e.name) ? [join(dir, e.name)] : [],
  )
}

/**
 * The complete VITE_* names a text mentions; a prefix such as `VITE_RPC_*` in a comment is not one. A name built from the network
 * (`VITE_ACCESS_GATE_ID_${NET}`) counts once for testnet and once for mainnet, the two networks an image can serve.
 */
const names = (text: string) =>
  new Set([
    ...[...text.matchAll(/VITE_[A-Z][A-Z0-9_]*[A-Z0-9](?![A-Z0-9_])/g)].map((m) => m[0]),
    ...[...text.matchAll(/(VITE_[A-Z0-9_]+_)\$\{/g)].flatMap((m) => [`${m[1]}TESTNET`, `${m[1]}MAINNET`]),
  ])

// Not settings: the end-to-end build mode's own switch (guarded in vite.config.ts) and the version the build takes from package.json.
const BUILD_MODE_FLAGS = new Set(['VITE_E2E', 'VITE_APP_VERSION'])

// Read by the code, and deliberately not offered by the image: the two footer links have defaults, and the localnet settings are for development and the localnet tests only.
const NOT_FOR_AN_IMAGE = new Set(['VITE_DOCS_URL', 'VITE_DEV_URL', 'VITE_RPC_LOCALNET', 'VITE_FEE_TREASURY_LOCALNET'])

const used = new Set(sourceFiles(join(root, 'src')).flatMap((f) => [...names(readFileSync(f, 'utf8'))]).filter((n) => !BUILD_MODE_FLAGS.has(n)))
const args = new Set([...read('Dockerfile').matchAll(/^ARG (VITE_[A-Z0-9_]+)/gm)].map((m) => m[1]))

describe('VITE_* settings', () => {
  it('finds the settings the code reads', () => {
    expect(used.has('VITE_FEE_MIST')).toBe(true)
    expect(used.size).toBeGreaterThanOrEqual(15)
  })

  it('documents every setting the code reads in .env.example', () => {
    const documented = names(read('.env.example'))
    expect([...used].filter((n) => !documented.has(n))).toEqual([])
  })

  it('takes every setting the code reads as a Dockerfile build argument', () => {
    expect([...used].filter((n) => !args.has(n) && !NOT_FOR_AN_IMAGE.has(n))).toEqual([])
  })

  it('passes every build argument on to the build', () => {
    const passed = new Set([...read('Dockerfile').matchAll(/(VITE_[A-Z0-9_]+)=\$\{\1\}/g)].map((m) => m[1]))
    expect([...args].filter((n) => !passed.has(n))).toEqual([])
  })

  it('offers no build argument that nothing reads', () => {
    const readers = new Set([...used, ...names(read('vite.config.ts')), ...names(read('index.html'))])
    expect([...args].filter((n) => !readers.has(n))).toEqual([])
  })
})
