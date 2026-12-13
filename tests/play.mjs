import { chromium } from 'playwright'
import { createServer } from 'vite'
import { mkdir } from 'node:fs/promises'
import assert from 'node:assert/strict'
const server = await createServer({ server: { port: 5195, host: '127.0.0.1' } })
await server.listen()
const browser = await chromium.launch({ channel: 'chrome', args: ['--enable-unsafe-swiftshader'] })
try {
  const page = await browser.newPage({ viewport: { width: 1090, height: 700 } })
  const errors = []
  page.on('pageerror', (err) => {
    errors.push(err)
    console.error(err)
  })
  page.on('console', (m) => {
    if (m.type() === 'error' && !m.text().includes('favicon')) errors.push(m.text().slice(0, 350))
  })
  await mkdir('screenshots', { recursive: true })
  const shot = async (name) => {
    console.log(name)
    await page.screenshot({ path: 'screenshots/' + name + '.png' })
  }
  const press = (k) => page.keyboard.press(k)
  const click = (selector) => page.locator(selector).click({ timeout: 8500 })
  const wait = (ms) => page.waitForTimeout(ms)
  const count = () => page.evaluate(() => JSON.parse(localStorage.getItem('melachos.v1') || '[]').length)
  const noDialog = async () => assert.equal(await page.locator('#overlay > *').count(), 0)
  const interact = async (selector) => page.locator(selector).evaluate((b) => b.click())
  const focus = async (i) =>
    page.waitForFunction(
      (id) =>
        !document.querySelector('#prompt').hidden &&
        document.querySelector('#marker').dataset.lesson === String(id),
      i,
      { timeout: 7000 },
    )
  await page.goto(server.resolvedUrls.local[0])
  await page.waitForSelector('#marker')
  await wait(400)
  await shot('start')
  assert.match(await page.innerText('#map span'), /Zoreia/)
  await click('#game')
  await page.keyboard.down('w')
  await wait(615)
  await page.keyboard.up('w')
  await press('Tab')
  await wait(260)
  await shot('third')
  await press('Tab')
  await press('e')
  await shot('inventory')
  await click('[data-slot="1"]')
  await press('m')
  await shot('map')
  assert.equal(await page.locator('.mapview .dot').count(), 39)
  assert.equal(await page.locator('.tabs button').count(), 8)
  await click('.entries [data-index="0"]')
  await shot('lesson')
  await click('#practice')
  await focus(0)
  await page.mouse.click(545, 350)
  await wait(480)
  await page.mouse.click(545, 350)
  await wait(1500)
  await shot('uninterrupted')
  await noDialog()
  assert.equal(await count(), 1)
  assert.match(await page.innerText('#map span'), /Choresh/)
  await page.mouse.click(545, 350, { button: 'right' })
  await click('#demo')
  await wait(700)
  await shot('demo')
  await press('Escape')
  await page.waitForSelector('#hud:not(.watch)')
  await noDialog()
  await page.reload()
  await page.waitForSelector('#score')
  assert.match(await page.innerText('#score'), /1 \/ 39/)
  await press('8')
  await page.keyboard.down('ArrowDown')
  await wait(535)
  await page.keyboard.up('ArrowDown')
  await wait(220)
  await press('f')
  await wait(230)
  await shot('building')
  const placed = () =>
    page.evaluate(() => JSON.parse(localStorage.getItem('melachos.build.v1') || '[]').length)
  assert.equal(await placed(), 1)
  await press('Enter')
  assert.equal(await placed(), 0)
  await page.setViewportSize({ width: 840, height: 580 })
  for (let i = 1; i < 39; i++) {
    await press('m')
    await interact('.mapview [data-index="' + i + '"]')
    assert.match(await page.locator('.source a').innerText(), /^Shabbos \d+[ab]/)
    if (i === 25) await shot('shocheit')
    await interact('#visit,#practice')
    await focus(i)
    console.log(i + 1, (await page.innerText('#marker')).split('\n')[0])
    if (i === 25) {
      await press('f')
      await click('#demo')
      await page.waitForFunction(
        () => document.querySelector('#film span')?.textContent?.startsWith('The deer'),
        null,
        { timeout: 30000 },
      )
      await shot('deer-alive')
      await page.waitForFunction(
        () => document.querySelector('#film span')?.textContent?.startsWith('Slaughter'),
        null,
        { timeout: 25000 },
      )
      await wait(2000)
      await shot('deer-after')
      await page.waitForSelector('#hud:not(.watch)', { timeout: 26000 })
    } else {
      await press('Enter')
      await press('Enter')
    }
    await noDialog()
    assert.equal(await count(), i + 1)
    if ([3, 11, 18, 22, 26, 31, 38].includes(i)) {
      await wait(1900)
      await shot('station' + i)
    }
  }
  await wait(1200)
  await noDialog()
  assert.match(await page.innerText('#map span'), /39 \/ 39/)
  await shot('complete')
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
  await server.close()
}
