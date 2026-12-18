import { settings } from './view'
import { mix } from './sound'
import { dynamics } from './events'
import { field, action, dialog, select, html, ratesText } from './ui'
import { Slot } from './storage'
export const quality = [
  {
    antialias: false,
    shadows: false,
    resolution: 0.58,
    detail: 0,
    stars: 0.32,
    bloom: 0.62,
    atmosphere: 0.6,
    particles: 0.22,
  },
  {
    antialias: false,
    shadows: true,
    resolution: 0.8,
    detail: 1,
    stars: 0.67,
    bloom: 0.85,
    atmosphere: 0.8,
    particles: 0.5,
  },
  {
    antialias: false,
    shadows: true,
    resolution: 1,
    detail: 1,
    stars: 1,
    bloom: 1,
    atmosphere: 1,
    particles: 1,
  },
  {
    antialias: true,
    shadows: true,
    resolution: 1.28,
    detail: 2,
    stars: 1.5,
    bloom: 1.02,
    atmosphere: 1,
    particles: 1,
  },
]
const slider = (title: string, key: keyof typeof settings, min: number, max: number, step = '.01') =>
  field(title, 'set-' + key, settings[key], 'range', min, max, step)
export function preferences() {
  const q = quality.findIndex((preset) =>
    Object.keys(preset).every(
      (k) => preset[k as keyof typeof preset] === settings[k as keyof typeof settings],
    ),
  )
  return dialog(
    'Settings',
    `<div class="form">
 ${select('Graphics', 'quality', ['Low', 'Medium', 'High', 'Ultra', 'Custom'], q < 0 ? 4 : q)}
 ${slider('Render resolution', 'resolution', 0.5, 1.5, '.05')}${slider('Surface detail', 'detail', 0, 2, '1')}
 ${slider('Star density', 'stars', 0.1, 1.55)}${slider('Atmosphere', 'atmosphere', 0, 1.5)}
 ${slider('Stellar bloom', 'bloom', 0, 2)}${slider('Particle count', 'particles', 0.05, 1)}
 ${field('4× MSAA up to 3000 px', 'set-antialias', settings.antialias)}${field('Shadows', 'set-shadows', settings.shadows)}
 ${field('Earth city lights', 'set-city', settings.city)}
 ${field('Enhanced visibility', 'set-enhanced', settings.enhanced)}
 <h3>Simulation</h3>
 ${field('Physical body limit', 'dyn-max', dynamics.max, 'number', 36, 512, '1')}
 ${field('Impact slow motion', 'dyn-slow', dynamics.slow)}
 ${slider('Field of view', 'fov', 20, 105, '1')}
 ${field('Camera inertia', 'set-inertia', settings.inertia)}
 <h3>Sound</h3>
 ${field('Scientific silence', 'mix-silent', mix.silent)}
 ${field('Ambience', 'mix-music', mix.music, 'range', 0, 1, '.01')}
 ${field('Effects', 'mix-effects', mix.effects, 'range', 0, 1, '.01')}
 <p class="note">Synthesized sound represents events in a vacuum.</p>
 ${action('close', 'Done', 'Check', 'accent')}</div>`,
  )
}
export function photography(rate: number, keys: number) {
  return dialog(
    'Photography',
    `<div class="form">
 ${slider('Field of view', 'fov', 20, 105, '1')}
 ${slider('Exposure', 'exposure', 0.25, 2.4)}${slider('Contrast', 'contrast', 0.65, 1.5)}
 ${slider('Warmth', 'warm', -0.28, 0.28)}${slider('Bloom', 'bloom', 0, 2)}
 ${field('Roll · °', 'roll', 0, 'range', -180, 180, '1')}
 ${select('Time', 'photoRate', ratesText, rate)}
 ${select('Camera path', 'flyby', ['Slow orbit', 'Planetary sunrise', 'Field traversal', 'Black hole approach', 'Collision tracking', 'System reveal'])}
 ${action('flyby', 'Start cinematic', 'Play')}
 <div class="grid2">${action('keyframe', 'Keyframe · ' + keys, 'Plus')}${keys > 1 ? action('playpath', 'Play path', 'Play') : action('hide', 'Hide UI', 'Eye')}</div>
 ${keys ? action('clearpath', 'Clear path', 'Trash2') : ''}
 <p class="note">Press H to restore the interface. The PNG includes the scene alone.</p>
 ${select('Output width', 'pixels', ['Native', '2560 px', '3840 px'], 1)}
 ${action('png', 'Export PNG', 'Camera', 'accent')}</div>`,
    'photo',
  )
}
export const savePanel = (name: string, seed: number) =>
  dialog(
    'Save universe',
    `<div class="form">
 ${field('Universe name', 'saveName', name)}
 <div class="data">Procedural seed<b>${html(seed)}</b></div>
 ${action('write', 'Create save', 'Save', 'accent')}
 ${action('export', 'Export JSON', 'ArrowDownToLine')}
 <p class="note">Saves stay in this browser. Autosave updates once a minute while the sandbox is open.</p></div>`,
  )
export const loadPanel = (slots: Slot[]) =>
  dialog(
    'Load universe',
    `<div class="form">
 ${slots.map((s, i) => `<button class="slot chip" data-a="read-${i}"><img width="112" alt="" src="${s.image}"><div>${s.id === 'auto' ? 'Autosave · ' : ''}${html(s.name)}<small>${new Date(s.date).toLocaleString()}</small></div></button>`).join('') || '<p class="note">No local saves yet.</p>'}
 <input hidden type="file" id="import" accept=".json,application/json">${action('import', 'Import JSON', 'FolderOpen')}</div>`,
  )
