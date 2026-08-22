import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "NAVYA — Post-Harvest Intelligence",
  description: "Preserving the value of every harvest. AI-powered produce deterioration monitoring.",
  manifest: "/manifest.json",
};

export const viewport: Viewport = {
  themeColor: "#1B3A2D",
};

import { Providers } from "@/components/providers";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="h-full">
      <body className="h-full antialiased">
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  );
}
