import { ArrowLeft, BookOpen, Send } from "lucide-react";
import type { ProblemDetail } from "@/api/types";
import AcceptanceCounts from "@/components/ui/AcceptanceCounts";
import Button from "@/components/ui/Button";
import ButtonRow from "@/components/ui/ButtonRow";
import Card from "@/components/ui/Card";
import DifficultyBadge from "@/components/ui/DifficultyBadge";
import InfoRow from "@/components/ui/InfoRow";
import Metric from "@/components/ui/Metric";
import Tooltip from "@/components/ui/Tooltip";
import { useCopy } from "@/i18n";
import { acceptanceRate, formatRate, formatSeconds } from "@/lib/format";
import type { ProblemView } from "@/lib/problem";

type ProblemInfoCardProps = {
  problem: ProblemDetail;
  view: ProblemView;
  onViewChange: (view: ProblemView) => void;
};

/** Limits, acceptance, the button that swaps the statement for the submit form, and the solutions placeholder. */
export default function ProblemInfoCard({
  problem,
  view,
  onViewChange,
}: ProblemInfoCardProps) {
  const copy = useCopy();
  const rate = acceptanceRate(problem.acceptedCount, problem.submitCount);
  // On the submit form its own submit button is the primary one, so going back steps down to secondary.
  const toggle = (
    {
      statement: {
        next: "submit",
        variant: "primary",
        Icon: Send,
        label: copy.problem.submit,
      },
      submit: {
        next: "statement",
        variant: "secondary",
        Icon: ArrowLeft,
        label: copy.problem.backToProblem,
      },
    } as const satisfies Record<ProblemView, unknown>
  )[view];

  return (
    <Card
      title={copy.problem.info}
      meta={<DifficultyBadge level={problem.difficulty} />}
    >
      <div className="flex flex-col gap-1.5">
        <dl className="flex flex-col gap-card-row-gap">
          <InfoRow label={copy.problem.timeLimit}>
            <Metric text={formatSeconds(problem.timeLimitMs)} />
          </InfoRow>
          <InfoRow label={copy.problem.memoryLimit}>
            <Metric text={`${problem.memoryLimitMb} MB`} />
          </InfoRow>
          <InfoRow label={copy.problem.acceptanceRate}>
            <Metric text={formatRate(rate)} />
          </InfoRow>
        </dl>
        <Tooltip
          label={
            <AcceptanceCounts
              accepted={problem.acceptedCount}
              submitted={problem.submitCount}
            />
          }
          labelClassName="font-mono text-mono-label"
          className="block"
        >
          <span
            className="block h-2 overflow-hidden rounded-full bg-layer-inner"
          >
            <span
              className="block h-full rounded-full bg-accent"
              style={{ width: `${(rate ?? 0) * 100}%` }}
            />
          </span>
        </Tooltip>
      </div>
      <ButtonRow>
        <Button
          size="lg"
          variant={toggle.variant}
          onClick={() => onViewChange(toggle.next)}
        >
          <toggle.Icon size={18} />
          {toggle.label}
        </Button>
        <Button
          size="lg"
          variant="secondary"
          disabled
          title={copy.problem.comingSoon}
        >
          <BookOpen size={18} />
          {copy.problem.solutions}
        </Button>
      </ButtonRow>
    </Card>
  );
}
