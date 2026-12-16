import type { SubmissionStatus } from "@/api/types";
import { formatMemory } from "@/lib/format";

/** Display ID of a submission, e.g. `R224`. */
export function submissionCode(id: number) {
  return `R${id}`;
}

/** Longest run time of a submission or one test case; a dash before anything has run. */
export function formatTimeUsed(ms: number | null, status: SubmissionStatus) {
  if (ms === null) return "—";
  // The judge stops a run at the limit, so the recorded time is a lower bound.
  return status === "TIME_LIMIT_EXCEEDED" ? `>${ms} ms` : `${ms} ms`;
}

/** Peak memory of a submission or one test case; a dash when the engine didn't measure it. */
export function formatMemoryUsed(kb: number | null) {
  return kb === null ? "—" : formatMemory(kb);
}
