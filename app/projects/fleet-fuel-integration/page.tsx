import ProjectFilm from "../../../components/project-film"
import ProjectLayout from "../../../components/project-layout"
import ProjectSection from "../../../components/project-section"

const sectionContent = [
  {
    id: "the-problem-surface-level",
    nav: "Support burden",
    title: "Why fuel imports kept pulling engineers into support",
    content: [
      {
        type: "paragraph" as const,
        content:
          "Collective Fleet imported fuel purchases from third-party vendors. A vendor could send a purchase for a vehicle that didn’t exist in the customer’s fleet records. The import ran without telling anyone about the mismatch.",
      },
      {
        type: "paragraph" as const,
        content:
          "By the time a customer noticed a problem in a report, months of transactions could need cleanup. Support could take the call, but only engineers had the database access to repair the records. The next bad import could start that whole process again.",
      },
    ],
  },
  {
    id: "research-and-discovery",
    nav: "Research",
    title: "Where the team could intervene",
    content: [
      {
        type: "paragraph" as const,
        content:
          "I spoke with support agents and account managers about the cases they had to escalate. Then I interviewed our fuel vendors to learn which fields they collected and what we could check against a customer’s vehicle records.",
      },
      {
        type: "paragraph" as const,
        content:
          "The nightly import was the first point where we had both the vendor’s purchase record and the customer’s vehicle list. That meant we could flag a mismatch while the purchase was still fresh in the customer’s mind.",
      },
    ],
  },
  {
    id: "opportunity",
    nav: "Import redesign",
    title: "What I changed in the import",
    content: [
      {
        type: "cards" as const,
        content: [
          {
            header: "Hold the exception",
            text: "I designed checks that let valid purchases through and held questionable ones for review. The team could adjust the rules as new cases came in.",
          },
          {
            header: "Give customers a way to fix it",
            text: "An email alerted the customer right away. In the fuel log, they could see why a transaction was on hold, correct the record and approve it without opening a ticket.",
          },
        ],
      },
    ],
  },
  {
    id: "system-architecture",
    nav: "Data sources",
    title: "One vehicle, two sources",
    content: [
      {
        type: "paragraph" as const,
        content:
          "A customer might trust one vendor’s odometer readings and another vendor’s fuel purchases. A single vendor setting would force them to choose. I added an integration field so each record could identify its source and the data that source supplied.",
      },
      {
        type: "image-card" as const,
        content: {
          src: "/fuel-integration-hierarchy.png",
          alt: "System hierarchy diagram showing relationships between fuel log assets, integrations, and data objects",
          caption: "How a fuel log entry connects to its source integration, 2021",
        },
      },
      {
        type: "image-card" as const,
        content: {
          src: "/fuel-integration-event-flow.png",
          alt: "Event flow diagram showing the process from nightly integration runs through user approval",
          caption: "From the nightly import to customer approval, 2021",
        },
      },
    ],
  },
  {
    id: "planning-collaboration",
    nav: "Working with developers",
    title: "Working through the rules with developers",
    content: [
      {
        type: "paragraph" as const,
        content:
          "I mapped the import with two application developers. At the whiteboard we worked through which conditions should put a purchase on hold, what the customer would see and when the transaction could enter the fuel log.",
      },
      {
        type: "image-card" as const,
        content: {
          src: "/whiteboard-fuel-logic.jpg",
          alt: "Whiteboard showing fuel transaction logic with conditions for putting transactions on hold vs instant import",
          caption: "Deciding which transactions to import and which to hold for review",
        },
      },
      {
        type: "image-card" as const,
        content: {
          src: "/whiteboard-collective-smiles.jpg",
          alt: "Whiteboard showing comprehensive system planning with fuel card concepts, UI wireframes, and problem identification",
          caption: "Sketching what customers would need to see before approving a fuel purchase",
        },
      },
    ],
  },
  {
    id: "impact",
    nav: "Results",
    title: "From weeks to hours",
    content: [
      {
        type: "stat" as const,
        content: { value: "90%", label: "faster resolution of fuel data issues", from: "Weeks", to: "Hours" },
      },
      {
        type: "paragraph" as const,
        content:
          "Support agents could answer most fuel questions directly. Developers spent less time repairing records after vendor errors. I also ran a session for our client trainers so they could walk customers through reviewing a flagged purchase.",
      },
      {
        type: "paragraph" as const,
        content:
          "By July 2022, roughly 35% of customers used at least one fuel integration. About half of those customers used the advanced version.",
      },
    ],
  },
  {
    id: "prototype",
    nav: "2026 demo",
    title: "Try the 2026 demo",
    content: [
      {
        type: "paragraph" as const,
        content:
          "Open Fuel logs and look for truck 917-T04. The vendor reported a 68.4-gallon purchase, more than the tank can hold. The flag gives you a reason to check that purchase before it affects a cost report.",
      },
      {
        type: "image" as const,
        content: "/fleet-management-fuel-logs.webp",
        caption: "The fuel log explains why the 68.4-gallon purchase needs review.",
      },
      {
        type: "image" as const,
        content: "/fleet-management-fuel-cost.webp",
        caption: "The vehicle’s cost view groups flagged transactions beside the spending they affect.",
      },
      {
        type: "button" as const,
        content: { text: "Open the demo", url: "/apps/fleet-management" },
      },
    ],
  },
  {
    id: "retrospective",
    nav: "Next steps",
    title: "What I’d measure next",
    content: [
      {
        type: "paragraph" as const,
        content:
          "We knew how much faster people could resolve fuel issues. To measure progress against the company’s original goal, I’d also track tickets per thousand imports and the share that needed an engineer. I’d pair those numbers with time spent reviewing flags to check whether we’d shifted too much work onto customers.",
      },
    ],
  },
]

