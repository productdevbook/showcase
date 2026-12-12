<h1 align="center">Hamur Showcase</h1>

<p align="center">
  <a href="https://showcase.hamur.dev"><b>showcase.hamur.dev</b></a> &nbsp;·&nbsp;
  <a href="https://github.com/productdevbook/hamur/issues/9"><b>Add your project</b></a> &nbsp;·&nbsp;
  <a href="https://server.hamur.dev"><b>Hamur docs</b></a>
</p>

A gallery of apps, sites and components built with the [Hamur](https://github.com/productdevbook/hamur) framework and Hamur UI. It is itself a Hamur app on the plain HTML adapter, server-rendered on a Cloudflare Worker.

## On the site

| Project | Live | Source | Library |
| --- | --- | --- | --- |
| Fumadocs on Hamur | [fumadocs.hamur.dev](https://fumadocs.hamur.dev) | [fumadocs-demo](https://github.com/productdevbook/fumadocs-demo) | React |
| Hamur Books | [books.hamur.dev](https://books.hamur.dev) | [books](https://github.com/productdevbook/books) | React |
| Hamur Movies | [hamur-movies.srvrun.workers.dev](https://hamur-movies.srvrun.workers.dev) | [movies](https://github.com/productdevbook/movies) | Vue |

The site reads this list from the pinned issue, so a new entry there shows up without a change here.

## Add your project

Post one comment on the pinned issue [productdevbook/hamur#9](https://github.com/productdevbook/hamur/issues/9), following the template there: a `### Name` heading, a sentence or two, a screenshot, and the `URL`, `Source`, `Uses`, `Library` and `Deploy` fields. Once a maintainer reacts 👍, the comment is a card on the site.

## How it works

`server/projects.ts` reads the comments of issue #9 from the GitHub REST API and keeps the checked ones: a comment the maintainer wrote, or one the maintainer reacted 👍 on. `server/parse.ts` reads each comment against the template; a comment that does not follow it is left out. The list is cached for ten minutes and then served stale while one request refreshes it, so a failed refresh keeps the last good list. The cache is kept per data center, so a data center with no list yet asks GitHub on its first request. Without `GITHUB_TOKEN` that request shares GitHub's unauthenticated limit of 60 an hour with every Worker on the same outgoing address, which is often used up: the page then shows no projects. Local development works without it; the deployed Worker needs it.

Routes: `/` (the gallery; `?kind=`, `?lib=` and `?q=` filter it), `/p/<slug>` (one project), `/submit` (how to add yours), and `/robots.txt` and `/sitemap.xml` from `@hamur/seo`.

## Run

```sh
bun install
bun run dev       # http://localhost:3000
```

## Deploy

```sh
bun run build                                   # hamur build --mode cloudflare
bunx wrangler secret put GITHUB_TOKEN --name hamur-showcase   # needed in production
bunx wrangler deploy --config .output/wrangler.json
```

`wrangler.json` names the Worker `hamur-showcase` and serves it on `showcase.hamur.dev`.

## License

MIT. Each entry is written and kept by its author.
