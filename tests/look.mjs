import { chromium } from 'playwright'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { mkdir } from 'node:fs/promises'
import assert from 'node:assert/strict'
const browser = await chromium.launch({ channel: 'chrome', args: ['--enable-unsafe-swiftshader'] })
try {
  await mkdir('screenshots', { recursive: true })
  for (const mobile of [false, true]) {
    const page = await browser.newPage({
      viewport: mobile ? { width: 390, height: 844 } : { width: 1376, height: 816 },
      hasTouch: mobile,
      isMobile: mobile,
      offline: true,
    })
    const errors = []
    page.on('pageerror', (err) => errors.push(err))
    await page.goto(pathToFileURL(resolve('Melachos.html')).href)
    await page.waitForSelector('#character-confirm')
    await page.locator('#character-confirm').click()
    await page.waitForSelector('#marker:not([hidden])', { timeout: 7000 })
    await page.waitForTimeout(550)
    await page.screenshot({ path: 'screenshots/' + (mobile ? 'mobile' : 'desktop') + '.png' })
    if (mobile) {
      await page.tap('#character')
      await page.tap('[data-character="chassid"]')
      await page.tap('#character-confirm')
      for (const view of ['rear', 'front', 'first']) {
        await page.tap('#pov')
        assert.equal(await page.getAttribute('#hud', 'data-perspective'), view)
      }
    }
    await page.locator('#marker .panel').click({ timeout: 5000 })
    await page.locator('#demo').click({ timeout: 5000 })
    await page.waitForTimeout(1000)
    await page.screenshot({ path: 'screenshots/' + (mobile ? 'mobile-film' : 'desktop-film') + '.png' })
    assert.deepEqual(errors, [])
    await page.close()
  }
} finally {
  await browser.close()
}
