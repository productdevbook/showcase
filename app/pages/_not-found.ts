import { Link, useHead } from "@hamur/adapter-html";
import { sideFrame } from "../../lib/views.ts";

export default function NotFound(): string {
  useHead({ title: "Not found" });
  const body = `<p class="ds-row ds-eyebrow"><span>Showcase</span><span aria-hidden="true">·</span><b>404</b></p>
  <h1 class="ds-h1">Nothing here.</h1>
  <p class="sc-p-lead">This page is not on the showcase. A project leaves it when its comment is removed or its name changes.</p>
  <div class="ds-row ds-actions">${Link({ to: "/", class: "ds-btn", "data-variant": "primary", children: "All projects" })}${Link({ to: "/submit", class: "ds-btn", children: "Add your project" })}</div>`;
  return sideFrame("", [], body, "narrow");
}
