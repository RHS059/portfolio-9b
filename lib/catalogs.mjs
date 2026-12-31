// Public PowerPAC views, read on demand. No patron accounts, cross-host
// redirects, shared sessions, or cached inventory. Branch locations © OSM.
const systems = {
  metro: "https://mln.polarislibrary.com/polaris/",
  coral: "https://catalog.coralvillepubliclibrary.org/polaris/",
  north: "https://northliberty.polarislibrary.com/",
}
export const branches = [
  ["downtown","Downtown Library",41.97736,-91.66290,"metro","https://www.crlibrary.org/locations-hours/downtown"],
  ["busse","Busse Branch",41.96085,-91.72011,"metro","https://www.crlibrary.org/branch/busse-branch"],
  ["marion","Marion Public Library",42.03211,-91.59750,"metro","https://www.marionpubliclibrary.org/"],
  ["hiawatha","Hiawatha Public Library",42.03715,-91.67250,"metro","https://www.hiawathapubliclibrary.org/"],
  ["coral","Coralville Public Library",41.67716,-91.58201,"coral","https://coralvillepubliclibrary.org/"],
  ["north","North Liberty Community Library",41.75009,-91.60556,"north","https://northlibertylibrary.org/"],
].map(([id,name,lat,lon,system,site])=>({id,name,lat,lon,system,site,owner:system==="metro"?"Metro Library Network":name}))

