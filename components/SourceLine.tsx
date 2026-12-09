import { formatCheckedDate, type Source } from "@/data/sources";

export function SourceLine({
  source,
  checkedAt,
  className = "",
}: {
  source: Source;
  checkedAt: string;
  className?: string;
}) {
  return (
    <p className={`text-xs leading-relaxed text-neutral-500 ${className}`}>
      Source:{" "}
      <a
        href={source.url}
        className="underline hover:text-neutral-800"
        target="_blank"
        rel="noreferrer noopener"
      >
        {source.name}
      </a>{" "}
      · Checked {formatCheckedDate(checkedAt)}
    </p>
  );
}
