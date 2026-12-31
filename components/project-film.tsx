"use client"

import FilmAccess from "./film-access"

import { useEffect, useState } from "react"
import styles from "./project-film.module.css"

type ProjectFilmProps = { film: "fleet" | "spine" }

export default function ProjectFilm({ film }: ProjectFilmProps) {
  const [portrait, setPortrait] = useState<boolean | null>(null)

  useEffect(() => {
    const query = window.matchMedia("(max-width: 900px) and (orientation: portrait)")
    const update = () => setPortrait(query.matches)
    update()
    query.addEventListener("change", update)
    return () => query.removeEventListener("change", update)
  }, [])

  const stem = "/videos/" + film + (portrait ? "-vertical" : "-landscape")
  const title = film === "fleet" ? "Collective Data · Redesigning fuel integrations to reduce support tickets" : "Cat Find searches for available copies of Project Hail Mary within 50 miles of Cedar Rapids"
  return (
    <>
    <div className={styles.frame}>
      {portrait === null ? (
        <picture>
          <source media="(max-width: 900px) and (orientation: portrait)" srcSet={"/videos/" + film + "-vertical.webp"} />
          <img src={"/videos/" + film + "-landscape.webp"} alt={title} />
        </picture>
      ) : (
        <video
          key={stem}
          src={stem + ".mp4"}
          poster={stem + ".webp"}
          playsInline
          controls
          preload="none"
          aria-label={title + " · 30 seconds · music and on-screen text"}
        >
          <track kind="captions" src={"/videos/" + film + ".vtt"} srcLang="en" label="English" />
          <a href={stem + ".mp4"}>Watch {title}</a>
        </video>
      )}
    </div>
    <FilmAccess film={film} stem={stem} />
    </>
  )
}
