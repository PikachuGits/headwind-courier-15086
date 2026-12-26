import assert from 'node:assert/strict'
import { Run, against } from '../dist/model.js'
import { SEED, edge, windAt } from '../dist/route.js'
import { plan, keyAt } from './route.mjs'

function test(id, input, frame, expected, actual) {
  assert.deepEqual(actual, expected, id + ' frame ' + frame)
  console.log(JSON.stringify({ id, input, frame, expected, actual, result: 'PASS' }))
}
function begin() {
  const m = new Run()
  m.step({ axis: 0, command: 'start' })
  return m
}
function replay(n, input = keyAt) {
  const m = begin()
  for (let t = 1; t <= n; t++) m.step(input(t))
  return m
}
const right = () => ({ axis: 1 })
const state = (m) => [m.mode, m.tick, m.stage, m.best, m.lives, +m.x.toFixed(4), m.y, m.floor, m.wing]
console.log(
  'NODE',
  process.version,
  'seed',
  SEED,
  'Enter; D held; [Space down, Space up, land, x, y]',
  JSON.stringify(plan),
)
test('T01', '4-1*3', 0, 1, against(4, 1, 3))
test(
  'T01',
  'zero / reverse / no time',
  0,
  [0, -1, 4],
  [against(4, 1, 4), against(4, 1, 5), against(4, 1, 0)],
)
test(
  'T02',
  'x at boundaries 355,525,1170,1325',
  0,
  [0, 100, 100, 0, -210, 0],
  [354.999, 355, 524.999, 525, 1170, 1325].map((x) => windAt(x, 0)),
)
test('T02', 'moving ledge period 264', 264, true, Math.abs(edge(14, 0) - edge(14, 264)) < 1e-8)
test(
  'T03',
  'axis NaN,2,-3 invalid jump and command',
  3,
  ['fly', 3, 0, 0, 5, 176, 475, 0, 76],
  state(replay(3, (t) => ({ axis: [NaN, 2, -3][t - 1], jump: 'yes', command: '??' }))),
)
test('T03', 'A held at world boundary', 120, 10, replay(120, () => ({ axis: -1 })).x)
for (const t of [52, 53]) {
  const m = replay(t - 1, right)
  m.step({ axis: 1, jump: true })
  test('T04', 'D, jump after walking off on tick 47', t, t === 52, m.vy < 0)
}
for (const t of [141, 142, 150, 160, 182, 215, 235]) {
  const m = replay(t)
  const expectation = {
    141: [false, 76, 190],
    142: [false, 76, 190],
    150: [true, 68, 190],
    160: [false, 59, 190],
    182: [false, 76, 0],
    215: [false, 76, -210],
    235: [true, 69, -210],
  }
  test('T05', 'D and Space plan', t, expectation[t], [m.open, m.wing, m.wind])
}
for (const t of [1415, 1416]) {
  const m = replay(t, (i) => ({ ...keyAt(i), hold: i >= 1316 || keyAt(i).hold }))
  test('T05', 'final Space held past exhaustion', t, [t === 1415, 0], [m.open, m.wing])
}
const pause = replay(150)
pause.step({ command: 'pause', axis: 0 })
const frozen = JSON.stringify(pause)
for (let t = 0; t < 240; t++) pause.step({ axis: -1, jump: true })
test('T06', 'P; 240 steps of A + jump', 150, true, frozen === JSON.stringify(pause))
pause.step({ axis: 0, command: 'pause' })
assert.deepEqual(pause, replay(150))

for (const [checkpoint, steps, x, y, stage, floor] of [
  [0, 87, 176, 475, 0, 0],
  [354, 100, 1966, 475, 1, 4],
  [856, 105, 4072, 455, 2, 9],
]) {
  const m = replay(checkpoint)
  for (let i = 0; i < steps; i++) m.step(right())
  test(
    'T07',
    'plan to ' + checkpoint + ', D only for ' + steps,
    m.tick,
    ['fall', 4, 42],
    [m.mode, m.lives, m.delay],
  )
  for (let i = 0; i < 41; i++) m.step(right())
  test('T07', '41 wait steps', m.tick, ['fall', 1], [m.mode, m.delay])
  m.step(right())
  test(
    'T07',
    '42nd wait step',
    m.tick,
    ['fly', checkpoint + steps, stage, floor, 4, x, y, floor, 76],
    state(m),
  )
}
const loss = replay(603, right)
test('T08', '603 steps D', 603, ['lost', 435, 0], [loss.mode, loss.tick, loss.lives])
const snapshot = JSON.stringify(loss)
loss.step({ axis: 1, jump: true })
test('T08', 'jump locked', 604, snapshot, JSON.stringify(loss))
for (const m of [loss, replay(150), replay(1421)]) {
  m.step({ command: 'reset', axis: 0 })
  test('T08', 'R', 0, state(begin()), state(m))
  assert.deepEqual(m, begin())
}
for (const [i, [, , t, x, y]] of plan.entries()) {
  const m = replay(t)
  test(
    'T09',
    'plan landing ' + (i + 1),
    t,
    [x, y, i + 1, t],
    [+m.x.toFixed(4), m.y, m.floor, m.landTick],
  )
}
const win = replay(1421),
  again = replay(1421)
test(
  'T10',
  'replay twice seed ' + SEED,
  1421,
  ['won', 1421, 3, 15, 5, 6385.0203, 472, 15, 76],
  state(win),
)
test('T10', 'second summary', 1421, state(win), state(again))
assert.deepEqual(win, again)
console.log('LOGIC PASS')
