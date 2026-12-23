import type { ReactNode } from "react";
import { useQuery } from "@tanstack/react-query";
import { languageNamesQuery } from "@/api/catalog";
import { isJudging } from "@/api/submissions";
import type { SubmissionDetail } from "@/api/types";
import SectionTitle from "@/components/problem/SectionTitle";
import CaseTable from "@/components/submission/CaseTable";
import SubmissionHeading from "@/components/submission/SubmissionHeading";
import CodeBlock from "@/components/ui/CodeBlock";
import Layer from "@/components/ui/Layer";
import { useCopy } from "@/i18n";

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-3.5">
      <SectionTitle>{title}</SectionTitle>
      {children}
    </section>
  );
}

// Wraps long lines instead of scrolling sideways, at the cost of misaligning the compiler's ^~~ markers.
function Output({ children }: { children: string }) {
  return (
    <pre
      className="rounded-tile bg-code px-4 py-3.5 font-mono text-code-block
        wrap-break-word whitespace-pre-wrap text-fg-muted ring-1 ring-line
        ring-inset"
    >
      {children}
    </pre>
  );
}

type SubmissionReportProps = {
  submission: SubmissionDetail;
  /** No more cases will come in while it is still judged, so the table drops its spinner. */
  casesDone: boolean;
};

/** Verdict heading, then cases, compiler or judge output, and the code. */
export default function SubmissionReport({
  submission,
  casesDone,
}: SubmissionReportProps) {
  const copy = useCopy();
  const { data: languageNames } = useQuery(languageNamesQuery);
  const { status, cases, code } = submission;

  const note = isJudging(status)
    ? copy.submission.judgingNotes[status]
    : status === "ACCEPTED"
      ? null
      : copy.submission.stoppedNote;

  return (
    <Layer as="article" className="flex flex-col gap-9 px-10 py-8">
      <SubmissionHeading submission={submission} />

      {(isJudging(status) || cases.length > 0) && (
        <Section title={copy.submission.cases}>
          <CaseTable cases={cases} loading={isJudging(status) && !casesDone} />
          {note && <p className="text-caption text-fg-subtle">{note}</p>}
        </Section>
      )}

      {status === "COMPILATION_ERROR" && submission.compileMessage !== null && (
        <Section title={copy.submission.compileOutput}>
          <Output>{submission.compileMessage}</Output>
        </Section>
      )}

      {(status === "SYSTEM_ERROR" || status === "CHECKER_ERROR") && (
        <Section title={copy.submission.judgeMessage}>
          {submission.judgeMessage !== null && (
            <Output>{submission.judgeMessage}</Output>
          )}
          <p className="text-meta text-fg-muted">
            {copy.submission.judgeSideHints[status]}
          </p>
        </Section>
      )}

      {/* The server keeps null for a code privacy setting it may add later. */}
      {code !== null && (
        <Section title={copy.submission.source}>
          <CodeBlock
            code={code}
            language={submission.language}
            label={languageNames?.get(submission.language)}
          />
        </Section>
      )}
    </Layer>
  );
}
