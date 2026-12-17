import { MAKER } from "@/lib/seo";

/** Footer credit: who built the website. */
export default function MadeBy() {
  return (
    <p className="made-by">
      Website developed by <a href={MAKER.url} target="_blank" rel="noreferrer"><b>{MAKER.name}</b></a>
    </p>
  );
}
