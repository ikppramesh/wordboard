import { AUTHOR } from "@/lib/dates";

/** Footer credit: who built the website. */
export default function MadeBy() {
  return (
    <p className="made-by">
      Website made by <b>{AUTHOR}</b>
    </p>
  );
}
