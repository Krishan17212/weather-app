import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import type { ReactNode } from "react";
import Providers from "./providers";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
  title: "WeatherLens",
  description: "Current weather, the next 24 hours and a 5-day forecast for any city.",
  openGraph: {
    title: "WeatherLens",
    description: "Current weather, the next 24 hours and a 5-day forecast for any city.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "WeatherLens",
    description: "Current weather, the next 24 hours and a 5-day forecast for any city.",
  },
};

export const viewport: Viewport = {
  themeColor: "#0b1220",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" data-scene="cloudy" className={inter.variable} suppressHydrationWarning>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
