import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  aircraftMesh,
  blendHeading,
  cameraAt,
  destination,
  examples,
  pathMesh,
  poseAt,
  project,
  projection,
  solarFrame,
  wrap,
} from '../src/components/flightGeometry.js'

const sizes = [
  [294, 370],
  [358, 380],
  [660, 396],
  [904, 396],
]
const frames = Array.from({ length: 21 }, (_, index) => index / 20)
const distance = (a, b) => Math.hypot(...a.map((value, i) => value - b[i]))
const normalized = (v) => v.map((x) => x / Math.hypot(...v))

test('The aircraft follows each route, clears the globe and lands at the same destination', () => {
  for (const route of examples) {
    assert.ok(distance(normalized(poseAt(route, 0).position), route.start) < 1e-7)
    assert.ok(distance(normalized(poseAt(route, 1).position), destination) < 1e-7)
    for (const t of frames) {
      const { position, basis } = poseAt(route, t)
      assert.ok(Math.hypot(...position) >= 1)
      assert.ok(basis.every(Number.isFinite))
      for (const offset of [0, 3, 6])
        assert.ok(Math.abs(Math.hypot(...basis.slice(offset, offset + 3)) - 1) < 1e-7)
    }
  }
})

test('Both ends of all six routes fit on phone, desktop and overview cameras', () => {
  assert.equal(examples.length, 6)
  assert.equal(wrap(-1), examples.length - 1)
  assert.equal(wrap(examples.length), 0)
  for (const [width, height] of sizes) {
    const sunlight = solarFrame(projection(width, height, 0)).skySun
    for (const [i, route] of examples.entries()) {
      for (const z of frames) {
        const view = projection(width, height, z)
        assert.deepEqual(solarFrame(view).skySun, sunlight)
        for (const station of [route.start, destination]) {
          const pin = project(cameraAt(i, 0, 0, z), station, view)
          assert.ok(pin.visible, route.country)
          assert.ok(pin.x > 18 && pin.x < width - 18 && pin.y > 18 && pin.y < height - 18, route.country)
        }
      }
    }
  }
})

test('India stays on the visible hemisphere when a route change is interrupted', () => {
  for (const a of examples)
    for (const b of examples) {
      const previous = blendHeading(a, b, 0.42)
      for (const route of examples)
        for (const t of frames) {
          const camera = cameraAt(blendHeading(previous, route, t))
          assert.equal(project(camera, destination).visible, true)
        }
    }
})

test('All WebGL meshes use finite geometry and valid 16-bit triangle indices', () => {
  for (const { vertices, indices } of [aircraftMesh(), ...examples.map(pathMesh)]) {
    assert.ok(vertices.length && vertices.length % 9 === 0)
    assert.ok(indices.length && indices.length % 3 === 0)
    assert.ok(vertices.every(Number.isFinite))
    assert.ok(indices.every((i) => Number.isInteger(i) && i >= 0 && i <= 65535 && i < vertices.length / 9))
  }
})
