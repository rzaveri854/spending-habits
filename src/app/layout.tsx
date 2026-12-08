import type { Metadata, Viewport } from "next";
import { Shell } from "../components/tally";
import "./globals.css";

export const metadata: Metadata = {
  title: "Tally | Personal budget",
  description: "A simple daily transaction review and monthly budget.",
  applicationName: "Tally",
  appleWebApp: { capable: true, title: "Tally", statusBarStyle: "default" },
  icons: { icon: "/tally-192.png", apple: "/tally-180.png" },
};

export const viewport: Viewport = {
  themeColor: "#fff6ef",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body><Shell>{children}</Shell></body></html>;
}
