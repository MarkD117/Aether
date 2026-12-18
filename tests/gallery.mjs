import { launch } from './capture.mjs'
import fs from 'node:fs/promises'
const { page: p, browser } = await launch()
try {
  await p.route('**/previews/*.jpg', async (r) => {
    try {
      await r.fulfill({
        body: await fs.readFile('public/previews/' + r.request().url().split('/').pop()),
        contentType: 'image/jpeg',
      })
    } catch {
      await r.fulfill({ status: 204 })
    }
  })
  const click = (a) => p.click('[data-a="' + a + '"]')
  const wait = () => p.waitForTimeout(350)
  const shot = async (n) => {
    await wait()
    await p.screenshot({ path: 'screenshots/' + n + '.png' })
  }
  await shot('menu')
  await p.locator('.home').evaluate((el) => (el.style.visibility = 'hidden'))
  await shot('sunrise')
  await p.locator('.home').evaluate((el) => (el.style.visibility = ''))
  await click('next')
  await wait()
  await p.locator('.home').evaluate((el) => (el.style.visibility = 'hidden'))
  await shot('rings')
  await p.locator('.home').evaluate((el) => (el.style.visibility = ''))
  await click('enter')
  await p.keyboard.press('h')
  await shot('earth')
  await p.keyboard.press('h')
  await click('pauseMenu')
  await click('home')
  await p.setViewportSize({ width: 980, height: 700 })
  for (let i = 0; i < 12; i++) {
    await click('scenarios')
    await p.locator('.scenelist button').nth(i).click()
    await wait()
    await p.keyboard.press('h')
    await wait()
    const url = await p.evaluate(() => {
      const c = document.createElement('canvas')
      c.width = 490
      c.height = 350
      c.getContext('2d').drawImage(document.querySelector('#space'), 0, 0, c.width, c.height)
      return c.toDataURL('image/jpeg', 0.9).split(',')[1]
    })
    await fs.writeFile('public/previews/' + i + '.jpg', Buffer.from(url, 'base64'))
    console.log('scene', i)
    if (i === 4) await shot('cinematic')
    await p.keyboard.press('h')
    await click('pauseMenu')
    await click('home')
  }
  await p.setViewportSize({ width: 1440, height: 900 })
  await click('scenarios')
  await shot('scenarios')
} finally {
  await browser.close()
}
