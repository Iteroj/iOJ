import type { ReactNode } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { ApiError } from "@/api/client";
import {
  SUBMISSION_POLL_MS,
  isJudging,
  submissionErrorCodes,
  submissionProgressQuery,
  submissionQuery,
} from "@/api/submissions";
import type { SubmissionProgress } from "@/api/types";
import SubmissionInfoCard from "@/components/submission/SubmissionInfoCard";
import SubmissionReport from "@/components/submission/SubmissionReport";
import Layer from "@/components/ui/Layer";
import ScrollToTopButton from "@/components/ui/ScrollToTopButton";
import { useCopy } from "@/i18n";

// null renders the not-found state here instead of the router's bare 404.
const submissionIdSchema = z.coerce
  .number()
  .int()
  .positive()
  .nullable()
  .catch(null);

export const Route = createFileRoute("/submissions/$submissionId")({
  params: {
    parse: ({ submissionId }) => ({
      submissionId: submissionIdSchema.parse(submissionId),
    }),
    stringify: ({ submissionId }) => ({ submissionId: String(submissionId) }),
  },
  staticData: { narrowLayout: true },
  component: SubmissionDetailPage,
});

function SubmissionDetailPage() {
  const copy = useCopy();
  const { submissionId } = Route.useParams();
  if (submissionId === null) {
    return <Message>{copy.submission.notFound}</Message>;
  }
  return <SubmissionDetail id={submissionId} />;
}

function isLive(
  progress: SubmissionProgress | null | undefined,
): progress is SubmissionProgress {
  return progress != null && isJudging(progress.status);
}

function SubmissionDetail({ id }: { id: number }) {
  const copy = useCopy();
  const queryClient = useQueryClient();
  const progressKey = submissionProgressQuery(id).queryKey;
  const {
    data: detail,
    error,
    refetch,
  } = useQuery({
    ...submissionQuery(id),
    // Polled only while progress can't stand in: the server holds none yet for a fresh
    // submission, and progress past the verdict lacks the code and compiler output.
    refetchInterval: (query) =>
      query.state.data &&
      isJudging(query.state.data.status) &&
      !isLive(queryClient.getQueryData(progressKey))
        ? SUBMISSION_POLL_MS
        : false,
  });
  const { data: progress } = useQuery({
    ...submissionProgressQuery(id),
    enabled: detail !== undefined && isJudging(detail.status),
    refetchInterval: SUBMISSION_POLL_MS,
  });
  // The stored detail has no cases until the verdict, so progress covers it.
  // A verdict in progress waits for the detail, which brings the code and compiler output;
  // until then the page stays judging rather than falling back to the stale detail.
  const submission =
    detail && isJudging(detail.status) && progress
      ? {
          ...detail,
          status: isJudging(progress.status) ? progress.status : "JUDGING",
          cases: progress.cases,
          timeUsedMs: progress.timeUsedMs,
          memoryUsedKb: progress.memoryUsedKb,
        }
      : detail;
  // Every case is back or the verdict is in: the judge is only wrapping up.
  const casesDone =
    progress != null &&
    (!isJudging(progress.status) ||
      (progress.totalCases !== null &&
        progress.executedCases >= progress.totalCases));

  // A failed poll keeps the last result on screen; the error replaces the page only before any data.
  if (!submission) {
    if (!error) return <Skeleton />;
    if (
      error instanceof ApiError &&
      error.code === submissionErrorCodes.notFound
    ) {
      return <Message>{copy.submission.notFound}</Message>;
    }
    return (
      <Message
        action={
          <button
            type="button"
            onClick={() => refetch()}
            className="text-accent-strong hover:underline"
          >
            {copy.submission.retry}
          </button>
        }
      >
        {error.message}
      </Message>
    );
  }

  return (
    <div className="flex items-start gap-5 max-lg:flex-col">
      <div className="min-w-0 flex-1 max-lg:w-full">
        <SubmissionReport submission={submission} casesDone={casesDone} />
      </div>
      <aside
        className="flex w-82.5 shrink-0 flex-col gap-grid-gap max-lg:w-full"
      >
        <SubmissionInfoCard submission={submission} />
      </aside>
      <ScrollToTopButton />
    </div>
  );
}

type MessageProps = {
  children: ReactNode;
  /** Defaults to a link back to the submission list. */
  action?: ReactNode;
};

function Message({ children, action }: MessageProps) {
  const copy = useCopy();
  return (
    <Layer
      as="article"
      className="flex flex-col items-center gap-2 px-12 py-16 text-meta
        text-fg-muted"
    >
      <p>{children}</p>
      {action ?? (
        <Link to="/submissions" className="text-accent-strong hover:underline">
          {copy.submission.backToList}
        </Link>
      )}
    </Layer>
  );
}

const skeletonRows = ["w-full", "w-full", "w-2/3"];

function Skeleton() {
  return (
    <div className="flex items-start gap-5 max-lg:flex-col">
      <Layer
        as="article"
        className="flex min-w-0 flex-1 flex-col gap-3.5 px-10 py-8
          max-lg:w-full"
      >
        <div className="h-10 w-1/3 animate-pulse rounded-tile bg-layer-inner" />
        <div
          className="mb-6 h-5 w-1/2 animate-pulse rounded-tile bg-layer-inner"
        />
        {skeletonRows.map((width, i) => (
          <div
            key={i}
            className={`h-8.5 animate-pulse rounded-tile bg-layer-inner
            ${width}`}
          />
        ))}
      </Layer>
      <aside
        className="flex w-82.5 shrink-0 flex-col gap-grid-gap max-lg:w-full"
      >
        <Layer className="h-76 animate-pulse" />
      </aside>
    </div>
  );
}
