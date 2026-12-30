import type { Metadata } from "next"
import ProjectLayout from "../../../components/project-layout"
import ProjectFilm from "../../../components/project-film"
import styles from "./cat-find.module.css"

const title = "Cat Find | Finding the right edition within five miles"
const description = "An independent design engineering project by Reid Slaughter. A working MCP server and mobile web demo take a book citation from a reading list to a nearby library."
export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "https://www.reidhslaughter.com/projects/cat-find" },
  openGraph: { title, description, url: "https://www.reidhslaughter.com/projects/cat-find", images: ["https://www.reidhslaughter.com/videos/spine-landscape.webp"] },
  twitter: { card: "summary_large_image", title, description, images: ["https://www.reidhslaughter.com/videos/spine-landscape.webp"] },
}

const sections = [
  { id: "cat-find", title: "Cat Find" },
  { id: "question", title: "The reading list" },
  { id: "evidence", title: "Comparing libraries" },
  { id: "demo", title: "Live demo" },
  { id: "agent", title: "The cat" },
  { id: "mcp", title: "How it works" },
  { id: "next", title: "What I’d test next" },
]

export default function CatFindProject() {
  return (
    <ProjectLayout sections={sections}>
      <article className={styles.story}>
        <header id="cat-find">
          <div className={styles.kicker}><img width="40" height="32" src="/cat-find/Cat-Find.svg" alt="" /> Cat Find &nbsp; / &nbsp; Independent project &nbsp; / &nbsp; 2026</div>
          <h1>Finding the right edition within five miles</h1>
          <p className={styles.lede}>I built a way for students and researchers to take a citation from an AI conversation to a nearby library.</p>
          <div className={styles.links}>
            <a href="/apps/cat-find">Open live demo <span aria-hidden="true">↗</span></a>
            <a href="#mcp">Connect your assistant</a>
          </div>
          <ProjectFilm film="spine" />
          <p className={styles.role}>I designed the product and the character, built the mobile web app and MCP server, and made the film.</p>
        </header>
        <section id="question">
          <h2 tabIndex={-1}>A title leaves out the hard part.</h2>
          <p>Imagine your professor assigns a chapter from the revised edition of Don Norman’s <em>The Design of Everyday Things</em>. You have an hour between classes. Can you find the right copy before the next one?</p>
          <p>A map can tell you which building is closest. A book search can turn up half a dozen editions. I wanted the student to keep the edition they chose attached to the search, all the way to the library desk.</p>
          <blockquote>“I need the 2013 print edition. Which libraries are within five miles of the student center, and which ones have a record for it?”</blockquote>
        </section>
        <section id="evidence">
          <h2 tabIndex={-1}>The difference was 0.03 miles.</h2>
          <p>I tried that question from the Memorial Student Center at Texas A&amp;M. I used three campus libraries and a public catalog record to test how the interface should handle incomplete information.</p>
          <figure className={styles.compare}>
            <figcaption>From the Memorial Student Center · Straight-line distance</figcaption>
            <div><span><strong>Cushing Memorial Library</strong><small>No verified record in Cat Find</small></span><b>0.35 mi</b></div>
            <div className={styles.match}><span><strong>Evans Library &amp; Annex</strong><small>Archived print listing · Availability unknown</small></span><b>0.38 mi</b></div>
            <div><span><strong>West Campus Library</strong><small>No verified record in Cat Find</small></span><b>0.57 mi</b></div>
          </figure>
          <p>Cushing came first by distance. Evans had the <a href="https://catalog.library.tamu.edu/Record/in00003429012" target="_blank" rel="noopener noreferrer">catalog record</a> I could point to. I kept the list in distance order and highlighted the evidence separately. An empty result at Cushing could simply mean that Cat Find lacks the data.</p>
          <p>Even a matching call number can send someone on a wasted trip if the book is checked out. I put the catalog link next to the call number so the reader can check before leaving. They can also save a note to show the librarian.</p>
        </section>
        <section id="demo">
          <h2 tabIndex={-1}>Try it at phone width.</h2>
          <div className={styles.tryIt}>
            <iframe title="Interactive Cat Find library search" src="/apps/cat-find" loading="lazy" width="390" height="700" />
            <div>
              <h3>Follow the citation</h3>
              <p>Tap <strong>Example</strong> on the phone or <strong>Try a reading list</strong> on desktop to start at Texas A&amp;M. Check the year and ISBN, then select <strong>Find nearby libraries</strong>.</p>
              <p>Ask “Which is closest?” Then open the Evans result and save the visit note. It stays in this browser.</p>
              <h3>Change the search</h3>
              <p>Send a different title or a US ZIP code in the same conversation. The directory can still help you find a library when there’s no matching item record.</p>
              <a href="/apps/cat-find">Open full screen ↗</a>
            </div>
          </div>
        </section>
        <section id="agent">
          <h2 tabIndex={-1}>Giving the search a face</h2>
          <p>I wanted a student to be able to tell when Cat Find was looking something up and when it needed a decision. The cat reads during a search. When the results arrive, it moves beside the question about the edition or the note about what the catalog confirms.</p>
          <figure className={styles.model}>
            <img src="/cat-find/preview.webp" width="512" height="512" alt="Smooth blue cat holding an open book in two floating paws" loading="lazy" />
            <figcaption>
              <h3>One character at two sizes</h3>
              <p>I kept the navigation icon simple. In the conversation, the cat holds a book, scans the pages and looks up. I attached the paws to the book so they stay on the covers as it moves. The model uses color directly on its surfaces and weighs 392 KB.</p>
              <a href="/cat-find/model.html">Turn the model around ↗</a>
            </figcaption>
          </figure>
          <p>On devices without WebGL, a swipe steps through sixteen renders of the same model. The search works independently of the 3D viewer.</p>
        </section>
        <section id="mcp">
          <h2 tabIndex={-1}>One search, two ways in.</h2>
          <p>If a researcher already has a reading list open in an AI assistant, copying each title into a new app adds work. I built a read-only Model Context Protocol (MCP) server so a compatible assistant can use the same tools as the browser demo.</p>
          <dl className={styles.tools}>
            <dt>search_editions</dt>
            <dd>Looks up a citation, title or ISBN. The reader checks the proposed author, format and year before continuing.</dd>
            <dt>find_nearby_libraries</dt>
            <dd>Pairs that choice with a starting point the reader provides. It calculates distances up to five miles and returns any matching catalog evidence separately.</dd>
          </dl>
          <p>A connected AI assistant interprets the question. The browser demo uses rules to recognize titles, ISBNs, locations and follow-up questions. Both call the same server. That keeps the mobile experience light.</p>
          <div className={styles.endpoint}>
            <strong>Connect Cat Find</strong>
            <p>In a compatible MCP client, add a remote server using Streamable HTTP with no authentication. Paste this address into the server URL field.</p>
            <code>https://www.reidhslaughter.com/api/cat-find/mcp</code>
          </div>
          <p>For the example, use <code>tamu</code> as the starting point. Other lookups use <a href="https://openlibrary.org/dev/docs/api/search">Open Library</a> for books, <a href="https://www.zippopotam.us/">Zippopotam.us</a> for ZIP centers and <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a> for locations. A ZIP search measures from its center, so the distance from your door may differ.</p>
        </section>
        <section id="next">
          <h2 tabIndex={-1}>What I’d test next</h2>
          <p>The prototype has one archived campus match and no library partner. A wider rollout needs a reliable way to check each library’s inventory, access policies and loan rules. Holds and checkout stay with the library.</p>
          <p>I’d start with a campus pilot. Give students a reading list with two editions of the same book, including a copy on reserve. Ask them which building they’d visit, what they’d bring and whether they expect to take the book home.</p>
          <p>The result I’d track is how often someone reaches the right desk with the right edition and an accurate expectation of what they can borrow.</p>
        </section>
      </article>
    </ProjectLayout>
  )
}
