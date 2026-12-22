import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { imagePath, initial, makeDemo, operate, output } from '../src/plant/simulation.js'
import { chapters, length, rate, sceneAt, timecode } from '../src/plant/story.js'
import { clampPose } from '../src/plant/clamp.js'

const fit = (value) => ({ type: 'fit', value })
const file = (name) => readFileSync(new URL('../public/media/plant/' + name, import.meta.url))

test('the demo chapters and the pass light follow the film clock', () => {
  assert.equal(timecode(length / rate), '0:35')
  for (const [i, chapter] of chapters.entries()) {
    assert.equal(sceneAt(chapter.start / rate).index, i)
    if (i) assert.equal(sceneAt((chapter.start - 0.5) / rate).index, i - 1)
  }
  assert.deepEqual(
    chapters.filter((c) => c.area !== undefined).map((c) => c.area),
    [0, 1, 2, 3],
  )
  assert.equal(sceneAt(21 / rate).message, 'Test failed')
  assert.equal(sceneAt(291 / rate).message, 'Awaiting contact')
  assert.equal(sceneAt(292 / rate).message, 'Transfer enabled')
  assert.equal(sceneAt(390 / rate).message, 'Test passed')
  assert.equal(sceneAt(Number.NaN).index, 0)
  assert.equal(sceneAt(36).frame, length)
})

test('the dial preserves its reading when the transmitter is removed', () => {
  const change = (value) => operate(0, initial[0], { type: 'pressure', value })
  assert.equal(output(0, change(-1)).signal, 4)
  assert.equal(output(0, change(11)).signal, 20)
  assert.equal(change(Number.NaN), initial[0])
  const read = change(7.623)
  const missing = operate(0, read, fit(false))
  assert.equal(missing.pressure, 7.6)
  assert.equal(output(0, missing).signal, null)
  assert.deepEqual(operate(0, missing, fit(true)), read)
})

test('the lock, clamp and motor respond to the command and to the fitted state', () => {
  const turn = { type: 'turn' }
  const engage = { type: 'clamp' }
  const start = { type: 'demand', value: true }
  const unlock = operate(1, initial[1], fit(false))
  assert.equal(output(1, operate(1, initial[1], turn)).moving, false)
  const turning = operate(1, unlock, turn)
  assert.equal(output(1, turning).moving, true)
  assert.equal(output(1, operate(1, turning, fit(true))).moving, false)
  for (const [area, command, key] of [
    [2, engage, 'permitted'],
    [3, start, 'running'],
  ]) {
    const live = operate(area, initial[area], command)
    assert.equal(output(area, live)[key], true)
    const missing = operate(area, live, fit(false))
    assert.equal(output(area, missing)[key], false)
    assert.equal(output(area, operate(area, missing, command))[key], false)
    assert.equal(output(area, operate(area, missing, fit(true)))[key], false)
  }
  assert.equal(clampPose(0.95).pressed, false)
  assert.equal(clampPose(1).pressed, true)
  assert.deepEqual(clampPose(1.01), clampPose(1))
})

test('the interactive fallback uses the same transitions and ships complete stills', () => {
  const start = structuredClone(initial)
  const all = makeDemo()
  assert.deepEqual(
    all,
    initial.flatMap((_, i) => makeDemo(i)),
  )
  const state = initial.slice()
  const names = new Set([
    'overview',
    'preview',
    'bench',
    'wheel',
    'wheel-stop',
    'casting',
    'cover',
    'isolator',
  ])
  for (const cue of all) {
    const i = cue.area
    if (cue.action) state[i] = operate(i, state[i], cue.action)
    assert.deepEqual(cue.state, state[i])
    names.add(output(i, cue.state).photo)
  }
  assert.deepEqual(initial, start)
  for (const name of names) {
    const bytes = readFileSync(new URL('../public' + imagePath(name), import.meta.url))
    assert.equal(bytes.toString('ascii', 8, 12), 'WEBP', name)
    assert.equal(bytes.readUInt32LE(4) + 8, bytes.length, name)
  }
})

test('both video sizes have a fast-start MP4 index, H.264 video and AAC audio', () => {
  for (const name of ['demo.mp4', 'demo-small.mp4']) {
    const data = file(name)
    assert.equal(data.toString('ascii', 4, 8), 'ftyp')
    const index = data.indexOf('moov')
    assert.ok(index > 0 && index < data.indexOf('mdat'), name)
    const headers = data.subarray(0, data.indexOf('mdat'))
    assert.ok(headers.includes('avc1') && headers.includes('mp4a'), name)
  }
})
