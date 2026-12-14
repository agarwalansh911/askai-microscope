import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const dir='public/scope-frames/'
const manifest=JSON.parse(readFileSync(dir+"manifest.json","utf8"))
test('turntable has complete distinct WebP frames matching the manifest',()=>{
 const frames=new Set()
 for(let i=0;i<manifest.count*2;i++){
  const b=readFileSync(dir+'f_'+String(i).padStart(3,'0')+'.webp')
  assert.equal(b.toString('ascii',8,16),'WEBPVP8X')
  assert.equal(b.readUIntLE(24,3)+1,manifest.width)
  assert.equal(b.readUIntLE(27,3)+1,manifest.height)
  frames.add(b.toString('base64'))
 }
 assert.equal(frames.size,manifest.count*2)
})
test('pose hotspots have valid locations',()=>{
 for(const {frame,x,y} of manifest.poses){
  assert.ok(frame>=0&&frame<manifest.count)
  assert.ok(x>=0&&x<=100&&y>=0&&y<=100)
 }
})
