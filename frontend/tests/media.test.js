import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { examples } from '../src/components/flightGeometry.js'
import { catalogue } from '../src/config/products.js'

const read = (path) => readFileSync(new URL('../public' + path, import.meta.url))

test('Product images and all fallback views are real WebP files', () => {
  const names = [
    ...catalogue.map((item) => item.src),
    ...catalogue.flatMap(({ id }) =>
      (id === 'cables' ? [160, 640, 1000, 1536] : [136, 480, 800, 1120]).map(
        (width) => '/media/catalogue/' + id + '-' + width + '.webp',
      ),
    ),
    ...[...examples.map((route) => route.flag), 'all'].map((code) => '/media/flight-' + code + '.webp'),
    ...[
      ...['cables', 'earthing', 'lockout'].flatMap((name) => ['lead-' + name, 'lead-' + name + '-small']),
      ...['cables', 'instrumentation', 'piping', 'safety', 'sourcing', 'earthing'].map(
        (name) => 'strip-' + name,
      ),
      'field-kit',
      'site-model',
      'stamp',
      'shipment',
      'spec-folder',
      'reel-drum',
      'reel-collar',
      'reel-bolt',
      'field-kit-small',
      'site-model-small',
      'satin-envelope',
      'cable-cutaway',
      'selector-seat',
      'selector-arm',
      'dispatch-light',
      'consignment-light',
      'plant/ivory-overview',
      'plant/ivory-preview',
      ...[0, 1, 2, 3, 4].map((step) => 'review/order-' + step),
      'order-0',
      'order-1',
      'order-2',
      'order-3',
      'order-4',
      'satin-reel',
      'satin-brief',
      'satin-submit',
      'satin-source',
      'satin-approval',
      'satin-delivery',
    ].map((name) => '/media/' + name + '.webp'),
  ]
  for (const name of names) {
    const data = read(name)
    assert.equal(data.toString('ascii', 0, 4), 'RIFF', name)
    assert.equal(data.toString('ascii', 8, 12), 'WEBP', name)
    assert.equal(data.readUInt32LE(4) + 8, data.length, name)
  }
})

test('The route texture has two latitude cells across for every row', () => {
  const atlas = read('/media/route-surface.png')
  assert.equal(atlas.toString('ascii', 1, 4), 'PNG')
  assert.equal(atlas.readUInt32BE(16), 2 * atlas.readUInt32BE(20))
})
