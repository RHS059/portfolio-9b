import Link from "next/link"
export const metadata = {title:"Page not found | Reid Slaughter"}
export default function NotFound() {
  return <main style={{maxWidth:"48rem",padding:"12vh 8vw",margin:"auto",color:"#221934",background:"white"}}>
    <h1 style={{fontSize:"2rem",fontWeight:700}}>Page not found</h1>
    <p>That link may be out of date.</p>
    <Link href="/" style={{display:"inline-block",paddingBlock:18,textDecoration:"underline"}}>Return to Reid Slaughter’s portfolio</Link>
  </main>
}
