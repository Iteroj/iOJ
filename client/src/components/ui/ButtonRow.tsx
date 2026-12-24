import type { ReactNode } from "react";

// Equal widths while the labels fit; min-w-fit keeps each on one line, so a longer
// locale (English "View problem") wraps the row instead of overflowing.
export default function ButtonRow({ children }: { children: ReactNode }) {
  return (
    <div className="flex flex-wrap gap-2.5 *:min-w-fit *:grow *:basis-0">
      {children}
    </div>
  );
}
