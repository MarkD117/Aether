import { btn, icon, Icon } from './icons'
import { Body, Universe, G, EARTH, SOL, DAY, Y, radius } from './model'
import { Editor, tools, names, colors, guides } from './editor'
import { settings } from './view'
import { modes } from './camera'
import { reference, elements } from './physics'
import { templates } from './systems'
export const rates = [0.1, 1, 60, 600, 3600, DAY, DAY * 7, DAY * 30, DAY * 365.25, 1e15]
export const ratesText = [
  '0.1×',
  '1×',
  '1 min/s',
  '10 min/s',
  '1 hr/s',
  '1 day/s',
  '1 wk/s',
  '1 mo/s',
  '1 yr/s',
  'Max',
]
export const html = (x: unknown) =>
  String(x)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
export const number = (x: number) =>
  Number.isFinite(x)
    ? Math.abs(x) >= 1e7 || (Math.abs(x) < 0.001 && x !== 0)
      ? x.toExponential(3)
      : x.toLocaleString('en', { maximumFractionDigits: 3 })
    : '—'
export const val = (x: number) => Number(x.toPrecision(10))
export const fmt = (n: number) =>
  n >= 86400 ? number(n / DAY) + ' d' : n >= 3600 ? number(n / 3600) + ' h' : number(n) + ' s'
export const action = (a: string, title: string, i?: Icon, c = '') =>
  `<button data-a="${a}" class="action ${c}">${i ? icon(i) : ''}${html(title)}</button>`
export const options = (list: string[], selected: number) =>
  list
    .map((s, i) => `<option value="${i}" ${i === selected ? 'selected' : ''}>${html(s)}</option>`)
    .join('')
export const field = (
  title: string,
  id: string,
  value: string | number | boolean,
  type = typeof value === 'boolean' ? 'checkbox' : typeof value === 'string' ? 'text' : 'number',
  min = -1e30,
  max = 1e40,
  step = 'any',
) =>
  `<label class="line">${title}<input id="${id}" type="${type}" value="${html(value)}" ${value === true ? 'checked' : ''} min="${min}" max="${max}" step="${step}" maxlength="64"></label>`
export const select = (title: string, id: string, items: string[], index = 0) =>
  `<label class="line">${title}<select id="${id}">${options(items, index)}</select></label>`
export const dialog = (title: string, content: string, c = '') =>
  `<div class="shade"><section role="dialog" aria-label="${html(title)}" class="dialog ${c}"><header class="line"><h2>${html(title)}</h2>${btn('close', 'Close', 'X')}</header>${content}</section></div>`
