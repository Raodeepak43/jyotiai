import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Free Kundli — JyotiAI",
  description:
    "Generate an instant, accurate Vedic birth chart. Built on the same engine as the JyotiAI app.",
};

export default function FreeKundliLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
