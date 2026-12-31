import type { Metadata, Viewport } from "next";
import "./globals.css";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Web22cen",
    template: "%s | Web22cen",
  },
  description:
    "Web22cen: situs dengan CMS mandiri untuk menulis, mengunggah, dan menerbitkan konten dari mana saja.",
  openGraph: {
    type: "website",
    locale: "id_ID",
    siteName: "Web22cen",
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: "#1f4de8",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}
