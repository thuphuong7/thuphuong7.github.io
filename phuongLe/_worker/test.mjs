import worker,{dayAt} from './dist/server/index.js'
import {DatabaseSync} from 'node:sqlite'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const db=new DatabaseSync(':memory:')
const env={AI:{async run(model,opt){
 calls++
 assert.equal(model,'@cf/meta/llama-3.3-70b-instruct-fp8-fast')
 assert.equal(opt.max_tokens,420)
 return {response:{items:[{sku:'SKY-BI',qty:2}]}}
}},DB:{prepare(sql){
 const stmt=db.prepare(sql)
 return {run:()=>stmt.run(),bind(...args){return {first:()=>stmt.get(...args),run:()=>({meta:stmt.run(...args)})}}}
}}}
const origin='https://demo.example'
const call=(ip,text='2 SkyBox Bi',config=env)=>worker.fetch(new Request(origin+'/api/extract',{method:'POST',headers:{origin,'CF-Connecting-IP':ip,'Content-Type':'application/json'},body:JSON.stringify({text})}),config).then(r=>r.status)
let calls=0
for(const path of ['/','/?v=3&desk=1','/ideas.html','/live.js'])assert.equal((await worker.fetch(new Request(origin+path),env)).status,200)
assert.equal(await call('1.2.3.4','x',{}),503)
assert.equal(await call('','x'),503)
assert.equal(await call('1.2.3.4','x'.repeat(1801)),400)
assert.equal(calls,0)
for(const ip of ['192.0.2.1','192.0.2.2']){
 const statuses=await Promise.all(Array.from({length:25},()=>call(ip)))
 assert.equal(statuses.filter(s=>s===200).length,10)
 assert.equal(statuses.filter(s=>s===429).length,15)
}
assert.equal(await call('192.0.2.3'),429)
assert.equal(calls,20)
assert.notEqual(dayAt(new Date('2027-07-02T06:59:59Z')),dayAt(new Date('2027-07-02T07:00:00Z')))
console.log('PASS: static routes, missing credentials/IP, size cap, 51 attempts, 20 mock calls, Vancouver date')
import {runInNewContext} from 'node:vm'
const label=runInNewContext(readFileSync('../received.js','utf8')+';receivedLabel')
assert.equal(label({id:1045},true),'Jan 8, 2027 · 9:24 AM PT')
assert.equal(label({id:1042}),'Jan 7 · 4:35 PM')
assert.equal(label({id:1049,receivedAt:'2026-07-25T01:00:00Z'}),'Jul 24 · 6:00 PM')
assert.equal(label({id:1050,time:'2:35 PM'}),'Date unavailable · 2:35 PM')

import vm from 'node:vm'
vm.runInNewContext(readFileSync('../engine.js','utf8')+'\n'+readFileSync('../live.js','utf8')+`
for(const proposed of [[],[{qty:4,id:1}],[{qty:2,id:1}]]){
 const x=create(samples[3],1045)
 reconcileEquipment(x,proposed)
 assert.equal(x.rows.length,1)
 assert.equal(x.rows[0].qty,2)
 assert.equal(summary(x).sum,840)
 assert.equal(!!x.discrepancy,proposed[0]?.qty!==2)
 if(x.discrepancy)assert(summary(x).issues.includes(x.discrepancy))
}`,{assert,structuredClone})
