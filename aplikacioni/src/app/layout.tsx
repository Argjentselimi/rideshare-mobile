import type { Metadata } from "next";
import { Suspense } from "react";
import "./globals.css";
import Pwa from "@/components/Pwa";
import NjoftimetAktive from "@/components/NjoftimetAktive";

export const metadata: Metadata = {
  title: "RideShare",
  icons: {
    icon: "/icons/icon-192.png",
    apple: "/icons/icon-192.png",
  },
  description: "Udhëtime të përbashkëta për AAB",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="sq">
      <body>
        <Pwa />
        <Suspense fallback={null}>
          <NjoftimetAktive />
        </Suspense>
        {children}
      </body>
    </html>
  );
}

