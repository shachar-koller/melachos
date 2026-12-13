import { chromium } from 'playwright'
import { lessons } from '../src/lessons.ts'
import { demoTimeline } from '../src/playback.ts'
import { mkdir } from 'node:fs/promises'
import assert from 'node:assert/strict'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
const browser = await chromium.launch({ channel: 'chrome', args: ['--enable-unsafe-swiftshader'] })
const errors = []
try {
  const mobile = process.env.MOBILE
  const viewport = mobile ? { width: 390, height: 844 } : { width: 1120, height: 760 }
  const page = await browser.newPage({ viewport, hasTouch: !!mobile, isMobile: !!mobile })
  page.on('pageerror', (e) => {
    console.error(e)
    errors.push(e)
  })
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(0, 400))
  })
  await mkdir('screenshots', { recursive: true })
  await page.goto(
    process.env.OFFLINE ? pathToFileURL(resolve('Melachos.html')).href : 'http://127.0.0.1:5173',
  )
  await page.waitForSelector('#marker')
  const click = (sel) => page.locator(sel).evaluate((b) => b.click())
  for (const i of process.argv.slice(2)) {
    const { seconds } = lessons[Number(i)]
    const demo = demoTimeline(seconds)
    const times = process.env.FRAMES?.split(',') ?? [
      1,
      demo.firstStart + seconds[0] / 2,
      demo.secondStart + seconds[1] / 2,
      demo.length - 1,
    ].map((v) => v.toFixed(2))
    await page.keyboard.press('m')
    await click('.mapview [data-index="' + i + '"]')
    await click('#demo')
    await page.keyboard.press('Space')
    await page.waitForSelector('#pause[title=Play]')
    if (i === process.argv[2]) {
      const time = () => page.locator('#timeline').evaluate((el) => el.valueAsNumber)
      await page.waitForSelector('#callout', { state: 'visible' })
      const initial = await time()
      await page.keyboard.press('ArrowRight')
      await page.waitForFunction(
        (t) => Math.abs(document.querySelector('#timeline').valueAsNumber - t - 1) < 0.03,
        initial,
        { timeout: 3000 },
      )
      await page.keyboard.press('ArrowLeft')
      await click('#speed')
      assert.equal(await page.innerText('#speed'), '2×')
      await click('#speed')
      assert.equal(await page.innerText('#speed'), '0.5×')
      await click('#speed')
      assert.equal(await page.innerText('#speed'), '0.25×')
      await click('#labels')
      await page.waitForSelector('#callout', { state: 'hidden', timeout: 3500 })
      await click('#labels')
      await page.waitForSelector('#callout', { state: 'visible', timeout: 3500 })
      const marker = () => page.locator('#leader circle').getAttribute('cx')
      const before = await marker()
      const area = await page.locator('#modelPane').boundingBox()
      await page.mouse.move(area.width / 2, area.y + area.height / 2)
      await page.mouse.down()
      await page.mouse.move(area.width / 2 + 92, area.y + area.height / 2 - 30, { steps: 4 })
      await page.mouse.up()
      await click('#zoomPlus')
      await page.waitForFunction(
        (prev) => document.querySelector('#leader circle').getAttribute('cx') !== prev,
        before,
        { timeout: 2500 },
      )
      await click('#resetView')
      await click('#speed')
      await click('#restart')
      await page.waitForFunction(() => document.querySelector('#timeline').valueAsNumber > 0.08)
      await click('#pause')
    }
    await click('#after')
    assert.equal(await page.getAttribute('#timeline', 'max'), String(demo.length))
    await page.waitForFunction((end) => document.querySelector('#timeline').valueAsNumber === end, demo.length)
    assert.equal(await page.textContent('.chapter'), 'Result')
    const result = await page.textContent('#transport span')
    assert.ok(result?.length)
    await click('#before')
    await page.waitForFunction(() => document.querySelector('#timeline').valueAsNumber === 0)
    assert.equal(await page.textContent('.chapter'), 'Overview')
    assert.notEqual(await page.textContent('#transport span'), result)
    for (const t of times) {
      await page.locator('#timeline').evaluate((input, v) => {
        input.value = v
        input.dispatchEvent(new Event('input'))
      }, t)
      await page.evaluate(
        () =>
          new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))),
      )
      await page.screenshot({
        path: 'screenshots/' + (mobile ? 'phone' : 'detail') + i + '-' + t + '.jpg',
        quality: 89,
      })
    }
    assert.ok(await page.locator('#callout').textContent())
    await page.keyboard.press('Escape')
    assert.equal(await page.locator('#overlay > *').count(), 0)
    console.log('Checked', i)
  }
  assert.equal(
    await page.evaluate(() => JSON.parse(localStorage.getItem('melachos.v1') || '[]').length),
    0,
  )
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
