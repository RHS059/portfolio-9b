// These are stable template numbers in the portfolio build. Leave native
// controls alone and only add keyboard behavior to actual clickable cards.
(() => {
  const names={101:"Notifications",105:"Help",109:"Profile",12:"Overview",20:"Live",26:"Assets",34:"Service",41:"Inspect",47:"People",53:"Hours",59:"Fuel logs",65:"Reports",75:"Settings"}
  const root=document.querySelector("#root")
  function adapt(){
    for(const [index,view] of root.querySelectorAll(".m-scroll,.pane-scroll").entries()){
      view.tabIndex=0
      view.setAttribute("role","region")
      view.setAttribute("aria-label",index ? "Fleet detail panel "+(index+1) : "Fleet details")
    }
    for (const el of root.querySelectorAll("[data-dc-tpl]:not([aria-label])")){
      const id=el.dataset.dcTpl
      const button=el.tagName==="BUTTON"
      if (!button && ["DIV","SPAN"].includes(el.tagName) && el.style.cursor==="pointer" && !el.hasAttribute("role") && !el.querySelector("button,a,input,select,textarea") && !el.closest("button,a,[role=button]")) {
        el.tabIndex=0
        el.setAttribute("role","button")
        el.setAttribute("data-key-action","")
      }
      if ((button || el.hasAttribute("data-key-action")) && Object.hasOwn(names,id)) el.setAttribute("aria-label",names[id])
      if (button && id==="194") {
        const row=el.closest('[data-dc-tpl="180"]')
        if (row) el.setAttribute("aria-label",el.innerText+" "+row.querySelector('[data-dc-tpl="184"]')?.textContent)
      }
      if (el.matches("input[placeholder]") && !el.labels?.length && el.placeholder) el.setAttribute("aria-label",el.placeholder)
    }
  }
  let raf
  new MutationObserver(()=>{if(!raf)raf=requestAnimationFrame(()=>{raf=null;adapt()})}).observe(root,{childList:true,subtree:true})
  root.addEventListener("keydown",e=>{
    if(!e.target.matches("[data-key-action]") || (e.key!=="Enter" && e.key!==" "))return
    e.preventDefault()
    if(!e.repeat)e.target.click()
  })
  adapt()
})()
