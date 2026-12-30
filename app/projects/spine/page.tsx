import { permanentRedirect } from "next/navigation"

export default function LegacyProject() {
  permanentRedirect("/projects/cat-find")
}
