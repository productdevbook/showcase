import type { SitemapEntry } from "@hamur/seo"
import { defineHandler } from "hamur/server"
import type { Project, ProjectList } from "../shared/project.ts"
import { readIssueProjects } from "./read-issue.ts" with { type: "macro" }

const projects = async (): Promise<Project[]> => await readIssueProjects()

export const listProjects = defineHandler({
  method: "GET",
  async handler(): Promise<ProjectList> {
    return { projects: await projects() }
  },
})

export const projectSitemap = defineHandler({
  route: "/_sitemap/projects",
  method: "GET",
  async handler() {
    return (await projects()).map(
      (project): SitemapEntry => ({ loc: `/p/${project.slug}`, lastmod: project.updatedAt }),
    )
  },
})
