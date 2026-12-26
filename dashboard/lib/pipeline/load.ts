import { cacheLife } from "next/cache";
import { FIXTURE_TABLES } from "./fixture";
import {
  fetchPipelineTables,
  fixtureModeEnabled,
  readServiceAccount,
} from "./google";
import { emptySnapshot, snapshotFromTables } from "./snapshot";
import type { PipelineSnapshot } from "./types";

const DISCONNECTED =
  "The dashboard is not connected to the Tilt State Pipeline sheet yet. Add the Google service account env vars, or set PIPELINE_USE_FIXTURE=1 to demo with sample rows.";

export type PipelineCacheKey = "fixture" | "sheet" | "disconnected";

export const pipelineCacheKey = (): PipelineCacheKey => {
  if (fixtureModeEnabled()) {
    return "fixture";
  }
  return readServiceAccount() ? "sheet" : "disconnected";
};

/**
 * Read the pipeline on the server. Cached for about a minute so the sheet
 * stays near-live without hitting Google on every click.
 *
 * `mode` is part of the cache key so a fixture demo cannot reuse a
 * disconnected build, and a live sheet cannot reuse fixture rows.
 */
export const getPipelineSnapshot = async (
  mode: PipelineCacheKey,
): Promise<PipelineSnapshot> => {
  "use cache";
  cacheLife({ stale: 30, revalidate: 60, expire: 300 });

  if (mode === "fixture") {
    return snapshotFromTables(
      FIXTURE_TABLES,
      "fixture",
      "Showing fixture rows shaped like the Tilt State Pipeline tabs. These names and figures are made up.",
    );
  }

  if (mode === "disconnected") {
    return emptySnapshot("disconnected", DISCONNECTED);
  }

  const account = readServiceAccount();
  if (!account) {
    return emptySnapshot("disconnected", DISCONNECTED);
  }

  try {
    const tables = await fetchPipelineTables(account);
    return snapshotFromTables(tables, "sheet");
  } catch (error) {
    const detail = error instanceof Error ? error.message : "Unknown error";
    return emptySnapshot(
      "error",
      `Could not read the pipeline sheet. ${detail}`,
    );
  }
};
