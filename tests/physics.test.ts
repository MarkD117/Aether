import {test} from 'node:test'
import assert from 'node:assert/strict'
import {body,empty,AU,SOL,G,V,Y,EARTH} from '../src/model'
import {forces,evolve,orbit,elements,center,predict,Timeline,copy,merge} from '../src/physics'
function pair(){
 const u=empty(),s=body('Sol','star',SOL,696000),p=body('Earth')
 u.bodies.push(s,p);orbit(p,s,AU,48,37)
 return {u,s,p}
}
test('inverse square acceleration on three axes',()=>{
 const {u,p}=pair(),a=forces(u).acc[1]
 assert.ok(a.angleTo(p.pos.clone().negate())<1e-7)
 assert.ok(Math.abs(a.length()-G*SOL/AU**2)<1e-18)
})
test('inclined circular placement and live trajectory',()=>{
 const {u,p,s}=pair();const el=elements(p,s)
 assert.ok(el.e<1e-10&&Math.abs(el.inclination-48)<1e-9)
 const f=predict(u,p.id);assert.ok(f.points.length>500&&f.points[4]!==p.pos.y)
 assert.equal(u.time,0)
})
test('stable radius, energy and momentum after ten years',()=>{
 const {u,s,p}=pair()
 const energy=()=>s.mass*s.vel.lengthSq()/2+p.mass*p.vel.lengthSq()/2-G*p.mass*s.mass/p.pos.distanceTo(s.pos)
 const e=energy(),v=center(u.bodies).vel
 const dt=elements(p,s).period/1000
 for(let i=0;i<10000;i++)evolve(u,dt)
 assert.ok(Math.abs(p.pos.distanceTo(s.pos)/AU-1)<.0001)
 assert.ok(Math.abs(energy()/e-1)<1e-8)
 assert.ok(center(u.bodies).vel.distanceTo(v)<1e-14)
})
test('timeline restores creation, deletion and branches',()=>{
 const {u}=pair(),h=new Timeline();h.reset(u)
 const before=copy(u);u.bodies.pop();h.commit(before,u)
 const two=h.undo(u);assert.equal(two.bodies.length,2)
 assert.equal(h.undo(two,true).bodies.length,1)
 assert.equal(h.seek(0).bodies.length,2)
 h.record(u);assert.equal(h.frames.length,2)
})
test('3D collision and merger conserve mass and momentum',()=>{
 const {u,p,s}=pair()
 p.pos.set(0,0,s.radius+p.radius+2000);p.vel.set(0,0,-12)
 const c=center(u.bodies)
 evolve(u,200,100,merge);assert.equal(u.bodies.length,1)
 assert.equal(c.mass,s.mass);assert.ok(s.vel.distanceTo(c.vel)<1e-12)
})

import {schwarzschild} from '../src/hole'
test('Schwarzschild radius scales linearly with mass',()=>{
 assert.ok(Math.abs(schwarzschild(SOL)-2.953)<.001)
 assert.equal(schwarzschild(10*SOL).toFixed(3),(10*schwarzschild(SOL)).toFixed(3))
})

import {impact,collide} from '../src/events'
test('impact fragments conserve 3D momentum and mass',()=>{
 const u=impact(),before=center(u.bodies)
 evolve(u,1400,300,collide)
 const after=center(u.bodies)
 assert.ok(u.bodies.length>2)
 assert.ok(after.vel.distanceTo(before.vel)<1e-10)
 assert.ok(Math.abs(after.mass/before.mass-1)<1e-12)
})
