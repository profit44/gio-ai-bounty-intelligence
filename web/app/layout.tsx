import "./globals.css";
import type { Metadata, Viewport } from "next";
export const metadata: Metadata = { title: "GIO AI Bounty Intelligence", description: "Find Opportunities. Verify Rewards. Execute Smarter. — on X Layer × TapeOut" };
export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#07090f" };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (<html lang="en"><body>{children}</body></html>);
}