export const nav: [string, string, Icon][] = [
  ['select', 'Select', 'MousePointer2'],
  ['add', 'Add object', 'Plus'],
  ['launch', 'Launch object', 'Rocket'],
  ['edit', 'Transform', 'Move3d'],
  ['delete', 'Delete', 'Trash2'],
  ['measure', 'Measure distance', 'Ruler'],
  ['gravity', 'Gravity', 'Magnet'],
  ['event', 'Trigger event', 'Zap'],
  ['guides', 'View overlays', 'Grid3x3'],
]
const quick: [string, string, Icon][] = [
  ['list', 'Objects', 'List'],
  ['save', 'Save universe', 'Save'],
  ['load', 'Load universe', 'FolderOpen'],
  ['photo', 'Photography', 'Camera'],
  ['stats', 'Performance', 'Activity'],
  ['settings', 'Settings', 'Settings2'],
  ['fullscreen', 'Fullscreen', 'Maximize'],
]
export function hud(
  u: Universe,
  active: string,
  mode: number,
  rate: number,
  stats: boolean,
  collapsed: boolean,
) {
  return `<div class="hud"><div class="identity"><button data-a="pauseMenu" title="Pause menu"><img src="./word.svg" alt="AETHER"></button><div>${html(u.name)}<small id="date"></small></div></div>
 <div class="glass rack">${quick.map(([k, t, i]) => btn(k, t, i, k === 'stats' && stats)).join('')}</div>
 <div class="glass tools">${nav.map(([k, t, i], j) => (j === 5 || j === 8 ? '<div class="rule"></div>' : '') + btn(k, t, i, k === active)).join('')}</div>
 <div class="glass history row">${btn('undo', 'Undo · Ctrl Z', 'Undo2')}${btn('redo', 'Redo · Ctrl Y', 'Redo2')}</div>
 <div class="glass timeline"><div class="line"><div class="row">${btn('rewind', 'Rewind recorded history', 'Rewind')}<button id="play" class="play icon" data-a="play" title="Pause or resume · Space" aria-label="Pause or resume"></button>${btn('step', 'Single step', 'StepForward')}</div>
 <select id="rate" aria-label="Simulation speed">${options(ratesText, rate)}</select><small id="achieved"></small>
 ${btn('bookmark', 'Bookmark moment', 'Bookmark')}</div><input id="timeline" aria-label="Recorded history" type="range" min="0" max="1" value="0" step="1"></div>
 <div class="cam"><select id="cam" aria-label="Camera mode">${options(modes, mode)}</select><small id="distance"></small></div>
 ${stats ? '<div id="stats" class="glass stats"></div>' : ''}
 <div id="status" class="glass statusbar" hidden></div>
 ${collapsed ? '<div style="right:24px;top:88px" class="glass">' + btn('expand', 'Show inspector', 'SlidersHorizontal') + '</div>' : '<aside class="inspector" hidden></aside>'}</div>`
}
export const kindName = {
  earth: 'Terrestrial planet',
  terrestrial: 'Rocky planet',
  gas: 'Gas giant',
  ice: 'Frozen world',
  rock: 'Rocky body',
  comet: 'Comet',
  ocean: 'Ocean planet',
  lava: 'Volcanic world',
  star: 'Star',
  hole: 'Black hole',
  dust: 'Dust cloud',
}
export function info(u: Universe, b: Body, comparison: boolean) {
  const r = radius(b),
    ref = reference(u, b),
    el = ref && elements(b, ref, u.gravity)
  const comp =
    b.mass > SOL * 0.05
      ? ([SOL, ' M☉'] as const)
      : b.mass > EARTH * 30
        ? ([EARTH * 317.8, ' M♃'] as const)
        : ([EARTH, ' M⊕'] as const)
  const rows = [
    ['Mass', comparison ? number(b.mass / comp[0]) + comp[1] : number(b.mass) + ' kg'],
    ['Radius', number(b.radius) + ' km'],
    [
      'Density',
      number(b.mass / (((4 * Math.PI) / 3) * b.radius ** 3 * b.scale.determinant() * 1e9)) + ' kg/m³',
    ],
    ['Surface gravity', number(((u.gravity * G * b.mass) / r ** 2) * 1e3) + ' m/s²'],
    ['Escape speed', number(Math.sqrt((2 * u.gravity * G * b.mass) / r)) + ' km/s'],
    ['Temperature', number(b.temperature) + ' K'],
    ['Velocity', number(b.vel.length()) + ' km/s'],
    ['Spin period', b.spin ? number(b.spin) + ' h' : 'Stopped'],
    ['Axial tilt', number((Y.angleTo(Y.clone().applyQuaternion(b.q)) * 180) / Math.PI) + '°'],
    ['Age', number(b.age) + ' yr'],
    ['Composition', b.composition],
    ...(ref && el
      ? [
          [ref.name, number(el.d) + ' km'],
          ['Eccentricity', number(el.e)],
          ['Inclination', number(el.inclination) + '°'],
          ['Period', el.e < 1 ? fmt(el.period) : 'Unbound'],
        ]
      : []),
    ...(b.autoClimate
      ? [
          [
            'Liquid water proxy',
            b.temperature >= 273 && b.temperature < 373 && b.water > 0 && b.pressure > 0.006
              ? 'Possible'
              : 'Unlikely',
          ],
        ]
      : []),
    ...(b.lum ? [['Luminosity', number(b.lum) + ' L☉']] : []),
  ]
  return rows.map(([k, v]) => `<div class="data"><span>${html(k)}</span><b>${html(v)}</b></div>`).join('')
}
export function inspector(u: Universe, b: Body, ed: Editor, tab: number, comparison: boolean) {
  const i = tools.indexOf(ed.mode),
    values = ed.values(b).toArray()
  const trans = `<div class="toolgrid">${tools.map((m, j) => action('mode-' + m, names[j], (['Move3d', 'Rotate3d', 'Scale3d', 'MoveUpRight'] as Icon[])[j], m === ed.mode ? 'on' : '')).join('')}</div>
 <div class="line" style="margin-top:16px"><span class="overline">${['Position · km', 'Rotation · °', 'Scale · ×', 'Velocity · km/s'][i]}</span><button data-a="local" class="chip">${icon('Globe2')}${ed.local ? 'Local' : 'World'}</button></div>
 <div class="fields">${values.map((v, j) => `<label style="color:${colors[j]}">${'XYZ'[j]}<input aria-label="${'XYZ'[j]} coordinate" id="coord${j}" value="${val(v)}" type="number" step="any"></label>`).join('')}</div>
 <div class="line"><span>Axis lock</span><div class="row">${['', 'x', 'y', 'z'].map((k) => action('axis-' + k, k.toUpperCase() || 'All', undefined, ed.lock === k ? 'on' : '')).join('')}</div></div>
 <div style="margin:15px 0">${field('Sensitivity', 'sensitivity', ed.sensitivity, 'range', 0.05, 4, '.05')}</div>
 <p class="note">Drag a handle or the center. Shift for fine control. Esc cancels a drag.</p>
 <h3>Trajectory</h3><div class="form">${field('Gravity prediction', 'guide-prediction', guides.prediction)}${field('Reference grid', 'guide-grid', guides.grid)}${field('Orbital plane', 'guide-plane', guides.plane)}<small id="forecast"></small></div>`
  const props = `<div class="form">${field('Name', 'b-name', b.name)}${field('Mass · kg', 'b-mass', b.mass, 'number', 0.001)}${b.kind === 'hole' ? '<div class="data">Schwarzschild · km<b>' + number(b.radius) + '</b></div>' : field('Radius · km', 'b-radius', b.radius, 'number', 0.000001, 1e20)}${field(b.kind === 'hole' ? 'Disc spin' : 'Spin · hours', 'b-spin', b.spin)}${field('Temp · K', 'b-temperature', b.temperature, 'number', 0)}${field('Age · yr', 'b-age', b.age, 'number', 0)}${field('Composition', 'b-composition', b.composition)}${field('Tint', 'b-color', b.color, 'color')}${field('Seed', 'b-seed', b.seed)}
 ${b.kind === 'star' ? field('Luminosity · L☉', 'b-lum', b.lum, 'number', 0) : ''}
 ${b.kind === 'hole' ? field('Accretion', 'b-accretion', b.accretion, 'range', 0, 3, '.01') + field('Polar jets', 'b-jets', b.jets, 'range', 0, 3, '.01') + '<p class="note">Rotate to orient disc. Mass sets the Schwarzschild radius. Lighting and lensing are illustrative.</p>' : ''}
 ${b.kind === 'hole' ? '' : field('Planetary rings', 'b-rings', b.rings)}
 ${b.kind !== 'hole' && b.kind !== 'star' ? field('Climate model', 'b-autoClimate', b.autoClimate) + field('Albedo', 'b-albedo', b.albedo, 'range', 0, 1, '.01') + field('Water', 'b-water', b.water, 'range', 0, 1, '.01') + field('Pressure · atm', 'b-pressure', b.pressure, 'number', 0, 10000) + field('Greenhouse · K', 'b-greenhouse', b.greenhouse, 'number', 0, 3000) : ''}
 ${field('Freeze body', 'b-frozen', b.frozen)}
 ${action('preset', 'Save as preset', 'Save')}
 ${b.autoClimate ? '<p class="note">Liquid water proxy requires 273–373 K, water and over 0.006 atm. Climate temperatures are estimates.</p>' : ''}
 <small>Edited · ${html(b.overrides.join(', ') || 'None')}</small></div>`
  return `<header class="line"><div><div class="overline">${kindName[b.kind]}</div><h2>${html(b.name)}</h2></div><div class="row">${btn('collapse', 'Collapse', 'PanelRightClose')}${btn('deselect', 'Deselect', 'X')}</div></header>
 <div class="grid2">${action('focus', 'Focus', 'Focus')}${action('follow', 'Follow', 'ScanEye')}</div>
 <div class="tabs">${['Overview', 'Transform', 'Properties'].map((t, j) => `<button data-a="tab-${j}" class="${j === tab ? 'on' : ''}">${t}</button>`).join('')}</div>
 ${tab === 1 ? trans : tab === 2 ? props : `<div id="readout">${info(u, b, comparison)}</div><button class="chip" data-a="units">${comparison ? 'Physical units' : 'Compare masses'}</button>`}
 <div class="grid2">${action('orbit', 'Orbit', 'Orbit')}${action('duplicate', 'Duplicate', 'Copy')}${action('event', 'Events', 'Zap')}${action('remove', 'Delete', 'Trash2', 'danger')}</div>`
}
export const controls = dialog(
  'Controls',
  `<div class="controls">${[
    ['Click / double', 'Select / focus'],
    ['Drag', 'Orbit camera or drag gizmo'],
    ['Right drag', 'Free look'],
    ['Middle drag', 'Pan camera'],
    ['W A S D', 'Fly · hold right mouse for S with selection'],
    ['Q E / [ ]', 'Vertical thrust / roll'],
    ['Wheel', 'Dolly · Alt + wheel changes speed'],
    ['Shift', 'Boost flight or fine adjustments'],
    ['F', 'Follow selected object'],
    ['G R S V', 'Move, rotate, scale or edit velocity'],
    ['X Y Z', 'Lock axis · press again to release'],
    ['Ctrl Z / Y', 'Undo / redo'],
    ['Space', 'Play / pause'],
    ['H', 'Toggle all interface elements'],
    ['Esc', 'Cancel, close or pause menu'],
  ]
    .map(([k, v]) => '<kbd>' + k + '</kbd><span>' + v + '</span>')
    .join('')}</div>`,
)
export const library = (launch: boolean, presets: Body[] = [], parent = false) =>
  dialog(
    launch ? 'Launch object' : 'Add object',
    `<p class="note">${launch ? 'Press to place, then drag to set velocity.' : 'Choose an object, then click in space to place it.'}</p><br>${parent && !launch ? '<div class="form">' + action('paint', 'Paint asteroid belt', 'Orbit') + '</div><br>' : ''}${presets.length ? '<div class="library">' + presets.map((o, i) => action((launch ? 'firepreset-' : 'placepreset-') + i, o.name, 'Bookmark')).join('') + '</div><br>' : ''}<div class="library">${templates.map(([name, , , , color], i) => `<button class="chip" data-a="${launch ? 'shoot' : 'spawn'}-${i}"><i class="orb" style="--orb:${color}"></i>${name}</button>`).join('')}</div>`,
  )
