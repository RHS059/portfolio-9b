// Run against a built server with "node scripts/accessibility.mjs [origin]".
// Test-only prerequisites: playwright (with chromium installed) and axe-core.
// Set CHROMIUM_PATH to select a local Chromium executable. Set LIVE_CATALOG=1
// to exercise the external catalogs once. These checks do not certify WCAG.

import {createRequire} from "node:module"
import assert from "node:assert/strict"

const base = new URL(process.argv[2] || "http://localhost:3000")
const {chromium} = createRequire(import.meta.url)("playwright")
const axePath = createRequire(import.meta.url).resolve("axe-core/axe.min.js")
const routes = ["/","/about","/privacy","/resume","/writing/ai-agents-and-the-expertise-gap",
  "/writing/look-past-the-flight-booking-demo","/projects/cat-find","/projects/fleet-fuel-integration",
  "/projects/enfusion-field-kit","/projects/library-holding-app","/projects/teacher-parent-communication",
  "/web/overbrand_mockup","/apps/cat-find","/cat-find/model.html","/enfusion_field_kit_beta",
  "/enfusion-field-kit-beta/index.html?demo=1","/apps/fleet-management","/404-test"]
const tags=["wcag2a","wcag2aa","wcag21a","wcag21aa","wcag22aa","best-practice"]
const browser=await chromium.launch({executablePath: process.env.CHROMIUM_PATH || undefined})
let checks=0
let failures=0
async function test(route,width) {
  const p=await browser.newPage({viewport:{width,height:width===320?568:820},reducedMotion:"reduce"})
  // Exercise the same handler locally without adding test origins to production CORS.
  if(route==="/apps/cat-find" && ["localhost","127.0.0.1"].includes(base.hostname)){
    const {post}=await import("../lib/spine.mjs")
    await p.route("**/api/cat-find/mcp",async req=>{
      const response=await post(new Request(new URL(req.request().url()),{method:"POST",headers:{"Content-Type":"application/json"},body:req.request().postData()}))
      await req.fulfill({status:response.status,contentType:"application/json",body:await response.text()})
    })
  }
  const name=route+" "+width
  p.setDefaultTimeout(10000)
  async function scan(state=""){
    await p.evaluate(()=>document.fonts.ready)
    if(!await p.evaluate(()=>!!window.axe))await p.addScriptTag({path:axePath})
    const result=await p.evaluate(async tags=>{
      const r=await axe.run(document,{runOnly:{type:"tag",values:tags},iframes:false,resultTypes:["violations","incomplete"]})
      return {
        overflow:document.documentElement.scrollWidth>innerWidth+1,
        violations:r.violations.map(v=>[v.id,v.nodes.map(n=>n.target)]),
        review:r.incomplete.map(v=>v.id)
      }
    },tags)
    checks++
    if(result.overflow||result.violations.length)failures++
    console.log(JSON.stringify({name,state,...result}))
  }
  try {
    const response=await p.goto(new URL(route,base).href,{waitUntil:"domcontentloaded"})
    assert.equal(response.status(),route==="/404-test"?404:200)
    await p.waitForTimeout(1300)
    if(route==="/apps/fleet-management")await p.getByText("Assets",{exact:true}).first().waitFor()
    if(route.startsWith("/enfusion-"))await p.locator("button.tab").first().waitFor()
    await scan()
    if(width===320){
      const css=await p.addStyleTag({content:"*{line-height:1.5!important;letter-spacing:.12em!important;word-spacing:.16em!important}p{margin-bottom:2em!important}"})
      assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),"Overflow with increased text spacing")
      await css.evaluate(s=>s.remove())
    }
    if(route==="/"){
      await p.keyboard.press("Tab")
      await p.keyboard.press("Enter")
      assert.equal(await p.evaluate(()=>document.activeElement.id),"work")
      await p.locator("footer a[href='/privacy#cookies']").press("Enter")
      await p.locator('[role=dialog] button').first().waitFor()
      await p.keyboard.press("Escape")
      await p.locator(".film-access summary").first().press("Enter")
      await scan("transcript")
      if(width===320){
        await p.locator("[aria-controls=mobile-menu]").press("Enter")
        await scan("navigation")
        await p.keyboard.press("Tab")
        await p.keyboard.press("Escape")
        assert.equal(await p.evaluate(()=>document.activeElement.getAttribute("aria-controls")),"mobile-menu")
      }
    }
    if(route.startsWith("/writing/") && width===320){
      await p.locator('[aria-label="Published articles"] button').first().press("Enter")
      await scan("articles")
    }
    if(route.startsWith("/projects/")){
      const btn=p.locator('button[aria-label*="image"]').first()
      if(await btn.isVisible()){
        await btn.press("Enter")
        await p.locator("dialog[open]").waitFor()
        await scan("image")
        await p.keyboard.press("Escape")
        await p.waitForTimeout(150)
        assert.ok(await btn.evaluate(b=>document.activeElement===b))
      }
    }
    if(route.startsWith("/web/")){
      await p.locator("input[type=email]").fill("invalid")
      await p.locator("form button").press("Enter")
      await p.locator("[aria-invalid=true]").waitFor()
      await scan("error")
    }
    if(route==="/apps/cat-find"){
      assert.equal((await p.locator("#where").innerText()).trim(),"Cedar Rapids")
      assert.equal((await p.locator("#range").innerText()).trim(),"50 mi")
      for(const selector of ["#where","#range","#shelf","nav [data-do=more]","[data-do=connect]"]){
        const opener=p.locator(selector).first()
        await opener.press("Enter")
        await scan(selector)
        await p.keyboard.press("Escape")
        assert.ok(await opener.evaluate(e=>document.activeElement===e))
      }
      if(process.env.LIVE_CATALOG==="1" && width===320){
        await p.locator("[data-do=live]").first().click()
        await p.locator(".row").first().waitFor({timeout:30000})
        await scan("live")
        await p.locator("#brand").click()
      }
      await p.locator("[data-do=example]").click()
      const find=p.getByText("Find nearby libraries",{exact:true}).first()
      await find.waitFor()
      await scan("edition")
      await find.click()
      await p.locator(".row").first().waitFor({timeout:30000})
      await scan("libraries")
      await p.locator(".row").first().press("Enter")
      await scan("detail")
    }
    if(route.startsWith("/enfusion-")){
      const tabs=p.locator("button.tab")
      for(let i=1;i<await tabs.count();i++){
        await tabs.nth(i).click()
        await p.waitForTimeout(650)
        await scan("tool "+i)
        if(i===1){
          for(const name of ["Settings","Settings","Add set"]){
            await p.getByText(name,{exact:true}).first().click()
            if(name==="Add set"||await p.locator("select").first().isVisible())await scan(name)
          }
        }
      }
    }
    if(route==="/apps/fleet-management"){
      for(const label of (width===320?["More","Fuel logs","Assets","Service","Live"]:["Fuel logs","Assets","Service","Inspect","People","Hours","Reports","Settings","Live"])){
        await p.getByText(label,{exact:true}).first().click()
        await p.waitForTimeout(650)
        await scan(label)
      }
    }
  } catch(error){
    failures++
    console.error(name,error.message)
  } finally {await p.close()}
}
try {
  for(const route of routes)await Promise.all([1366,320].map(w=>test(route,w)))
} finally {
  await browser.close()
  console.log({checks,failures})
  if(failures)process.exitCode=1
}
