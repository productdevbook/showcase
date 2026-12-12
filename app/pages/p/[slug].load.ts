import { type Load, notFound } from "hamur/app"
import { listProjects } from "#server"

export const searchKeys = []

export const load = (async ({ params }) => {
  const { projects } = await listProjects()
  const project = projects.find((entry) => entry.slug === String(params.slug))
  if (!project) notFound()
  return { project, projects: projects.map(({ slug, name }) => ({ path: `/p/${slug}`, title: name })) }
}) satisfies Load
