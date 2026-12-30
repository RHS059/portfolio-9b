import { test } from 'node:test'
import assert from 'node:assert/strict'
import { post, deny, miles } from '../lib/spine.mjs'
const req = (method,params={},id=1,extras={}) => new Request("https://www.reidhslaughter.com/api/spine/mcp", {method:"POST",headers:{"Content-Type":"application/json","Accept":"application/json, text/event-stream",...extras},body:JSON.stringify({jsonrpc:"2.0",method,params,...(id===null?{}:{id})})})
const call = async (name,args) => (await (await post(req("tools/call",{name,arguments:args}))).json()).result
const find=(q,r=5)=>call("find_nearby_libraries",{query:q,place:"tamu",radius_miles:r})
test("MCP handshake, notifications, discovery and transport",async()=>{
 const init=await(await post(req('initialize',{protocolVersion:"2025-11-25"}))).json()
 assert.equal(init.result.protocolVersion,'2025-11-25')
 assert.equal((await post(req("notifications/initialized",{},null))).status,202)
 assert.deepEqual((await(await post(req('tools/list'))).json()).result.tools.map(t=>t.name),['search_editions','find_nearby_libraries'])
 assert.equal(deny(req('ping')).status,405)
 assert.equal((await post(req('ping',{},1,{Origin:'https://example.org'}))).status,403)
 assert.equal((await post(req('ping',{},1,{'MCP-Protocol-Version':'invalid'}))).status,400)
})
test("Closest library is not evidence of a matching edition",async()=>{
 const first=(await call('search_editions',{query:'The Design of Everyday Things, 2013'})).structuredContent.records[0]
 assert.equal(first.isbn,'9780465050659')
 const rows=(await find(first.isbn)).structuredContent.libraries
 assert.deepEqual(rows.map(x=>x.miles),[.35,.38,.57])
 assert.equal(rows[0].record,null)
 assert.equal(rows[1].callNumber,'TS171.4 .N67 2013')
 assert.ok(rows.every(x=>x.availability==='Unknown'))
 for (const q of ['9780465002306','The Design of Everyday Things 1988','The Design of Everyday Things ebook','Moby Dick']) assert.ok((await find(q)).structuredContent.libraries.every(x=>!x.record&&!x.location))
})
test("Apply geodesic radius before rounding and reject bad input",async()=>{
 assert.ok(miles(0,0,0,.073)>5 && miles(0,0,0,.072)<5)
 assert.equal((await find('design',.36)).structuredContent.libraries.length,1)
 assert.equal((await find('design',.31)).structuredContent.libraries.length,0)
 for (const n of [6,0,'3']) assert.ok((await find('design',n)).isError)
 assert.ok((await call('find_nearby_libraries',{query:'Book',place:'invalid'})).isError)
})
test("Directory failures cannot create stock or hide missing coverage",async t=>{
 t.mock.method(globalThis,'fetch',async url=>{
  if(String(url).includes('zippopotam'))return Response.json({places:[{latitude:41.977,longitude:-91.663,'place name':'Cedar Rapids','state abbreviation':'IA'}]})
  throw Error()
 })
 const r=(await call('find_nearby_libraries',{place:"52401",query:"A book"})).structuredContent
 assert.equal(r.limited,true)
 assert.equal(r.libraries.length,1)
 assert.equal(r.libraries[0].availability,'Unknown')
})
test("Geographic matching, item validation and live records",async t=>{
 t.mock.method(globalThis,'fetch',async url=>String(url).includes('overpass')?Response.json({elements:[{type:'node',id:1,lat:0,lon:.072,tags:{name:'Inside'}},{type:'node',id:2,lat:0,lon:.073,tags:{name:'Outside'}}]}):Response.json({docs:[{key:'/works/OL1W',title:'A book',editions:{docs:[{key:'/books/OL1M',isbn:['1234567890123']}]}}]}))
 const r=(await call('find_nearby_libraries',{place:'0,0',query:'A book'})).structuredContent
 assert.deepEqual(r.libraries.map(x=>x.name),['Inside'])
 assert.equal((await call('search_editions',{query:'A book'})).structuredContent.records[0].record,'https://openlibrary.org/books/OL1M')
})
