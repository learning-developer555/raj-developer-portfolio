import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./globals.css";

const title = "Raj Patel · Go Backend & Generative AI";
const description = "Raj Patel is a Go backend engineer with about 7 years of software development experience. Explore case studies in event-driven pipelines, incident investigation, and generative AI.";

export const metadata: Metadata = {
  title,
  description,
  openGraph: { type: "website", title, description },
};

export const viewport: Viewport = { themeColor: "#0c0d15", colorScheme: "dark" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body id="top">{children}</body>
    </html>
  );
}
