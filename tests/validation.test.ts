// The form validation (src/lib/validation.ts): the derived struct name, a message per invalid field, and the icon scheme allowlist.
import { describe, it, expect } from 'vitest'
import { hasAllowedIconScheme, TOKEN_LIMITS } from '@meddleware/token-issuance-client'
import { validateForm, deriveStructName, isValid } from '../src/lib/validation.js'
import { emptyForm } from '../src/lib/form.js'

const MAX_IDENT_LEN = TOKEN_LIMITS.identifier

const good = {
  packageName: 'my_token',
  moduleName: 'mytoken',
  symbol: 'MTK',
  name: 'My Token',
  description: 'A friendly token',
  iconUrl: 'https://example.com/i.png',
  decimals: 9,
  initialSupply: '1000000',
  recipient: '',
}

describe('deriveStructName', () => {
  // Uppercases the module name (Sui OTW rule).
  it('uppercases the module name (Sui OTW rule)', () => {
    expect(deriveStructName('mwsui')).toBe('MWSUI')
    expect(deriveStructName('sui_token_template')).toBe('SUI_TOKEN_TEMPLATE')
  })
})

describe('validateForm', () => {
  // Accepts a well-formed config.
  it('accepts a well-formed config', () => {
    expect(isValid(validateForm(good))).toBe(true)
  })

  // Rejects invalid identifiers.
  it('rejects invalid identifiers', () => {
    expect(validateForm({ ...good, packageName: 'My-Token' }).packageName).toBeTruthy()
    expect(validateForm({ ...good, moduleName: '1coin' }).moduleName).toBeTruthy()
  })

  // Rejects unsafe characters that would break the Move byte-string.
  it('rejects unsafe characters that would break the Move byte-string', () => {
    expect(validateForm({ ...good, symbol: 'A"B' }).symbol).toBeTruthy()
    expect(validateForm({ ...good, name: 'back\\slash' }).name).toBeTruthy()
  })

  // Requires symbol and name.
  it('requires symbol and name', () => {
    expect(validateForm({ ...good, symbol: '' }).symbol).toBeTruthy()
    expect(validateForm({ ...good, name: '   ' }).name).toBeTruthy()
  })

  // Bounds decimals to 0..18.
  it('bounds decimals to 0..18', () => {
    expect(validateForm({ ...good, decimals: 19 }).decimals).toBeTruthy()
    expect(validateForm({ ...good, decimals: -1 }).decimals).toBeTruthy()
    expect(validateForm({ ...good, decimals: 6 }).decimals).toBeUndefined()
  })

  // Rejects supply that overflows u64 for the decimals.
  it('rejects supply that overflows u64 for the decimals', () => {
    expect(validateForm({ ...good, initialSupply: '99999999999999', decimals: 18 }).initialSupply).toBeTruthy()
    expect(validateForm({ ...good, initialSupply: 'abc' }).initialSupply).toBeTruthy()
    expect(validateForm({ ...good, initialSupply: '' }).initialSupply).toBeUndefined()
    // A fixed supply must be minted at publish: the framework refuses to fix an empty one.
    expect(validateForm({ ...good, initialSupply: '', supplyPolicy: 'fixed' }).initialSupply).toMatch(/above zero/)
    expect(validateForm({ ...good, initialSupply: '0', supplyPolicy: 'fixed' }).initialSupply).toMatch(/above zero/)
    expect(validateForm({ ...good, initialSupply: '5', supplyPolicy: 'fixed' }).initialSupply).toBeUndefined()
    expect(validateForm({ ...good, initialSupply: '', supplyPolicy: 'mintable' }).initialSupply).toBeUndefined()
  })

  it('validates an optional recipient address', () => {
    expect(validateForm({ ...good, recipient: '0x123' }).recipient).toBeTruthy()
    expect(validateForm({ ...good, recipient: '0x' + 'a'.repeat(64) }).recipient).toBeUndefined()
  })

  it('rejects Move reserved words as package/module names', () => {
    expect(validateForm({ ...good, packageName: 'module' }).packageName).toBeTruthy()
    expect(validateForm({ ...good, moduleName: 'struct' }).moduleName).toBeTruthy()
    expect(validateForm({ ...good, moduleName: 'public' }).moduleName).toBeTruthy()
    // Names the coin module or the framework already uses fail on-chain or in the source build.
    expect(validateForm({ ...good, moduleName: 'coin' }).moduleName).toMatch(/already used/)
    expect(validateForm({ ...good, packageName: 'sui' }).packageName).toMatch(/framework/)
  })

  it('rejects over-length identifiers', () => {
    const tooLong = 'a'.repeat(MAX_IDENT_LEN + 1)
    expect(validateForm({ ...good, packageName: tooLong }).packageName).toBeTruthy()
    expect(validateForm({ ...good, moduleName: 'a'.repeat(MAX_IDENT_LEN) }).moduleName).toBeUndefined()
  })

  it('rejects a whitespace-only symbol even though it contains "safe" chars', () => {
    expect(validateForm({ ...good, symbol: '   ' }).symbol).toBeTruthy()
  })
})

describe('iconUrl scheme allowlist', () => {
  it('accepts https:// and ipfs:// (and empty = no icon)', () => {
    expect(isValid(validateForm({ ...good, iconUrl: 'https://x.io/a.png' }))).toBe(true)
    expect(isValid(validateForm({ ...good, iconUrl: 'ipfs://bafy.../a.png' }))).toBe(true)
    expect(isValid(validateForm({ ...good, iconUrl: '' }))).toBe(true)
    expect(hasAllowedIconScheme('HTTPS://X.IO/a.png')).toBe(true) // case-insensitive
  })

  it('rejects javascript:, data:, and insecure http:', () => {
    expect(validateForm({ ...good, iconUrl: 'javascript:alert(1)' }).iconUrl).toBeTruthy()
    expect(validateForm({ ...good, iconUrl: 'data:image/png;base64,AAAA' }).iconUrl).toBeTruthy()
    expect(validateForm({ ...good, iconUrl: 'http://x.io/a.png' }).iconUrl).toBeTruthy()
    expect(hasAllowedIconScheme('javascript:alert(1)')).toBe(false)
  })
})

// A new form starts with Kopimi text in the optional description only; the identity fields stay empty and required.
describe('placeholder text (Kopimi)', () => {
  // The description starts as the Kopimi token text, within the limit, and identity fields are empty.
  it('starts the description as Kopimi text and leaves the identity fields empty', () => {
    const f = emptyForm()
    expect(f.description).toBe('Kopimi Token: a request that this token be copied, shared, remixed and enjoyed by all. Not a licence.')
    expect(f.description.length).toBeLessThanOrEqual(256)
    expect([f.name, f.symbol, f.packageName, f.moduleName, f.iconUrl]).toEqual(['', '', '', '', ''])
  })

  // The blank identity fields still fail validation, so no token can be made from the placeholders alone.
  it('still refuses a form with only the placeholders', () => {
    const errors = validateForm(emptyForm())
    expect(errors.name).toBeDefined()
    expect(errors.symbol).toBeDefined()
    expect(errors.packageName).toBeDefined()
    expect(errors.moduleName).toBeDefined()
    expect(errors.description).toBeUndefined()
  })
})
