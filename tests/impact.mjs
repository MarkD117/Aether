import { launch } from './capture.mjs'
const { page: p, browser } = await launch()
try {
  await p.click('[data-a=scenarios]')
  await p.click('[data-a=impact]')
  await p
    .locator('#toast')
    .filter({ hasText: /merger|fragment|disruption/i })
    .waitFor({ timeout: 15000 })
  await p.keyboard.press('h')
  await p.waitForTimeout(730)
  await p.screenshot({ path: 'screenshots/impact.png' })
} finally {
  await browser.close()
}
