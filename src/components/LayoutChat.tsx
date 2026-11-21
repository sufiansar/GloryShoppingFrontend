"use client";

import dynamic from "next/dynamic";

const FloatingChatButtonImproved = dynamic(
  () =>
    import("@/components/modules/Chat/FloatingChatButton.improved").then(
      (mod) => mod.FloatingChatButtonImproved
    ),
  { ssr: false }
);

export function LayoutChat() {
  return <FloatingChatButtonImproved displayName="Glory Chat Support" />;
}
