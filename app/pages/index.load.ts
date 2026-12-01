import type { Load } from "hamur/app";
import { listProjects } from "#server";

// The filters and the search are read by the page, so changing them keeps this data.
export const searchKeys = [];

export const load = (() => listProjects()) satisfies Load;
