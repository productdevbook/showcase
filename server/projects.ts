import type { SitemapEntry } from "@hamur/seo"
import { defineCachedFunction, defineHandler, type HamurEvent } from "hamur/server"
import { GITHUB_TOKEN } from "#hamur/env/private"
import type { Project, ProjectList } from "../shared/project.ts"
import { type Entry, type IssueComment, parseComment, withSlugs } from "./parse.ts"

const API = "https://api.github.com"
const REPO = "productdevbook/hamur"
const ISSUE = 9
const MAINTAINER = "productdevbook"
const PER_PAGE = 100
const MAX_PAGES = 10
const TIMEOUT = 10_000

async function github<T>(path: string): Promise<T> {
  const headers: Record<string, string> = {
    accept: "application/vnd.github+json",
    "user-agent": "hamur-showcase",
    "x-github-api-version": "2022-11-28",
  }
  if (GITHUB_TOKEN) headers.authorization = `Bearer ${GITHUB_TOKEN}`
  const response = await fetch(`${API}${path}`, { headers, signal: AbortSignal.timeout(TIMEOUT) })
  if (!response.ok) {
    const left = response.headers.get("x-ratelimit-remaining")
    throw new Error(
      `GitHub answered ${response.status} for ${path}${left === null ? "" : ` (rate limit left: ${left})`}`,
    )
  }
  return (await response.json()) as T
}

async function issueComments(): Promise<IssueComment[]> {
  const comments: IssueComment[] = []
  for (let page = 1; page <= MAX_PAGES; page++) {
    const batch = await github<IssueComment[]>(
      `/repos/${REPO}/issues/${ISSUE}/comments?per_page=${PER_PAGE}&page=${page}`,
    )
    comments.push(...batch)
    if (batch.length < PER_PAGE) break
  }
  return comments
}

/** A comment is checked when the maintainer wrote it or reacted 👍 on it. */
async function isChecked(comment: IssueComment): Promise<boolean> {
  if (comment.user?.login === MAINTAINER) return true
  if (!comment.reactions?.["+1"]) return false
  const reactions = await github<Array<{ user: { login: string } | null }>>(
    `/repos/${REPO}/issues/comments/${comment.id}/reactions?content=%2B1&per_page=${PER_PAGE}`,
  )
  return reactions.some((reaction) => reaction.user?.login === MAINTAINER)
}

async function fetchProjects(): Promise<Project[]> {
  const parsed = (await issueComments()).flatMap((comment) => {
    const entry = parseComment(comment)
    return entry ? [{ comment, entry }] : []
  })
  const checked = await Promise.all(parsed.map(({ comment }) => isChecked(comment)))
  return withSlugs(parsed.filter((_, i) => checked[i]).map(({ entry }): Entry => entry))
}

// Ten minutes fresh, then served stale while one request refreshes it; a refresh that fails keeps the entry, so the last good list stays.
// On Cloudflare `edge` is the data center's Cache API: a new isolate starts from the list its data center already holds, but a data
// center with none asks GitHub, whose unauthenticated limit the shared Workers addresses often use up, so production needs GITHUB_TOKEN.
async function issueProjects(_event: HamurEvent): Promise<Project[]> {
  return fetchProjects()
}

const readProjects = defineCachedFunction(issueProjects, {
  maxAge: 600,
  swr: true,
  base: ["cache", "edge"],
  integrity: "projects-1",
  getKey: () => `issue-${ISSUE}`,
})

export const listProjects = defineHandler({
  method: "GET",
  async handler(_, { event }): Promise<ProjectList> {
    try {
      return { projects: await readProjects(event), failed: false }
    } catch (error) {
      console.error(
        `showcase: could not read the comments of issue #${ISSUE}:`,
        error instanceof Error ? error.message : error,
      )
      return { projects: [], failed: true }
    }
  },
})

/** The `seo.sitemap` source for the project pages; a failed read answers 500, so a crawler keeps its last sitemap. */
export const projectSitemap = defineHandler({
  route: "/_sitemap/projects",
  method: "GET",
  async handler(_, { event }) {
    const projects = await readProjects(event)
    return projects.map((project): SitemapEntry => ({ loc: `/p/${project.slug}`, lastmod: project.updatedAt }))
  },
})
