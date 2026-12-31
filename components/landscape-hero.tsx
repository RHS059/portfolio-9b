"use client"

import Image from "next/image"
import { useEffect, useRef, useSyncExternalStore, useState } from "react"
import type { LandscapeAnimation } from "@/lib/landscape-scene"
import styles from "@/app/writing/writing.module.css"

type Hero = { src: string; alt: string; position: string; parallax?: LandscapeAnimation }
const preference = "(prefers-reduced-motion: reduce)"
const readPreference = () => window.matchMedia(preference).matches
const serverPreference = () => true
function subscribe(onChange: () => void) {
  const query = window.matchMedia(preference)
  query.addEventListener("change", onChange)
  return () => query.removeEventListener("change", onChange)
}

export default function LandscapeHero({ image }: { image: Hero }) {
  const host = useRef<HTMLDivElement>(null)
  const reducedMotion = useSyncExternalStore(subscribe, readPreference, serverPreference)
  const animation = image.parallax
  const [paused,setPaused] = useState(false)

  useEffect(() => {
    const element = host.current
    if (!element || !animation) return
    if (reducedMotion || paused) {
      element.dataset.sceneReason = "reduced-motion"
      return
    }
    delete element.dataset.sceneReason
    const abort = new AbortController()
    let controller: ReturnType<typeof import("@/lib/landscape-scene").createLandscapeScene> | undefined
    let loading = false
    let visible = false
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      controller?.setVisible(visible)
      if (!visible || loading) return
      loading = true
      import("@/lib/landscape-scene").then(({ createLandscapeScene }) => {
        if (abort.signal.aborted) return
        controller = createLandscapeScene(element, animation, image.position, image.src)
        controller.setVisible(visible)
      }).catch((error) => {
        console.warn("Landscape module failed to start", error)
        element.dataset.scene = "fallback"
        element.dataset.sceneReason = "module-load-error"
      })
    })
    observer.observe(element)
    return () => {
      abort.abort()
      observer.disconnect()
      controller?.dispose()
      element.dataset.scene = "fallback"
    }
  }, [animation, image.position, image.src, reducedMotion, paused])

  return (
    <div ref={host} className={styles.hero} data-scene="fallback">
      <Image src={image.src} alt={image.alt} width={1920} height={1080} sizes="(max-width: 900px) 100vw, 75vw" loading="eager" className={styles.heroImage} style={{ objectPosition: image.position }} />
      {animation && !reducedMotion && <button type="button" onClick={()=>setPaused(!paused)} style={{position:"absolute",bottom:12,right:12,padding:"7px 12px",color:"white",background:"#251932",fontSize:14,borderRadius:18,zIndex:2}}>{paused ? "Play" : "Pause"} animation</button>}
    </div>
  )
}
