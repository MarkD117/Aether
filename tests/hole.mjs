import { launch } from './capture.mjs'
const { page: p, browser } = await launch()
try {
  await p.click('[data-a=scenarios]')
  await p.click('[data-a=horizon]')
  await p.keyboard.press('h')
  await p.waitForTimeout(500)
  await p.screenshot({ path: 'screenshots/black-hole.png' })
} finally {
  await browser.close()
}
