import { launch } from './capture.mjs'
const { page: p, browser } = await launch()
try {
  await p.setViewportSize({ width: 2560, height: 1440 })
  for (const a of ['enter', 'solar']) {
    await p.click('[data-a="' + a + '"]')
    await p.waitForTimeout(1400)
    const results = await p.evaluate(
      () =>
        new Promise((resolve) => {
          const log = []
          let first = 0,
            prev = 0
          function tick(now) {
            if (!first) first = now
            if (prev) log.push(now - prev)
            prev = now
            if (now - first > 5000) {
              log.sort((a, b) => a - b)
              const canvas = document.querySelector('canvas')
              resolve({
                width: canvas.width,
                height: canvas.height,
                frames: log.length,
                ms: now - first,
                fps: (1000 * log.length) / (now - first),
                p95: log[Math.floor(log.length * 0.95)],
              })
            } else requestAnimationFrame(tick)
          }
          requestAnimationFrame(tick)
        }),
    )
    console.log(a, results)
    await p.click('[data-a=pauseMenu]')
    await p.click('[data-a=home]')
  }
} finally {
  await browser.close()
}
