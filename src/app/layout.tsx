import type { Metadata, Viewport } from "next";
import "./globals.css";
import { AppShell } from "@/components/shell/AppShell";
import { THEME_BOOT } from "@/lib/prefs";
import { FAMILY_BOOT } from "@/lib/family";

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export const metadata: Metadata = {
  title: "STRATA — Mining & DGMS Field Mastery",
  description:
    "Interactive B.Tech Mining Engineering and DGMS statutory mastery: field theory, physics labs, equation forging, numerical workbenches and shift-crisis simulations.",
  manifest: `${BASE}/manifest.json`,
  icons: {
    icon: [{ url: `${BASE}/icon.svg`, type: "image/svg+xml" }, { url: `${BASE}/icon-192.png`, sizes: "192x192" }],
    apple: [{ url: `${BASE}/apple-touch-icon.png`, sizes: "180x180" }],
  },
  appleWebApp: { capable: true, title: "STRATA", statusBarStyle: "black-translucent" },
};

export const viewport: Viewport = {
  themeColor: "#141414",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen" suppressHydrationWarning>
        <script suppressHydrationWarning dangerouslySetInnerHTML={{ __html: THEME_BOOT }} />
        <script suppressHydrationWarning dangerouslySetInnerHTML={{ __html: FAMILY_BOOT }} />
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
