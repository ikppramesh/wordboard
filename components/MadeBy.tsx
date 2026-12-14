import { MAKER } from "@/lib/seo";

/** Footer credit: who built the website. */
export default function MadeBy() {
  return (
    <p className="made-by">
      Website made by <b>{MAKER.name}</b>
    </p>
  );
}
