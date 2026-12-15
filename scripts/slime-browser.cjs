// Run against the local Astro dev or preview server with Playwright and Chromium installed.
const { chromium } = require('playwright'),
  assert = require('node:assert/strict')
;(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH,
  })
  try {
    const p = await browser.newPage({
      hasTouch: true,
      viewport: { width: 1280, height: 820 },
    })
    const errors = []
    p.on('pageerror', (e) => errors.push(e.message))
    p.on('request', (r) => {
      if (r.url().includes('demo-parent')) errors.push('login')
    })
    p.setDefaultTimeout(2800)
    await p.clock.install()
    const base = 'http://127.0.0.1:' + (process.env.TEST_PORT || '4321')
    await p.goto(base + '/games/')
    await p.getByRole('button', {name:'Slime Studio'}).tap()
    await p.waitForURL(base + '/games/#slime')
    const loc = (s) => p.locator(s).first(),
      tap = (s) => loc(s).tap(),
      item = (k) => '[data-item=' + k + ']'
    const drag = async (a, b) => loc(a).dragTo(loc(b), { steps: 14 })
    const money = async (n) => {
      for (let i = 0; i < n; i++) await drag('.money button', '#register')
    }
    const balance = async (n) =>
      assert.match(await p.innerText('#wallet'), new RegExp('★ ' + n + '\\b'))
    await p.waitForSelector('#bowl')
    await balance(12)
    await drag(item('Pink'), 'h1')
    assert.equal(await p.locator('#stir').count(), 0)
    await drag(item('Pink'), '#bowl')
    await p.waitForSelector('#stir')
    const { x, y, width: w, height: h } = await loc('#stir').boundingBox()
    await p.mouse.move(x + 0.8 * w, y + 0.5 * h)
    await p.mouse.down()
    for (let i = 0; i <= 52; i++)
      await p.mouse.move(
        x + w * (0.5 + 0.3 * Math.cos(i * 0.25)),
        y + h * (0.5 + 0.32 * Math.sin(i * 0.25)),
      )
    await p.mouse.up()
    await drag(item('Stars'), '#bowl')
    await tap('#stock')
    await tap(item('Blue'))
    for (let i = 0; i < 5; i++) await tap('#stir')
    await tap(item('Hearts'))
    await tap(item('Flowers'))
    await tap('#stock')
    await p.reload()
    await p.waitForSelector('#open')
    await tap('#open')
    await p
      .locator('#customer')
      .evaluate((node) =>
        Promise.all(
          node.getAnimations({ subtree: true }).map((a) => a.finished),
        ),
      )
    const i = (await p.innerText('.wish')).includes('Pink') ? 0 : 1
    const j = (i) => '[data-jar="' + i + '"]'
    await drag(j(1 - i), '#customer')
    assert.match(await p.innerText('output'), /Try again/)
    await drag(j(i), '#customer')
    await drag('.money button', 'h1')
    assert.match(await p.innerText('.checkout h2[role=status]'), /0 of/)
    await money(1)
    await balance(12)
    await tap('#wallet button')
    await drag(j(i), '#customer')
    await money(3 + i)
    await balance(15 + i)
    assert.equal(await p.locator('[data-jar]').count(), 1)
    await p.clock.fastForward(121000)
    await p.waitForSelector('#customer')
    await p.setViewportSize({ width: 390, height: 844 })
    assert.equal(await p.evaluate(() => document.body.scrollWidth), 390)
    await tap('#wallet button')
    assert.equal(await p.evaluate(() => document.body.scrollWidth), 390)
    await tap(item('Pink'))
    await drag('.money button', '#register')
    await balance(15 + i)
    await tap('.money button')
    await balance(13 + i)
    assert.equal(await p.innerText(item('Pink') + ' b'), '4')
    await tap('#wallet button')
    await tap('[data-jar]')
    for (let k = 0; k < 4 - i; k++) await tap('.money button')
    await balance(17)
    assert.equal(await p.locator('[data-jar]').count(), 0)
    await p.reload()
    await p.waitForSelector('#bowl')
    await balance(17)
    assert.deepEqual(errors, [])
    console.log('PASS')
  } finally {
    await browser.close()
  }
})()
