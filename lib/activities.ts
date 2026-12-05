export type Activity = {
  id: string;
  date: string; // YYYY-MM-DD
  title: string;
  summary: string;
  link: string; // https:// link to an Instagram post/reel, YouTube video or any other page
};

export type Platform = { key: "instagram" | "youtube" | "facebook" | "web"; name: string; icon: string };

/** Works out the platform from the link, for the badge and the button text. */
export function platformOf(link: string): Platform {
  let host = "";
  try { host = new URL(link).hostname.replace(/^www\./, ""); } catch { /* not a URL */ }
  if (host === "instagram.com" || host.endsWith(".instagram.com")) return { key: "instagram", name: "Instagram", icon: "📸" };
  if (host === "facebook.com" || host.endsWith(".facebook.com") || host === "fb.com" || host === "fb.watch") return { key: "facebook", name: "Facebook", icon: "📘" };
  if (host === "youtube.com" || host.endsWith(".youtube.com") || host === "youtu.be") return { key: "youtube", name: "YouTube", icon: "▶️" };
  return { key: "web", name: host || "Website", icon: "🔗" };
}

/** YouTube video id (watch, youtu.be, shorts) so the card can show a thumbnail. */
export function youtubeId(link: string): string | null {
  try {
    const u = new URL(link);
    const host = u.hostname.replace(/^www\./, "");
    let id: string | null = null;
    if (host === "youtu.be") id = u.pathname.slice(1).split("/")[0];
    else if (host === "youtube.com" || host.endsWith(".youtube.com")) id = u.searchParams.get("v") || u.pathname.match(/^\/(?:shorts|embed)\/([\w-]+)/)?.[1] || null;
    return id && /^[\w-]{6,}$/.test(id) ? id : null;
  } catch {
    return null;
  }
}
