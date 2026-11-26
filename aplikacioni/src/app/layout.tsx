import type { Metadata } from "next";
import "./globals.css";
import Pwa from "@/components/Pwa";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { lexoNjoftimet } from "@/lib/kerkesat";
import Njoftimet, { type Njoftim } from "@/components/Njoftimet";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "RideShare",
  description: "Udhëtime të përbashkëta për AAB",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  let aktiv = false;
  let njoftimet: Njoftim[] = [];
  try {
    aktiv = Boolean((await getServerSession(authOptions))?.user?.id);
    if (aktiv) njoftimet = await lexoNjoftimet();
  } catch {
    // Public pages stay available if auth or the notification migration is unavailable.
  }
  return (
    <html lang="sq">
      <body>
        <Pwa />
        <Njoftimet fillimisht={njoftimet} aktiv={aktiv} />
        {children}
      </body>
    </html>
  );
}

