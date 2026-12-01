import { defineEnv } from "hamur";

export default defineEnv({
  GITHUB_TOKEN: {
    schema: (raw: string | undefined) => raw || undefined,
    description: "Optional GitHub token for reading issue #9; without it the unauthenticated rate limit applies",
  },
});