function plain(s=""){
  return s.replace(/<[^>]*>/g," ").replace(/&(?:amp|quot|apos|nbsp|#39|#x27);/ig,x=>({"&amp;":"&","&quot;":'"',"&nbsp;":" "}[x.toLowerCase()]||"'")).replace(/\s+/g," ").trim().slice(0,240)
}
const norm=s=>s.normalize("NFKD").toLowerCase().replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]+/g,' ').trim()
export function isbn13(s){
  const n=String(s).replace(/[- ]/g,"").toUpperCase()
  if(/^\d{9}[\dX]$/.test(n)){
    if([...n].reduce((a,x,i)=>a+(10-i)*(x==="X"?10:+x),0)%11)return ""
    const t="978"+n.slice(0,-1)
    return t+((10-[...t].reduce((a,x,i)=>a+(i%2?3:1)*+x,0)%10)%10)
  }
  return (/^97[89]\d{10}$/.test(n)&&[...n].reduce((a,x,i)=>a+(i%2?3:1)*+x,0)%10===0?n:"")
}
export function catalogUrl(system,q) {
  return systems[system]+"view.aspx?"+(isbn13(q)?"isbn="+isbn13(q):"title="+encodeURIComponent(q))
}
// Only use physical book records. A DVD, ebook or related title in the same
// search response cannot confer availability on the requested edition.
export function parseBooks(html,q,author=""){
  const isbn=isbn13(q), needle=norm(q)
  if(!needle)return []
  const found=[]
  for(const card of html.split('c-title-detail__title-display').slice(1,51)){
    if(!/class="c-title-detail-formats__img"[^>]+alt="(?:Book|Books|Print book|Large print)"/i.test(card))continue
    const id=card.match(/ajaxavailability\.aspx\?fp=1&level=local&morelink=0&pos=(\d{1,3})&bibid=(\d{1,12})&displayAeonOnly=0/i)
    const item=card.match(/class="nsm-brief-action-link"[^>]*?cn=(\d+)[^>]*>([\s\S]*?)<\/a>/)
    if(!item||!id||id[2]!==item[1])continue
    const title=plain(item[2])
    const writer=plain(card.match(/class="nsm-short-item nsm-e118">([\s\S]*?)<\/a>/)?.[1])
    const code=isbn13(card.match(/[?&]isbn=([0-9Xx]{10,13})\//i)?.[1]||"")
    if(isbn){
      if(code!==isbn)continue
    }else{
      // Only accept the full title, alternative title or a generic format
      // subtitle. "The Hobbit: an unexpected journey: visual guide" is
      // a different book, even with an exact match before the first colon.
      const main=title.split(/\s*,\s*or,\s+|\s*:\s*(?:an? (?:novel|memoir|thriller|mystery|romance|biography)|stories|poems)\s*\.?$/i)[0]
      if(norm(title)!==needle && norm(main)!==needle)continue
      if(author && !norm(writer).split(' ').includes(norm(author).split(" ").at(-1)))continue
    }
    const year=plain(card.match(/class="nsm-short-item nsm-e102">([^<]*)/)?.[1]).match(/\b(?:19|20)\d\d\b/)?.[0]
    found.push({id:id[2],pos:id[1],title,author:writer,isbn:code,year})
  }
  return found
}
export function parseCounts(html){
  const rows=[]
  for(const part of html.split(/<tr class="location">/i).slice(1)){
    const name=plain(part.match(/<a class="group"[^>]*>([\s\S]*?)<\/a>/i)?.[1])
    const count=part.match(/class="resultsdate"[^>]*>\s*\((\d+) of (\d+) available\)/i)
    if(!name||!count||+count[2]<1||+count[1]>+count[2])continue
    const pieces=part.split(/<tr class="piece">/i).slice(1)
    let shelf=null,callNumber=null
    for(const piece of pieces){
      const vals=[...piece.matchAll(/<td class="piece">([\s\S]*?)<\/td>/gi)].map(m=>plain(m[1]))
      if(!/^(?:in|available|on shelf|on-shelf)$/i.test(vals[1]||""))continue
      callNumber=plain(piece.match(/<td valign="top">([^<]+)<\/td>/)?.[1])||null
      shelf=vals[0]||null;break
    }
    rows.push({name,available:+count[1],total:+count[2],callNumber,shelf})
  }
  return rows
}
async function page(root,path,jar,signal){
  let url=new URL(path,root)
  for(let i=0;i<5;i++){
    if(!url.href.startsWith(root)||url.username||url.password)throw Error("Unexpected catalog redirect")
    const headers={"User-Agent":"CatFindLibrary/1.0 (+https://www.reidhslaughter.com/apps/cat-find)",Accept:"text/html"}
    if(jar.size)headers.Cookie=[...jar.values()].join("; ")
    const response=await fetch(url.href,{headers,signal,redirect:"manual",cache:"no-store"})
    for(const cookie of response.headers.getSetCookie?.()||[]){
      const pair=cookie.split(";",1)[0]
      if(pair.includes("="))jar.set(pair.split("=",1)[0],pair)
    }
    if([301,302,303,307,308].includes(response.status)&&response.headers.has("location")){
      url=new URL(response.headers.get("location"),url);await response.body?.cancel();continue
    }
    if(!response.ok||!response.headers.get("content-type")?.includes("text/html"))throw Error("Catalog unavailable")
    let html="",bytes=0
    const decoder=new TextDecoder()
    for await (const block of response.body) {
      if((bytes+=block.byteLength)>1800000)throw Error("Unexpected catalog response")
      html+=decoder.decode(block,{stream:true})
    }
    return html+decoder.decode()
  }
  throw Error("Catalog did not respond")
}
export async function checkSystem(system,q,author=""){
  const root=systems[system],signal=AbortSignal.timeout(18500),jar=new Map()
  const read=p=>page(root,p,jar,signal)
  const result={system,state:"unavailable",items:[]}
  try{
    const landing=await read(catalogUrl(system,q))
    if(/No titles found \(0 hits\)/i.test(landing))return {...result,state:"no-match"}
    if(!landing.includes("ajaxLoadResultsPage(1"))return result
    const html=await read("search/components/ajaxResults.aspx?page=1")
    if(!html.includes("c-title-detail__title-display"))return result
    let books=parseBooks(html,q,author)
    // Common titles can rank below media and spin-offs. PowerPAC supports
    // 50 results per page. Preserve the position within this same session.
    if(!books.length&&!isbn13(q)&&html.split("c-title-detail__title-display").length>10){
      const more=await read("search/components/ajaxResults.aspx?page=1&hpp=50")
      if(!more.includes("c-title-detail__title-display"))return result
      books=parseBooks(more,q,author)
    }
    if(!books.length)return {...result,state:"no-match"}
    for(const book of books.slice(0,4)){
      const availability=await read("search/components/ajaxavailability.aspx?fp=1&level=local&morelink=0&pos="+book.pos+"&bibid="+book.id+"&displayAeonOnly=0")
      const counts=parseCounts(availability)
      if(!counts.length)continue
      const checkedAt=new Date().toISOString()
      for(const row of counts){
        const branch=branches.find(b=>b.system===system&&b.name===row.name)
        if(branch)result.items.push({...row,branchId:branch.id,checkedAt,title:book.title,author:book.author,isbn:book.isbn,year:book.year,record:root+"view.aspx?cn="+book.id})
      }
    }
    if(result.items.length)result.state="checked"
    return result
  }catch{return result.items.length?{...result,state:"partial"}:result}
}
