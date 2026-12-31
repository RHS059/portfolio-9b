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
 for (const n of [51,0,'3']) assert.ok((await find('design',n)).isError)
 assert.ok((await call('find_nearby_libraries',{query:'Book',place:'invalid'})).isError)
})
test("Directory failures cannot create stock or hide missing coverage",async t=>{
 t.mock.method(globalThis,'fetch',async url=>{
  if(String(url).includes('zippopotam'))return Response.json({places:[{latitude:41.977,longitude:-91.663,'place name':'Cedar Rapids','state abbreviation':'IA'}]})
  throw Error()
 })
 const r=(await call('find_nearby_libraries',{place:"52401",query:"A book"})).structuredContent
 assert.equal(r.limited,true)
 assert.equal(r.libraries.length,6)
 assert.equal(r.libraries[0].availability,'Unknown')
})
test("Geographic matching, item validation and live records",async t=>{
 t.mock.method(globalThis,'fetch',async url=>String(url).includes('overpass')?Response.json({elements:[{type:'node',id:1,lat:0,lon:.072,tags:{name:'Inside'}},{type:'node',id:2,lat:0,lon:.073,tags:{name:'Outside'}}]}):Response.json({docs:[{key:'/works/OL1W',title:'A book',editions:{docs:[{key:'/books/OL1M',isbn:['1234567890123']}]}}]}))
 const r=(await call('find_nearby_libraries',{place:'0,0',query:'A book',radius_miles:5})).structuredContent
 assert.deepEqual(r.libraries.map(x=>x.name),['Inside'])
 assert.equal((await call('search_editions',{query:'A book'})).structuredContent.records[0].record,'https://openlibrary.org/books/OL1M')
})
test('Cedar Rapids directory merges duplicate pins and links to a shared catalog without inferring stock',async t=>{
 t.mock.method(globalThis,'fetch',async()=>Response.json({elements:[{type:'way',id:133,center:{lat:41.9774,lon:-91.6630},tags:{name:'Cedar Rapids Public Library'}},{type:'node',id:134,lat:41.984,lon:-91.67,tags:{name:'Other Library'}}]}))
 const r=(await call('find_nearby_libraries',{place:'cedar',query:'9780141439518'})).structuredContent
 assert.equal(r.libraries.length,7)
 assert.equal(r.libraries[0].catalog,'https://mln.polarislibrary.com/polaris/view.aspx?isbn=9780141439518')
 assert.equal(r.libraries[1].catalog,null)
 assert.equal(r.libraries[0].record,null)
 assert.equal(r.libraries[0].availability,'Unknown')
})
test('A failed edition lookup can recover title-only results without making up an edition',async t=>{
 t.mock.method(globalThis,'fetch',async url=>{
   if(!new URL(url).searchParams.has('title'))throw Error('timed out')
   return Response.json({docs:[{key:'/works/OL7W',title:'Pride and Prejudice',author_name:['Jane Austen']}]})
 })
 const result=(await call('search_editions',{query:'Pride and Prejudice'})).structuredContent
 assert.match(result.source,/unconfirmed/)
 assert.equal(result.records[0].isbn,null)
 assert.equal(result.records[0].year,null)
})
test('ISBN requests do not silently select a different edition',async t=>{
 t.mock.method(globalThis,'fetch',async()=>Response.json({docs:[{key:'/works/OL7W',title:'Example',editions:{docs:[{key:'/books/OL111M',isbn:['1234567890123']},{key:'/books/OL222M',isbn:['9780141439518']}]}}]}))
 const result=(await call('search_editions',{query:'978-0-14-143951-8'})).structuredContent
 assert.equal(result.records[0].record,'https://openlibrary.org/books/OL222M')
 assert.equal((await call('search_editions',{query:'9780141439519'})).structuredContent.records.length,0)
})

test("An omitted search origin defaults to the live Cedar Rapids area without geolocation",async t=>{
  const info=(await (await post(req("tools/list"))).json()).result.tools.find(x=>x.name==="find_nearby_libraries")
  assert.deepEqual(info.inputSchema.required,["query"])
  assert.equal(info.inputSchema.properties.place.default,"cedar")
  t.mock.method(globalThis,"fetch",async()=>Response.json({elements:[]}))
  const r=(await call("find_nearby_libraries",{query:"library directory"})).structuredContent
  assert.equal(r.origin,"Downtown Library, Cedar Rapids")
  assert.equal(r.radius_miles,50)
  assert.equal(r.libraries.length,6)
  assert.equal(r.libraries[0].miles,0)
})
