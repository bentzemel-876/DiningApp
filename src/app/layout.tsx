import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Hallpass",
  description: "Track calories and protein at Michigan dining halls.",
  appleWebApp: { capable: true, title: "Hallpass", statusBarStyle: "black-translucent" },
};

export const viewport: Viewport = {
  themeColor: "#00274C",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
