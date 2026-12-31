import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'

const module={exports:{}}
runInNewContext(readFileSync(new URL('../public/cat-find/viewer.js',import.meta.url),'utf8'),{module})
const {turntable,reaction,applyPose}=module.exports
const tau=Math.PI*2

test('one turn ends in a dizzy face, then returns to reading',()=>{
 const dial=turntable()
 dial.tap(0)
 assert.equal(dial.step(.2).state,'spin')
 assert.equal(dial.step(1.09).state,'dizzy')
 assert.equal(dial.step(3.6).state,'idle')
 assert.equal(dial.angle,0)
 assert.equal(dial.running,false)
})
test('three rapid taps queue three complete turns and one rainbow, then reset',()=>{
 const dial=turntable()
 for(const t of [0,.1,.2])dial.tap(t)
 assert.equal(dial.step(1.1).state,'spin')
 assert.equal(dial.step(2).state,'spin')
 assert.equal(dial.step(2.9).state,'sick')
 assert.equal(dial.step(4.45).reaction.heave,1)
 assert.equal(dial.step(6.5).state,'idle')
 dial.tap(7)
 assert.equal(dial.step(8.1).state,'dizzy')
})
test('a long pause or a new chat clears the streak',()=>{
 const dial=turntable()
 for(const t of [0,4,14,16]){
   dial.tap(t);assert.equal(dial.step(t+1.1).state,'dizzy')
 }
 dial.reset();dial.tap(18)
 assert.equal(dial.step(19.1).state,'dizzy')
})
test('both drag directions count. Reversed partial swipes cancel',()=>{
 const d=turntable()
 for(const [i,rotation]of [.4,-.4,1,-1,1].entries()){
   d.dragStart(i);d.drag(rotation*tau);d.release(i+.15)
   assert.equal(d.step(i+.2).state,['idle','idle','dizzy','dizzy','sick'][i])
 }
 d.reset();d.dragStart(0);d.drag(3.1*tau);d.release(.9)
 assert.equal(d.step(1).state,'sick')
})
test('a short flick coasts to a full turn and arrow steps stay precise',()=>{
 const d=turntable()
 d.dragStart(0);d.drag(-.35*tau);d.release(.1,-15)
 assert.equal(d.step(.2).state,'spin')
 assert.equal(d.step(.94).state,'dizzy')
 d.reset()
 for(let i=0;i<16;i++){
   d.dragStart(i*.1);d.drag(tau/16);d.release(i*.1,0,false,true)
   assert.equal(d.step(i*.1).state,i===15?'dizzy':'idle')
 }
})
test('reduced motion gives a brief static reaction with no rotation',()=>{
 const d=turntable();d.tap(0,true)
 assert.deepEqual(d.step(.03,true),d.step(.8,true))
 d.tap(.2,true);d.tap(.5,true)
 assert.equal(d.step(.52,true).state,'sick')
 assert.equal(d.step(1.55,true).state,'idle')
})
test('head and book poses keep unit quaternions and leave the paw pivots alone',()=>{
 for(const type of ['sick','dizzy'])for(let i=0;i<215;i++){
   const nodes=Array.from({length:7},()=>({translation:[0,0,0],rotation:[0,0,0,1]}))
   applyPose(nodes,reaction(type,i/60))
   for(const n of nodes)assert.ok(Math.abs(1-Math.hypot(...n.rotation))<1e-5)
   for(const i of [2,3,5,6])assert.deepEqual(nodes[i].translation,[0,0,0])
 }
})
