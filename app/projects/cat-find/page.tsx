import type { Metadata } from "next"
import ProjectLayout from "../../../components/project-layout"
import ProjectFilm from "../../../components/project-film"
import styles from "./cat-find.module.css"

const title = "Cat Find | Searching live library catalogs around Cedar Rapids"
const description = "I built an AI library assistant and tested it with a real request. Cat Find located 10 available print copies of Project Hail Mary within 50 miles of Cedar Rapids."
export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "https://www.reidhslaughter.com/projects/cat-find" },
  openGraph: { title, description, url: "https://www.reidhslaughter.com/projects/cat-find", images: ["https://www.reidhslaughter.com/videos/spine-landscape.webp"] },
  twitter: { card: "summary_large_image", title, description, images: ["https://www.reidhslaughter.com/videos/spine-landscape.webp"] },
}

// Snapshot from the filmed find_nearby_libraries call. The embedded app runs a fresh search.
const results = [
  { name: "Downtown Library", miles: "0.00", available: 2, total: 9, year: "2022", record: "https://mln.polarislibrary.com/polaris/view.aspx?cn=210695" },
  { name: "Busse Branch", miles: "3.15", available: 4, total: 8, year: "2022", record: "https://mln.polarislibrary.com/polaris/view.aspx?cn=210695" },
  { name: "Hiawatha Public Library", miles: "4.16", available: 1, total: 1, year: "2022", record: "https://mln.polarislibrary.com/polaris/view.aspx?cn=210695" },
  { name: "North Liberty Community Library", miles: "15.98", available: 3, total: 4, year: "2021", record: "https://northliberty.polarislibrary.com/view.aspx?cn=145309" },
  { name: "Marion Public Library", miles: "5.06", available: 0, total: 6, year: "2022", record: "https://mln.polarislibrary.com/polaris/view.aspx?cn=210695" },
  { name: "Coralville Public Library", miles: "21.16", available: 0, total: 5, year: "2021", record: "https://catalog.coralvillepubliclibrary.org/polaris/view.aspx?cn=312391" },
]

