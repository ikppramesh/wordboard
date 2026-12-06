import { MAKER } from "@/lib/seo";

/** Footer credit: who built the website. */
export default function MadeBy() {
  return (
    <p className="made-by">
      Website made by <a href={MAKER.url} target="_blank" rel="noreferrer">{MAKER.name}</a>
    </p>
  );
}
