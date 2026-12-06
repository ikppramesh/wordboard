import Contact from "@/components/Contact";
import Tabs from "@/components/Tabs";
import SiteHeader from "@/components/SiteHeader";
import ActivityCard from "@/components/ActivityCard";
import MadeBy from "@/components/MadeBy";
import { getActivities } from "@/lib/store";
import { pageAlternates } from "@/lib/seo";

export const dynamic = "force-dynamic";
export const metadata = { title: "Children Activities · పిల్లల కార్యకలాపాలు", alternates: pageAlternates("/activities") };

export default async function Activities() {
  const items = await getActivities();

  return (
    <div className="main act-main">
      <SiteHeader />
      <Tabs active="activities" />
      <h1 className="act-title"><span className="a">Children</span> <span className="b">Activities</span> <span className="te">పిల్లల కార్యకలాపాలు</span></h1>
      <p className="muted small act-intro">Activities from our Instagram and YouTube, for learning English at home and in class. Tap a card to open it.</p>

      {items.length ? (
        <div className="act-grid">
          {items.map((it) => <ActivityCard key={it.id} item={it} />)}
        </div>
      ) : (
        <p className="muted">No activities posted yet. Check back soon.</p>
      )}

      <footer className="paper-foot">
        <span>Have an activity to share? Write to us:</span>
        <Contact compact />
        <MadeBy />
      </footer>
    </div>
  );
}
