import { queryOptions } from "@tanstack/react-query";
import { ApiError, get, post } from "@/api/client";
import type {
  Page,
  SubmissionDetail,
  SubmissionProgress,
  SubmissionStatus,
  SubmissionSummary,
} from "@/api/types";

/** 3003: the problem has no test data yet; 4002: the language is turned off; 4003: the code is over the length limit. */
export const submitErrorCodes = {
  noTestData: 3003,
  languageDisabled: 4002,
  codeTooLong: 4003,
} as const;

/** 4001: no such submission. */
export const submissionErrorCodes = { notFound: 4001 } as const;

/** `language` is a `Language.code`. */
export type SubmitBody = { problemId: number; language: string; code: string };

/** Queues the code for judging; it comes back `PENDING`, so poll for the result. Each call creates a new submission. */
export function submitCode(body: SubmitBody) {
  return post<SubmissionDetail>("/submissions", body);
}

/** All filters are ANDed; results come newest first. */
export type SubmissionParams = {
  problemId?: number;
  userId?: number;
  status?: SubmissionStatus;
  page?: number;
  size?: number;
};

export function submissionsQuery(params: SubmissionParams) {
  return queryOptions({
    queryKey: ["submissions", params],
    queryFn: ({ signal }) =>
      get<Page<SubmissionSummary>>("/submissions", params, signal),
  });
}

export function submissionQuery(id: number) {
  return queryOptions({
    queryKey: ["submission", id],
    queryFn: ({ signal }) =>
      get<SubmissionDetail>(`/submissions/${id}`, {}, signal),
    // Retrying a missing submission only delays the message by the backoff.
    retry: (failureCount, error) =>
      failureCount < 3 &&
      !(
        error instanceof ApiError &&
        error.code === submissionErrorCodes.notFound
      ),
  });
}

/** Cases finished so far; null when the server holds no progress for it: not queued yet, or judged over a minute ago. */
export function submissionProgressQuery(id: number) {
  return queryOptions({
    queryKey: ["submissionProgress", id],
    queryFn: ({ signal }) =>
      get<{ items: SubmissionProgress[] }>(
        "/submissions/progress",
        { ids: id },
        signal,
      ).then(
        ({ items }) => items.find((item) => item.submissionId === id) ?? null,
      ),
  });
}

/** Not judged yet, so the result can still change. */
export function isJudging(
  status: SubmissionStatus,
): status is "PENDING" | "JUDGING" {
  return status === "PENDING" || status === "JUDGING";
}

/** `refetchInterval` while a submission is still being judged. */
export const SUBMISSION_POLL_MS = 500;

/** `refetchInterval` for a list: poll while any row is still being judged. */
export function pollWhileJudging(page: Page<SubmissionSummary> | undefined) {
  return page?.items.some((item) => isJudging(item.status))
    ? SUBMISSION_POLL_MS
    : false;
}
