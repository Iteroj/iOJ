import type { SubmissionDetail } from "@/api/types";
import StatusBadge from "@/components/ui/StatusBadge";
import { useCopy } from "@/i18n";
import { formatDateTime } from "@/lib/format";
import { submissionCode } from "@/lib/submission";

/** Verdict, ID and when it was judged; while it is still being judged, when it was submitted. */
export default function SubmissionHeading({
  submission,
}: {
  submission: SubmissionDetail;
}) {
  const copy = useCopy();
  const code = submissionCode(submission.id);
  return (
    <header className="flex flex-col gap-2.5">
      <div className="flex items-center gap-3">
        {/* Noto Sans SC sits about 2px below the center of the title's line box. */}
        <StatusBadge
          status={submission.status}
          size="lg"
          className="translate-y-0.5"
        />
        <h1 className="text-display text-fg">
          {copy.submissionStatus[submission.status]}
        </h1>
      </div>
      <p className="text-meta text-fg-subtle">
        {submission.judgedAt === null
          ? copy.submission.submittedMeta(
              code,
              formatDateTime(submission.createdAt),
            )
          : copy.submission.judgedMeta(
              code,
              formatDateTime(submission.judgedAt),
            )}
      </p>
      <div className="h-px bg-line" />
    </header>
  );
}
