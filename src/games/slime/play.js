import { colors, extras, icon, slime, jar, friend, register } from './art'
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
const fresh = () => ({ dye: null, mixed: 0, toppings: [] })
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
  function render() {
    wallet.innerHTML = `<span aria-label="${data.coins} coins">${coin} ${data.coins}</span><button>${shop || payment ? '← Back' : 'Shop'}</button>`
    wallet.querySelector('button').onclick = () => {
      if (payment) payment = null
      else shop = !shop
      update()
    }
    main.innerHTML = `<section class="studio"><h1>${payment ? 'Count the coins' : shop ? 'Clover’s Shop' : 'Slime Studio'}</h1><output role="status"></output><div class="board"></div></section>`
    announce(feedback)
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
    if (full) return
    if (mixing) {
      find('#stir').onclick = () => stir(20)
      paintMix()
    }
    find('#clear')?.addEventListener('click', () => {
      data.batch = fresh()
      update()
    })
    find('.bench')
      .querySelectorAll('[data-item]')
      .forEach(
        (el) =>
          (el.onclick = () => {
            const k = el.dataset.item
            if (!data.stock[k]) {
              shop = true
              update('Get more ' + k + ' here!')
              return
            }
            if (!b.dye) b.dye = k
            else if (b.toppings.includes(k))
              b.toppings = b.toppings.filter((t) => t !== k)
            else if (b.toppings.length < 3) b.toppings.push(k)
            else return announce('Choose up to three decorations.')
            update()
          }),
      )
    find('#stock')?.addEventListener('click', () => {
      for (const k of [b.dye, ...b.toppings]) data.stock[k]--
      data.shelf.push({ dye: b.dye, toppings: [...b.toppings].sort() })
      data.batch = fresh()
      update('On the shelf! ' + (data.open ? '' : 'Open the curtain to sell.'))
      find('.stall').scrollIntoView({ block: 'nearest' })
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
    b.mixed = Math.min(100, b.mixed + amount)
    if (b.mixed === 100) update('All mixed!')
    else {
      paintMix(u, v)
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
    find('#close')?.addEventListener('click', () => {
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
            if (!equal(shelf[i], order))
              return announce('Try again! Match the color and decorations.')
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
            if (++payment.count < total) return checkout()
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
          }),
      )
  }
  render()
  const cleanup = gestures(main, stir)
  const timer = setInterval(tick, 1000)
  return () => {
    clearInterval(timer)
    cleanup()
  }
}
