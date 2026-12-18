import { btn, icon, Icon } from './icons'
export const menuItems: [string, string, Icon][] = [
  ['enter', 'Enter Sandbox', 'Play'],
  ['new', 'New Universe', 'Plus'],
  ['solar', 'Solar System', 'Orbit'],
  ['scenarios', 'Scenarios', 'Layers'],
  ['load', 'Load Universe', 'FolderOpen'],
  ['settings', 'Settings', 'Settings2'],
  ['controls', 'Controls', 'Keyboard'],
]
export function home(intro: boolean, silent: boolean, scene: number) {
  return `<div class="home ${intro ? 'intro' : ''}"><div class="quick">${btn('mute', silent ? 'Enable sound' : 'Mute sound', silent ? 'VolumeX' : 'Volume2')}${btn('fullscreen', 'Fullscreen', document.fullscreenElement ? 'Minimize' : 'Maximize')}</div>
 <div class="menu"><img src="./word.svg" alt="AETHER"><p class="tagline">Create worlds. Bend time. Become infinity.</p><nav>
 ${menuItems.map(([action, label, i], j) => (j === 5 ? '<hr>' : '') + `<button data-a="${action}" class="${j === 0 ? 'primary' : ''}">${icon(i)}${label}${j ? '' : icon('ChevronRight')}</button>`).join('')}
 </nav></div><div class="version"><i class="beacon"></i> SYSTEM ONLINE &nbsp; / &nbsp; V1.0.0</div>
 <div class="reel"><span><b>0${scene + 1}</b><i></i>${['EARTH ORBIT', 'SATURN', 'EVENT HORIZON', 'TWIN SUNS'][scene]}</span>${btn('prev', 'Previous view', 'ChevronLeft')}${btn('next', 'Next view', 'ChevronRight')}</div></div>`
}
