import SiteHeader from "@/components/SiteHeader";
import JoinForm from "./JoinForm";
import { pageAlternates } from "@/lib/seo";

export const metadata = { title: "Join your class · మీ తరగతిలో చేరండి", alternates: pageAlternates("/join") };

export default function Join() {
  return (
    <div className="main sec-main">
      <SiteHeader />
      <h1>🏫 Join your class</h1>
      <p className="muted">Type your name and the class code your teacher gave you. Your teacher will then see the words you learn.</p>
      <JoinForm />
    </div>
  );
}
