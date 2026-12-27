import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { FileText, RotateCw } from "lucide-react";
import { languageNamesQuery } from "@/api/catalog";
import type { SubmissionDetail } from "@/api/types";
import Avatar from "@/components/ui/Avatar";
import { ButtonLink } from "@/components/ui/Button";
import ButtonRow from "@/components/ui/ButtonRow";
import Card from "@/components/ui/Card";
import InfoRow from "@/components/ui/InfoRow";
import Metric from "@/components/ui/Metric";
import { useCopy } from "@/i18n";
import { setCodeDraft } from "@/lib/drafts";
import { formatDateTime } from "@/lib/format";
import { localProblemCode } from "@/lib/problem";
import { formatMemoryUsed, formatTimeUsed } from "@/lib/submission";

// Block, because an inline value also gets the <dd>'s own 24px line box, which makes the row taller.
// Ligatures are off because JetBrains Mono merges the "++" in "C++".
const mono =
  "block truncate font-mono text-label text-fg [font-variant-ligatures:none]";

const link =
  "group/link flex items-baseline gap-2 rounded-sm text-label text-fg hover:text-accent-strong focus-visible:ring-2 focus-visible:ring-accent-ring focus-visible:outline-none";

// On the text rather than the link, where it would also underline the avatar letter.
const linkText = "truncate underline-offset-3 group-hover/link:underline";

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
        <InfoRow label={labels.problem}>
          <Link
            to="/problems/$problemId"
            params={{ problemId }}
            title={submission.problemTitle}
            className={link}
          >
            <span className="shrink-0 font-mono text-accent-muted">
              {localProblemCode(problemId)}
            </span>
            <span className={linkText}>{submission.problemTitle}</span>
          </Link>
        </InfoRow>
        <InfoRow label={labels.submitter}>
          <Link
            to="/submissions"
            search={{ userId: submission.userId }}
            title={copy.submissions.filterByUser(submission.userNickname)}
            className={link}
          >
            <Avatar name={submission.userNickname} size="sm" />
            <span className={linkText}>{submission.userNickname}</span>
          </Link>
        </InfoRow>
        <InfoRow label={labels.language}>
          <span className={mono}>
            {languageNames?.get(submission.language) ?? submission.language}
          </span>
        </InfoRow>
        <InfoRow label={labels.time}>
          <Metric text={formatTimeUsed(submission.timeUsedMs)} />
        </InfoRow>
        <InfoRow label={labels.memory}>
          <Metric text={formatMemoryUsed(submission.memoryUsedKb)} />
        </InfoRow>
        <InfoRow label={labels.submittedAt}>
          <time dateTime={submission.createdAt} className={mono}>
            {formatDateTime(submission.createdAt)}
          </time>
        </InfoRow>
      </dl>
      <ButtonRow>
        <ButtonLink
          to="/problems/$problemId"
          params={{ problemId }}
          search={{ view: "submit" }}
          size="lg"
          // The submit form opens with this code to edit; other viewers' null code leaves its draft alone.
          onClick={() => {
            if (code !== null) {
              setCodeDraft(problemId, {
                language: submission.language,
                code,
              });
            }
          }}
        >
          <RotateCw size={18} />
          {copy.submission.resubmit}
        </ButtonLink>
        <ButtonLink
          to="/problems/$problemId"
          params={{ problemId }}
          size="lg"
          variant="secondary"
        >
          <FileText size={18} />
          {copy.submission.viewProblem}
        </ButtonLink>
      </ButtonRow>
    </Card>
  );
}
