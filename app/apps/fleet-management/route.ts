// Keep the portfolio build's hashed asset URLs in sync with Fleet's releases.
const source = "https://rhs059.github.io/fleet_manager/portfolio/index.html"
export const dynamic = "force-dynamic"

export async function GET() {
  try {
    const upstream = await fetch(source,{ signal:AbortSignal.timeout(8000), redirect:"error",next:{revalidate:60} })
    if (!upstream.ok) throw Error("Fleet unavailable")
    const html = (await upstream.text()).replace("</head>",
      '<link rel="stylesheet" href="/apps/fleet-access.css"><script src="/apps/fleet-access.js" defer></script></head>')
      .replace('<div id="root"></div>','<main><h1 class="fleet-title">Fleet Console</h1><div id="root"></div></main>')
    return new Response(html,{headers:{"Content-Type":"text/html; charset=utf-8","Cache-Control":"public, s-maxage=60, stale-while-revalidate=600"}})
  } catch {
    return new Response('<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Fleet Console unavailable</title><main><h1>Fleet Console is temporarily unavailable</h1><a href="/apps/fleet-management">Try again</a> or <a href="/projects/fleet-fuel-integration">read the case study</a>.</main></html>',{status:503,headers:{"Content-Type":"text/html; charset=utf-8","Cache-Control":"no-store"}})
  }
}
