import type { Metadata, Viewport } from "next";
import { Geist } from "next/font/google";
import { FirebaseGuard } from "@/components/FirebaseGuard";
import { PWARegister } from "@/components/PWARegister";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "FeeTrack",
  description: "Fee reminder app for small business owners",
  applicationName: "FeeTrack",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "FeeTrack",
  },
  formatDetection: {
    telephone: false,
  },
  manifest: "/manifest.webmanifest",
  icons: {
    icon: "/icon.svg",
    apple: "/icon.svg",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: "cover",
  themeColor: "#1a1a2e",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${geistSans.variable} h-full`}>
      <body className="min-h-dvh bg-gray-50 font-sans text-gray-900 antialiased">
        <FirebaseGuard>{children}</FirebaseGuard>
        <PWARegister />
      </body>
    </html>
  );
}
