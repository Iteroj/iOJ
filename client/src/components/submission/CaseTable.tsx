import { useState } from "react";
import type { SubmissionCase } from "@/api/types";
import StatusBadge from "@/components/ui/StatusBadge";
import Tooltip from "@/components/ui/Tooltip";
import { useCopy } from "@/i18n";
import { formatMemoryUsed, formatTimeUsed } from "@/lib/submission";

// Widths include the 16px column gap (12px row inset on the outer edges).
const columns = [
  { key: "ordinal", className: "w-19" },
  { key: "status", className: "w-20" },
  { key: "time", className: "w-23" },
  { key: "memory", className: "w-25" },
  { key: "message", className: "" },
] as const;
const cell = "border-b border-line py-2.5 pl-4 first:pl-3 last:pr-3";
const mono = "font-mono text-mono-label text-fg-muted";

type CaseTableProps = {
  cases: SubmissionCase[];
  /** More cases are still to come; a spinner follows the listed ones. */
  loading: boolean;
};

/** Per-case verdicts; judging stops at the first failed case, so later ones never appear. */
export default function CaseTable({ cases, loading }: CaseTableProps) {
  const copy = useCopy();
  // Rows present when the table mounts (a judged submission) show at once; only later ones animate in.
  const [initialCount] = useState(cases.length);

  return (
    <table className="w-full table-fixed border-separate border-spacing-0">
      <colgroup>
        {columns.map((column) => (
          <col key={column.key} className={column.className} />
        ))}
      </colgroup>
      <thead>
        <tr className="text-left text-caption text-fg-subtle">
          {columns.map((column) => (
            <th
              key={column.key}
              scope="col"
              className="bg-layer-inner py-2 pl-4 font-normal
                first:rounded-l-control first:pl-3 last:rounded-r-control
                last:pr-3"
            >
              {column.key === "status" ? (
                // Centered over the badge rather than the whole column.
                <span className="block w-10 text-center">
                  {copy.submission.caseColumns.status}
                </span>
              ) : (
                copy.submission.caseColumns[column.key]
              )}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {cases.map((item, index) => {
          // On cells, not the row: transforms on table rows are unreliable across browsers.
          const td =
            index >= initialCount
              ? `${cell} animate-case-in motion-reduce:animate-none`
              : cell;
          return (
            <tr key={item.ordinal}>
              <td className={`${td} ${mono}`}>#{item.ordinal}</td>
              <td className={td}>
                <StatusBadge status={item.status} />
              </td>
              <td className={`${td} ${mono}`}>
                {formatTimeUsed(item.timeUsedMs)}
              </td>
              <td className={`${td} ${mono}`}>
                {formatMemoryUsed(item.memoryUsedKb)}
              </td>
              {item.message === null ? (
                <td className={`${td} ${mono}`}>—</td>
              ) : (
                // Up to 1024 characters of stderr: one line here, the full text with its line breaks on hover.
                <td className={`${td} text-meta text-fg-muted`}>
                  <Tooltip
                    label={item.message}
                    labelClassName="text-meta"
                    wrap
                    truncate
                  >
                    {item.message}
                  </Tooltip>
                </td>
              )}
            </tr>
          );
        })}
        {loading && (
          // Only finished cases are listed; the spinner stands for the rest while judging goes on.
          <tr>
            <td colSpan={columns.length} className="border-b border-line py-6">
              <span
                aria-hidden="true"
                className="mx-auto block size-6 animate-spin rounded-full
                  border-2 border-accent-subtle border-t-accent-strong"
              />
            </td>
          </tr>
        )}
      </tbody>
    </table>
  );
}
