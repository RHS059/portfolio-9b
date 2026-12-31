"use client"

import { useEffect, useRef, useState } from "react"

const films = {
  dotcord: ["Dotcord", "Music plays. Claude asks Dot to model a drone in a GitHub pull request. Waiting 10 to 15 minutes for a reply, Claude turns into a skeleton. Dotcord relays mentions through Discord using MCP. Reply time falls to 30 seconds. Claude plans the build. Dot needs arm files but can’t sign in. With Reid’s approval, GrokBot signs in to get the CAD files. An explosion marks both agents hitting their usage limits. Dot, unlimited in this setup, puts on a cape and builds a six-wheeled drone with two robot arms. Reid follows along on his phone. The next agent can reuse fixes from the thread. The team designs, models and tests the drone in the time one reply used to take. The simulation passes. Dotcord. Let your agents tag each other in."],
  fleet: ["Collective Data", "Electronic music plays. Collective Data wanted fewer support tickets. Recurring fuel import errors pulled engineers away from product work. Reid redesigned fuel integrations. A caption identifies this demo as a vibe-coded replacement for the original screens. The log flags a 68.4-gallon purchase that exceeds the truck’s tank capacity. An email alerts the customer, who corrects the entry without a support ticket. Resolution time fell from weeks to hours, a reported 90% improvement. Product design by Reid Slaughter."],
  spine: ["Cat Find", "Instrumental music plays. A student needs the 2013 print edition of The Design of Everyday Things within five miles of campus. Cat Find checks ISBN 9780465050659 and searches nearby. Cushing Memorial is 0.35 miles away with no confirmed record. Evans Library and Annex is 0.38 miles away with an archived match, call number TS171.4 .N67 2013. Stock is unknown. Check the catalog before leaving. Designed and built by Reid Slaughter."],
}

// The films have no dialogue. Play the timed description in place of music
// and follow the native video controls, including seeking and playback rate.
export default function FilmAccess({film, stem}:{film:keyof typeof films;stem:string}) {
  const container = useRef<HTMLDivElement>(null)
  const [enabled, setEnabled] = useState(false)
  const [error, setError] = useState(false)
  const [name, text] = films[film]
  const url = "/videos/"+film+"-description.mp3"
  useEffect(() => {
    const video = container.current?.previousElementSibling?.querySelector("video")
    const audio = container.current?.querySelector("audio")
    if (!enabled || !video || !audio) return
    const wasMuted = video.muted
    video.muted = true
    let active = true
    const sync = () => {
      if (Math.abs(audio.currentTime-video.currentTime) > .18) audio.currentTime = video.currentTime
      audio.playbackRate = video.playbackRate
      audio.volume = video.volume
    }
    const stop = () => audio.pause()
    const play = () => {
      sync()
      audio.play().catch(e => {
        if (active && e.name !== "AbortError") { setError(true); setEnabled(false) }
      })
    }
    const onVolume = () => { if (!video.muted) setEnabled(false); else sync() }
    const events = { playing:play, waiting:stop, seeking:stop, pause:stop, ended:stop, timeupdate:sync, ratechange:sync, volumechange:onVolume }
    for (const [event, handler] of Object.entries(events)) video.addEventListener(event,handler)
    if (!video.paused) play()
    return () => {
      active = false
      for (const [event, handler] of Object.entries(events)) video.removeEventListener(event,handler)
      stop()
      if (video.muted) video.muted = wasMuted
    }
  },[enabled,stem])
  return <div ref={container} className="film-access">
    <audio src={url} preload="none" />
    <label><input type="checkbox" checked={enabled} onChange={event=>{setError(false);setEnabled(event.target.checked)}}/> Audio description<span className="sr-only"> for {name} in place of music</span></label>
    <details>
      <summary>Transcript<span className="sr-only"> for {name}</span></summary>
      <p>{text}</p>
      <a href={url}>Listen to the {name} description</a>
    </details>
    {error && <p role="alert">Open the transcript to listen to the description separately.</p>}
  </div>
}
