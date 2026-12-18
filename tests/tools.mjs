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
  await click('fullscreen')
  await wait()
  assert.ok(await p.evaluate(() => !!document.fullscreenElement))
  await click('fullscreen')
  await click('new')
  await click('blank')
  await key('Space')
  for (const [i, x] of [
    [0, 515],
    [2, 880],
  ]) {
    await click('add')
    await click('spawn-' + i)
    await p.mouse.click(x, 450)
    await click('deselect')
  }
  await click('measure')
  await p.mouse.click(515, 450)
  await p.mouse.click(880, 450)
  assert.match(await p.textContent('#toast'), /km/)
  await click('delete')
  await p.mouse.click(880, 450)
  await click('list')
  assert.equal(await p.locator('[data-a^=find-]').count(), 1)
  await click('close')
  await click('undo')
  await click('edit')
  await p.mouse.click(515, 450)
  await click('mode-r')
  await click('axis-y')
  await click('mode-s')
  await click('axis-x')
  await click('mode-v')
  await click('local')
  await click('measure')
  await p.mouse.click(880, 450)
  assert.match(await p.textContent('#toast'), /km/)
  assert.equal(await p.locator('#coord0').count(), 0)
  await key('v')
  await click('guides')
  assert.equal(await p.locator('#guide-grid').count(), 1)
  await wait(350)
  await p.screenshot({ path: 'screenshots/overlays.png', animations: 'disabled' })
  for (const name of [
    'vectors',
    'gravity',
    'center',
    'zone',
    'labels',
    'trails',
    'grid',
    'plane',
    'prediction',
  ]) {
    await p.click('#guide-' + name)
  }
  await p.click('#set-enhanced')
  await click('close')
  await click('event')
  await click('explode')
  await wait()
  await click('event')
  await click('replay')
  await wait()
  await click('bookmark')
  await click('moment-0')
  await p.locator('#timeline').focus()
  await key('Home')
  await click('stats')
  await click('settings')
  await click('close')
  await click('photo')
  await click('hide')
  await key('h')
  await click('photo')
  await click('keyframe')
  await click('keyframe')
  await click('playpath')
  await wait()
  await key('h')
  await click('load')
  await p.setInputFiles('#import', {
    name: 'bad.json',
    mimeType: 'application/json',
    buffer: Buffer.from('{}'),
  })
  await p.getByText('Invalid or incompatible AETHER file').waitFor()
  await key('Escape')
  assert.deepEqual(errors, [])
  console.log('fullscreen, measuring, overlays, events, timeline, photo path and invalid import passed')
} finally {
  await browser.close()
}
