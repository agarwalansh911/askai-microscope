import test from 'node:test'
import assert from 'node:assert/strict'
import {scope,destination} from '../src/lib/scope.ts'
import {MockScope} from '../src/lib/mockScope.ts'
test('unconfigured hardware stays offline',async()=>{assert.equal(await scope.probe(),false);assert.equal(await scope.preview(),null)})
test('mock uses a local sample',async()=>{const demo=new MockScope();assert.equal(await demo.probe(),true);assert.match(await demo.preview(),/^\.\/samples\//)})
for(const online of [true,false])for(const teacher of [true,false])test('live gate '+online+' '+teacher,()=>assert.equal(destination(online,teacher),online&&teacher?'/live':'/viewer'))
