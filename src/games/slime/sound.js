// Original sounds synthesized locally. Browsers require a player gesture to start audio.
export function soundscape() {
  let ctx,
    master,
    timer,
    beat = 0,
    lastStir = -1
  let muted = false,
    music = true,
    speaking = false
  const voice = window.speechSynthesis
  try {
    muted = localStorage.getItem('lg.slime.muted') === 'yes'
    music = localStorage.getItem('lg.slime.music') !== 'off'
  } catch {}
  function note(hz, end, length, level, delay = 0, wave = 'sine') {
    if (!ctx || muted || document.hidden) return
    const start = ctx.currentTime + delay
    const oscillator = ctx.createOscillator()
    const gain = ctx.createGain()
    oscillator.type = wave
    oscillator.frequency.setValueAtTime(hz, start)
    oscillator.frequency.exponentialRampToValueAtTime(end, start + length * 0.7)
    gain.gain.setValueAtTime(0, start)
    gain.gain.linearRampToValueAtTime(level, start + 0.012)
    gain.gain.exponentialRampToValueAtTime(0.0001, start + length)
    oscillator.connect(gain).connect(master)
    oscillator.start(start)
    oscillator.stop(start + length + 0.01)
  }
  // A quiet, syncopated marimba and bass pattern.
  const tune = [
    0, 0, 76, 79, 0, 81, 0, 79, 74, 0, 0, 76, 0, 0, 72, 0, 0, 0, 69, 72, 0, 76,
    74, 0, 0, 67, 0, 69, 72, 0, 0, 0,
  ]
  function tick() {
    if (!music || muted || document.hidden || ctx.state !== 'running') return
    const hz = (n) => 440 * 2 ** ((n - 69) / 12)
    if (beat % 4 === 0) {
      const bass = hz([48, 55, 50, 55, 45, 52, 53, 55][beat / 4])
      note(bass, bass, 0.6, 0.072, 0, 'triangle')
    }
    if (tune[beat]) {
      const f = hz(tune[beat])
      note(f, f, 0.39, 0.043)
      note(f * 3, f * 3, 0.12, 0.009)
    }
    beat = (beat + 1) % tune.length
  }
  function unlock() {
    if (muted) return
    const Audio = window.AudioContext || window.webkitAudioContext
    if (!Audio) return
    if (!ctx) {
      try {
        ctx = new Audio()
      } catch {
        return
      }
      master = ctx.createGain()
      master.gain.value = 0.68
      master.connect(ctx.destination)
      timer = setInterval(tick, 260)
    }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {})
  }
  function play(event, n = 0) {
    if (muted || !ctx) return
    if (event === 'stir') {
      if (ctx.currentTime - lastStir < 0.087) return
      lastStir = ctx.currentTime
      note(240 + n * 2, 78 + n, 0.22, 0.21)
      note(135, 310 + n, 0.09, 0.12, 0.05)
    } else if (event === 'pop' || event === 'stretch') {
      note(
        event === 'pop' ? 320 + n * 54 : 180,
        event === 'pop' ? 1050 : 68,
        0.16,
        0.27,
      )
      note(490, 175, 0.14, 0.09, 0.045)
    } else if (event === 'coin') {
      const f = [784, 880, 988, 1175, 1319][n - 1]
      note(f, f, 0.48, 0.18)
      note(f * 2.01, f * 2, 0.23, 0.044)
    } else {
      const melody = {
        welcome: [523, 659, 784],
        drop: [392, 294, 196],
        sparkle: [784, 988, 1175],
        jar: [392, 523, 659, 784],
        bell: [988, 784],
        again: [330, 294],
        sale: [523, 659, 784, 1047, 1319],
        hello: [440, 659, 587],
        shop: [659, 784, 659, 523],
      }[event] || [523]
      melody.forEach((f, i) => note(f, f, 0.36, 0.15, i * 0.09, 'triangle'))
    }
  }
  function quiet() {
    if (speaking) voice?.cancel()
    speaking = false
  }
  function say(text) {
    if (!voice || muted || document.hidden || !window.SpeechSynthesisUtterance)
      return
    const english = voice
      .getVoices()
      .find((v) => v.localService && /^en[-_]/i.test(v.lang))
    if (!english) return
    quiet()
    const line = new SpeechSynthesisUtterance(text)
    line.voice = english
    line.lang = english.lang
    line.rate = 0.92
    line.pitch = 1.12
    line.onend = line.onerror = () => {
      speaking = false
    }
    speaking = true
    voice.speak(line)
  }
  function visibility() {
    if (document.hidden) {
      quiet()
      ctx?.suspend().catch(() => {})
    } else if (ctx && !muted) unlock()
  }
  document.addEventListener('pointerdown', unlock, true)
  document.addEventListener('pointerup', unlock, true)
  document.addEventListener('keydown', unlock, true)
  document.addEventListener('visibilitychange', visibility)
  function controls(element) {
    const sound = element.querySelector('#sound')
    const song = element.querySelector('#music')
    const paint = () => {
      sound.textContent = muted ? '🔇' : '🔊'
      sound.setAttribute('aria-pressed', String(!muted))
      song.setAttribute('aria-pressed', String(music && !muted))
    }
    paint()
    sound.onclick = () => {
      muted = !muted
      if (muted) quiet()
      else unlock()
      if (master) master.gain.value = muted ? 0 : 0.68
      try {
        localStorage.setItem('lg.slime.muted', muted ? 'yes' : 'no')
      } catch {}
      paint()
      play('welcome')
    }
    song.onclick = () => {
      if (muted) {
        music = true
        sound.click()
      } else music = !music
      try {
        localStorage.setItem('lg.slime.music', music ? 'on' : 'off')
      } catch {}
      if (ctx && music) tick()
      paint()
    }
  }
  return {
    play,
    say,
    controls,
    close() {
      quiet()
      clearInterval(timer)
      document.removeEventListener('pointerdown', unlock, true)
      document.removeEventListener('pointerup', unlock, true)
      document.removeEventListener('keydown', unlock, true)
      document.removeEventListener('visibilitychange', visibility)
      ctx?.close().catch(() => {})
    },
  }
}
