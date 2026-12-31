import {test} from 'node:test'
import assert from 'node:assert/strict'
import {parseBooks,parseCounts,checkSystem,isbn13} from '../lib/catalogs.mjs'
import {post} from '../lib/spine.mjs'

const book='c-title-detail__title-display"><img src="?isbn=9780593135228/SC.GIF"><img class="c-title-detail-formats__img" alt="Book"><a class="nsm-brief-action-link" href="?cn=77">Project Hail Mary : a novel</a><span class="nsm-short-item nsm-e118"><a>Weir, Andy</a></span>ajaxavailability.aspx?fp=1&level=local&morelink=0&pos=1&bibid=77&displayAeonOnly=0'
const location=(library,n)=>'<tr class="location"><a class="group">'+library+'</a><div class="resultsdate">('+n+' of 4 available)</div>'
const counts=location("Downtown Library",2)+location("Marion Public Library",0)+location("Outside",12)
test("Holdings require an exact edition or a matching print title",()=>{
  assert.equal(isbn13("0-593-13522-9"),"9780593135228")
  assert.equal(isbn13("9780593135229"),"")
  assert.equal(parseBooks(book,"9780593135204").length,0)
  assert.equal(parseBooks(book,"Project Hail Mary","Andy Weir").length,1)
  assert.equal(parseBooks(book,"Project Hail Mary","Other").length,0)
  assert.equal(parseBooks(book.replace('alt="Book"','alt="DVD"'),"Project Hail Mary").length,0)
  assert.equal(parseBooks(book.replace('bibid=77','bibid=78'),"Project Hail Mary").length,0)
  assert.deepEqual(parseCounts(counts).map(x=>x.available),[2,0])
  assert.equal(parseCounts("Today 9 available, all branches").length,0)
})
test("At 50 miles all six connected locations count. Failures stay unknown and no branch inherits a system total",async t=>{
  t.mock.method(globalThis,'fetch',async(url,opts)=>{
    if(url.includes("overpass"))return Response.json({elements:[]})
    if(!url.includes("mln."))return new Response("",{status:503})
    assert.equal(opts.cache,"no-store")
    const data=url.includes("view.aspx")?"ajaxLoadResultsPage(1":url.includes("ajaxResults")?book:counts
    return new Response(data,{headers:{"content-type":"text/html"}})
  })
  const search=async radius_miles=>(await(await post(new Request("https://www.reidhslaughter.com/api/cat-find/mcp",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({jsonrpc:"2.0",id:1,method:"tools/call",params:{name:"find_nearby_libraries",arguments:{query:"9780593135228",place:"cedar",radius_miles}}})}))).json()).result.structuredContent.libraries
  const rows=await search(50)
  assert.equal(rows.length,6)
  assert.deepEqual(rows.map(r=>r.availability),["Available","Unknown","Unknown","None available","Unknown","Unknown"])
  assert.equal(rows[0].offers[0].available,2)
  assert.ok(Date.parse(rows[0].checkedAt))
  assert.equal((await search(5)).length,3)
  assert.equal((await search(3)).length,1)
})
test("A catalog redirect cannot change hosts",async t=>{
  let requests=0
  t.mock.method(globalThis,'fetch',async()=>{requests++;return Response.redirect('https://example.com/')})
  assert.equal((await checkSystem("metro","A title")).state,"unavailable")
  assert.equal(requests,1)
})
test("exclude companion material but allow a cataloged alternative title",()=>{
  const replace=t=>book.replace("Project Hail Mary : a novel",t)
  assert.equal(parseBooks(replace("The Hobbit : an unexpected journey : visual guide"),"The Hobbit").length,0)
  assert.equal(parseBooks(replace("The hobbit , or, There and back again"),"The Hobbit").length,1)
  assert.equal(parseBooks(replace("The Hobbit : A Graphic Novel"),"The Hobbit").length,0)
})
