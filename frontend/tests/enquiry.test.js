import { test } from 'node:test'
import assert from 'node:assert/strict'
import { emailDraft, requirementsFrom } from '../src/config/enquiry.js'
import { batch, otherBatch } from '../src/config/sampleRecords.js'
import { catalogue } from '../src/config/products.js'

const cables = catalogue.find((item) => item.id === 'cables')
const selection = { product: cables.name, timing: '14 days', cableLength: 42 }

test('A fresh enquiry has no example readings, records, lengths or target', () => {
  assert.equal(requirementsFrom(null), '')
  const text = requirementsFrom(null, {
    product: cables.name,
    pressure: 6.25,
    sample: batch,
    test: otherBatch,
  })
  assert.equal(text, 'Product group: Cables & wiring')
})

test('The explicit cable length and requested delivery can accompany a selected family', () => {
  assert.equal(
    requirementsFrom(null, selection),
    'Product group: Cables & wiring\nCable length: 42 m\nRequested delivery: 14 days',
  )
  assert.equal(requirementsFrom(null, { cableLength: 1 }), 'Cable length: 1 m')
})

test('Part matching is only set after an explicit choice', () => {
  assert.equal(requirementsFrom(null, { alternatives: null }), '')
  assert.equal(requirementsFrom(null, { alternatives: false }), 'Part matching: Exact model only')
  assert.equal(requirementsFrom(null, { alternatives: true }), 'Part matching: Alternatives welcome')
  assert.equal(requirementsFrom({ brief: 'Use my list' }, { alternatives: true }), 'Use my list')
})

test('A part number or a different product replaces unrelated home selections', () => {
  assert.equal(requirementsFrom({ item: 'Z-248/2' }, selection), 'Item: Z-248/2\nRequested delivery: 14 days')
  assert.equal(
    requirementsFrom({ product: 'Instrumentation' }, selection),
    'Product group: Instrumentation\nRequested delivery: 14 days',
  )
  assert.equal(requirementsFrom({ brief: 'Buyer supplied details' }, selection), 'Buyer supplied details')
})

test('A cable template includes the selected length once, and only if the field is checked', () => {
  const request = { product: cables.name, fields: cables.highlights }
  const result = requirementsFrom(request, selection)
  assert.match(result, /Length in metres: 42\n/)
  assert.equal(result.match(/42/g).length, 1)
  assert.doesNotMatch(requirementsFrom({ ...request, fields: ['Cable type'] }, selection), /42/)
  assert.doesNotMatch(requirementsFrom(request), /42/)
})

test('Email draft escapes the buyer’s text and keeps a single subject and recipient', () => {
  const draft = emailDraft({
    requirements: '3 × 2.5 mm² & a controller\nRef #277? Option + spares',
    name: 'Sample buyer',
    company: 'A & B\nLine 2?cc=example',
    email: 'buyer+test@example.test',
    phone: '',
  })
  const url = new URL(draft.href)
  assert.equal(url.protocol, 'mailto:')
  assert.equal(url.pathname, 'dilesh@thakkareng.com')
  assert.deepEqual([...url.searchParams.keys()], ['subject', 'body'])
  assert.equal(url.searchParams.get('subject'), 'Quote request from A & B Line 2?cc=example')
  assert.equal(url.searchParams.get('body'), draft.body)
  assert.match(draft.body, /2.5 mm² & a controller\r\nRef #277\? Option \+ spares/)
  assert.ok(draft.body.endsWith('buyer+test@example.test'))
})
