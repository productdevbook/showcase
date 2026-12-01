<h1 align="center">Hamur Showcase</h1>

<p align="center">
  <a href="https://showcase.hamur.dev"><b>showcase.hamur.dev</b></a> &nbsp;·&nbsp;
  <a href="https://github.com/productdevbook/hamur/issues/9"><b>Add your project</b></a> &nbsp;·&nbsp;
  <a href="https://server.hamur.dev"><b>Hamur docs</b></a>
</p>

A gallery of apps, sites and components built with the [Hamur](https://github.com/productdevbook/hamur) framework and Hamur UI. It is itself a Hamur app on the plain HTML adapter, server-rendered on a Cloudflare Worker.

## Add your project

Post one comment on the pinned issue [productdevbook/hamur#9](https://github.com/productdevbook/hamur/issues/9), following the template there: a `### Name` heading, a sentence or two, a screenshot, and the `URL`, `Source`, `Uses`, `Library` and `Deploy` fields. Once a maintainer reacts 👍, the comment is a card on the site.

## How it works

`server/projects.ts` reads the comments of issue #9 from the GitHub REST API and keeps the checked ones: a comment the maintainer wrote, or one the maintainer reacted 👍 on. `server/parse.ts` reads each comment against the template; a comment that does not follow it is left out. The list is cached for ten minutes and then served stale while one request refreshes it, so a failed refresh keeps the last good list. `GITHUB_TOKEN`, when set, raises GitHub's rate limit; the site works without it.

Routes: `/` (the gallery; `?kind=`, `?lib=` and `?q=` filter it), `/p/<slug>` (one project), `/submit` (how to add yours), and `/robots.txt` and `/sitemap.xml` from `@hamur/seo`.

## Run

Hamur is not on npm yet, so the app links it from a framework checkout in `../cati` (or `HAMUR_DIR`).

```sh
bun run setup     # link Hamur and install
bun run dev       # http://localhost:3000
```

## Deploy

```sh
bun run build                                   # hamur build --mode cloudflare
bunx wrangler secret put GITHUB_TOKEN --name hamur-showcase   # optional
bunx wrangler deploy --config .output/wrangler.json
```

`wrangler.json` names the Worker `hamur-showcase` and serves it on `showcase.hamur.dev`.

## License

MIT. Each entry is written and kept by its author.
