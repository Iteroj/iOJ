import type { ReactNode } from "react";

/** Buttons at the bottom of a sidebar info card, below a divider. */
export default function ButtonRow({ children }: { children: ReactNode }) {
  // Equal widths while the labels fit; min-w-fit keeps each on one line, so a longer
  // locale (English "View problem") wraps the row instead of overflowing.
  return (
    <div
      className="flex flex-wrap gap-2.5 border-t border-line pt-card-y-edge
        *:min-w-fit *:grow *:basis-0"
    >
      {children}
    </div>
  );
}
