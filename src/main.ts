import './style.css'
import { Sequence } from './camera'
import { mix, audioStart, volumes, ambience, tone } from './sound'
import { quality, preferences, photography, savePanel, loadPanel } from './panels'
import { encode, decode, decodeBody, download, loadSlots, Slot, saveSlot, thumbnail } from './storage'
import { Quaternion } from 'three'
import { scene, scenarios, generate, environment, saturn, twin } from './scenarios'
import { burst, particleCount } from './view'
import { impact, detect, collide, nova, eject, dynamics } from './events'
import { eventHorizon, collapse, schwarzschild } from './hole'
import { Body, Universe, sample, empty, V, Y, Z, X, G, radius, rad, AU, clamp } from './model'
import {
  camera,
  eye,
  draw,
  opening,
  overlay,
  pick,
  project,
  units,
  size,
  settings,
  calls,
  canvas,
} from './view'
import { home } from './home'
import {
  contact,
  elements,
  Timeline,
  copy,
  cloneBody,
  evolve,
  orbit,
  reference,
  center,
  predict,
} from './physics'
import { Pilot } from './camera'
import {
  Editor,
  tools,
  names,
  guides,
  references,
  line,
  dot,
  label,
  path,
  arrow,
  onPlane,
  ring,
} from './editor'
import { nearEarth, make } from './systems'
import {
  hud,
  inspector,
  info,
  dialog,
  controls,
  field,
  action,
  library,
  overlays,
  orbital,
  number,
  val,
  fmt,
  rates,
} from './ui'
import { icon } from './icons'
const ui = document.querySelector<HTMLElement>('#ui')!
const stage = document.querySelector('main')!
const el = (id: string) => document.getElementById(id)
const input = (id: string) => el(id) as HTMLInputElement
const setText = (id: string, text: string) => {
  const e = el(id)
  if (e && e.textContent !== text) e.textContent = text
}
let timer = 0
function toast(text: string) {
  setText('toast', text)
  clearTimeout(timer)
  timer = window.setTimeout(() => setText('toast', ''), 2700)
}
let u = sample(),
  menu = true,
  intro = true,
  silent = false,
  slide = 0,
  hidden = false,
  panel = '',
  stats = false
let selected = '',
  collapsed = false,
  tab = 0,
  comparison = false,
  tool = 'select',
  paused = false,
  rate = 1,
  reverse = false
let ghost: Body | undefined,
  measure = '',
  measurement = '',
  editInput = false
let replay: Universe | undefined,
  slowing = false
let fps = 0,
  achieved = 0,
  steps = 0,
  perSecond = 0,
  limited = false
const sequence = new Sequence()
const presets: Body[] = []
try {
  for (const entry of JSON.parse(localStorage.getItem('aether-presets') || '[]'))
    presets.push(decodeBody(entry))
} catch {
  toast('Saved presets unavailable')
}
let brush: { parent: Body; origin: Universe; x: number; y: number } | undefined
let slots: Slot[] = [],
  roll = 0
window.addEventListener('pointerdown', audioStart)
window.addEventListener('keydown', audioStart)
const time = new Timeline(),
  ed = new Editor(),
  pilot = new Pilot()
const selectedBody = () => u.bodies.find((b) => b.id === selected)
const worker = new Worker(new URL('./forecast.worker.ts', import.meta.url), { type: 'module' })
let forecast: ReturnType<typeof predict> | undefined,
  busy = false,
  version = 0,
  lastPrediction = 0
