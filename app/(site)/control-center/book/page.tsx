"use client";
import Link from "next/link";
import SiteHeader from "@/components/SiteHeader";
import AdminGate from "@/components/AdminGate";
import BookViewer from "@/components/BookViewer";

/** The Neti Bala Siksha book: how the website was built and how every part works. Opens with the Control Center PIN. */
export default function BookPage() {
  return (
    <AdminGate title="📖 The Neti Bala Siksha Book">
      <div className="main book-main">
        <div className="no-print">
          <SiteHeader />
          <p className="small cc-back"><Link href="/control-center">← Control Center</Link></p>
          <h1 className="cc-title"><span className="a">The</span> <span className="b">Book</span></h1>
          <p className="cc-te">నేటి బాల శిక్ష పుస్తకం · how this website was built</p>
        </div>
        <BookViewer />
      </div>
    </AdminGate>
  );
}
