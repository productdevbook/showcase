import { createError, type Load, notFound } from "hamur/app"
import { listProjects } from "#server"

export const searchKeys = []

export const load = (async ({ params }) => {
  const { projects, failed } = await listProjects()
  const project = projects.find((entry) => entry.slug === String(params.slug))
  if (!project) {
    if (failed)
      throw createError({
        status: 503,
        message: "The project list could not be read from GitHub just now; try again in a few minutes.",
      })
    notFound()
  }
  return { project, projects: projects.map(({ slug, name }) => ({ path: `/p/${slug}`, title: name })) }
}) satisfies Load