worker.onmessage = (e) => {
  busy = false
  if (e.data.version === version) forecast = e.data
}
function dirty() {
  version++
  forecast = undefined
  lastPrediction = 0
}
function prediction(b: Body, now: number) {
  if (!busy && now - lastPrediction > (ed.active || ghost ? 32 : 230)) {
    busy = true
    lastPrediction = now
    const bodies = (ghost ? [...u.bodies, b] : u.bodies).map((o) => ({
      ...o,
      q: { x: o.q.x, y: o.q.y, z: o.q.z, w: o.q.w },
    }))
    worker.postMessage({ id: b.id, u: { ...u, bodies }, version })
  }
  if (forecast?.id === b.id) {
    const pts = forecast.points
    pts.splice(0, 3, ...b.pos.toArray())
    path(pts, forecast.collision ? '#ff9b66' : '#7ceaffbb', true)
    setText('forecast', (forecast.collision ? 'Contact in ' : 'Projected · ') + fmt(forecast.span))
  }
}
function refreshInspector() {
  if (panel) return
  const box = ui.querySelector<HTMLElement>('.inspector'),
    b = selectedBody()
  if (box) {
    box.hidden = !b
    if (b) box.innerHTML = inspector(u, b, ed, tab, comparison)
  }
}
function render() {
  ui.innerHTML =
    (hidden
      ? ''
      : menu
        ? home(intro, silent, slide)
        : hud(u, tool, pilot.mode, rate, stats, collapsed && !!selected)) + panel
  if (panel) ui.querySelector('.hud')?.setAttribute('inert', '')
  refreshInspector()
}
function modal(markup = '') {
  panel = markup
  pilot.keys.clear()
  editInput = false
  render()
}
function choose(b?: Body, t = 0) {
  selected = b?.id || ''
  tab = t
  collapsed = false
  ed.reset()
  ghost = undefined
  dirty()
  tool = t === 1 ? 'edit' : 'select'
  if (t === 1) ed.set('g')
  render()
}
function mode(k: string, armed = false) {
  if (!selectedBody()) {
    toast('Select an object first')
    return
  }
  if (ed.drag || brush) return
  ed.set(k, armed)
  tab = 1
  collapsed = false
  tool = 'edit'
  render()
}
function begin(
  state: Universe,
  at = V(11800, 6200, 23400),
  look = state.bodies[0]?.pos || V(),
  id = state.bodies[0]?.id || '',
  speed = 1,
  cam = 1,
) {
  menu = hidden = intro = paused = reverse = stats = false
  panel = ''
  stage.className = ''
  rate = speed
  u = state
  sequence.clear()
  ambience(u.bodies.some((o) => o.kind === 'hole'))
  burst()
  replay = undefined
  slowing = false
  measurement = measure = ''
  time.reset(u)
  pilot.set(u, at, look, id, cam)
  choose()
}
function restore(state: Universe) {
  u = state
  dirty()
  ed.reset()
  ghost = undefined
  tab = 0
  tool = 'select'
  reverse = false
  if (!selectedBody()) selected = ''
  pilot.track(u, pilot.target, pilot.mode)
  render()
}
function commit(before: Universe) {
  time.commit(before, u)
  dirty()
  pilot.track(u, pilot.target, pilot.mode)
  refreshInspector()
}
function edit(fn: () => void) {
  const before = copy(u)
  fn()
  commit(before)
}
function remove(b: Body) {
  edit(() => u.bodies.splice(u.bodies.indexOf(b), 1))
  choose()
}
function cancel() {
  if (brush) {
    const before = brush.origin
    brush = undefined
    restore(before)
    return
  }
  if (ed.drag) {
    const snap = ed.drag.snapshot
    ed.drag = undefined
    restore(snap)
    return
  }
  if (panel) {
    modal()
    return
  }
  if (hidden) {
    hidden = false
    sequence.path = -1
    render()
    return
  }
  if (ghost || tool !== 'select' || ed.mode) {
    choose(selectedBody())
    return
  }
  if (!menu) dispatch('pauseMenu')
  else skip()
}
function skip() {
  intro = false
  stage.className = ''
  start = performance.now() - 4000
  render()
}
function snapshot() {
  return encode(u, {
    eye: eye.toArray(),
    rotation: camera.quaternion.toArray(),
    pivot: pilot.pivot.toArray(),
    target: pilot.target,
    mode: pilot.mode,
    fov: settings.fov,
    rate,
    paused,
  })
}
function openSave(text: string) {
  try {
    const { state, view } = decode(text)
    settings.fov = view.fov
    begin(state, V().fromArray(view.eye), V().fromArray(view.pivot), view.target, view.rate, view.mode)
    camera.quaternion.fromArray(view.rotation)
    pilot.pivot.fromArray(view.pivot)
    paused = view.paused
    toast('Universe loaded')
  } catch {
    toast('Invalid or incompatible AETHER file')
  }
}
async function save(auto = false) {
  try {
    const text = snapshot()
    decode(text)
    await saveSlot({
      id: auto ? 'auto' : crypto.randomUUID(),
      date: Date.now(),
      text,
      name: u.name,
      image: thumbnail(canvas),
    })
    if (!auto) {
      modal()
      toast('Universe saved')
    }
  } catch {
    toast('Could not save this universe. Try a JSON export.')
  }
}
setInterval(() => {
  if (!menu && !brush && !ed.active && !ghost && !panel && !reverse && !editInput) void save(true)
}, 60000)
async function showSaves() {
  try {
    slots = await loadSlots()
  } catch {
    slots = []
    toast('Browser storage unavailable. JSON import is still available.')
  }
  modal(loadPanel(slots))
}
function photo() {
  roll = 0
  modal(photography(rate, sequence.keys.length))
}
function dispatch(a: string) {
  const b = selectedBody()
  const [act, arg] = a.split('-'),
    n = Number(arg)
  if (ed.drag || brush) {
    cancel()
    return
  }
  switch (act) {
    case 'settings':
      modal(preferences())
      break
    case 'save':
      modal(savePanel(u.name, u.seed))
      break
    case 'write':
    case 'export': {
      const name = input('saveName').value.trim()
      if (name) u.name = name
      if (a === 'write') void save()
      else download(new Blob([snapshot()], { type: 'application/json' }), 'AETHER.json')
      break
    }
    case 'load':
      void showSaves()
      break
    case 'read':
      openSave(slots[n].text)
      break
    case 'import':
      input('import').click()
      break
    case 'photo':
      photo()
      break
    case 'keyframe':
      sequence.keys.push(sequence.capture())
      photo()
      break
    case 'clearpath':
      sequence.clear()
      photo()
      break
    case 'hide':
    case 'flyby':
    case 'playpath': {
      const path = act === 'playpath' ? 6 : act === 'flyby' ? +input('flyby').value : -1
      if (path >= 0) sequence.play(path)
      if (path === 6) pilot.mode = 0
      if (b && path >= 0 && path < 6) pilot.track(u, b.id, 1)
      hidden = true
      setText('toast', '')
      modal()
      break
    }
    case 'png': {
      const width = [canvas.width, 2560, 3840][+input('pixels').value]
      draw(u, (performance.now() - start) / 1000, false, width / innerWidth)
      canvas.toBlob((file) => {
        if (file) download(file, 'AETHER.png')
        else toast('PNG export unavailable')
      }, 'image/png')
      break
    }
    case 'impact':
      begin(impact(), V(3000, 3800, 44000), V(), '', 3, 6)
      break
    case 'explode':
      if (b) {
        const r = radius(b)
        replay = copy(u)
        edit(() => {
          if (b.kind === 'star') nova(u, b)
          else {
            eject(u, b, 0.91, 6)
            b.kind = 'lava'
            b.temperature = 2500
          }
        })
        burst(b, r, u.time)
        tone(true)
        modal()
      }
      break
    case 'replay':
      if (replay) {
        panel = ''
        burst()
        restore(copy(replay))
        paused = false
      }
      break
    case 'horizon': {
      const h = eventHorizon()
      begin(h, V(0, 0, h.bodies[0].radius * 7.7))
      break
    }
    case 'event':
      modal(
        dialog(
          'Trigger event',
          (replay ? action('replay', 'Replay last encounter', 'Rewind') : '') +
            (b
              ? '<div class="form">' +
                action('explode', b.kind === 'star' ? 'Trigger supernova' : 'Explode', 'Zap') +
                action('collapseHole', 'Convert to black hole', 'CircleDot') +
                '</div>'
              : 'Select an object first.'),
        ),
      )
      break
    case 'collapseHole':
      if (b) {
        edit(() => collapse(b))
        modal()
        pilot.focus(u, b, 8)
      }
      break
    case 'scenarios':
      modal(
        dialog(
          'Scenarios',
          '<div class="scenelist">' +
            scenarios
              .map(
                ([name, desc], i) =>
                  `<button data-a="${i === 11 ? 'horizon' : i === 2 ? 'impact' : 'scene-' + i}" style="--preview:url(./previews/${i}.jpg)"><b><i>${String(i + 1).padStart(2, '0')}</i>${name}</b><span>${desc}</span></button>`,
              )
              .join('') +
            '</div>',
          'scenes',
        ),
      )
      break
    case 'scene':
      begin(...scene(n))
      break
    case 'prev':
    case 'next':
      slide = (slide + (act === 'prev' ? 3 : 1)) % 4
      intro = false
      u = [sample, saturn, eventHorizon, twin][slide]()
      camera.clearViewOffset()
      render()
      break
    case 'enter':
      begin(nearEarth())
      break
    case 'new':
      modal(
        dialog(
          'New universe',
          '<div class="form">' +
            field('Name', 'newName', 'Genesis') +
            field('Procedural seed', 'newSeed', Math.floor(Math.random() * 1e6), 'number', 0, 2147483647) +
            action('blank', 'Empty universe', 'Plus') +
            action('random', 'Generate planetary system', 'Orbit', 'accent') +
            '</div>',
        ),
      )
      break
    case 'random':
    case 'blank': {
      const seed = +input('newSeed').value || 0
      const state = act === 'random' ? generate(seed) : empty('Genesis', seed)
      state.name = input('newName').value || state.name
      begin(
        state,
        act === 'random' ? V(0, AU * 3, AU * 6) : V(24000, 20000, 60000),
        V(),
        '',
        act === 'random' ? 6 : 1,
      )
      break
    }
    case 'solar':
      begin(...scene(0))
      break
    case 'close':
      modal()
      break
    case 'mute':
      mix.silent = silent = !silent
      audioStart()
      volumes()
      render()
      break
    case 'fullscreen':
      void (
        document.fullscreenElement
          ? document.exitFullscreen()
          : document.documentElement.requestFullscreen()
      ).catch(() => toast('Fullscreen unavailable'))
      break
    case 'controls':
      modal(controls)
      break
    case 'home':
      burst()
      ghost = undefined
      ed.reset()
      ambience(false)
      menu = true
      camera.clearViewOffset()
      u = sample()
      slide = 0
      modal()
      break
    case 'pauseMenu':
      modal(
        dialog(
          'Simulation paused',
          '<div class="form">' +
            action('close', 'Resume', 'Play', 'accent') +
            action('controls', 'Controls', 'Keyboard') +
            action('settings', 'Settings', 'Settings2') +
            action('home', 'Main menu', 'Orbit') +
            '</div>',
        ),
      )
      break
    case 'stats':
      stats = !stats
      render()
      break
    case 'play':
      if (reverse) {
        reverse = false
        paused = false
      } else paused = !paused
      ed.armed = false
      break
    case 'step':
      paused = true
      reverse = false
      advance(Math.min(86400, rates[rate] / 60))
      time.record(u)
      break
    case 'rewind':
      reverse = !reverse
      paused = false
      break
    case 'bookmark':
      time.bookmark(u)
      modal(
        dialog(
          'Bookmarked moments',
          '<div class="form">' +
            time.checkpoints
              .map((s, i) => action('moment-' + i, 'T + ' + fmt(s.time), 'Bookmark'))
              .join('') +
            '</div>',
        ),
      )
      break
    case 'moment':
      paused = true
      panel = ''
      edit(() => (u = copy(time.checkpoints[n])))
      restore(u)
      break
    case 'undo':
    case 'redo':
      restore(time.undo(u, a === 'redo'))
      break
    case 'select':
    case 'deselect':
      choose()
      break
    case 'edit':
      if (b) mode('g')
      else {
        tool = 'edit'
        toast('Select a body to transform')
        render()
      }
      break
    case 'delete':
    case 'measure':
      ed.reset()
      ghost = undefined
      tab = 0
      measure = a === 'measure' ? selected : ''
      measurement = ''
      tool = a
      render()
      break
    case 'remove':
      if (b) remove(b)
      break
    case 'add':
    case 'launch':
      modal(library(a === 'launch', presets, !!b))
      break
    case 'preset':
      if (b) {
        const o = cloneBody(b)
        try {
          presets.unshift(o)
          presets.splice(24)
          localStorage.setItem(
            'aether-presets',
            JSON.stringify(
              presets.map((o) => ({
                ...o,
                pos: o.pos.toArray(),
                vel: o.vel.toArray(),
                q: o.q.toArray(),
                scale: o.scale.toArray(),
              })),
            ),
          )
          toast('Preset saved in Add object')
        } catch {
          toast('Preset available for this session')
        }
      }
      break
    case 'firepreset':
    case 'placepreset':
      ghost = cloneBody(presets[n])
      ghost.id = crypto.randomUUID()
      ghost.vel.setScalar(0)
      tool = act === 'firepreset' ? 'shoot' : 'spawn'
      ghost.pos.copy(pilot.pivot)
      ed.reset()
      selected = ''
      dirty()
      modal()
      break
    case 'paint':
      if (b) {
        ed.reset()
        tab = 0
        tool = 'paint'
        modal()
      }
      break
    case 'cloneSystem': {
      if (u.bodies.length * 2 > dynamics.max) return toast('Increase the body limit in Settings first')
      const c = center(u.bodies),
        dist = Math.max(...u.bodies.map((o) => o.pos.distanceTo(c.pos) + radius(o))) * 2.65
      const delta = X.clone().applyQuaternion(camera.quaternion).multiplyScalar(dist)
      edit(() =>
        u.bodies.push(
          ...u.bodies.map((b) => {
            const o = cloneBody(b)
            o.id = crypto.randomUUID()
            o.name += ' II'
            o.pos.add(delta)
            return o
          }),
        ),
      )
      pilot.set(
        u,
        c.pos
          .clone()
          .addScaledVector(delta, 0.5)
          .addScaledVector(Z.clone().applyQuaternion(camera.quaternion), dist * 2.7),
        c.pos.clone().addScaledVector(delta, 0.5),
      )
      modal()
      break
    }
    case 'spawn':
    case 'shoot':
      ghost = make(n, Math.floor(Math.random() * 10000))
      tool = act
      ghost.pos.copy(pilot.pivot)
      ed.reset()
      selected = ''
      dirty()
      modal()
      break
    case 'collapse':
    case 'expand':
      collapsed = a === 'collapse'
      render()
      break
    case 'units':
      comparison = !comparison
      refreshInspector()
      break
    case 'tab':
      tab = n
      if (tab === 1) mode('g')
      else {
        tool = 'select'
        ed.reset()
        render()
      }
      break
    case 'mode':
      mode(arg)
      break
    case 'local':
      ed.local = !ed.local
      refreshInspector()
      break
    case 'axis':
      ed.lock = ed.lock === arg ? '' : arg
      refreshInspector()
      break
    case 'focus':
    case 'follow':
      if (b) {
        pilot.focus(u, b, undefined, a === 'focus' ? 1 : 2)
        render()
      }
      break
    case 'duplicate':
      if (u.bodies.length >= dynamics.max) return toast('Body limit reached')
      if (b) {
        const o = cloneBody(b)
        o.id = crypto.randomUUID()
        o.name += ' II'
        o.pos.x += radius(b) * 2.5
        edit(() => u.bodies.push(o))
        choose(o, 1)
      }
      break
    case 'guides':
      modal(overlays())
      break
    case 'orbit':
      if (b) modal(orbital(u, b))
      break
    case 'applyOrbit':
      if (b) {
        const p = u.bodies.filter((o) => o !== b)[+input('parent').value],
          d = +input('orb-d').value
        if (d <= radius(p) + radius(b) || d > 1e16)
          return toast('Choose a non-overlapping orbit up to 10¹⁶ km')
        edit(() => orbit(b, p, d, +input('orb-i').value, +input('orb-p').value, u.gravity))
        modal()
        pilot.focus(u, b)
      }
      break
    case 'gravity':
      modal(
        dialog(
          'Gravity',
          '<div class="form">' +
            field('Newtonian multiplier', 'gravity', u.gravity, 'number', 0, 100000) +
            action('attractor', 'Add fixed attractor', 'Magnet') +
            '</div>',
        ),
      )
      break
    case 'attractor':
      dispatch('spawn-15')
      ghost!.frozen = true
      ghost!.name = 'Attractor'
      break
    case 'list':
      modal(
        dialog(
          'System objects',
          '<div class="form">' +
            (u.bodies.map((o, i) => action('find-' + i, o.name, 'CircleDot')).join('') ||
              'Empty universe') +
            (u.bodies.length ? action('cloneSystem', 'Duplicate system', 'Copy') : '') +
            action('add', 'Add object', 'Plus', 'accent') +
            '</div>',
        ),
      )
      break
    case 'find':
      panel = ''
      choose(u.bodies[n])
      pilot.focus(u, u.bodies[n])
      break
  }
}
ui.onclick = (e) => {
  const t = e.target as HTMLElement
  if (t.classList.contains('shade')) modal()
  const a = t.closest<HTMLElement>('[data-a]')?.dataset.a
  if (a) {
    dispatch(a)
    if (a !== 'mute') tone()
  }
}
let numberEdit: { before: Universe; id: string } | undefined
function previewNumber(t: HTMLInputElement) {
  const b = selectedBody()
  if (!b || !(t.id.startsWith('coord') || t.id.startsWith('b-')) || !['number', 'range'].includes(t.type))
    return
  if (!numberEdit) numberEdit = { before: copy(u), id: t.id }
  editInput = true
  if (t.value === '' || !t.validity.valid) return
  const value = +t.value
  if (!Number.isFinite(value) || Math.abs(value) > 1e40) return
  const initial = numberEdit.before.bodies.find((o) => o.id === b.id)!
  if (t.id.startsWith('coord')) {
    b.scale.copy(initial.scale)
    ed.write(b, ed.values(initial).setComponent(+t.id.at(-1)!, value))
  } else {
    const key = t.id.slice(2)
    Object.assign(b, { [key]: value })
    if (b.kind === 'hole' && key === 'mass') b.radius = schwarzschild(b.mass)
  }
  lastPrediction = 0
}
ui.addEventListener('focusin', (e) => {
  const t = e.target as HTMLInputElement
  if (t.matches('input[type=number],input[type=text]')) {
    editInput = true
    pilot.keys.clear()
  }
})
ui.addEventListener('focusout', (e) => {
  // Browsers skip change if an input returns to its initial string.
  if (numberEdit && numberEdit.id === (e.target as HTMLElement).id) {
    u = numberEdit.before
    numberEdit = undefined
    dirty()
  }
  editInput = false
})
ui.oninput = (e) => {
  const t = e.target as HTMLInputElement
  previewNumber(t)
  if (t.id === 'timeline') {
    paused = true
    reverse = false
    u = time.seek(+t.value)
    dirty()
    pilot.track(u, pilot.target, pilot.mode)
    refreshInspector()
  }
  if (t.id === 'roll') {
    camera.rotateZ((+t.value - roll) * rad)
    roll = +t.value
  }
  if (t.id.startsWith('set-') && t.type === 'range') {
    Object.assign(settings, { [t.id.slice(4)]: +t.value })
    if (el('quality')) input('quality').value = '4'
  }
  if (t.id === 'sensitivity') {
    ed.sensitivity = +t.value
    t.title = ed.sensitivity.toFixed(2) + '×'
  }
}
ui.onchange = (e) => {
  const t = e.target as HTMLInputElement,
    [type, key] = t.id.split('-'),
    b = selectedBody()
  if (t.dataset.discard) return
  const v = t.type === 'checkbox' ? t.checked : t.type === 'text' || t.type === 'color' ? t.value : +t.value
  if (numberEdit && numberEdit.id === t.id) {
    const before = numberEdit.before
    numberEdit = undefined
    editInput = false
    ed.armed = false
    if (!t.validity.valid || !t.value || Math.abs(+t.value) > 1e40) {
      u = before
      dirty()
      toast('Value outside the valid range')
      refreshInspector()
      return
    }
    if (type === 'b' && b && !b.overrides.includes(key)) b.overrides.push(key)
    commit(before)
    return
  }
  if (!t.checkValidity() || (t.type === 'number' && !t.value)) {
    toast('Value outside the valid range')
    refreshInspector()
    return
  }
  if (type === 'import') {
    const file = t.files?.[0]
    if (file && file.size < 5e6)
      void file
        .text()
        .then(openSave)
        .catch(() => toast('Unreadable file'))
    else toast('Choose an AETHER JSON file under 5 MB')
    t.value = ''
  }
  if (type === 'quality' && +v < 4) {
    Object.assign(settings, quality[+v])
    modal(preferences())
  }
  if (type === 'mix') {
    Object.assign(mix, { [key]: v })
    silent = mix.silent
    audioStart()
    volumes()
  }
  if (type === 'dyn') Object.assign(dynamics, { [key]: v })
  if (type === 'rate' || type === 'photoRate') {
    rate = +v
    t.blur()
  }
  if (type === 'cam') {
    t.blur()
    const o = b || u.bodies.find((o) => o.id === pilot.target) || u.bodies[0]
    pilot.track(u, o?.id || '', +v)
  }
  if (type === 'gravity') edit(() => (u.gravity = +v))
  if (type === 'guide') Object.assign(guides, { [key]: v })
  if (type === 'set') Object.assign(settings, { [key]: v })
  if (type === 'b' && b)
    edit(() => {
      Object.assign(b, { [key]: v })
      if (b.kind === 'hole' && key === 'mass') b.radius = schwarzschild(b.mass)
      if (!b.overrides.includes(key)) b.overrides.push(key)
    })
  if (type.startsWith('coord') && b) {
    ed.armed = false
    edit(() => ed.write(b, ed.values(b).setComponent(+type.at(-1)!, +v)))
  }
  if (!document.contains(t)) editInput = false
}
window.onkeydown = (e) => {
  const k = e.key.toLowerCase(),
    target = e.target as HTMLElement
  if (k === 'escape') {
    e.preventDefault()
    if (numberEdit) {
      const before = numberEdit.before
      target.dataset.discard = 'true'
      target.blur()
      u = before
      numberEdit = undefined
      editInput = false
      ed.armed = false
      dirty()
      refreshInspector()
      return
    }
    target.blur()
    cancel()
    return
  }
  if (target.matches('input,select')) {
    if (k === 'enter' || k === 'tab') target.blur()
    if (!target.matches('[type=range],[type=checkbox]')) return
  }
  if (panel) return
  if (menu) {
    if (k === 'enter') dispatch('enter')
    else if (intro) skip()
    return
  }
  if (e.ctrlKey || e.metaKey) {
    if (k === 'z' || k === 'y') {
      e.preventDefault()
      dispatch(k === 'y' || e.shiftKey ? 'redo' : 'undo')
    }
    return
  }
  if (e.repeat || brush) return
  if (ed.drag && !['x', 'y', 'z'].includes(k)) return
  if (k === ' ') {
    e.preventDefault()
    dispatch('play')
  } else if (k === 'h') {
    hidden = !hidden
    if (!hidden) sequence.path = -1
    if (hidden) setText('toast', '')
    render()
  } else if (k === 'f' && selectedBody()) dispatch('follow')
  else if (k === 'delete') dispatch('remove')
  else if (selectedBody() && tools.includes(k) && pilot.pointer !== 2) mode(k, true)
  else if (ed.mode && ['x', 'y', 'z'].includes(k)) {
    ed.lock = ed.lock === k ? '' : k
    refreshInspector()
  } else pilot.keys.add(k)
}
window.onkeyup = (e) => pilot.keys.delete(e.key.toLowerCase())
window.onblur = () => {
  pilot.keys.clear()
  if (ed.drag || brush) cancel()
  pointer = null
  pilot.pointer = -1
}
overlay.oncontextmenu = (e) => e.preventDefault()
let pointer: { x: number; y: number; moved: boolean } | null = null
function place(x: number, y: number) {
  const origin = pilot.pivot.clone()
  if (origin.distanceTo(eye) < 1)
    origin.addScaledVector(Z.clone().applyQuaternion(camera.quaternion), -60000)
  return onPlane(x, y, origin, Z.clone().applyQuaternion(camera.quaternion))
}
function paint(x: number, y: number) {
  if (!brush || u.bodies.length >= dynamics.max || Math.hypot(x - brush.x, y - brush.y) < 13) return
  const b = brush.parent,
    n = Z.clone().applyQuaternion(camera.quaternion)
  const pos = onPlane(x, y, b.pos, n),
    d = pos.distanceTo(b.pos)
  if (d < radius(b) + 100) return
  const o = make(13, u.bodies.length)
  o.name = 'Rock ' + u.bodies.length
  o.pos.copy(pos)
  const tangent = n.cross(pos.sub(b.pos)).normalize()
  o.vel.copy(b.vel).addScaledVector(tangent, Math.sqrt((u.gravity * G * b.mass) / d))
  u.bodies.push(o)
  brush.x = x
  brush.y = y
}
overlay.onpointerdown = (e) => {
  if (menu || panel || pointer) return
  const x = e.clientX,
    y = e.clientY
  overlay.setPointerCapture(e.pointerId)
  pointer = { x, y, moved: false }
  pilot.pointer = e.button
  if (e.button !== 0) return
  if (ghost) {
    ghost.pos.copy(place(x, y))
    return
  }
  const b = selectedBody(),
    key = ed.hit(x, y)
  if (b && tool === 'paint') {
    brush = { parent: b, origin: copy(u), x: Infinity, y: Infinity }
    paint(x, y)
    return
  }
  if (!hidden && b && ed.mode && (key || ed.armed || ed.lock || pick(u, x, y) === b))
    ed.begin(u, b, x, y, key || 'free')
}
overlay.onpointermove = (e) => {
  if (menu || panel) return
  const x = e.clientX,
    y = e.clientY,
    b = selectedBody()
  if (brush) {
    paint(x, y)
    return
  }
  if (ghost && (!pointer || pilot.pointer === 0)) {
    if (!pointer || tool === 'spawn') ghost.pos.copy(place(x, y))
    else
      ghost.vel
        .copy(place(x, y))
        .sub(ghost.pos)
        .multiplyScalar(1 / (units(project(ghost.pos).z) * 7))
    return
  }
  if (!pointer) {
    ed.hover = ed.mode ? ed.hit(x, y) : ''
    overlay.style.cursor = ed.hover ? 'grab' : pick(u, x, y) ? 'pointer' : 'default'
    return
  }
  if (Math.hypot(x - pointer.x, y - pointer.y) > 2) pointer.moved = true
  if (b && ed.drag) ed.move(b, x, y, e.shiftKey)
  else if (pointer.moved) pilot.mouse(e.movementX, e.movementY, pilot.pointer)
}
overlay.onpointerup = (e) => {
  const p = pointer
  pointer = null
  pilot.pointer = -1
  if (!p || menu || panel) return
  if (brush) {
    commit(brush.origin)
    brush = undefined
    choose(selectedBody())
    return
  }
  if (ed.drag) {
    const { snapshot, b: original } = ed.drag
    const body = selectedBody()
    ed.drag = undefined
    if (
      body &&
      (!body.pos.equals(original.pos) ||
        !body.vel.equals(original.vel) ||
        !body.q.equals(original.q) ||
        !body.scale.equals(original.scale))
    )
      commit(snapshot)
    return
  }
  if (e.button !== 0) return
  if (ghost && u.bodies.length >= dynamics.max) {
    toast('Body limit reached')
    choose()
    return
  }
  if (ghost) {
    const o = ghost
    if (u.bodies.some((other) => contact(o, other))) {
      paused = true
      toast('Overlapping placement · move or resume for impact')
    }
    edit(() => u.bodies.push(o))
    choose(o, 1)
    return
  }
  if (p.moved) return
  const b = pick(u, e.clientX, e.clientY)
  if (tool === 'measure' && b) {
    const other = u.bodies.find((o) => o.id === measure)
    if (other) {
      measurement = number(other.pos.distanceTo(b.pos)) + ' km'
      measure = ''
      toast(measurement)
    } else {
      measure = b.id
      toast('Choose a second object')
    }
  } else if (tool === 'delete' && b) remove(b)
  else {
    const t = tool === 'edit' && b ? 1 : 0
    choose(b, t)
    if (b && e.detail === 2) pilot.focus(u, b)
  }
}
overlay.ondblclick = (e) => {
  const b = pick(u, e.clientX, e.clientY)
  if (b) {
    choose(b)
    pilot.focus(u, b)
  }
}
overlay.onpointercancel = () => {
  pointer = null
  pilot.pointer = -1
  if (ed.drag || brush) cancel()
}
overlay.onwheel = (e) => {
  e.preventDefault()
  if (!menu && !panel && !ed.drag && !brush) pilot.wheel(e, u)
}
function advance(dt: number) {
  const check = detect(u)
  if (check.disrupted) {
    burst(check.disrupted, radius(check.disrupted), u.time)
    toast('Tidal disruption')
  }
  slowing = check.slow && dynamics.slow && dt > 0
  const result = evolve(u, slowing ? dt * 0.25 : dt, 96, (a, b, state) => {
    const r = Math.max(radius(a), radius(b)),
      important = !a.fragment && !b.fragment
    if (important) replay = copy(time.frames[Math.max(0, time.index - 25)] || state)
    const c = collide(a, b, state)
    if (important) {
      if (pilot.mode === 6 && c.kind !== 'Grazing contact') pilot.track(u, c.body.id, 2)
      burst(c.body, r, state.time)
      tone(true)
      if (!hidden) toast(c.kind)
    }
  })
  environment(u, result.elapsed, (o, r) => {
    burst(o, r, u.time)
    tone(true)
    if (!hidden) toast('Supernova')
  })
  limited = result.limited
  steps += result.steps
  if (result.collision) {
    dirty()
    if (selected && !selectedBody()) choose()
    else refreshInspector()
  }
  return result.elapsed
}
function guidesDraw(now: number) {
  const b = selectedBody()
  references(u, b)
  const occupied: { x: number; y: number }[] = []
  if (guides.labels)
    for (const o of [...u.bodies].sort((a, b) => b.mass - a.mass)) {
      if (o.name.startsWith('Rock ') && eye.length() > AU) continue
      if (u.name === 'Solar System' && eye.length() > AU && o !== u.bodies[0]) {
        const sun = u.bodies[0],
          orb = elements(o, sun, u.gravity)
        if (orb.d > AU * 0.25 && reference(u, o) === sun) {
          const a = o.pos.clone().sub(sun.pos).normalize()
          line(ring(sun.pos, a, orb.n.clone().cross(a), orb.d), '#92d7ff3b')
        }
      }
      const p = project(o.pos),
        r = size(o) / units(p.z)
      if (p.z <= 0 || r > innerHeight * 0.47) continue
      if (o === b) {
        dot(p, r + 6, '#89eaff80')
        label(p, o.name, '#96edff', r * 0.74 + 10, -r * 0.74 - 10)
      } else if (r < 42) {
        if (occupied.some((q) => Math.hypot(q.x - p.x, q.y - p.y) < 14)) continue
        dot(p, r + 3, '#b3ddff55')
        if (occupied.some((q) => Math.abs(q.x - p.x) < 60 && Math.abs(q.y - p.y) < 19)) continue
        occupied.push(p)
        label(p, o.name, '#bcd3ec', r + 7, -r - 3)
      }
    }
  if (b && guides.trails) {
    const points = []
    for (let i = 0; i <= time.index; i++) {
      const o = time.frames[i].bodies.find((o) => o.id === selected)
      if (o) points.push(...o.pos.toArray())
    }
    path(points, '#9baff88c')
  }
  if (ghost) {
    const p = project(ghost.pos)
    dot(p, Math.max(6, size(ghost) / units(p.z)), '#88edff55', true)
    label(p, ghost.name)
    if (ghost.vel.lengthSq())
      arrow(p, project(ghost.pos.clone().addScaledVector(ghost.vel, units(p.z) * 7)), '#56efff')
    prediction(ghost, now)
  } else if (b) {
    if (guides.prediction || ed.active) prediction(b, now)
    ed.paint(b)
  }
}
function live() {
  const b = selectedBody(),
    running = !(paused || brush || ed.active || editInput || ghost || panel)
  if (el('play') && el('play')!.dataset.running !== String(running)) {
    el('play')!.innerHTML = icon(running ? 'Pause' : 'Play')
    el('play')!.dataset.running = String(running)
  }
  setText(
    'date',
    u.time < 2.53e11
      ? new Date(Date.UTC(2026, 0, 1) + u.time * 1000).toUTCString().slice(5, 25) + ' UTC'
      : 'T + ' + number(u.time / 31557600) + ' yr',
  )
  setText(
    'achieved',
    running ? (reverse ? 'Reverse' : number(Math.round(achieved * 10) / 10) + '×') : 'Paused',
  )
  setText(
    'distance',
    number(eye.distanceTo(pilot.pivot)) + ' km  /  ' + number(pilot.velocity.length()) + ' km/s',
  )
  if (el('cam') && document.activeElement !== el('cam')) input('cam').value = String(pilot.mode)
  const tl = input('timeline')
  if (tl && !tl.matches(':active')) {
    tl.max = String(Math.max(1, time.frames.length - 1))
    tl.value = String(time.index)
  }
  const status = el('status')
  if (status) {
    const msg =
      tool === 'paint'
        ? 'Drag around the selected body · Esc cancels'
        : ghost
          ? (tool === 'shoot' ? 'Drag to launch' : 'Click to place') + ' · ' + ghost.name + ' · Esc cancels'
          : ed.active
            ? names[tools.indexOf(ed.mode)] + ' ' + ed.lock.toUpperCase() + ' · Physics paused'
            : slowing
              ? 'Collision slow motion'
              : limited
                ? 'Speed limited · close encounter stability'
                : tool === 'measure'
                  ? 'Choose two bodies'
                  : tool === 'delete'
                    ? 'Click to delete · Esc cancels'
                    : ''
    status.hidden = !msg
    status.textContent = msg
  }
  if (b && el('readout')) el('readout')!.innerHTML = info(u, b, comparison)
  if (b && el('coord0') && !editInput)
    ed.values(b)
      .toArray()
      .forEach((v, i) => (input('coord' + i).value = String(val(v))))
  setText(
    'stats',
    fps +
      ' FPS   ' +
      (1000 / Math.max(1, fps)).toFixed(1) +
      ' ms\n' +
      perSecond +
      ' steps/s\n' +
      u.bodies.length +
      ' bodies\n' +
      particleCount() +
      ' FX particles\n' +
      calls +
      ' draw calls',
  )
}
let start = performance.now(),
  last = start,
  count = 0,
  sim = 0,
  check = start,
  lastSnap = start,
  lastUi = 0
