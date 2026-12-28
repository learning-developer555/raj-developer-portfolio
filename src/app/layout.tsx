import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./globals.css";

const title = "Raj Patel · Golang & Python Developer";
const description = "Raj Patel is a Golang and Python developer with about seven years of experience in backend engineering, distributed systems, AWS and Azure, and applied generative AI.";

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
