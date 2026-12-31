import type { Metadata } from "next"
import StructuredData from "../../../components/structured-data"

const title = "Collective Data | Redesigning fuel integrations to reduce support tickets"
const description = "I redesigned fuel imports at Collective Data so customers could correct errors without a support ticket. Resolution time dropped from weeks to hours."
const poster = "https://www.reidhslaughter.com/videos/fleet-landscape.webp"

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/projects/fleet-fuel-integration" },
  openGraph: {
    title,
    description,
    url: "https://www.reidhslaughter.com/projects/fleet-fuel-integration",
    type: "website",
    images: [{ url: poster, alt: "Collective Data set out to reduce support tickets caused by fuel import errors." }],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: [poster],
  },
}

const structuredData = {
  "@context": "https://schema.org",
  "@type": "CreativeWork",
  name: title,
  url: "https://www.reidhslaughter.com/projects/fleet-fuel-integration",
  description,
  image: poster,
  keywords: ["UX Design","Enterprise UX","Collective Data","Fuel Integrations","Systems Design","API Integration"],
  creator: {
    "@type": "Person",
    "@id": "https://www.reidhslaughter.com/#reid-slaughter",
    name: "Reid Slaughter",
    url: "https://www.reidhslaughter.com/about",
  },
}

export default function Layout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <>
    <StructuredData data={structuredData} />
    {children}
  </>
}
