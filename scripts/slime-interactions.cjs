const { chromium } = require('playwright'),
  assert = require('node:assert/strict')
;(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH })
  try {
    const p = await b.newPage({
      viewport: { width: 390, height: 844 },
      hasTouch: true,
    })
    p.setDefaultTimeout(15000)
    const errors = []
    p.on('pageerror', (e) => errors.push(e.message))
    await p.addInitScript(() => {
      const connect = AudioNode.prototype.connect
      AudioNode.prototype.connect = function (dest, ...args) {
        if (dest === this.context.destination) {
          window.scope = this.context.createAnalyser()
          connect.call(this, window.scope)
        }
        return connect.call(this, dest, ...args)
      }
      window.peak = () => {
        const data = new Float32Array(scope.fftSize)
        scope.getFloatTimeDomainData(data)
        return Math.max(...data.map(Math.abs))
      }
    })
    const base =
      process.env.SLIME_LIVE === '1'
        ? 'https://thelittlegraduates.in'
        : 'http://127.0.0.1:' + (process.env.TEST_PORT || 4321)
    p.on('request', (r) => {
      if (/\/(demo-parent|parents)(?:[/?]|$)/.test(r.url()))
        errors.push('unexpected parent request')
    })
    const response = await p.goto(base + '/games/#slime')
    assert.equal(response.status(), 200)
    assert.equal(p.url(), base + '/games/#slime')
    await p.waitForSelector('#bowl')
    console.log('Guest game loaded', p.url())
    const tap = (s) => p.locator(s).first().tap()
    await tap('#hint')
    await p.waitForFunction(() => window.scope && peak() > 0.002)
    console.log('audio detected')
    // After the hint ends, the background melody must still produce output.
    await p.waitForTimeout(900)
    await p.waitForFunction(() => peak() > 0.002)
    await tap('#music')
    await p.waitForTimeout(800)
    assert.equal(await p.evaluate(() => peak()), 0)
    console.log('Music and music toggle passed')
    await tap('#sound')
    await p.waitForTimeout(250)
    assert.equal(await p.evaluate(() => peak()), 0)
    await tap('#sound')
    await p.waitForFunction(() => peak() > 0.002)
    await p.reload()
    await p.waitForSelector('#bowl')
    assert.equal(
      await p.locator('#music').getAttribute('aria-pressed'),
      'false',
    )
    const r = await p.locator('#bowl').boundingBox()
    const path = () => p.locator('.blob path').first().getAttribute('d')
    const initial = await path()
    const touch = await p.context().newCDPSession(p)
    const finger = (type, x, y) =>
      touch.send('Input.dispatchTouchEvent', {
        type,
        touchPoints: type === 'touchEnd' ? [] : [{ x, y }],
      })
    await finger('touchStart', r.x + r.width / 2, r.y + 60)
    await finger('touchMove', r.x + r.width / 2 - 40, r.y + 4)
    await p.waitForFunction(
      (d) => document.querySelector('.blob path').getAttribute('d') !== d,
      initial,
    )
    assert.notEqual(await path(), initial)
    await finger('touchEnd')
    await p.waitForTimeout(720)
    assert.equal(await path(), initial)
    await tap('[data-item=Mint]')
    await p.waitForFunction(() => window.scope && peak() > 0.002)
    console.log('Touch stretch, spring return and sound effects passed')
    for (let i = 0; i < 5; i++) await tap('#stir')
    for (let i = 0; i < 3; i++) await tap('.pop-bubble')
    await tap('[data-item=Hearts]')
    await tap('#bowl')
    assert.equal(await p.locator('.stamps > g').count(), 1)
    await tap('#stock')
    assert.match(await p.innerText('#wallet'), /13/)
    await p
      .locator('.curtain.left')
      .dragTo(p.locator('.curtain.right'), { steps: 10 })
    await p.waitForSelector('#customer')
    await p.waitForTimeout(700)
    await tap('.wish')
    assert.match(await p.innerText('output'), /Mint/)
    await tap('[data-jar]')
    for (let i = 0; i < 3; i++) await tap('.money button')
    assert.match(await p.innerText('#wallet'), /16/)
    await tap('#wallet button')
    await tap('[data-item=Mint]')
    await tap('.money button')
    await tap('.money button')
    assert.match(await p.innerText('#wallet'), /14/)
    console.log(
      'Mixing, bubbles, stamping, shelf, customer, sale and shop passed',
    )
    assert.deepEqual(errors, [])
    console.log('PASS')
  } finally {
    await b.close()
  }
})()