function frame(now: number) {
  const t = (now - start) * 0.001,
    dt = clamp((now - last) * 0.001, 0, 0.1)
  last = now
  if (menu) {
    if (slide === 0) opening(u, t)
    else {
      const r = [1, 412000, u.bodies[0].radius * 7.7, 1.3e7][slide]
      eye.set(0, 0, r)
      camera.quaternion.identity()
      camera.setViewOffset(
        innerWidth,
        innerHeight,
        -innerWidth * 0.22,
        -innerHeight * 0.02,
        innerWidth,
        innerHeight,
      )
      u.bodies[0].q.premultiply(new Quaternion().setFromAxisAngle(Y, dt * 0.025))
    }
    if (t > 3.2) intro = false
  } else if (!panel) {
    if (!paused && !brush && !ed.active && !editInput && !ghost) {
      if (reverse) {
        if (now - lastSnap > 40) {
          u = time.seek(time.index - 1)
          lastSnap = now
          if (!time.index) {
            paused = true
            reverse = false
          }
          dirty()
        }
      } else {
        sim += advance(dt * rates[rate])
        if (now - lastSnap > 110) {
          time.record(u)
          lastSnap = now
        }
      }
    }
    if (!brush && !ed.active && !editInput && !ghost) {
      pilot.update(u, dt)
      sequence.update(dt, pilot, u)
    }
  }
  draw(u, t, menu)
  if (!menu && !hidden) {
    guidesDraw(now)
    if (now - lastUi > 90) {
      live()
      lastUi = now
    }
  }
  count++
  if (now - check >= 1000) {
    const s = (now - check) / 1000
    fps = Math.round(count / s)
    perSecond = Math.round(steps / s)
    achieved = sim / s
    steps = sim = count = 0
    check = now
  }
  requestAnimationFrame(frame)
}
render()
stage.className = 'intro'
requestAnimationFrame(frame)
