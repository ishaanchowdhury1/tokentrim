import "server-only";
import { cache } from "react";
import { REPORT_ID } from "./reports";
import { getStore } from "./store";

/** Loads a report once per request, shared by the page and its metadata. */
export const loadReport = cache(async (id: string) => (REPORT_ID.test(id) ? getStore().getReport(id) : null));
