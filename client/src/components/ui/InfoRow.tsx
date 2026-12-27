import type { ReactNode } from "react";

type InfoRowProps = {
  label: string;
  children: ReactNode;
};

/** Label and value in a sidebar info card; goes inside a `<dl>`. */
export default function InfoRow({ label, children }: InfoRowProps) {
  return (
    // Every row shares one alignment: centering a single row moves its text 1px off the 32px rhythm.
    <div className="flex min-h-5.5 items-baseline justify-between gap-4">
      <dt className="shrink-0 text-meta text-fg-muted">{label}</dt>
      <dd className="min-w-0">{children}</dd>
    </div>
  );
}
