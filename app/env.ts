import { defineEnv } from "hamur"

export default defineEnv({
  GITHUB_TOKEN: {
    schema: (raw: string | undefined) => raw || undefined,
    description: "GitHub token for reading issue #9; optional in development, needed in production, where the unauthenticated rate limit is shared and often used up",
  },
})
