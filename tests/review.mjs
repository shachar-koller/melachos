import { chromium } from 'playwright'
import { mkdir } from 'node:fs/promises'
await mkdir('screenshots', { recursive: true })
const browser = await chromium.launch({ channel: 'chrome', args: ['--enable-unsafe-swiftshader'] })
try {
  const page = await browser.newPage({ viewport: { width: 1366, height: 810 } })
  page.on('pageerror', (e) => console.log(e))
  page.on('console', (m) => {
    if (m.type() === 'error') console.log(m.text().slice(0, 1500))
  })
  await page.goto('http://127.0.0.1:5173')
  const snap = async (name) => {
    await page.waitForTimeout(750)
    await page.screenshot({ path: 'screenshots/' + name + '.png' })
    console.log(name)
  }
  await snap('review')
  await page.keyboard.press('m')
  await snap('atlas')
  for (const i of process.argv.slice(2)) {
    await page.locator('.mapview [data-index="' + i + '"]').evaluate((b) => b.click())
    await page.locator('#visit,#practice').evaluate((b) => b.click())
    await snap('action' + i)
    for (let n = 1; n <= 2; n++) {
      await page.keyboard.press('Enter')
      await page.waitForTimeout(800)
      await snap('action' + i + '-' + n)
    }
    await page.keyboard.press('m')
  }
} finally {
  await browser.close()
}
