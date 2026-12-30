import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "JAMT | Mars Outpost Mission Trainer",
  description: "Prepare for your Mars outpost mission.",
  icons: { icon: "/favicon.svg", shortcut: "/favicon.svg" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
