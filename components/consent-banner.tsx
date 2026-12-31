"use client"

import { useEffect, useState, useRef } from "react"
import Link from "next/link"
import Script from "next/script"
import { Analytics } from "@vercel/analytics/next"
import {
  clearTrackingCookies,
  getConsent,
  hasGlobalPrivacyControl,
  onConsentChange,
  onCookieSettingsOpen,
  setConsent,
  type Consent,
} from "@/lib/consent"

// Renders the cookie banner, and loads Clarity and Vercel Analytics only after
// the visitor clicks Accept. Nothing here runs during server rendering.
export default function ConsentBanner() {
  const [consent, setState] = useState<Consent | null>(null)
  const [ready, setReady] = useState(false)
  const [open, setOpen] = useState(false)
  const [gpc, setGpc] = useState(false)

  const banner = useRef<HTMLDivElement>(null)
  const returnTo = useRef<HTMLElement | null>(null)
  const [dismissed, setDismissed] = useState(false)
  const show = ready && ((consent === null && !dismissed) || open)

  useEffect(() => {
    const panel = banner.current
    if (!show || !panel) return
    const measure = () => document.documentElement.style.setProperty("--consent-space", (getComputedStyle(panel).position==="fixed" ? panel.offsetHeight : 0)+"px")
    const observer = new ResizeObserver(measure)
    observer.observe(panel)
    window.addEventListener("resize",measure)
    measure()
    const uncover = (event: FocusEvent) => {
      const item = event.target
      if (getComputedStyle(panel).position==="fixed" && item instanceof HTMLElement && !panel.contains(item) && item.getBoundingClientRect().bottom > panel.getBoundingClientRect().top)
        item.scrollIntoView({block:item.tagName==="VIDEO" ? "end" : "center",behavior:"instant"})
    }
    document.addEventListener("focusin", uncover)
    if (open) panel.querySelector("button")?.focus()
    return () => {
      document.removeEventListener("focusin", uncover)
      document.documentElement.style.removeProperty("--consent-space")
      observer.disconnect()
      window.removeEventListener("resize",measure)
    }
  }, [show, open])

  function dismiss() {
    setDismissed(true)
    setOpen(false)
    returnTo.current?.focus()
    returnTo.current = null
  }
  useEffect(() => {
    setState(getConsent())
    setGpc(hasGlobalPrivacyControl())
    setReady(true)
    const offChange = onConsentChange(setState)
    const offOpen = onCookieSettingsOpen(() => {
      const active = document.activeElement as HTMLElement
      returnTo.current = active?.closest("#mobile-menu") ? document.querySelector<HTMLButtonElement>('[aria-controls="mobile-menu"]') : active
      setOpen(true)
    })
    return () => {
      offChange()
      offOpen()
    }
  }, [])

  const choose = (value: Consent) => {
    const withdrawing = consent === "accepted" && value === "declined"
    setConsent(value)
    dismiss()
    // Loaded scripts cannot be unloaded, so clear their cookies and reload
    // into a page where they never start.
    if (withdrawing) {
      clearTrackingCookies()
      location.reload()
    }
  }

  if (!ready) return null

  return (
    <>
      {consent === "accepted" && (
        <>
          <Script id="microsoft-clarity" strategy="afterInteractive">
            {`
              (function(c,l,a,r,i,t,y){
                  c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
                  t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
                  y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
              })(window, document, "clarity", "script", "kg4cvt3xg0");
            `}
          </Script>
          <Analytics />
        </>
      )}
      {show && (
        <div
          ref={banner}
          data-consent={open ? "settings" : "notice"}
          onKeyDown={event => { if (event.key === "Escape") dismiss() }}
          style={{maxHeight:"42dvh",overflowY:"auto"}}
          role="dialog"
          aria-label="Cookie consent"
          className="fixed inset-x-0 bottom-0 z-[100] flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 border-t border-white/10 bg-[#181425] px-4 py-2 text-white"
        >
          <p className="text-xs leading-snug text-gray-300">
            Analytics (Microsoft Clarity, Vercel Analytics) and embedded X posts set cookies. Nothing loads unless you
            accept.{" "}
            {gpc ? (
              <>Your browser&apos;s Global Privacy Control signal is on, so tracking stays off. </>
            ) : (
              consent && <>You currently {consent === "accepted" ? "accept" : "decline"}. </>
            )}
            <Link href="/privacy" className="underline underline-offset-2 hover:text-white">
              Privacy policy
            </Link>
          </p>
          <div className="flex shrink-0 gap-1.5">
            <button
              type="button"
              onClick={() => choose("declined")}
              className="rounded-md px-2.5 py-1 text-xs font-semibold text-gray-300 hover:bg-white/10 hover:text-white"
            >
              {gpc ? "Close" : "Decline"}
            </button>
            {!gpc && <button
              type="button"
              onClick={() => choose("accepted")}
              className="rounded-md bg-[#685c84] px-2.5 py-1 text-xs font-semibold text-white hover:bg-[#3b2d56]"
            >
              Accept
            </button>}
          </div>
        </div>
      )}
    </>
  )
}
