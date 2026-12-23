import Layer from "@/components/ui/Layer";

const rows = ["w-full", "w-full", "w-2/3"];

export default function SubmissionSkeleton() {
  return (
    <div className="flex items-start gap-5 max-lg:flex-col">
      <Layer
        as="article"
        className="flex min-w-0 flex-1 flex-col gap-3.5 px-10 py-8
          max-lg:w-full"
      >
        <div className="h-10 w-1/3 animate-pulse rounded-tile bg-layer-inner" />
        <div
          className="mb-6 h-5 w-1/2 animate-pulse rounded-tile bg-layer-inner"
        />
        {rows.map((width, i) => (
          <div
            key={i}
            className={`h-8.5 animate-pulse rounded-tile bg-layer-inner
            ${width}`}
          />
        ))}
      </Layer>
      <aside
        className="flex w-82.5 shrink-0 flex-col gap-grid-gap max-lg:w-full"
      >
        <Layer className="h-76 animate-pulse" />
      </aside>
    </div>
  );
}
