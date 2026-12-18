// FU-0280: a refusal by the access gate in front of the relay must read as a sentence and a next step, never as the SDK's status text. The words themselves are tested in
// access-gate-gateway-client (every documented outcome) and walrus-storage-client (`uploadFailureMessage`); what this app owns is that its upload panel shows
// every upload failure through that helper, so this guards the wiring (a mounted upload needs a wallet, a relay and a chain, which tests/iconPickerGate.test.ts only partly stubs).
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { uploadFailureMessage } from '@meddleware/walrus-storage-client/flow'

describe('relay refusal wording', () => {
  // The helper is the one in the dependency this app ships with, and it words a refusal.
  it('words a gateway refusal in plain language', () => {
    const refused = Object.assign(new Error('403 raw text'), { status: 403, error: { error: 'address does not hold the required access NFT' } })
    const text = uploadFailureMessage(refused, () => 'fallback')
    expect(text).toMatch(/pass/i)
    expect(text).not.toMatch(/403|NFT|raw text/)
    expect(uploadFailureMessage(new Error('wallet closed'), (e) => (e as Error).message)).toBe('wallet closed')
  })
  // Both places the panel turns a failed upload into text go through the helper.
  it('shows every upload failure of the icon panel through the helper', () => {
    const source = readFileSync(resolve(process.cwd(), 'src/components/IconUploadPanel.vue'), 'utf8')
    expect(source.match(/uploadError\.value = uploadFailureMessage\(e, errorMessage\)/g)).toHaveLength(2)
    expect(source).not.toMatch(/uploadError\.value = errorMessage\(e\)/)
  })
})
