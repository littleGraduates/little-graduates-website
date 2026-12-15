import { soundscape } from './sound'
import { stretch, bounce, burst, fly } from './motion'
import {
  colors,
  extras,
  icon,
  slime,
  jar,
  friend,
  register,
  charm,
} from './art'
import { gestures } from './gestures'

const dyes = Object.keys(colors)
const supplies = [...dyes, ...extras]
const coin = '<span class="coin" aria-hidden="true">★</span>'
const price = (j) => 2 + j.toppings.length
const description = (j) => [j.dye, ...j.toppings].join(', ')
const equal = (a, b) =>
  a.dye === b.dye &&
  a.toppings.length === b.toppings.length &&
  a.toppings.every((t) => b.toppings.includes(t))
const fresh = () => ({ dye: null, mixed: 0, toppings: [], popped: [] })
const capacity = 5

// Only restore the known inventory and recipes from local browser storage.
function validSave(state) {
  const count = (n) => Number.isSafeInteger(n) && n >= 0
  const recipe = (j) =>
    dyes.includes(j?.dye) &&
    Array.isArray(j.toppings) &&
    j.toppings.length > 0 &&
    j.toppings.length <= 3 &&
    j.toppings.every((t) => extras.includes(t))
  const b = state?.batch
  return (
    state?.version === 2 &&
    count(state.sales) &&
    count(state.next) &&
    Array.isArray(state.shelf) &&
    state.shelf.length <= capacity &&
    state.shelf.every(recipe) &&
    (!state.order ||
      (recipe(state.order) &&
        state.shelf.some((j) => equal(j, state.order)))) &&
    b &&
    Number.isFinite(b.mixed) &&
    b.mixed >= 0 &&
    b.mixed <= 100 &&
    (b.dye === null || dyes.includes(b.dye)) &&
    Array.isArray(b.toppings) &&
    b.toppings.every((t) => extras.includes(t))
  )
}
export function play({ main, nav, state, save }) {
  const count = (n, fallback) =>
    Number.isSafeInteger(n) && n >= 0 ? n : fallback
  const data = validSave(state)
    ? state
    : {
        version: 2,
        shelf: [],
        batch: fresh(),
        sales: 0,
        open: false,
        next: 0,
        order: null,
      }
  data.coins = count(state?.coins, 12)
  data.stock = Object.fromEntries(
    supplies.map((k) => [k, count(state?.stock?.[k], 2)]),
  )
  const audio = soundscape()
  const wallet = nav.querySelector('#wallet')
  const find = (s) => main.querySelector(s)
  let shop = false
  let payment = null
  let feedback = ''
  const persist = () => save(structuredClone(data))
  const announce = (text) => {
    feedback = text
    find('output').textContent = text
  }
  function update(text = '') {
    feedback = text
    persist()
    render()
  }
  function guide(text, target) {
    announce(text)
    audio.say(text)
    const node = find(target)
    if (node) {
      node.classList.remove('hint')
      requestAnimationFrame(() => node.classList.add('hint'))
      node.scrollIntoView({ block: 'nearest' })
    }
  }
  function hint() {
    if (payment)
      return guide(
        'Put ' + (payment.total - payment.count) + ' more in the register.',
        '.money',
      )
    if (shop) return guide('Pick a color or decoration to buy.', '.items')
    if (data.order)
      return guide(
        'Find the ' +
          data.order.dye +
          ' jar with ' +
          data.order.toppings.join(' and ') +
          '.',
        '.wish',
      )
    if (data.batch.dye && data.batch.mixed < 100)
      return guide('Stir in circles, or tap the spoon!', '#stir')
    if (data.batch.toppings.length)
      return guide('Tap Jar it to put your slime on the shelf.', '#stock')
    if (data.batch.dye)
      return guide('Pick some decorations for your slime.', '.items')
    if (data.shelf.length)
      return guide(
        data.open ? 'Call a friend!' : 'Pull the curtain to meet a friend!',
        '#open',
      )
    guide('Drag a color into the bowl.', '.items')
  }
  function render() {
    wallet.innerHTML = `<span aria-label="${data.coins} coins">${coin} ${data.coins}</span><button>${shop || payment ? '← Back' : 'Shop'}</button>`
    wallet.querySelector('button').onclick = () => {
      audio.play(payment || shop ? 'pop' : 'shop')
      if (payment) payment = null
      else shop = !shop
      update()
    }
    main.innerHTML = `<section class="studio"><div class="studio-heading"><button id="hint" aria-label="Show and read a hint">${friend(3)}<span>?</span></button><h1>${payment ? 'Count the coins' : shop ? 'Clover’s Shop' : 'Slime Studio'}</h1><div class="sound-buttons"><button id="music" aria-label="Music">♫</button><button id="sound" aria-label="Sound">🔊</button></div></div><output role="status"></output><div class="board"></div></section>`
    audio.controls(main)
    find('#hint').onclick = () => {
      audio.play('hello')
      bounce(find('#hint svg'))
      hint()
    }
    announce(
      feedback ||
        (!shop &&
        !payment &&
        !data.order &&
        !data.batch.dye &&
        !data.shelf.length
          ? 'Pull the slime and let it bounce!'
          : ''),
    )
    if (payment) checkout()
    else if (shop) store()
    else {
      workshop()
      stall()
    }
  }
  function tile(k, buy = false) {
    const selected = data.batch.toppings.includes(k)
    return `<button data-item="${k}" ${buy ? '' : `data-drop="#bowl" aria-pressed="${selected}"`}>${icon(k)}${k}<b>${data.stock[k]}</b>${buy ? '<span>2 ' + coin + '</span>' : ''}</button>`
  }
  function workshop() {
    const b = data.batch
    const mixing = b.dye && b.mixed < 100
    const full = data.shelf.length === capacity
    const row = b.dye ? extras : dyes
    const title = full
      ? 'Shelf full! Sell a jar.'
      : !b.dye
        ? 'Drag a color into the bowl'
        : mixing
          ? 'Stir the slime!'
          : 'Add decorations'
    const dye = mixing ? null : b.dye
    find('.board').innerHTML = `<section class="bench">
      <h2>${title}</h2>
      <div id="bowl">
      ${slime(dye, b.toppings)}
      ${mixing ? `<button id="stir" aria-label="Stir slime"><span class="swirl"></span><span class="spoon"></span></button>` : ''}
      </div>
      ${
        full
          ? ''
          : mixing
            ? `<div class="mixing"><progress max="100" value="${b.mixed}" aria-label="Stirring progress"></progress><span>Stir in circles or tap the spoon</span></div>`
            : `<div class="items">${row.map((k) => tile(k)).join('')}</div>`
      }
      <div class="actions">${b.dye ? '<button id="clear">↺ Start over</button>' : ''}
      ${b.mixed === 100 ? `<button id="stock" class="primary" ${b.toppings.length ? '' : 'disabled'}>Jar it! ${b.toppings.length ? price(b) + coin : ''}</button>` : ''}</div>
    </section><section class="stall"></section>`
    if (!mixing) {
      const layer = document.createElementNS('http://www.w3.org/2000/svg', 'g')
      layer.classList.add('stamps')
      find('.blob').append(layer)
      // Keep just the last twelve taps, leaving the face clear.
      b.stamps = Array.isArray(b.stamps)
        ? b.stamps
            .filter(
              (s) =>
                s &&
                b.toppings.includes(s.key) &&
                Number.isFinite(s.x) &&
                Number.isFinite(s.y),
            )
            .slice(-12)
        : []
      function paintStamps() {
        layer.innerHTML = b.stamps
          .map(({ key, x, y }, i) =>
            charm(key, x, y, 0.94, ((i * 19) % 46) - 23),
          )
          .join('')
      }
      paintStamps()
      stretch(find('#bowl'), audio, (x, y) => {
        if (!b.toppings.length) return
        if (x > 118 && x < 290 && y > 115 && y < 185) y = 105
        b.stamps.push({ key: b.toppings.at(-1), x, y })
        if (b.stamps.length > 12) b.stamps.shift()
        paintStamps()
        persist()
        audio.play('sparkle')
      })
    }
    if (full) return
    if (b.mixed === 100) {
      b.popped ??= []
      const spots = [
        [22, 43],
        [52, 23],
        [82, 43],
      ]
      spots.forEach(([x, y], i) => {
        if (b.popped.includes(i)) return
        const bubble = document.createElement('button')
        bubble.className = 'pop-bubble'
        bubble.setAttribute('aria-label', 'Pop bubble ' + (i + 1))
        bubble.style.left = x + '%'
        bubble.style.top = y + '%'
        bubble.onclick = () => {
          audio.play('pop', i)
          burst(bubble, 8)
          bubble.remove()
          b.popped.push(i)
          persist()
          if (b.popped.length === 3) {
            announce('Bonus coin when you jar it!')
            audio.play('sparkle')
            bounce(find('#bowl .blob'))
          } else announce(3 - b.popped.length + ' more to pop!')
        }
        find('#bowl').append(bubble)
      })
      if (b.popped.length === 3)
        find('#stock').insertAdjacentHTML(
          'afterend',
          '<span class="bonus">+1 ' + coin + '</span>',
        )
    }
    if (mixing) {
      find('#stir').onclick = () => stir(20)
      paintMix()
    }
    find('#clear')?.addEventListener('click', () => {
      data.batch = fresh()
      audio.play('stretch')
      update()
    })
    find('.bench')
      .querySelectorAll('[data-item]')
      .forEach(
        (el) =>
          (el.onclick = () => {
            const source = el.getBoundingClientRect()
            const k = el.dataset.item
            if (!data.stock[k]) {
              audio.play('shop')
              shop = true
              update('Get more ' + k + ' here!')
              return
            }
            const coloring = !b.dye
            const removing = b.toppings.includes(k)
            if (!b.dye) b.dye = k
            else if (b.toppings.includes(k))
              b.toppings = b.toppings.filter((t) => t !== k)
            else if (b.toppings.length < 3) b.toppings.push(k)
            else return announce('Choose up to three decorations.')
            if (removing) b.stamps = b.stamps.filter((s) => s.key !== k)
            update(
              coloring
                ? 'Swirl the spoon!'
                : b.toppings.length
                  ? 'Tap slime to stamp. Drag to stretch!'
                  : '',
            )
            audio.play(coloring ? 'drop' : removing ? 'pop' : 'sparkle')
            if (coloring) audio.say(k + '! Stir the slime.')
            else if (!removing) audio.say(k + '!')
            if (!removing) fly(icon(k), source, find('#bowl'))
            if (!coloring) burst(find('#bowl'), 8)
          }),
      )
    find('#stock')?.addEventListener('click', () => {
      const source = find('#bowl').getBoundingClientRect()
      const bonus = b.popped?.length === 3
      if (bonus) data.coins++
      audio.play('jar')
      audio.say(
        bonus
          ? 'A bonus coin for popping all the bubbles!'
          : 'Look at your new jar!',
      )
      for (const k of [b.dye, ...b.toppings]) data.stock[k]--
      data.shelf.push({ dye: b.dye, toppings: [...b.toppings].sort() })
      data.batch = fresh()
      update('On the shelf! ' + (data.open ? '' : 'Open the curtain to sell.'))
      find('.stall').scrollIntoView({ block: 'nearest' })
      fly(jar(b), source, find('.shelf button:last-of-type'))
      if (bonus) burst(wallet)
    })
  }
  function paintMix(u = 0.5, v = 0.55) {
    const b = data.batch
    const layer = find('#stir')
    layer.style.setProperty('--dye', colors[b.dye][1])
    layer.style.setProperty('--angle', b.mixed * 6 + 'deg')
    layer.style.setProperty('--x', u * 100 + '%')
    layer.style.setProperty('--y', v * 100 + '%')
    find('progress').value = b.mixed
    const stops = find('#goo').children
    const white = ['#ffffff', '#fafaff', '#b5b1dd']
    colors[b.dye].forEach((color, i) =>
      stops[i].setAttribute(
        'stop-color',
        `color-mix(in srgb, ${color} ${b.mixed}%, ${white[i]})`,
      ),
    )
  }
  function stir(amount, u, v) {
    const b = data.batch
    if (!find('#stir') || b.mixed >= 100) return
    audio.play('stir', b.mixed)
    b.mixed = Math.min(100, b.mixed + amount)
    if (b.mixed === 100) {
      update('Pop 3 bubbles for a bonus coin!')
      burst(find('#bowl'))
      audio.play('sparkle')
      audio.say('All mixed! Pop the bubbles and add decorations.')
    } else {
      const theta = (b.mixed * Math.PI) / 25
      paintMix(
        u ?? 0.5 + 0.2 * Math.cos(theta),
        v ?? 0.53 + 0.12 * Math.sin(theta),
      )
      if (u === undefined) bounce(find('.blob'))
      persist()
    }
  }
  function stall() {
    const { shelf, open, order } = data
    const waiting = open && !order
    const caption = !shelf.length
      ? 'Make a jar first'
      : waiting
        ? 'Call a friend'
        : 'Open curtain'
    find('.stall').innerHTML = `
      <div class="window ${open ? 'opened' : ''}">
        ${order ? `<div id="customer">${friend(data.sales % 3)}<div class="wish">This one, please!${jar(order)}<small>${description(order)}</small></div></div>` : ''}
        <div class="curtain left"></div><div class="curtain right"></div>
        ${!order ? `<button id="open" ${shelf.length ? '' : 'disabled'}>${caption}</button>` : ''}
        ${waiting ? '<time></time>' : ''}
      </div>
      <div class="ledge"></div>
      <h2>My shelf</h2>
      <div class="shelf">${Array.from({ length: capacity }, (_, i) => {
        const j = shelf[i]
        return j
          ? `<button data-jar="${i}" aria-label="${description(j)}, ${price(j)} coins" ${order ? 'data-drop="#customer"' : ''}>${jar(j)}<span>${price(j)} ${coin}</span></button>`
          : '<div class="empty"></div>'
      }).join('')}</div>
      <div class="ledge"></div>
      ${open ? '<button id="close">Close curtain</button>' : ''}`
    find('#open')?.addEventListener('click', arrive)
    if (!open && shelf.length) {
      for (const panel of main.querySelectorAll('.curtain')) {
        let startX
        panel.classList.add('pull')
        panel.onpointerdown = (e) => {
          panel.setPointerCapture(e.pointerId)
          startX = e.clientX
        }
        panel.onpointermove = (e) => {
          if (!panel.hasPointerCapture(e.pointerId)) return
          const distance = Math.min(
            85,
            (Math.abs(e.clientX - startX) / panel.offsetWidth) * 100,
          )
          find('.window').style.setProperty('--pull', distance + '%')
        }
        panel.onpointerup = (e) => {
          if (
            Math.abs(e.clientX - startX) > 20 ||
            Math.abs(e.clientX - startX) < 5
          )
            arrive()
          else find('.window').style.removeProperty('--pull')
        }
        panel.onpointercancel = () =>
          find('.window').style.removeProperty('--pull')
      }
    }
    if (order) {
      const wish = find('.wish')
      wish.setAttribute('role', 'button')
      wish.tabIndex = 0
      wish.onclick = () => {
        audio.play('hello')
        hint()
        bounce(wish)
      }
      wish.onkeydown = (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          wish.click()
        }
      }
    }
    find('#close')?.addEventListener('click', () => {
      audio.play('drop')
      data.open = false
      data.order = null
      data.next = 0
      update()
    })
    find('.shelf')
      .querySelectorAll('button')
      .forEach(
        (el) =>
          (el.onclick = () => {
            if (!order)
              return announce(
                open ? 'Call a friend first!' : 'Open the curtain first!',
              )
            const i = Number(el.dataset.jar)
            if (!equal(shelf[i], order)) {
              audio.play('again')
              bounce(el)
              audio.say(
                'Try the ' +
                  order.dye +
                  ' jar with ' +
                  order.toppings.join(' and ') +
                  '.',
              )
              return announce('Try again! Match the color and decorations.')
            }
            audio.play('sparkle')
            audio.say('Yes! Count ' + price(order) + ' coins.')
            payment = { index: i, total: price(order), count: 0 }
            update()
            window.scrollTo(0, 0)
          }),
      )
  }
  function arrive() {
    if (!data.shelf.length) return
    const opening = !data.open
    data.open = true
    data.order = data.shelf[Math.floor(Math.random() * data.shelf.length)]
    data.next = 0
    update('Give your friend the matching jar!')
    audio.play('bell')
    audio.say(
      'Hello! May I have ' +
        data.order.dye +
        ' slime with ' +
        data.order.toppings.join(' and ') +
        '?',
    )
    if (opening) find('.window').classList.add('opening')
    find('#customer').classList.add('arriving')
  }
  function tick() {
    if (!find('time') || find('.aim')) return
    const left = Math.ceil((data.next - Date.now()) / 1000)
    if (left <= 0) return arrive()
    find('time').textContent =
      'Next friend in ' +
      Math.floor(left / 60) +
      ':' +
      String(left % 60).padStart(2, '0')
  }
  function store() {
    find('.board').innerHTML = `<section class="panel market">
      <div class="clover">${friend(3)}<h2>3 scoops for 2 coins</h2></div>
      ${[dyes, extras].map((row) => `<div class="items">${row.map((k) => tile(k, true)).join('')}</div>`).join('')}
    </section>`
    find('.market')
      .querySelectorAll('button')
      .forEach(
        (el) =>
          (el.onclick = () => {
            const item = el.dataset.item
            if (data.coins < 2) {
              if (data.stock[item])
                return announce('Sell a jar to earn more coins.')
              data.stock[item] = 1
              return update('A free scoop of ' + item + ' from Clover!')
            }
            audio.play('bell')
            audio.say('Two coins for ' + item + '!')
            payment = { item, total: 2, count: 0 }
            update()
          }),
      )
  }
  function checkout() {
    const { item, total, count, index } = payment
    find('.board').innerHTML = `<section class="panel checkout">
      <div class="deal">${item ? friend(3) : friend(data.sales % 3)}
      <div>${item ? icon(item) : jar(data.order)}${item ? '3 × ' + item : 'Your sale'}</div>
      <h2>${total} coins</h2></div>
      <div id="register">${register(count)}</div>
      <h2 role="status">${count} of ${total} coins</h2>
      <div class="money">${Array.from({ length: total - count }, () => `<button data-drop="#register" aria-label="Count one coin">★</button>`).join('')}</div>
      <p>Drag or tap each coin to put it in the register.</p>
    </section>`
    find('.money')
      .querySelectorAll('button')
      .forEach(
        (el) =>
          (el.onclick = () => {
            const source = el.getBoundingClientRect()
            payment.count++
            audio.play('coin', payment.count)
            audio.say(
              String(payment.count) +
                (payment.count === total ? '! Great counting!' : ''),
            )
            if (payment.count < total) {
              checkout()
              fly(coin, source, find('#register'))
              return
            }
            audio.play('sale')
            payment = null
            if (item) {
              data.coins -= total
              data.stock[item] += 3
              update('Bought 3 scoops of ' + item + '!')
            } else {
              data.coins += total
              data.shelf.splice(index, 1)
              data.sales++
              data.order = null
              data.open = !!data.shelf.length
              data.next = Date.now() + 120000
              update('Sold! You earned ' + total + ' coins!')
            }
            burst(wallet)
            fly(
              coin,
              source,
              item ? find('[data-item="' + item + '"]') : wallet,
            )
          }),
      )
  }
  render()
  const cleanup = gestures(main, stir)
  const timer = setInterval(tick, 1000)
  return () => {
    clearInterval(timer)
    cleanup()
    audio.close()
  }
}
