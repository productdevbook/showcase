import { Outlet, useHead } from "@hamur/adapter-html";
import { showcaseStyles } from "../../lib/showcase-styles.ts";
import { styles } from "../../lib/styles.ts";

export default function DefaultLayout(): string {
  useHead({ style: [{ innerHTML: styles, key: "docs" }, { innerHTML: showcaseStyles, key: "showcase" }] });
  return `<div class="ds">
  <a href="#main" class="ds-skip">Skip to content</a>
  <div class="ds-accent" aria-hidden="true"></div>
  ${Outlet()}
</div>`;
}
