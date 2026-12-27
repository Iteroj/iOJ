type MetricProps = {
  /** Formatted text, e.g. "32.3 MB"; the part after the space is drawn as the unit. */
  text: string;
};

/** Measured value with a lighter unit. */
export default function Metric({ text }: MetricProps) {
  const [value, unit] = text.split(" ");
  return (
    // Block, because an inline value also gets the <dd>'s own 24px line box.
    <span className="block font-mono text-label text-fg">
      {value}
      {unit && <span className="ml-1 font-normal text-fg-muted">{unit}</span>}
    </span>
  );
}
