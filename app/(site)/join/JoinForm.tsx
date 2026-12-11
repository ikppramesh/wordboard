"use client";
import Link from "next/link";
import { JoinClass } from "@/components/Sidebar";
import { useProgress } from "@/lib/progress";

export default function JoinForm() {
  const { progress, ready, setStudent } = useProgress();
  if (!ready) return <p className="muted">Loading…</p>;
  return (
    <div className="panel">
      <JoinClass student={progress.student} onJoin={setStudent} startOpen />
      {progress.student && <p><Link className="btn primary" href="/day/today">Open today’s word ▶</Link></p>}
    </div>
  );
}