// Preserve links to sections combined in the revised case study.
const previousAnchors: Record<string, string | undefined> = {
  impact: "results",
  "system-architecture": "how-i-knew-what-to-do",
  "the-problem-surface-level": "the-problem-under-the-hood",
}

const sections = [
  { id: "overview", title: "Collective Data" },
  ...sectionContent.map(({ id, nav }) => ({ id, title: nav })),
]

export default function FleetFuelIntegrationProject() {
  return (
    <ProjectLayout sections={sections}>
      <article className="space-y-10 md:space-y-14">
        <header id="overview" className="space-y-5 pt-2">
          <p className="text-xs uppercase tracking-wider font-semibold text-gray-700">
            Collective Data · Product Designer · Summer 2021
          </p>
          <h1 className="text-3xl md:text-5xl font-semibold tracking-tight leading-tight text-[#181425]">
            Redesigning fuel integrations to reduce support tickets
          </h1>
          <p className="max-w-[58ch] text-lg md:text-xl leading-relaxed text-[#292536]">
            Collective Data wanted to reduce support tickets. Errors in fuel imports kept forcing engineers to put
            product work on hold. I redesigned how we checked incoming purchases so customers could correct
            errors themselves.
          </p>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm font-semibold">
            <a className="inline-flex items-center gap-2 rounded-md bg-[#152320] px-4 py-3 text-white" href="/apps/fleet-management">
              Open the 2026 demo <span aria-hidden="true">↗</span>
            </a>
            <a className="inline-flex items-center min-h-11 underline underline-offset-4" href="#impact">See the results</a>
          </div>
          <ProjectFilm film="fleet" />
          <dl className="grid grid-cols-1 gap-5 sm:grid-cols-2 text-sm leading-relaxed text-[#292536]">
            <div>
              <dt className="font-semibold">My role · 2019–2022</dt>
              <dd>I interviewed vendors and support staff, mapped the import rules and designed the review workflow.</dd>
            </div>
            <div>
              <dt className="font-semibold">Team</dt>
              <dd>I worked with two application developers, a support agent and a customer success manager.</dd>
            </div>
          </dl>
        </header>

        {sectionContent.map((section) => (
          <div key={section.id} id={previousAnchors[section.id]}>
            <ProjectSection
              id={section.id}
              title={section.title}
              content={section.content}
              imagesSideBySide={section.id === "system-architecture" || section.id === "planning-collaboration"}
            />
          </div>
        ))}
      </article>
    </ProjectLayout>
  )
}
