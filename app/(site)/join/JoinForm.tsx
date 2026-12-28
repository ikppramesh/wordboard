"use client";
import Link from "next/link";
import { JoinClass } from "@/components/Sidebar";
import { openClassNumber } from "@/lib/classes";
import { useProgress } from "@/lib/progress";
import { gradeName } from "@/lib/spellbee";

export default function JoinForm() {
  const { progress, ready, setStudent } = useProgress();
  if (!ready) return <p className="muted">Loading…</p>;
  const n = progress.student ? openClassNumber(progress.student.classCode) : null;
  // Spell Bee books exist for classes 6 to 10.
  const bee = n && n >= 6 ? n : null;
  return (
    <>
      <div className="panel">
        <JoinClass student={progress.student} onJoin={setStudent} startOpen />
      </div>
      {progress.student && (
        <div className="panel">
          <h2>{n ? `Class ${n} activities` : "Your activities"}</h2>
          <div className="join-acts">
            <Link className="btn primary" href="/day/today">📘 Today’s word and quiz</Link>
            {n && !bee ? null : <Link className="btn primary" href={bee ? `/spell-bee/${bee}` : "/spell-bee"}>🐝 Spell Bee{bee ? ` · ${gradeName(bee)}` : ""}</Link>}
            <Link className="btn primary" href="/weekly-test">📝 Weekly test</Link>
            <Link className="btn" href="/library">📚 Library</Link>
          </div>
        </div>
      )}
    </>
  );
}
