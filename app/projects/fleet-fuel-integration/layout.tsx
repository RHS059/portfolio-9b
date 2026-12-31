import type { Metadata } from "next"
import StructuredData from "../../../components/structured-data"

export const metadata: Metadata = {
  title: "Collective Data | Redesigning fuel integrations | Reid Slaughter",
  description: "Collective Data wanted fewer support tickets. Reid Slaughter redesigned fuel imports so customers could correct errors in hours without waiting on engineers.",
  alternates: { canonical: "/projects/fleet-fuel-integration" },
  openGraph: {
    title: "Collective Data | Redesigning fuel integrations | Reid Slaughter",
    description: "Collective Data wanted fewer support tickets. Reid Slaughter redesigned fuel imports so customers could correct errors in hours without waiting on engineers.",
    url: "https://www.reidhslaughter.com/projects/fleet-fuel-integration",
    type: "website",
    images: [{ url: "/videos/fleet-landscape.webp", alt: "Collective Data set out to reduce support tickets caused by fuel import errors." }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Collective Data | Redesigning fuel integrations | Reid Slaughter",
    description: "Collective Data wanted fewer support tickets. Reid Slaughter redesigned fuel imports so customers could correct errors in hours without waiting on engineers.",
    images: ["/videos/fleet-landscape.webp"],
  },
}

const structuredData = {
  "@context": "https://schema.org",
  "@type": "CreativeWork",
  name: "Collective Data | Redesigning fuel integrations",
  url: "https://www.reidhslaughter.com/projects/fleet-fuel-integration",
  description: "Collective Data wanted fewer support tickets. Reid Slaughter redesigned fuel imports so customers could correct errors in hours without waiting on engineers.",
  image: "https://www.reidhslaughter.com/videos/fleet-landscape.webp",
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
