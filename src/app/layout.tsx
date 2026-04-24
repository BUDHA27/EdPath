import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { Providers } from "@/components/providers";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "EdPath — Find every scholarship you're eligible for",
    template: "%s · EdPath",
  },
  description:
    "EdPath matches your profile to scholarships, skill programs, and loans across India — and shows you exactly what education does for your future earnings.",
  keywords: [
    "scholarship",
    "India",
    "government schemes",
    "education",
    "financial aid",
    "SC ST OBC scholarship",
    "AICTE",
    "UGC",
  ],
};

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const session = await getServerSession(authOptions);

  return (
    <html lang="en" className={`${inter.variable} ${jetbrains.variable}`} suppressHydrationWarning>
      <body className="min-h-screen antialiased">
        <Providers session={session}>{children}</Providers>
      </body>
    </html>
  );
}
