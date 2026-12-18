import {launch} from './capture.mjs'
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
const {page:p,browser}=await launch()
try{
 const errors=[]
 p.on('pageerror',err=>errors.push(String(err)))
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 const click=a=>p.click('[data-a="'+a+'"]')
 const key=k=>p.keyboard.press(k)
 const wait=(ms=180)=>p.waitForTimeout(ms)
 const held=async k=>{await p.keyboard.down(k);await wait(180);await p.keyboard.up(k);await wait()}
 const view=async()=>{
 await click('save')
 const [file]=await Promise.all([p.waitForEvent('download'),click('export')])
 const data=JSON.parse(await fs.readFile(await file.path(),'utf8'))
 await click('close')
 return data.view
 }
 p.setDefaultTimeout(7500)
 await click('prev');await click('next');await click('settings')
 await p.selectOption('#quality','3')
 await wait()
 await p.selectOption('#quality','1')
 await click('close')
 await click('enter');await key('Space')
 const base=await view()
 await held('w');await held('e');await held('a');await held(']')
 const moved=await view()
 assert.notDeepEqual(base.eye,moved.eye);assert.notDeepEqual(base.rotation,moved.rotation)
 assert.equal(moved.mode,0)
 await p.mouse.move(709,450);await p.mouse.down({button:'right'});await p.mouse.move(779,500)
 await p.mouse.up({button:'right'});await p.mouse.wheel(0,-150);await wait()
 const turned=await view()
 assert.notDeepEqual(moved.rotation,turned.rotation)
 assert.notDeepEqual(moved.eye,turned.eye)
 await click('list');await click('find-0')
 for(const mode of [1,2,3,4,5,6,0]){
 await p.selectOption('#cam',String(mode));await wait()
 }
 await click('collapse');await click('expand');await click('follow');await wait(1600)
 await key('g');await wait()
 const orig=await p.inputValue('#coord0')
 await p.click('#coord0');await key('Control+a');await p.keyboard.type('600000',{delay:26})
 await key('Escape');await wait()
 assert.equal(await p.inputValue('#coord0'),orig)
 await p.setViewportSize({width:1280,height:720})
 await wait(400)
 await p.screenshot({path:'screenshots/workspace-720p.png'})
 await click('select');await click('pauseMenu');await click('home')
 await wait(500)
 await p.screenshot({path:'screenshots/menu-720p.png'})
 assert.deepEqual(errors,[])
 console.log('flight, roll, dolly, camera modes, numeric cancellation and quality presets passed')
}finally{await browser.close()}
