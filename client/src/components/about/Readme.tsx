import CopyButton from "@/components/ui/CopyButton";
import { highlightCode } from "@/lib/highlight";
import type { MarkdownBlock } from "@/lib/markdown";

/** Renders blocks from `parseMarkdown` the way GitHub lays out a README. */
export default function Readme({ blocks }: { blocks: MarkdownBlock[] }) {
  return (
    <div className="readme">
      {blocks.map((block, i) =>
        block.kind === "code" ? (
          <ReadmeCode key={i} code={block.code} language={block.language} />
        ) : (
          // `contents` lets margins collapse between elements of neighboring blocks.
          <div
            key={i}
            className="contents"
            dangerouslySetInnerHTML={{ __html: block.html }}
          />
        ),
      )}
    </div>
  );
}

// CodeBlock's language header has no counterpart on GitHub, which only overlays a copy button.
function ReadmeCode({ code, language }: { code: string; language: string }) {
  const highlighted = highlightCode(code, language);
  return (
    <div className="group relative">
      <pre>
        {highlighted ? (
          <code dangerouslySetInnerHTML={{ __html: highlighted.html }} />
        ) : (
          <code>{code}</code>
        )}
      </pre>
      <div
        className="absolute top-2 right-2 rounded-md bg-layer px-2 py-1
          opacity-0 group-focus-within:opacity-100 group-hover:opacity-100
          pointer-coarse:opacity-100"
      >
        <CopyButton text={code} />
      </div>
    </div>
  );
}
