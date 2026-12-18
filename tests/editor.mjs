import { launch } from './capture.mjs'
import assert from 'node:assert/strict'
const { page: p, browser } = await launch()
try {
  const click = (a) => p.click('[data-a="' + a + '"]')
  const key = (k) => p.keyboard.press(k)
  const wait = () => p.waitForTimeout(300)
  const coords = () =>
    p.locator('[aria-label$="coordinate"]').evaluateAll((es) => es.map((e) => Number(e.value)))
  await click('enter')
  await wait()
  await key('Space')
  await p.mouse.click(720, 450)
  await wait()
  await p.screenshot({ path: 'screenshots/inspector.png' })
  await key('g')
  await wait()
  await p.screenshot({ path: 'screenshots/transform.png' })
  const start = await coords()
  console.log('before', start)
  for (const [k, axis] of [
    ['g', 'x'],
    ['r', 'y'],
    ['s', 'z'],
    ['v', 'z'],
  ]) {
    await key(k)
    await key(axis)
    await wait()
    const a = await coords()
    await p.mouse.move(720, 450)
    await p.mouse.down()
    await p.mouse.move(810, 505, { steps: 10 })
    await p.mouse.up()
    await wait()
    const b = await coords()
    console.log(k, a, b)
    assert.notDeepEqual(a, b)
    if (k !== 'r') for (let i = 0; i < 3; i++) if (i !== 'xyz'.indexOf(axis)) assert.equal(a[i], b[i])
  }
  await key('g')
  await wait()
  await p.fill('#coord2', '1234.5')
  await key('Enter')
  await wait()
  console.log('numeric', await coords())
  assert.equal((await coords())[2], 1234.5)
  await key('Control+z')
  await key('g')
  await wait()
  assert.notEqual((await coords())[2], 1234.5)
  await key('Control+y')
  await key('g')
  await wait()
  assert.equal((await coords())[2], 1234.5)
  await key('Escape')
  await click('pauseMenu')
  await click('home')
  await click('solar')
  await wait()
  await p.screenshot({ path: 'screenshots/solar.png' })
  console.log('editor checks passed')
} finally {
  await browser.close()
}
