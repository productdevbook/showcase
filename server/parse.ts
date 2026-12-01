import { DEPLOYS, LIBRARIES, type Deploy, type Library, type Project, type Use } from "../shared/project.ts";

export interface IssueComment {
  id: number;
  html_url: string;
  body?: string | null;
  created_at: string;
  updated_at: string;
  user: { login: string } | null;
  reactions?: { "+1"?: number };
}

const HEADING = /^#{2,3}\s+(.+?)[\s#]*$/;
const FIELD = /^[-*+]\s+\*\*\s*([a-z][a-z ]*?)\s*:?\s*\*\*\s*:?\s*(.*)$/i;
const MD_IMAGE = /!\[([^\]]*)\]\(\s*<?([^\s)>]+)>?(?:\s+["'][^"']*["'])?\s*\)/;
const HTML_IMAGE = /<img\b[^>]*>/i;
const HOST = /^(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z][a-z0-9-]*[a-z0-9]$/;
const MAX_NAME = 80;
const MAX_DESCRIPTION = 400;

function attribute(tag: string, name: string): string | undefined {
  const match = new RegExp(`\\s${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)')`, "i").exec(tag);
  return match ? (match[1] ?? match[2]) : undefined;
}

function webUrl(value: string | undefined, secure = false): URL | undefined {
  if (!value) return undefined;
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    return undefined;
  }
  if (url.protocol !== "https:" && (secure || url.protocol !== "http:")) return undefined;
  return HOST.test(url.hostname) && !url.username && !url.password ? url : undefined;
}

/** The address in a field: a Markdown link's target, an `<autolink>`, or the first word. */
function linkOf(value: string): string {
  const link = /\[[^\]]*\]\(\s*<?([^\s)>]+)>?[^)]*\)/.exec(value);
  if (link) return link[1]!;
  const angled = /<([^\s>]+)>/.exec(value);
  if (angled) return angled[1]!;
  return value.trim().split(/\s+/)[0] ?? "";
}

function plain(text: string): string {
  return text
    .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
    .replace(/<[^>]*>/g, "")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/\*\*|__|`/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function clip(text: string, max: number): string {
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  return `${cut.slice(0, Math.max(cut.lastIndexOf(" "), max - 20)).trimEnd()}…`;
}

const words = (value: string): string[] =>
  plain(value)
    .toLowerCase()
    .replace(/web[\s_]+components?/g, "web-components")
    .split(/[^a-z0-9-]+/)
    .filter(Boolean);

function usesOf(value: string): Use[] | undefined {
  const given = words(value);
  const framework = given.includes("framework") || given.includes("both");
  const ui = given.includes("ui") || given.includes("both");
  if (framework && ui) return ["framework", "ui"];
  if (framework) return ["framework"];
  if (ui) return ["ui"];
  return undefined;
}

function pick<T extends string>(value: string, ids: readonly T[]): T | undefined {
  for (const word of words(value)) {
    const found = ids.find((id) => word === id || word.startsWith(`${id}-`));
    if (found) return found;
  }
  return undefined;
}

const LIBRARY_IDS = LIBRARIES.map(([id]) => id);
const DEPLOY_IDS = DEPLOYS.map(([id]) => id);

function firstImage(text: string): { src: string; alt: string } | undefined {
  const markdown = MD_IMAGE.exec(text);
  const html = HTML_IMAGE.exec(text);
  const first = markdown && (!html || markdown.index <= html.index) ? { src: markdown[2]!, alt: markdown[1]! } : html ? { src: attribute(html[0], "src") ?? "", alt: attribute(html[0], "alt") ?? "" } : undefined;
  const src = first && webUrl(first.src, true);
  return src ? { src: src.href, alt: plain(first.alt) } : undefined;
}

export type Entry = Omit<Project, "slug">;

/** One comment as a project, or `undefined` when it does not follow the template: a heading, a description, and valid URL, Uses and Library fields. */
export function parseComment(comment: IssueComment): Entry | undefined {
  if (!comment.user || typeof comment.body !== "string") return undefined;
  const lines = comment.body.replace(/\r\n?/g, "\n").split("\n");
  const start = lines.findIndex((line) => line.trim() !== "");
  const heading = start < 0 ? null : HEADING.exec(lines[start]!.trim());
  const name = heading ? clip(plain(heading[1]!), MAX_NAME) : "";
  if (!name) return undefined;

  const rest = lines.slice(start + 1);
  const fields = new Map<string, string>();
  const prose: string[] = [];
  for (const line of rest) {
    const field = FIELD.exec(line.trim());
    if (field) {
      const key = field[1]!.toLowerCase();
      if (!fields.has(key)) fields.set(key, field[2]!.trim());
    } else if (!fields.size) prose.push(line);
  }

  const description = clip(plain(prose.join("\n")), MAX_DESCRIPTION);
  const url = webUrl(linkOf(fields.get("url") ?? ""));
  const uses = usesOf(fields.get("uses") ?? "");
  const library = pick<Library>(fields.get("library") ?? "", LIBRARY_IDS);
  if (!description || !url || !uses || !library) return undefined;

  const source = webUrl(linkOf(fields.get("source") ?? ""));
  const deploy = pick<Deploy>(fields.get("deploy") ?? "", DEPLOY_IDS);
  const image = firstImage(rest.join("\n"));
  return {
    name,
    description,
    url: url.href,
    host: url.host,
    ...(source ? { source: source.href } : {}),
    uses,
    library,
    ...(deploy ? { deploy } : {}),
    ...(image ? { image: { src: image.src, alt: image.alt || `${name}, a screenshot` } } : {}),
    author: comment.user.login,
    commentUrl: comment.html_url,
    createdAt: comment.created_at,
    updatedAt: comment.updated_at,
    likes: comment.reactions?.["+1"] ?? 0,
  };
}

export function slugOf(name: string): string {
  const slug = name
    .normalize("NFKD")
    .replace(/\p{M}+/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60)
    .replace(/-+$/, "");
  return slug || "project";
}

/** Slugs given oldest first, so a later project with the same name gets `-2` and an existing page keeps its address; the list comes back newest first. */
export function withSlugs(entries: Entry[]): Project[] {
  const taken = new Set<string>();
  const projects = [...entries]
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt))
    .map((entry): Project => {
      const base = slugOf(entry.name);
      let slug = base;
      for (let n = 2; taken.has(slug); n++) slug = `${base}-${n}`;
      taken.add(slug);
      return { slug, ...entry };
    });
  return projects.reverse();
}
