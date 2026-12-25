import { createFileRoute } from "@tanstack/react-router";
import AboutSkeleton from "@/components/about/AboutSkeleton";
import Readme from "@/components/about/Readme";
import Layer from "@/components/ui/Layer";
import { parseMarkdown } from "@/lib/markdown";
import readme from "../../../README.md?raw";

const blocks = parseMarkdown(
  readme,
  "https://github.com/Iteroj/iOJ/blob/main/",
);

function AboutPage() {
  return (
    <Layer as="article" className="px-10 py-8 max-sm:px-5">
      {/* The README is Chinese in every UI language. */}
      <div lang="zh-CN">
        <Readme blocks={blocks} />
      </div>
    </Layer>
  );
}

export const Route = createFileRoute("/about")({
  staticData: { pageWidth: "compact" },
  component: AboutPage,
  // The page shares the Markdown and KaTeX chunk with the problem page, slow on a first visit.
  pendingComponent: AboutSkeleton,
  pendingMs: 0,
  pendingMinMs: 0,
});
