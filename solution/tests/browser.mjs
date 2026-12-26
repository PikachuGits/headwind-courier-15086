import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { once } from 'node:events'
import { mkdirSync } from 'node:fs'
import { serve } from '../serve.mjs'
import { plan, keyAt } from './route.mjs'
import { Run } from '../dist/model.js'

const dir = process.env.OUT || 'reports'
mkdirSync(dir, { recursive: true })
const server = serve()
await once(server, 'listening')
const browser = await chromium.launch()
try {
  console.log('B0 Chromium', browser.version(), process.version, '60 Hz, keyboard only')
  const page = await browser.newPage()
  page.on('pageerror', (err) => {
    throw err
  })
  await page.addInitScript(() => {
    // Replace only the clock and RAF scheduler, before Phaser boots.
    let id = 0,
      frame = 0
    const queue = new Map()
    performance.now = () => (frame * 1000) / 60
    window.requestAnimationFrame = (fn) => {
      queue.set(++id, fn)
      return id
    }
    window.cancelAnimationFrame = (n) => queue.delete(n)
    window.framesForTest = (count) => {
      const states = []
      for (let i = 0; i < count; i++) {
        frame++
        const callbacks = [...queue.values()]
        queue.clear()
        for (const fn of callbacks) fn(performance.now())
        states.push(JSON.parse(window.flightReport))
      }
      return states
    }
  })
  await page.goto('http://127.0.0.1:' + server.address().port)
  await page.waitForFunction(() => window.flightReport, null, { polling: 50, timeout: 5000 })
  const frames = (n) => page.evaluate((n) => window.framesForTest(n), n)
  const tick = async (n = 1) => (await frames(n)).at(-1)
  const snap = (name) => page.screenshot({ path: dir + '/' + name + '.png' })
  const check = (id, input, m, expected) => {
    const actual = Object.fromEntries(Object.keys(expected).map((k) => [k, m[k]]))
    console.log(JSON.stringify({ id, input, frame: m.tick, expected, actual }))
    assert.deepEqual(actual, expected)
  }
  const press = async (key) => {
    await page.keyboard.press(key)
    return tick()
  }
  const down = (key) => page.keyboard.down(key),
    up = (key) => page.keyboard.up(key)
  const fresh = { mode: 'fly', tick: 0, lives: 5, x: 176, y: 475, stage: 0, best: 0, floor: 0, wing: 76 }
  check('B0', 'ready', await tick(6), { mode: 'title', tick: 0 })
  await snap('title')
  check('B1', 'Enter', await press('Enter'), fresh)
  await snap('start')
  check('B1', 'Z', await press('z'), { x: 176, y: 475, floor: 0 })
  await down('a')
  await down('d')
  check('B1', 'A+D', await tick(10), { x: 176, vx: 0 })
  await up('a')
  await up('d')
  check('B1', 'M', await press('m'), { muted: true })
  await press('m')
  check('B2', 'R', await press('r'), fresh)
  await down('ArrowRight')
  check('B2', 'Right +87', await tick(87), { mode: 'fall', lives: 4, tick: 87 })
  check('B2', 'Right +42', await tick(42), { ...fresh, lives: 4, tick: 87 })
  check('B2', 'Right +474', await tick(474), { mode: 'lost', tick: 435, lives: 0 })
  await up('ArrowRight')
  await snap('lost')
  check('B2', 'Enter after loss', await press('Enter'), fresh)

  // The independent frozen fixtures pin the landings. Compare the complete
  // read-only snapshot with the Node run after EVERY browser logic step.
  await down('d')
  const ref = new Run()
  ref.step({ command: 'start', axis: 0 })
  let terminal,
    at = 1
  const marks = new Map([
    [150, 'wing'],
    [235, 'headwind'],
    [744, 'float'],
    [1100, 'gale'],
    [1421, 'won'],
  ])
  const events = new Set([...plan.flatMap(([a, b, c]) => [a, b, c]), ...marks.keys(), 1422])
  while (at <= 1421) {
    const input = keyAt(at)
    if (input.jump) await down('Space')
    if (plan.some(([, b]) => b === at)) await up('Space')
    const end = Math.min(...[...events].filter((x) => x > at), marks.has(at) ? at + 1 : 1422)
    const list = await frames(end - at)
    for (const m of list) {
      const k = keyAt(at)
      ref.step(k)
      assert.deepEqual(m, { ...ref, wind: ref.wind, muted: false }, 'B3 browser frame ' + at)
      const i = plan.findIndex(([, , c]) => c === at)
      if (i >= 0) {
        const [, , tick, x, y] = plan[i]
        check(
          'B3',
          'D landing ' + (i + 1),
          { ...m, x: +m.x.toFixed(4) },
          { tick, x, y, floor: i + 1, lives: 5 },
        )
      }
      if (at === 150) {
        check('B4', 'D+Space', m, { open: true, wing: 68, wind: 190 })
        const paused = await press('p')
        check('B4', 'P', paused, { mode: 'pause', tick: 150 })
        assert.deepEqual(await tick(100), paused)
        await snap('pause')
        assert.deepEqual(await press('Escape'), m)
        console.log('B4 +100 frozen and Escape exact resume PASS')
      }
      if (marks.has(at)) await snap(marks.get(at))
      at++
      terminal = m
    }
  }
  check('B5', 'D and Space plan', terminal, { mode: 'won', stage: 3, tick: 1421, best: 15, lives: 5 })
  await up('d')
  check('B5', 'Enter after win', await press('Enter'), fresh)
  console.log('CHROMIUM PASS 1421/1421 matching snapshots')
} finally {
  await browser.close()
  server.close()
}
