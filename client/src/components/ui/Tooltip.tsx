import { useState, type ReactNode } from "react";
import arrowUrl from "@/assets/tooltip-arrow.svg";

type TooltipProps = {
  label: ReactNode;
  children: ReactNode;
  className?: string;
  /** Text style of the bubble. */
  labelClassName?: string;
  /** Left-align the label with the anchor, wrap it at the anchor's width and keep its line breaks, for left-aligned text cells. */
  wrap?: boolean;
  /** Cut `children` to one line with an ellipsis and show the bubble only when they overflow. The anchor becomes a block. */
  truncate?: boolean;
};

/** Shows `label` above `children` on hover. */
export default function Tooltip({
  label,
  children,
  className = "",
  labelClassName = "text-number",
  wrap = false,
  truncate = false,
}: TooltipProps) {
  const [overflowing, setOverflowing] = useState(false);

  return (
    <span
      className={`group/tooltip relative ${truncate ? "block" : ""}
        ${className}`}
    >
      {truncate ? (
        // Clipped inside the anchor, so the overflow clip does not cut off the bubble.
        // Measured on hover, the only time the bubble shows, so no ResizeObserver is needed.
        <span
          className="block truncate"
          onMouseEnter={(event) => {
            const { scrollWidth, clientWidth } = event.currentTarget;
            setOverflowing(scrollWidth > clientWidth);
          }}
        >
          {children}
        </span>
      ) : (
        children
      )}
      {(!truncate || overflowing) && (
        <span
          role="tooltip"
          className={`pointer-events-none invisible absolute bottom-full z-30
          mb-1 flex flex-col items-center opacity-0 transition-opacity
          group-hover/tooltip:visible group-hover/tooltip:opacity-100
          ${wrap ? "left-0 w-max max-w-full" : "left-1/2 -translate-x-1/2"}`}
        >
          {/* Cell text starts at the left edge, so a bubble centered on a full-width anchor would sit off a short label. */}
          <span
            className={`rounded-md bg-fg px-2 py-1 text-fg-inverse
            ${wrap ? "wrap-break-word whitespace-pre-line" : "whitespace-nowrap"}
            ${labelClassName}`}
          >
            {label}
          </span>
          {/* The arrow file has a fixed fill; masking it lets it follow bg-fg in dark mode. */}
          <span
            className="h-1.25 w-2.5 bg-fg"
            style={{ maskImage: `url("${arrowUrl}")`, maskSize: "100% 100%" }}
          />
        </span>
      )}
    </span>
  );
}
