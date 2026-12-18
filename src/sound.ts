// Artistic sonification. Only initialize the audio graph on a user gesture.
export const mix = { silent: false, music: 0.38, effects: 0.4 }
let audio: AudioContext | undefined, pad: GainNode, fx: GainNode, bass: OscillatorNode
export function volumes() {
  if (!audio) return
  pad.gain.setTargetAtTime(mix.silent ? 0 : mix.music, audio.currentTime, 0.25)
  fx.gain.setTargetAtTime(mix.silent ? 0 : mix.effects, audio.currentTime, 0.05)
}
export function audioStart() {
  if (audio || !window.AudioContext || mix.silent) return
  const ac = (audio = new AudioContext())
  pad = ac.createGain()
  fx = ac.createGain()
  pad.gain.value = 0
  fx.gain.value = 0
  pad.connect(ac.destination)
  fx.connect(ac.destination)
  for (const [i, hz] of [41.2, 82.48, 123.47, 164.81, 246.94, 329.4].entries()) {
    const o = ac.createOscillator(),
      lfo = ac.createOscillator(),
      amount = ac.createGain(),
      gain = ac.createGain()
    o.frequency.value = hz
    lfo.frequency.value = 0.024 + i * 0.007
    gain.gain.value = 0.066 / (i + 1)
    amount.gain.value = gain.gain.value * 0.85
    lfo.connect(amount).connect(gain.gain)
    o.connect(gain).connect(pad)
    if (i === 0) bass = o
    lfo.start()
    o.start()
  }
  volumes()
}
export function ambience(hole: boolean) {
  if (audio) bass.frequency.setTargetAtTime(hole ? 31 : 41.2, audio.currentTime, 1.5)
}
export function tone(event = false) {
  if (!audio || mix.silent) return
  const ac = audio,
    t = ac.currentTime
  for (let i = 0; i < (event ? 4 : 1); i++) {
    const o = ac.createOscillator(),
      gain = ac.createGain()
    o.type = event ? 'triangle' : 'sine'
    o.frequency.setValueAtTime(event ? 112 + i * 46 : 840, t)
    const end = t + (event ? 2.9 : 0.095)
    o.frequency.exponentialRampToValueAtTime(event ? 24 + i * 1.1 : 560, event ? t + 0.74 : end)
    gain.gain.setValueAtTime(0, t)
    gain.gain.linearRampToValueAtTime(event ? 0.25 : 0.046, t + 0.012)
    gain.gain.exponentialRampToValueAtTime(0.0001, end)
    o.connect(gain).connect(fx)
    o.start()
    o.stop(end + 0.02)
  }
}
