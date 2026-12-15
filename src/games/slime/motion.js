const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches
const limit = (x, min, max) => Math.max(min, Math.min(x, max))
export function bounce(node) {
  if (!node || reduced()) return
  node.animate(
    [
      { transform: 'scale(1)' },
      { transform: 'scale(1.09,.78)' },
      { transform: 'scale(.92,1.12)' },
      { transform: 'scale(1.03,.97)' },
      { transform: 'scale(1)' },
    ],
    { duration: 480 },
  )
}
export function burst(target, amount = 12) {
  if (!target || reduced()) return
  const box = target.getBoundingClientRect()
  for (let i = 0; i < amount; i++) {
    const part = document.createElement('span')
    part.className = 'spray'
    part.setAttribute('aria-hidden', 'true')
    part.textContent = ['✦', '●', '★', '♥'][i % 4]
    part.style.color = ['#ffbc11', '#8051e3', '#ff5686', '#00bdac'][i % 4]
    part.style.left = box.left + box.width / 2 + 'px'
    part.style.top = box.top + box.height / 2 + 'px'
    document.body.append(part)
    const x = Math.cos((2 * Math.PI * i) / amount) * (48 + Math.random() * 66)
    const y = Math.sin((2 * Math.PI * i) / amount) * 65 - 58
    const move = part.animate(
      [
        { transform: 'translate(0,0) scale(.3)' },
        {
          transform: 'translate(' + x + 'px,' + y + 'px) rotate(75deg)',
          opacity: 1,
          offset: 0.55,
        },
        {
          transform:
            'translate(' + x * 1.3 + 'px,' + (y + 64) + 'px) rotate(155deg)',
          opacity: 0,
        },
      ],
      { duration: 500 + Math.random() * 260 },
    )
    move.onfinish = () => part.remove()
  }
}
export function fly(graphic, from, to) {
  if (reduced() || !to) return
  const dest = to.getBoundingClientRect()
  const node = document.createElement('span')
  node.className = 'transfer'
  node.setAttribute('aria-hidden', 'true')
  node.innerHTML = graphic
  document.body.append(node)
  const x = from.x + from.width / 2,
    y = from.y + from.height / 2
  const endX = dest.x + dest.width / 2,
    endY = dest.y + dest.height / 2
  const frame = (x, y, scale, angle) => ({
    transform: `translate(${x - 36}px,${y - 36}px) scale(${scale}) rotate(${angle}deg)`,
  })
  const move = node.animate(
    [
      frame(x, y, 0.75, -15),
      frame((x + endX) / 2, (y + endY) / 2 - 65, 1.18, 10),
      frame(endX, endY, 0.36, 0),
    ],
    { duration: 430, easing: 'ease-out' },
  )
  move.onfinish = () => {
    node.remove()
    if (to.isConnected) bounce(to)
  }
}

// Deform the slime contour around the grab point, keeping the base in its bowl.
export function stretch(bowl, audio, stamp) {
  const blob = bowl.querySelector('.blob')
  const outline = blob.firstElementChild
  const original = outline.getAttribute('d')
  const length = outline.getTotalLength()
  const points = Array.from({ length: 96 }, (_, i) =>
    outline.getPointAtLength((i * length) / 96),
  )
  let grab, animation
  function paint(dx, dy) {
    const d = points.map(({ x, y }) => {
      const distance = (x - grab.x) ** 2 + (y - grab.y) ** 2
      const weight = Math.exp(-distance / 24000) * limit((216 - y) / 80, 0, 1)
      return (x + dx * weight).toFixed(1) + ' ' + (y + dy * weight).toFixed(1)
    })
    outline.setAttribute('d', 'M' + d.join('L') + 'Z')
    for (const part of [...blob.children].slice(1))
      part.setAttribute(
        'transform',
        `translate(${dx * 0.19} ${dy * 0.23}) ${part.dataset.rest}`,
      )
  }
  for (const part of [...blob.children].slice(1))
    part.dataset.rest = part.getAttribute('transform') || ''
  function reset() {
    cancelAnimationFrame(animation)
    outline.setAttribute('d', original)
    for (const part of [...blob.children].slice(1))
      part.setAttribute('transform', part.dataset.rest)
    grab = null
  }
  bowl.onpointerdown = (e) => {
    if (!e.isPrimary || e.button !== 0 || e.target.closest('button')) return
    reset()
    const rect = bowl.getBoundingClientRect()
    const scale = 410 / rect.width
    grab = {
      x: (e.clientX - rect.x) * scale,
      y: (e.clientY - rect.y) * scale,
      scale,
      dx: 0,
      dy: 0,
    }
    bowl.setPointerCapture(e.pointerId)
    audio.play('stretch')
  }
  bowl.onpointermove = (e) => {
    if (!grab || !bowl.hasPointerCapture(e.pointerId)) return
    const rect = bowl.getBoundingClientRect()
    grab.dx = limit((e.clientX - rect.x) * grab.scale - grab.x, -90, 90)
    grab.dy = limit((e.clientY - rect.y) * grab.scale - grab.y, -95, 50)
    paint(grab.dx, grab.dy)
  }
  bowl.onpointerup = () => {
    if (!grab || Math.hypot(grab.dx, grab.dy) > 6) return
    const point = new DOMPoint(grab.x, grab.y)
    if (outline.isPointInFill(point))
      stamp(Math.round(grab.x), Math.round(grab.y))
  }
  bowl.onlostpointercapture = () => {
    if (!grab) return
    audio.play('pop')
    if (reduced()) return reset()
    const start = performance.now()
    if (Math.hypot(grab.dx, grab.dy) < 6) grab.dy = 45
    const spring = (now) => {
      const t = (now - start) / 1000
      if (t > 0.57 || !bowl.isConnected) return reset()
      const weight = Math.exp(-8 * t) * Math.cos(23 * t)
      paint(grab.dx * weight, grab.dy * weight)
      animation = requestAnimationFrame(spring)
    }
    animation = requestAnimationFrame(spring)
  }
}
