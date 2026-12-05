import ChalkLoader from "@/components/ChalkLoader";

/** Shown while any page of the site is loading (the route-level loading state). */
export default function Loading() {
  return (
    <div className="main route-loading">
      <ChalkLoader full />
    </div>
  );
}
