// A short press uses the native button click. A drag must end on its target.
export function gestures(root, stir) {
  let held,
    skipClick = false
  const release = () => {
    held?.ghost?.remove()
    held?.target?.classList.remove('aim')
    held = null
  }
  const controller = new AbortController()
  const on = (type, fn, capture = false) =>
    root.addEventListener(type, fn, { capture, signal: controller.signal })
  on('pointerdown', (e) => {
    if (!e.isPrimary || e.button !== 0) return
    skipClick = false
    const source = e.target.closest('[data-drop],#stir')
    if (!source || source.disabled) return
    const target =
      source.id === 'stir' ? source : root.querySelector(source.dataset.drop)
    if (!target) return
    source.setPointerCapture(e.pointerId)
    held = { id: e.pointerId, source, target, x: e.clientX, y: e.clientY }
  })
  on('pointermove', (e) => {
    if (held?.id !== e.pointerId) return
    const { source, target, x, y } = held
    const distance = Math.hypot(e.clientX - x, e.clientY - y)
    if (distance < 5) return
    skipClick = true
    if (source.id === 'stir') {
      const rect = source.getBoundingClientRect()
      const u = (e.clientX - rect.left) / rect.width
      const v = (e.clientY - rect.top) / rect.height
      held.x = e.clientX
      held.y = e.clientY
      if (u >= 0 && u <= 1 && v >= 0 && v <= 1)
        stir(Math.min(distance / rect.width, 0.18) * 40, u, v)
      return
    }
    if (!held.ghost) {
      held.ghost = source.cloneNode(true)
      held.ghost.classList.add('ghost')
      held.ghost.style.width = source.offsetWidth + 'px'
      held.ghost.inert = true
      document.body.append(held.ghost)
      target.classList.add('aim')
    }
    held.ghost.style.left = e.clientX + 'px'
    held.ghost.style.top = e.clientY + 'px'
  })
  on('pointerup', (e) => {
    if (held?.id !== e.pointerId) return
    const { source, target, ghost } = held
    const matched =
      ghost && target.contains(document.elementFromPoint(e.clientX, e.clientY))
    // Some touch browsers omit the compatibility click after a drag.
    // Handle a stationary touch here and suppress any subsequent native click.
    const touchTap = e.pointerType === 'touch' && !skipClick
    release()
    if (touchTap) skipClick = true
    if (matched || touchTap) source.click()
  })
  on(
    'click',
    (e) => {
      if (skipClick && e.detail > 0) {
        e.preventDefault()
        e.stopImmediatePropagation()
      }
    },
    true,
  )
  on('lostpointercapture', (e) => {
    if (e.pointerId === held?.id) release()
  })
  on('pointercancel', release)
  return () => {
    release()
    controller.abort()
  }
}
