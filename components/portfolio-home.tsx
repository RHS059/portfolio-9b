"use client"

import { useEffect, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import ProjectFilm from "./project-film"
import PortfolioShell from "./portfolio-shell"
import styles from "./portfolio-home.module.css"

const CFG = { shot: 2600, lead: 420, drift: true }
const ROUTE_FADE_MS = 220

type Project = {
  film?: "fleet" | "spine"
  demo?: string
  slug: string
  title: string
  date: string
  role: string
  business: string
  outcome: string
  tools: string[]
  href?: string
  hero: string | null
  rest: { src: string; alt: string }[]
}

const projects: Project[] = [
  {
    slug: "fleet-fuel",
    film: "fleet",
    demo: "/apps/fleet-management",
    title: "Collective Data",
    date: "2021",
    role: "Product Designer",
    business: "Fuel integrations · Enterprise software",
    outcome: "To cut repeat support tickets, I redesigned fuel imports so customers could fix errors without waiting for engineers. Resolution time fell from weeks to hours.",
    tools: ["Claude Code", "ChatGPT Codex"],
    href: "/projects/fleet-fuel-integration",
    hero: "/fleet-management-overview.webp",
    rest: [
      { src: "/fleet-management-fuel-logs.webp", alt: "Collective Data demo fuel log with flagged transactions explained in line" },
      { src: "/fleet-management-vehicles.webp", alt: "Collective Fleet vehicle management interface showing fleet asset records" },
      { src: "/fleet-management-live-map.webp", alt: "Collective Fleet live map interface showing fleet vehicles and asset locations" },
    ],
  },
  {
    slug: "cat-find",
    film: "spine",
    title: "Cat Find",
    date: "2026",
    role: "Product Designer & Design Engineer",
    business: "Independent project · Library search",
    outcome: "I built an MCP server that helps students and researchers find a specific edition and check libraries within five miles.",
    tools: ["Google Flow", "ChatGPT Codex"],
    href: "/projects/cat-find",
    demo: "/apps/cat-find",
    hero: "/videos/spine-landscape.webp",
    rest: [],
  },
  {
    slug: "enfusion-field-kit",
    title: "Enfusion Field Kit",
    date: "Jan 2026",
    role: "Product Designer & Design Engineer",
    business: "Independent project: Game-development tools",
    outcome: "Cut a 14-set texture workflow from ~45 minutes to ~90 seconds, in one browser tool.",
    tools: ["Claude Code", "ChatGPT Codex"],
    href: "/projects/enfusion-field-kit",
    hero: "/enfusion-field-kit.webp",
    rest: [
      { src: "/enfusion-field-kit-textures.webp", alt: "Enfusion Field Kit step for assigning five texture images to each part of a model" },
      { src: "/enfusion-field-kit-pack.webp", alt: "Enfusion Field Kit texture pack step showing the five source maps for a material" },
      { src: "/enfusion-field-kit-resize.webp", alt: "Enfusion Field Kit resize step with a target size per texture file" },
    ],
  },

]

function DotcordLaunchCard() {
  // Use the same breakpoint as the portfolio shell. Only mount the selected
  // source so mobile visitors do not download the landscape film too.
  const [portrait, setPortrait] = useState<boolean | null>(null)

  useEffect(() => {
    const query = window.matchMedia("(max-width: 900px)")
    const update = () => setPortrait(query.matches)
    update()
    query.addEventListener("change", update)
    return () => query.removeEventListener("change", update)
  }, [])

  const stem = portrait ? "dotcord-vertical" : "dotcord-landscape"
  return (
    <article id="dotcord" className={styles.card} data-slug="dotcord-launch">
      <div className={styles["launch-media"]}>
        {portrait !== null && (
          <video
            key={stem}
            className={styles["launch-video"]}
            src={`/videos/${stem}.mp4`}
            poster={`/videos/${stem}.webp`}
            controls
            playsInline
            preload="metadata"
            aria-label="Dotcord launch film by Reid Slaughter"
          >
            Your browser does not support video playback.
          </video>
        )}
      </div>
      <div className={styles.info}>
        <div>
          <h2 className={styles.t}>Dotcord</h2>
          <p className={styles.sub}>Independent project: AI agent tooling<br />Product Designer & Design Engineer · 2026</p>
          <ul className={styles.chips} aria-label="AI tools used">
            {["Claude Code", "ChatGPT Codex", "Grokbot"].map((tool) => <li className={styles.chip} key={tool}>{tool}</li>)}
          </ul>
        </div>
        <p className={styles.outcome}>Designed and built Dotcord, and created its launch film and motion graphics.</p>
      </div>
    </article>
  )
}

function FilmCard({ p }: { p: Project }) {
  if (!p.film || !p.demo || !p.href) return null
  return (
    <article id={p.film === "spine" ? p.slug : p.film} className={styles.card} data-slug={p.slug}>
      <ProjectFilm film={p.film} />
      <div className={styles.info}>
        <div>
          <h2 className={styles.t}><a href={p.href}>{p.title}</a></h2>
          <p className={styles.sub}>{p.business}<br />{p.role} · {p.date}</p>
          <ul className={styles.chips} aria-label={p.film === "fleet" ? "AI tools used for the 2026 demo" : "AI tools used"}>
            {p.film === "fleet" && <li className={styles.chip}>2026 demo</li>}
            {p.tools.map((tool) => <li className={styles.chip} key={tool}>{tool}</li>)}
          </ul>
        </div>
        <div>
          <p className={styles.outcome}>{p.outcome}</p>
          <div className={styles.filmLinks}>
            <a href={p.href} aria-label={"Read case study for " + p.title}>Read case study</a>
            <a href={p.demo} aria-label={"Open demo for " + p.title}>Open demo <span aria-hidden="true">↗</span></a>
          </div>
        </div>
      </div>
    </article>
  )
}

function Card({ p, onNavigate }: { p: Project; onNavigate: (href: string) => void }) {
  const mediaRef = useRef<HTMLDivElement>(null)
  const leadRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const tickRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const [idx, setIdx] = useState(0)
  const [active, setActive] = useState(false)
  const shots = [{ src: p.hero as string, alt: `${p.title} project overview` }, ...p.rest]
  const count = shots.length

  const clear = () => {
    if (leadRef.current) clearTimeout(leadRef.current)
    if (tickRef.current) clearInterval(tickRef.current)
    leadRef.current = null
    tickRef.current = null
  }

  const start = () => {
    if (count < 2) return
    clear()
    setActive(true)
    leadRef.current = setTimeout(() => {
      setIdx(1)
      tickRef.current = setInterval(() => setIdx((i) => (i + 1) % count), CFG.shot)
    }, CFG.lead)
  }

  const stop = () => {
    clear()
    setActive(false)
    setIdx(0)
  }

  // Touch devices have no hover, so play the slideshow while the card is in view.
  useEffect(() => {
    const media = mediaRef.current
    if (!media || count < 2 || !window.matchMedia("(hover: none)").matches) return clear
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return clear
    const observer = new IntersectionObserver(([entry]) => (entry.isIntersecting ? start() : stop()), { threshold: 0.7 })
    observer.observe(media)
    return () => {
      observer.disconnect()
      clear()
    }
  }, [count])

  const hover = (fn: () => void) => () => {
    if (window.matchMedia("(hover: hover)").matches) fn()
  }

  const article = (
    <article className={styles.card} data-slug={p.slug} onMouseEnter={hover(start)} onMouseLeave={hover(stop)}>
      <div className={styles.media} ref={mediaRef}>
        <div className={`${styles.drift} ${active && CFG.drift ? styles["drift-on"] : ""}`}>
          {shots.map((s, i) => (
            <div className={`${styles.layer} ${i === idx ? styles["layer-on"] : ""}`} key={i}>
              <img className={styles.shot} src={s.src || "/placeholder.svg"} alt={s.alt} loading={i === 0 ? "eager" : "lazy"} decoding="async" />
            </div>
          ))}
        </div>
        {count > 1 && <span className={`${styles.count} ${active ? styles["count-on"] : ""}`} aria-hidden="true">{idx + 1} / {count}</span>}
      </div>
      <div className={styles.info}>
        <div>
          <h2 className={styles.t}>{p.title}{p.href && <span className={styles.arrow} aria-hidden="true">→</span>}</h2>
          <p className={styles.sub}>{p.business}<br />{p.role} · {p.date}</p>
          <ul className={styles.chips} aria-label="AI tools used">
            {p.tools.map((tool) => <li className={styles.chip} key={tool}>{tool}</li>)}
          </ul>
        </div>
        <p className={styles.outcome}>{p.outcome}</p>
      </div>
    </article>
  )

  if (!p.href) return article

  return (
    <a
      className={styles["card-link"]}
      href={p.href}
      onClick={(event) => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return
        event.preventDefault()
        onNavigate(p.href as string)
      }}
    >
      {article}
    </a>
  )
}

export default function PortfolioHome() {
  const router = useRouter()
  const [leaving, setLeaving] = useState(false)
  const visible = projects.filter((p) => !!p.hero)

  useEffect(() => {
    visible.forEach((project) => {
      if (project.href) router.prefetch(project.href)
    })
  }, [router, visible])

  const navigate = (href: string) => {
    if (leaving) return
    setLeaving(true)
    window.setTimeout(() => router.push(href), ROUTE_FADE_MS)
  }

  return (
    <PortfolioShell leaving={leaving}>
      <DotcordLaunchCard />
      {visible.map((p) => p.film
        ? <FilmCard key={p.slug} p={p} />
        : <Card key={p.slug} p={p} onNavigate={navigate} />
      )}
    </PortfolioShell>
  )
}