const sections = [
  { id: "cat-find", title: "Cat Find" },
  { id: "question", title: "The search" },
  { id: "evidence", title: "Branch results" },
  { id: "demo", title: "Try the search" },
  { id: "decisions", title: "Design decisions" },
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
          <h1>Finding a book within 50 miles of Cedar Rapids</h1>
          <p className={styles.lede}>Marion owned six copies of <em>Project Hail Mary</em>. All six were unavailable. I built an AI assistant that checked three live catalogs and found 10 available copies at four other branches.</p>
          <div className={styles.links}>
            <a href="/apps/cat-find">Open Cat Find <span aria-hidden="true">↗</span></a>
            <a href="#mcp">Connect your assistant</a>
          </div>
          <ProjectFilm film="spine" />
          <p className={styles.role}>I designed the search experience and mascot, trained the language models, built the web app and MCP server, and made the film.</p>
        </header>
        <section id="question">
          <h2 tabIndex={-1}>One question, three catalogs</h2>
          <blockquote>“Who has Project Hail Mary within 50 miles of Cedar Rapids?”</blockquote>
          <p>I typed that question into Cat Find on a phone-sized screen. The AI recognized a request for a book and picked out Andy Weir’s title. The app used the city and radius to search from the Downtown Library in Cedar Rapids.</p>
          <p>I connected the Metro Library Network, North Liberty and Coralville catalogs so readers could check six branches in one search. The catalogs supply the copy counts. If I can’t verify a library’s stock, I label it unknown. Reporting zero would rule out a branch that might have the book.</p>
        </section>
        <section id="evidence">
          <h2 tabIndex={-1}>Four places to find a copy</h2>
          <p>I put branches with available copies first, ordered by distance. That put North Liberty ahead of Marion, even though Marion was almost 11 miles closer.</p>
          <figure className={styles.compare}>
            <figcaption>
              <strong>Project Hail Mary · Andy Weir</strong>
              <span>Catalogs checked <time dateTime="2026-12-31T10:43:13-06:00">Dec 31, 2026 at 10:43 AM CST</time></span>
              <span>Straight-line distance from Downtown Library, Cedar Rapids</span>
            </figcaption>
            <ul>
              {results.map(({ name, miles, available, total, year, record }) => (
                <li key={name}>
                  <div>
                    <a href={record}>{name}<span aria-hidden="true"> ↗</span></a>
                    <small>{miles} mi · {year} print edition</small>
                  </div>
                  <div className={available ? styles.match : undefined}>
                    <strong>{available} of {total} available</strong>
                    <span aria-hidden="true" className={styles.copies}>
                      {Array.from({ length: total }, (_, i) => <i key={i} className={i < available ? styles.filled : undefined} />)}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          </figure>
          <h3>What if I need a particular edition?</h3>
          <p>North Liberty’s three available copies were the 2021 edition. If a syllabus called for the 2022 edition, that would leave seven copies at three branches. I kept the ISBN on each result so a student could check before leaving.</p>
          <h3>“Which is closest?”</h3>
          <p>Cat Find remembered the search and returned Downtown Library, the starting point, with two copies on the shelf. I saved a visit note with the 2022 edition and call number <strong>SCI FI WEIR</strong>. I could show it to a librarian without digging through the chat.</p>
        </section>
        <section id="demo">
          <h2 tabIndex={-1}>Run the same search now</h2>
          <div className={styles.tryIt}>
            <iframe title="Interactive Cat Find library search" src="/apps/cat-find" loading="lazy" width="390" height="700" />
            <div>
              <h3>Check today’s counts</h3>
              <p>Choose <strong>Live search</strong> to repeat the 50-mile Cedar Rapids search from the film. Copies move in and out of circulation, so the numbers can change.</p>
              <p>Ask <strong>“Which is closest?”</strong> to get a branch, its catalog link and a call number. Select <strong>Save visit note</strong> to keep the details on this device.</p>
              <h3>Try a different book</h3>
              <p>Enter a title or ISBN. Live availability covers the six connected Iowa branches. For other locations, Cat Find can help locate libraries to contact.</p>
              <a href="/apps/cat-find">Open Cat Find full screen ↗</a>
            </div>
          </div>
        </section>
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
              <div className={styles.sample}><span>Selected edition</span><strong>Project Hail Mary</strong><small>2022 · Print · ISBN 9780593135228</small></div>
            </div>
            <div className={styles.decision}>
              <h4>Say what each number counts</h4>
              <p>I rewrote the earlier app’s descriptions of library holdings because readers could mistake five copies for five editions. In Cat Find, I show available copies alongside the total a branch owns. The reader can tell how many places they can go and which edition each one has.</p>
              <div className={styles.sample}><span>Downtown Library</span><strong>2 of 9 available</strong><small>2022 print edition · SCI FI WEIR</small></div>
            </div>
            <div className={styles.decision}>
              <h4>Let readers change one constraint</h4>
              <p>I adapted a desktop query builder for mobile, using the team’s design system to lay out advanced search controls. In Cat Find, I let readers narrow a title search by ISBN. For a class assignment, picking the right edition can matter more than saving a mile.</p>
              <div className={styles.sample}><span>Filter by the 2022 ISBN</span><strong>7 available copies</strong><small>Downtown, Busse and Hiawatha</small></div>
            </div>
          </div>
          <h3>What I’d change about my process</h3>
          <p>I waited too long to bring separate design reviews together on the earlier project. A decision on a later screen could send me back to redraw an earlier one. In Cat Find, I use one book search to walk through the whole trip, right down to what someone can show a librarian.</p>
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
            <dd>Takes a title or ISBN, a starting point and a radius up to 50 miles. It checks the connected catalogs and groups available copies by branch and edition.</dd>
          </dl>
          <p>I trained two small neural networks to recognize requests and pick out titles and authors in English. They run in the browser alongside rules for ISBNs, locations and distances. The server gets counts directly from library catalogs. I display the time of each check alongside the result so readers know when to refresh.</p>
          <div className={styles.endpoint}>
            <strong>Connect Cat Find</strong>
            <p>In a compatible MCP client, add a remote server using Streamable HTTP with no authentication. Paste this address into the server URL field.</p>
            <code>https://www.reidhslaughter.com/api/cat-find/mcp</code>
          </div>
          <p>To repeat the filmed search, call <code>find_nearby_libraries</code> with <code>query</code> set to <em>Project Hail Mary</em>, <code>place</code> set to <code>cedar</code> and <code>radius_miles</code> set to <code>50</code>. Other lookups use <a href="https://openlibrary.org/dev/docs/api/search">Open Library</a> for books, <a href="https://www.zippopotam.us/">Zippopotam.us</a> for ZIP centers and <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a> for locations. A ZIP search measures from its center, so the distance from your door may differ.</p>
        </section>
        <section id="next">
          <h2 tabIndex={-1}>What I’d test next</h2>
          <p>A visit note saves the details. Only a library can place a hold or confirm borrowing privileges. I’d ask students to use Cat Find to locate a required edition and talk me through what they expect to happen at the desk.</p>
          <p>Then I’d change the situation. The closest branch has just lent its last copy. Can the reader refresh the search, spot the other edition and find another branch with the right one?</p>
          <p>The result I’d track is how often someone reaches the right desk with the right edition and an accurate expectation of what they can borrow.</p>
        </section>
      </article>
    </ProjectLayout>
  )
}
