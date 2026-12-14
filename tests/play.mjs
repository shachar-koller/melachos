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
  assert.equal(await page.locator('#choices [data-character]').count(), 4)
  await press('ArrowRight')
  assert.equal(await page.getAttribute('#choices [aria-pressed=true]', 'data-character'), 'dati')
  await click('#character-prev')
  assert.equal(await page.getAttribute('#choices [aria-pressed=true]', 'data-character'), 'chassid')
  await press('Escape')
  assert.equal(await page.locator('#choices [data-character]').count(), 4)
  await click('[data-character="chassid"]')
  await click('#character-confirm')
  assert.equal(await page.evaluate(() => localStorage.getItem('melachos.character')), 'chassid')
  await page.reload()
  await page.waitForSelector('#marker')
  await noDialog()
  await wait(400)
  await shot('start')
  assert.match(await page.innerText('#map span'), /Zoreia/)
  await press('v')
  await page.waitForSelector('#timeline')
  await press('Escape')
  await noDialog()
  await click('#game')
  await page.keyboard.down('w')
  await wait(615)
  await page.keyboard.up('w')
  await press('Tab')
  await wait(260)
  await shot('third')
  const perspective = () => page.getAttribute('#hud', 'data-perspective')
  assert.equal(await perspective(), 'rear')
  await press('Tab')
  assert.equal(await perspective(), 'front')
  await press('p')
  await shot('characters')
  assert.equal(await page.locator('#choices canvas').count(), 4)
  for (const id of ['charedi', 'chassid', 'dati']) {
    await click('[data-character="' + id + '"]')
    await click('#character-confirm')
    await noDialog()
    assert.equal(await perspective(), 'front')
    await page.waitForSelector('#cross', { state: 'hidden' })
    await shot('front-' + id)
    await press('p')
    assert.equal(await page.getAttribute('#choices [aria-pressed=true]', 'data-character'), id)
  }
  await press('Escape')
  await press('Tab')
  assert.equal(await perspective(), 'first')
  assert.equal(await page.locator('#tools, #bag').count(), 0)
  await press('m')
  await shot('map')
  assert.equal(await page.locator('.mapview .dot').count(), 39)
  assert.equal(await page.locator('.tabs button').count(), 8)
  const layout = await page
    .locator('.mapview .dot')
    .evaluateAll((nodes) => nodes.map((n) => [n.style.left, parseFloat(n.style.top)]))
  for (const [start, end, direction] of [
    [0, 11, -1],
    [11, 24, 1],
    [24, 31, -1],
    [31, 39, 1],
  ]) {
    for (let i = start + 1; i < end; i++) {
      assert.equal(layout[i][0], layout[start][0])
      assert.equal(Math.sign(layout[i][1] - layout[i - 1][1]), direction)
    }
  }
  await click('.entries [data-index="0"]')
  await shot('lesson')
  await click('#practice')
  await focus(0)
  await page.mouse.click(545, 350)
  await wait(480)
  await page.mouse.click(545, 350)
  await wait(1500)
  assert.equal(await page.isVisible('#work'), false)
  assert.equal(await page.isVisible('#prompt'), true)
  await page.keyboard.down('a')
  await wait(180)
  await page.keyboard.up('a')
  await shot('planting-in-village')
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
  assert.match(await page.getAttribute('#character', 'title'), /Dati Leumi/)
  assert.match(await page.innerText('#score'), /1 \/ 39/)
  await page.setViewportSize({ width: 840, height: 580 })
  for (let i = 1; i < 39; i++) {
    await press('m')
    await interact('.mapview [data-index="' + i + '"]')
    assert.match(await page.locator('.source a').innerText(), /^Shabbos \d+[ab]/)
    if (i === 25) await shot('shocheit')
    await interact('#visit,#practice')
    await focus(i)
    assert.ok(await page.innerText('#prompt span'))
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
      assert.equal(await page.isVisible('#work'), false)
      await press('q')
      await page.waitForSelector('#hud.working #workNext')
      assert.ok((await page.innerText('.workHead small')).startsWith('MELACHA ' + (i + 1) + ' / 39'))
      assert.equal(await page.locator('#workRange').getAttribute('max'), '1')
      await press('Enter')
      assert.equal(await page.locator('#workRange').getAttribute('max'), '2')
      if (i === 4) {
        const seekAction = async (v) =>
          page.locator('#workRange').evaluate((range, value) => {
            range.value = value
            range.dispatchEvent(new Event('input'))
          }, v)
        await seekAction(1.6)
        await page.waitForFunction(() =>
          document.querySelector('#workStep').textContent.startsWith('Step 2'),
        )
        await press('Space')
        await page.waitForFunction(() => document.querySelector('#workRange').valueAsNumber > 1.6)
        await seekAction(2)
        await page.waitForFunction(() => document.querySelector('#workStep').textContent === 'Result')
        await interact('#workNext')
        assert.equal(await page.innerText('#workStep'), 'Before')
        assert.equal(await page.inputValue('#workRange'), '0')
        assert.ok(await page.isDisabled('#workRange'))
        await press('w')
        await page.waitForSelector('#hud:not(.working)')
        await page.waitForFunction(() => document.querySelector('#prompt').textContent.includes('Strike the first ear'))
        await page.mouse.click(420, 290, { clickCount: 3 })
        await page.waitForFunction(() => document.querySelector('#prompt').textContent.includes('Playing at 2×'))
        await press('q')
        await page.waitForFunction(() => document.querySelector('#workStep').textContent === 'Result')
        await press('q')
        await page.waitForFunction(() => document.querySelector('#prompt').textContent.includes('Reset'))
        await press('Enter')
        await press('q')
        await wait(300)
        assert.equal(await page.innerText('#workStep'), 'Before')
        await interact('#workNext')
        assert.equal(await page.getAttribute('#workRange', 'max'), '1')
        await press('q')
      }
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
