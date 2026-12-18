import assert from 'node:assert/strict'
import { build } from 'esbuild'
import { buildBrokerAiSnapshot } from '../src/features/inquiry-detail/utils/medicalAiSnapshot.generated.js'

const bundle = await build({ stdin: { contents: `import React from 'react'; import { renderToStaticMarkup } from 'react-dom/server'; import { MedicalAiInsight } from './src/features/inquiry-detail/components/health/MedicalAiInsight'; export const render = (inquiry, section) => renderToStaticMarkup(React.createElement(MedicalAiInsight, { inquiry, section }));`, resolveDir: process.cwd() }, bundle: true, platform: 'node', format: 'esm', packages: 'external', jsx: 'automatic', write: false })
// A file URL lets external React imports resolve from this workspace.
const { writeFile, unlink } = await import('node:fs/promises')
const path = new URL('../.medical-ai-render-check.mjs', import.meta.url)
try {
  await writeFile(path, bundle.outputFiles[0].text)
  const { render } = await import(path.href)
  const quote = { company: 'Integration Company', industry: 'Technology', startDate: '2027-01-01T00:00:00.000Z', status: 'submitted', step: 5, census: [{ id: 'one', name: 'Member One', relation: 'Employee', dob: '01-01-1990', gender: 'Male', marital: 'Single', category: 'A', memberType: 'HSB' }], categories: [{ letter: 'A', planId: 'nas-silver', emirate: 'Dubai', benefits: {}, optional: {} }], planSnapshot: { generated: [], finalized: [] }, pricing: { members: 1, total: 5500, premium: 5000, mafCount: 1, memberRows: [] }, address: {}, contact: {}, attachments: [] }
  const customer = { recordType: 'BrokerGroupQuote', quote }
  for (const persisted of [false, true]) {
    const data = persisted ? { ...customer, aiSnapshot: buildBrokerAiSnapshot(quote) } : customer
    const inquiry = { customerData: JSON.stringify(data) }
    for (const section of ['overview', 'members', 'compare', 'pricing']) {
      const html = render(inquiry, section)
      assert.ok(html.includes('AI '), `${section} renders an AI panel`)
      assert.ok(!html.includes('No saved AI content'), `${section} has mapped AI content for ${persisted ? 'new' : 'legacy'} records`)
      if (section === 'overview') assert.ok(html.includes('Integration Company'))
      if (section === 'members') { assert.ok(html.includes('1 lives')); assert.doesNotMatch(html, /Census Fixes|Maf Progress|Disclosures|Mismatches/i) }
    }
  }
  console.log('AI panels: all four AI tabs render saved snapshots and legacy quote summaries using the source functions.')
} finally { await unlink(path).catch(() => {}) }
