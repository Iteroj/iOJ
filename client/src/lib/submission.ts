import { formatMemory } from "@/lib/format";

/** Display ID of a submission, e.g. `R224`. */
export function submissionCode(id: number) {
  return `R${id}`;
}

/** Longest run time of a submission or one test case; a dash before anything has run. */
export function formatTimeUsed(ms: number | null) {
  if (ms === null) return "—";
  return `${ms} ms`;
}

/** Peak memory of a submission or one test case; a dash when the engine didn't measure it. */
export function formatMemoryUsed(kb: number | null) {
  return kb === null ? "—" : formatMemory(kb);
}
