// Exercise the actual npm run dev servers in both projects.
import { chromium } from 'playwright'
import { mkdirSync } from 'node:fs'
import assert from 'node:assert/strict'
const out = process.env.OUT || 'reports'
mkdirSync(out, { recursive: true })
const browser = await chromium.launch()
try {
  const p = await browser.newPage()
  p.on('pageerror', (err) => {
    throw err
  })
  const open = async (port) => {
    await p.goto('http://127.0.0.1:' + port)
    await p.waitForSelector('canvas')
    const version = await p.evaluate(() => Phaser.VERSION)
    console.log('GET /', port, 'Phaser', version)
    assert.equal(version, '3.90.0')
  }
  await open(process.env.STARTER_PORT || 35087)
  const read = () => p.evaluate(() => window.previewX)
  await p.waitForFunction(() => window.previewX === 176)
  await p.keyboard.down('d')
  await p.waitForFunction(() => window.previewX >= 270)
  await p.keyboard.up('d')
  console.log('S1 D expected >=270 actual', await read())
  await p.screenshot({ path: out + '/starter.png' })
  await p.keyboard.press('r')
  assert.equal(await read(), 176)
  console.log('S1 R expected 176 actual', await read())
  await open(process.env.PORT || 35086)
  await p.waitForFunction(() => window.flightReport)
  const mode = () => p.evaluate(() => JSON.parse(window.flightReport).mode)
  assert.equal(await mode(), 'title')
  await p.mouse.click(225, 406)
  await p.waitForFunction(() => JSON.parse(window.flightReport).mode === 'fly')
  console.log('S2 click 225,406 expected fly actual', await mode())
  console.log('DEV PASS')
} finally {
  await browser.close()
}
