import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { getBuiltinModels, getBuiltinModelDataGeneratedAt } from '@earendil-works/pi-ai/providers/all'
import { expect, it } from 'vitest'

it('keeps the retired subscription sign-in mount out of Models settings', () => {
  const root = dirname(fileURLToPath(import.meta.resolve('@deepseek-ai/dsh-client-ui-settings-models')))
  expect(readFileSync(join(root, 'client.js'), 'utf8')).not.toContain('data-dsh-codex-signin')
})

it('ships the refreshed public catalog without replacing the protocol/OAuth runtime', () => {
  const root = dirname(fileURLToPath(import.meta.resolve('@earendil-works/pi-ai')))
  const version = JSON.parse(readFileSync(join(root, '..', 'package.json'), 'utf8')).version as string
  expect(['1.1.0', '1.8.0', '1.9.0', '1.11.0']).toContain(version)
  const receipt = version === '1.1.0'
    ? JSON.parse(readFileSync(new URL('../../pi-model-catalog.json', import.meta.url), 'utf8'))
    : undefined
  expect(getBuiltinModels('google').some(model => model.id === 'gemini-4-argon')).toBe(true)
  expect(getBuiltinModels('openai-codex').some(model => model.id === 'gpt-6.1-sol')).toBe(true)
  for (const provider of ['openai', 'openai-codex'] as const) {
    const terra = getBuiltinModels(provider).find(model => model.id === 'gpt-6.1-terra')
    expect(terra?.name).toBe('GPT-6.1 Terra')
    expect(terra?.contextWindow).toBe(provider === 'openai-codex' ? 500000 : 272000)
    expect(terra?.maxTokens).toBe(128000)
    expect(terra?.thinkingLevelMap?.off).toBe('none')
    for (const [id, codexContext, inputCost] of [['gpt-6.2-astra', 272000, 8], ['gpt-6.2-sol', 500000, 2]] as const) {
      const models = getBuiltinModels(provider).filter(model => model.id === id)
      expect(models, `${provider}/${id}`).toHaveLength(1)
      expect(models[0]).toMatchObject({
        api: provider === 'openai' ? 'openai-responses' : 'openai-codex-responses',
        contextWindow: provider === 'openai' ? (receipt ? 1050000 : 272000) : codexContext,
        maxTokens: 128000, cost: { input: inputCost }, reasoning: true,
        input: ['text', 'image'], thinkingLevelMap: { low: 'low', high: 'high', max: 'max' },
      })
    }
  }
  const manifest = JSON.parse(readFileSync(join(root, 'providers/data/.manifest.json'), 'utf8'))
  expect(getBuiltinModelDataGeneratedAt()).toBe(Date.parse(receipt?.catalogGeneratedAt ?? manifest.generatedAt))
  for (const [file, digest] of Object.entries(manifest.files)) {
    expect(createHash('sha256').update(readFileSync(join(root, 'providers/data', file))).digest('hex')).toBe(digest)
  }
  const patch = readFileSync(new URL(`../../patches/pi-ai@${version}.patch`, import.meta.url), 'utf8')
  if (receipt) {
    expect(version).toBe(receipt.runtimeVersion)
    expect(createHash('sha256').update(patch).digest('hex')).toBe(receipt.patchSha256)
    expect(createHash('sha256').update(readFileSync(new URL(`../../${receipt.additionsFile}`, import.meta.url))).digest('hex')).toBe(receipt.additionsSha256)
  }
  // Completion-event parsing remains required. Preserve every upstream runtime
  // hunk, including Gemini replay signatures as well as incremental parsing removal.
  const runtimePatch = patch.split('# Desktop data-only model catalog refresh\n')[0]!
  if (receipt) expect(runtimePatch).toMatch(/^-.*parseStreamingJson\(/mu)
  expect(runtimePatch).toContain('geminiThoughtSignature')
  for (const section of runtimePatch.split(/^diff --git /mu).slice(1)) {
    const file = section.slice(2, section.indexOf(' '))
    const installed = readFileSync(join(root, '..', file), 'utf8')
    for (const hunk of section.split(/^@@ [^\n]*\n/mu).slice(1)) {
      const lines = hunk.split('\n').filter(line => /^[ +-]/u.test(line))
      const before = lines.filter(line => !line.startsWith('+')).map(line => line.slice(1)).join('\n')
      const after = lines.filter(line => !line.startsWith('-')).map(line => line.slice(1)).join('\n')
      expect(installed, file).toContain(after)
      expect(installed, file).not.toContain(before)
    }
  }
})
