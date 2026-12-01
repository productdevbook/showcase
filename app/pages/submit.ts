import { useHead, useSeoMeta } from "@hamur/adapter-html"
import { DISCORD_URL, ICONS } from "../../lib/shell.ts"
import { commentBlock, eyebrow, sideFrame, TEMPLATE } from "../../lib/views.ts"
import { ISSUE_URL } from "../../shared/project.ts"

const DESCRIPTION =
  "The showcase is read from a pinned issue in the Hamur repository. Post your project there as a comment; once a maintainer checks it, the next build shows it here."

const HOW: Array<[string, string]> = [
  [
    "Checked entries",
    "A maintainer reacts 👍 once the project is live and uses Hamur. Only checked comments are shown.",
  ],
  ["Updating", "Edit your comment. The site picks up the change on its next build."],
  ["Removing", "Delete the comment. A project whose URL stops answering is taken off the site."],
  ["Screenshot", "A real screenshot, landscape, about 16:10. The first image in the comment becomes the card."],
  ["Discussion", "Questions and feedback go to Discord, so the issue stays a list of projects."],
]

export default function Submit(): string {
  useHead({ title: "Add your project" })
  useSeoMeta({
    description: DESCRIPTION,
    ogTitle: "Add your project to the Showcase",
    ogDescription: DESCRIPTION,
    twitterCard: "summary",
  })
  const body = `${eyebrow(["Showcase", "Add your project"])}
  <h1 class="ds-h1">One comment, one card.</h1>
  <p class="sc-p-lead sc-p-lead-full">${DESCRIPTION}</p>
  <div class="ds-row ds-actions">
    <a href="${ISSUE_URL}" class="ds-btn" data-variant="primary" rel="noreferrer">${ICONS.github}Comment on issue #9</a>
    <a href="${DISCORD_URL}" class="ds-btn" rel="noreferrer">Ask on Discord</a>
  </div>
  <h2 class="ds-h2">The comment</h2>
  <p class="ds-p">Copy this, fill it in, and drag a screenshot into the comment box. One comment per project.</p>
  ${commentBlock("markdown", TEMPLATE)}
  <h2 class="ds-h2">How it works</h2>
  <dl class="ds-defs">${HOW.map(([term, text]) => `<div><dt>${term}</dt><dd>${text}</dd></div>`).join("")}</dl>`
  return sideFrame("/submit", [], body, "narrow")
}