export const overlays = () =>
  dialog(
    'View overlays',
    '<div class="form">' +
      Object.keys(guides)
        .map((k, i) =>
          field(
            [
              'World grid',
              'Orbital plane',
              'History trails',
              'Predicted trajectory',
              'Velocity vector',
              'Gravity vector',
              'Centre of mass',
              'Habitable zone',
              'Object labels',
            ][i],
            'guide-' + k,
            guides[k as keyof typeof guides],
          ),
        )
        .join('') +
      field('Enhance small objects', 'set-enhanced', settings.enhanced) +
      '</div>',
  )
export function orbital(u: Universe, b: Body) {
  const list = u.bodies.filter((o) => o !== b),
    ref = reference(u, b) || list[0]
  if (!ref) return dialog('Circular orbit', 'Add a parent body first.')
  return dialog(
    'Circular orbit',
    `<div class="form">${select(
      'Parent',
      'parent',
      list.map((o) => o.name),
      list.indexOf(ref),
    )}${field('Distance · km', 'orb-d', Math.round(Math.max(radius(ref) * 5, b.pos.distanceTo(ref.pos))))}${field('Inclination · °', 'orb-i', 12)}${field('Phase · °', 'orb-p', 0)}${action('applyOrbit', 'Set orbit', 'Orbit', 'accent')}</div>`,
  )
}
