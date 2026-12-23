import type { ReactNode } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { FileText, Send } from "lucide-react";
import { languageNamesQuery } from "@/api/catalog";
import type { SubmissionDetail } from "@/api/types";
import Avatar from "@/components/ui/Avatar";
import { ButtonLink } from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import { useCopy } from "@/i18n";
import { setCodeDraft } from "@/lib/drafts";
import { formatDateTime } from "@/lib/format";
import { localProblemCode } from "@/lib/problem";
import { formatMemoryUsed, formatTimeUsed } from "@/lib/submission";

const mono = "font-mono text-label text-fg";
// Equal widths while both labels fit; min-w-fit keeps each on one line, so a longer
// locale (English "View problem") wraps the row instead of overflowing.
const action = "min-w-fit grow basis-0";

type RowProps = {
  label: string;
  /** For values led by an avatar; text values share the label's baseline. */
  center?: boolean;
  children: ReactNode;
};

function Row({ label, center, children }: RowProps) {
  return (
    <div
      className={`flex justify-between gap-4
        ${center ? "items-center" : "items-baseline"}`}
    >
      <dt className="shrink-0 text-meta text-fg-muted">{label}</dt>
      <dd className="min-w-0">{children}</dd>
    </div>
  );
}

type SubmissionInfoCardProps = { submission: SubmissionDetail };

/** Problem, submitter, language and usage, with links to submit again or reread the problem. */
export default function SubmissionInfoCard({
  submission,
}: SubmissionInfoCardProps) {
  const copy = useCopy();
  const labels = copy.submissions.columns;
  const { data: languageNames } = useQuery(languageNamesQuery);
  const { problemId, code } = submission;

  return (
    <Card title={copy.submission.info}>
      <dl className="flex flex-col gap-card-row-gap">
        <Row label={labels.problem}>
          <span className="flex items-baseline gap-1.5">
            <span className="shrink-0 font-mono text-mono-label text-fg-subtle">
              {localProblemCode(problemId)}
            </span>
            <Link
              to="/problems/$problemId"
              params={{ problemId }}
              className="truncate text-label text-accent-strong hover:underline"
            >
              {submission.problemTitle}
            </Link>
          </span>
        </Row>
        <Row label={labels.submitter} center>
          <Link
            to="/submissions"
            search={{ userId: submission.userId }}
            title={copy.submissions.filterByUser(submission.userNickname)}
            className="flex items-center gap-2 text-label text-fg
              hover:text-accent-strong"
          >
            <Avatar name={submission.userNickname} size="sm" />
            <span className="truncate">{submission.userNickname}</span>
          </Link>
        </Row>
        <Row label={labels.language}>
          <span className="block truncate text-label text-fg">
            {languageNames?.get(submission.language) ?? submission.language}
          </span>
        </Row>
        <Row label={labels.time}>
          <span className={mono}>{formatTimeUsed(submission.timeUsedMs)}</span>
        </Row>
        <Row label={labels.memory}>
          <span className={mono}>
            {formatMemoryUsed(submission.memoryUsedKb)}
          </span>
        </Row>
        <Row label={labels.submittedAt}>
          <time dateTime={submission.createdAt} className={mono}>
            {formatDateTime(submission.createdAt)}
          </time>
        </Row>
      </dl>
      <div className="flex flex-wrap gap-2.5">
        <ButtonLink
          to="/problems/$problemId"
          params={{ problemId }}
          search={{ view: "submit" }}
          size="lg"
          className={action}
          // The submit form opens with this code to edit; other viewers' null code leaves its draft alone.
          onClick={() => {
            if (code !== null) {
              setCodeDraft(problemId, { language: submission.language, code });
            }
          }}
        >
          <Send size={18} />
          {copy.submission.resubmit}
        </ButtonLink>
        <ButtonLink
          to="/problems/$problemId"
          params={{ problemId }}
          size="lg"
          variant="secondary"
          className={action}
        >
          <FileText size={18} />
          {copy.submission.viewProblem}
        </ButtonLink>
      </div>
    </Card>
  );
}
