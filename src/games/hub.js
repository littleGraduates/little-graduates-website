import { slime } from './slime/art'
import { play } from './slime/play'

const games = [
  {
    id: 'slime',
    title: 'Slime Studio',
    art: () => slime('Mint', ['Stars', 'Hearts']),
    play,
  },
]
const main = document.querySelector('main')
const nav = document.querySelector('nav')
const dialog = document.querySelector('dialog')
let stop
const memory = new Map()

function render() {
  stop?.()
  stop = null
  dialog.close()
  const current = games.find((game) => location.hash === '#' + game.id)
  if (!current) {
    nav.innerHTML = '<a href="/">← Home</a>'
    main.innerHTML =
      '<section class="picker"><h1>Pick a game</h1><div></div></section>'
    for (const game of games) {
      const button = document.createElement('button')
      button.innerHTML = game.art() + game.title
      button.onclick = () => {
        location.hash = game.id
      }
      main.querySelector('.picker div').append(button)
    }
    return
  }

  nav.innerHTML = '<a href="/games/">← Games</a><div id="wallet"></div>'
  const key = 'lg.guest.v1.' + current.id
  let state = memory.get(key)
  try {
    state ??= JSON.parse(localStorage.getItem(key))
  } catch {
    /* Private browsing may disable storage. */
  }
  function save(value) {
    memory.set(key, value)
    try {
      localStorage.setItem(key, JSON.stringify(value))
    } catch {
      /* Keep playing in memory. */
    }
  }
  const start = (state) => current.play({ main, nav, dialog, state, save })
  try {
    stop = start(state)
  } catch (error) {
    if (!state) throw error
    save(null)
    stop = start(null)
  }
}
window.addEventListener('hashchange', render)
render()
