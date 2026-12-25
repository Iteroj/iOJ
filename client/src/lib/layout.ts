export type PageWidth = "wide" | "reading" | "compact";

export const pageWidthClass: Record<PageWidth, string> = {
  wide: "max-w-325", // 1300px
  reading: "max-w-300", // 1200px
  compact: "max-w-240", // 960px
};
