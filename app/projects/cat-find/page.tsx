import type { Metadata } from "next"
import ProjectLayout from "../../../components/project-layout"
import ProjectFilm from "../../../components/project-film"
import styles from "./cat-find.module.css"

const title = "Cat Find | Finding an available copy within 50 miles"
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
  { id: "decisions", title: "Design decisions" },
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
          <h1>Finding an available copy within 50 miles</h1>
          <p className={styles.lede}>A library can own nine copies and have none to lend. I built a search agent that checks what’s available before a student makes the trip.</p>
          <div className={styles.links}>
            <a href="/apps/cat-find">Open live demo <span aria-hidden="true">↗</span></a>
            <a href="#mcp">Connect your assistant</a>
          </div>
          <ProjectFilm film="spine" />
          <p className={styles.role}>For Cat Find, I designed the experience and character, built the mobile web app and MCP server, and made the film.</p>
        </header>
        <section id="decisions">
          <h2 tabIndex={-1}>Where the design came from</h2>
          <p>As a UX designer on an earlier library app, I helped define the first release for iOS and Android. I designed the search screens, from wireframes to high-fidelity mockups. Years later, I revisited three of those decisions in Cat Find, an independent prototype.</p>
          <h3>What I asked the team to try</h3>
          <p>We had a responsive site and a choice about where to spend our design time. I persuaded the product owner to put the site in front of people during interviews. That gave us a working search to watch before I spent time drawing new screens.</p>
          <p>One important distinction emerged when people looked at different versions of a book. A reader could move from a list of editions to a single record and still have to work out which view they were in. I designed a consistent header that changed with the task, from searching to comparing formats to viewing one edition.</p>
          <h3>Three decisions I carried into Cat Find</h3>
          <div className={styles.decisions}>
            <div className={styles.decision}>
              <h4>Keep the edition in view</h4>
              <p>Once a reader picks an edition, the year and format travel with the title into the results and the visit note. They can check the book at the desk without scrolling back through the conversation.</p>
              <div className={styles.sample}><span>Selected edition</span><strong>The Design of Everyday Things</strong><small>2013 · Print · ISBN 9780465050659</small></div>
            </div>
            <div className={styles.decision}>
              <h4>Say what each number counts</h4>
              <p>I rewrote the earlier app’s descriptions of library holdings because readers could mistake five copies for five editions. Cat Find separates the number of nearby libraries from the number with a catalog record for the chosen book.</p>
              <div className={styles.sample}><span>Within five miles</span><strong>3 libraries nearby</strong><small>1 archived listing · Availability unknown</small></div>
            </div>
            <div className={styles.decision}>
              <h4>Let readers change one constraint</h4>
              <p>I adapted a desktop query builder for mobile, using the team’s design system to lay out advanced search controls. In Cat Find, a student can change the radius with a three-word reply. The search keeps the same edition and starting point.</p>
              <div className={styles.sample}><span>Follow-up</span><strong>“Within one mile.”</strong><small>Same edition · Same starting point · New radius</small></div>
            </div>
          </div>
          <h3>What I’d change about my process</h3>
          <p>I waited too long to bring separate design reviews together on the earlier project. A decision on a later screen could send me back to redraw an earlier one. In Cat Find, I use one reading-list question to walk through the whole trip, right down to what someone can show a librarian.</p>
        </section>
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
              <p>Select <strong>Live search</strong> to check <em>Project Hail Mary</em> within 50 miles of downtown Cedar Rapids. Each match shows the edition, branch count and time checked.</p>
              <p>Ask “Which is closest?” and open the catalog record. For the archived Texas A&amp;M example in the film, choose <strong>Campus</strong> instead.</p>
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
              <p>I kept the navigation icon simple. In the conversation, the cat holds a book, scans the pages and looks up. The paws move with the book. I used vertex colors to keep the model to 392 KB. Tap the cat to spin it. Try three spins in a row.</p>
              <a href="/cat-find/model.html">Turn the model around ↗</a>
            </figcaption>
          </figure>
          <p>On devices without WebGL, a swipe steps through sixteen still views of the same model. The search works independently of the 3D viewer.</p>
        </section>
        <section id="mcp">
          <h2 tabIndex={-1}>One search, two ways in.</h2>
          <p>If a researcher already has a reading list open in an AI assistant, copying each title into a new app adds work. I built a read-only Model Context Protocol (MCP) server so a compatible assistant can use the same tools as the browser demo.</p>
          <dl className={styles.tools}>
            <dt>search_editions</dt>
            <dd>Looks up a citation, title or ISBN. The reader checks the proposed author, format and year before continuing.</dd>
            <dt>find_nearby_libraries</dt>
            <dd>Pairs that choice with a starting point the reader provides. It checks branches up to 50 miles away, measured in a straight line. Matching copies are grouped by branch and edition.</dd>
          </dl>
          <p>I trained two small neural networks to recognize requests and pick out titles and authors in English. They run in the browser alongside rules for ISBNs, locations and distances. The server gets counts directly from library catalogs. A model can guess a book title, but it can’t put a copy on the shelf.</p>
          <div className={styles.endpoint}>
            <strong>Connect Cat Find</strong>
            <p>In a compatible MCP client, add a remote server using Streamable HTTP with no authentication. Paste this address into the server URL field.</p>
            <code>https://www.reidhslaughter.com/api/cat-find/mcp</code>
          </div>
          <p>For the example, use <code>tamu</code> as the starting point. Other lookups use <a href="https://openlibrary.org/dev/docs/api/search">Open Library</a> for books, <a href="https://www.zippopotam.us/">Zippopotam.us</a> for ZIP centers and <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a> for locations. A ZIP search measures from its center, so the distance from your door may differ.</p>
        </section>
        <section id="next">
          <h2 tabIndex={-1}>What I’d test next</h2>
          <p>I connected the Metro Library Network, Coralville and North Liberty public catalogs. That covers six eastern Iowa branches. I label other libraries as unverified and keep the campus example separate. Availability can change between the search and the trip. Each library handles borrowing rules, holds and checkout.</p>
          <p>I’d start with a campus pilot. Give students a reading list with two editions of the same book, including a copy on reserve. Ask them which building they’d visit, what they’d bring and whether they expect to take the book home.</p>
          <p>The result I’d track is how often someone reaches the right desk with the right edition and an accurate expectation of what they can borrow.</p>
        </section>
      </article>
    </ProjectLayout>
  )
}
