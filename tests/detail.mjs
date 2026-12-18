import { launch } from './capture.mjs'
import assert from 'node:assert/strict'
const { page: p, browser } = await launch()
try {
  const errors = []
  p.on('pageerror', (err) => errors.push(String(err)))
  p.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  const click = (a) => p.click('[data-a="' + a + '"]')
  const key = (k) => p.keyboard.press(k)
  const wait = (ms = 180) => p.waitForTimeout(ms)
  p.setDefaultTimeout(7500)
  await click('scenarios')
  await click('scene-7')
  await wait(800)
  await key('h')
  await wait()
  await p.screenshot({ path: 'screenshots/ring-close.png' })
  await key('h')
  await click('pauseMenu')
  await click('home')
  await click('new')
  await click('blank')
  await key('Space')
  for (const [i, name] of [
    [14, 'comet'],
    [7, 'ice'],
  ]) {
    await click('add')
    await click('spawn-' + i)
    await p.mouse.click(720, 450)
    await click('focus')
    await wait(2750)
    await key('h')
    await wait()
    await p.screenshot({ path: 'screenshots/' + name + '.png' })
    await key('h')
    await click('remove')
  }
  await click('gravity')
  await click('attractor')
  await p.mouse.click(720, 450)
  await click('tab-2')
  assert.equal(await p.isChecked('#b-frozen'), true)
  await click('pauseMenu')
  await click('home')
  await click('scenarios')
  await click('scene-6')
  await p.selectOption('#rate', '5')
  await wait(800)
  await click('list')
  assert.ok((await p.locator('[data-a^=find-]').count()) > 1)
  assert.deepEqual(errors, [])
  console.log('close-up surfaces, comets, fixed attractor and supernova passed')
} finally {
  await browser.close()
}
