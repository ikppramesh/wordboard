"use client";
import dynamic from "next/dynamic";

// The helper's code (and its chat state) loads after the page is shown, so the home page renders faster on phones.
const Chatbot = dynamic(() => import("./Chatbot"), { ssr: false });

export default function ChatbotLoader() {
  return <Chatbot />;
}
