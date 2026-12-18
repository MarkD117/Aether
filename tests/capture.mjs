import { chromium, firefox } from 'playwright'
export async function launch() {
  const browser = process.env.FIREFOX
    ? await firefox.launch({ headless: true, firefoxUserPrefs: { 'webgl.force-enabled': true } })
    : await chromium.launch({
        channel: 'msedge',
        headless: true,
        args: ['--enable-unsafe-swiftshader', '--disable-background-timer-throttling'],
      })
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, acceptDownloads: true })
  page.on('console', (m) => {
    if (['error', 'warning'].includes(m.type())) console.log(m.text().slice(0, 1400))
  })
  page.on('pageerror', console.error)
  await page.goto(process.env.URL || 'http://localhost:5173/')
  await page.waitForTimeout(3800)
  console.log(
    await page.evaluate(() => {
      let gl = document.querySelector('canvas').getContext('webgl2')
      return gl?.getParameter(
        gl.getExtension('WEBGL_debug_renderer_info')?.UNMASKED_RENDERER_WEBGL || gl.RENDERER,
      )
    }),
  )
  return { browser, page }
}
if (process.argv[1].endsWith('capture.mjs')) {
  const { page, browser } = await launch()
  await page.screenshot({ path: 'screenshots/menu.png' })
  await page.click('[data-a=enter]')
  await page.waitForTimeout(1200)
  await page.screenshot({ path: 'screenshots/earth.png' })
  await browser.close()
}
