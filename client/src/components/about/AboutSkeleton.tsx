import Layer from "@/components/ui/Layer";

const lines = ["w-full", "w-2/3", "w-5/6", "w-3/4", "w-1/2"];

export default function AboutSkeleton() {
  return (
    <Layer as="article" className="flex flex-col gap-4 px-10 py-8">
      <div className="h-10 w-1/4 animate-pulse rounded-tile bg-layer-inner" />
      {lines.map((width, i) => (
        <div
          key={i}
          className={`h-4 animate-pulse rounded-tile bg-layer-inner ${width}`}
        />
      ))}
    </Layer>
  );
}
