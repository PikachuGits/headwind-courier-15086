// Closed-loop keyboard pilot. Reads only the same motion the player sees.
// No mocked clock, simulation writes, game callbacks or injected inputs.
import { chromium } from 'playwright'
import { once } from 'node:events'
import assert from 'node:assert/strict'
import { serve } from '../serve.mjs'
import { edge, route } from '../dist/route.js'
import { mkdirSync } from 'node:fs'
const dir = process.env.OUT || 'reports'
mkdirSync(dir, { recursive: true })
const server = serve()
await once(server, 'listening')
const browser = await chromium.launch()
try {
  const p = await browser.newPage()
  p.on('pageerror', (err) => {
    throw err
  })
  await p.goto('http://127.0.0.1:' + server.address().port)
  await p.waitForFunction(() => window.flightReport)
  const read = () => p.evaluate(() => JSON.parse(window.flightReport))
  const log = async (input) => {
    const { mode, tick, x, y, floor, wing, lives, stage, best } = await read()
    console.log(
      JSON.stringify({
        ms: Date.now() - start,
        input,
        mode,
        tick,
        x,
        y,
        floor,
        wing,
        lives,
        stage,
        best,
      }),
    )
  }
  const snap = (name) => p.screenshot({ path: dir + '/' + name + '.png' })
  const start = Date.now()
  console.log(process.version, browser.version(), 'real time')
  await log('ready')
  await p.keyboard.press('Enter')
  await p.waitForTimeout(200)
  await log('Enter')
  await p.keyboard.press('p')
  await p.waitForTimeout(170)
  const paused = await read()
  assert.equal(paused.mode, 'pause')
  await p.waitForTimeout(220)
  assert.deepEqual(await read(), paused)
  await log('P freeze PASS')
  await p.keyboard.press('p')
  await p.waitForTimeout(100)
  await p.keyboard.down('ArrowRight')
  await p.waitForFunction(() => JSON.parse(window.flightReport).mode === 'fall')
  await p.keyboard.up('ArrowRight')
  await log('ArrowRight until fall')
  await p.waitForFunction(() => JSON.parse(window.flightReport).mode === 'fly')
  await log('respawn')
  assert.equal((await read()).floor, 0)
  assert.equal((await read()).lives, 4)
  await p.keyboard.press('r')
  await p.waitForTimeout(250)
  assert.equal((await read()).lives, 5)
  let held = false,
    lastGround = -1,
    launch = 0,
    leg = 0
  // Measured hold durations (ticks); 120 means hold through landing.
  const times = [16, 41, 120, 47, 120, 42, 120, 49, 78, 52, 120, 39, 120, 53, 120]
  await p.keyboard.down('d')
  await log('R then D down')
  const andJump = async (m) => {
    await p.keyboard.down('Space')
    held = true
    launch = m.tick
    leg = m.floor
    await log('Space down')
  }
  const release = async () => {
    await p.keyboard.up('Space')
    held = false
    await log('Space up')
  }
  let flight = false
  while (Date.now() - start < 90000) {
    const m = await read()
    if (m.mode === 'lost' || m.mode === 'won') break
    if (m.mode === 'fall') {
      if (held) await release()
      lastGround = -1
      flight = false
    } else if (m.floor >= 0) {
      if (lastGround !== m.floor) {
        await log('landed')
        lastGround = m.floor
        flight = false
        if (held) await release()
      }
      const left = edge(m.floor, m.tick) + route[m.floor].w - m.x
      const threshold = [4, 6, 10, 12, 14].includes(m.floor) ? 4 : 14
      if (!flight && left <= threshold) {
        flight = true
        await andJump(m)
      }
    } else if (held && m.tick - launch >= times[leg]) await release()
    await p.waitForTimeout(5)
  }
  await log('terminal')
  await p.keyboard.up('d')
  if (held) await release()
  await snap('live')
  assert.equal((await read()).mode, 'won')
  console.log('LIVE PASS')
} finally {
  await browser.close()
  server.close()
}
