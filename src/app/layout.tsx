import type { Metadata, Viewport } from "next";
import { Inter, Noto_Sans_Kannada } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/layout/Providers";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const notoKannada = Noto_Sans_Kannada({
  subsets: ["kannada", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-kannada",
  display: "swap",
});

const appUrl = process.env.NEXT_PUBLIC_APP_URL || "https://vidyapath.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(appUrl),
  title: {
    default: "VidyaPath — School Management & Student Discovery Platform",
    template: "%s | VidyaPath",
  },
  description:
    "VidyaPath is a bilingual (English & Kannada) school management and student development platform connecting academic progress, student interests, school activities, and teacher mentorship.",
  manifest: "/manifest.json",
  icons: {
    icon: "/icon.svg",
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: appUrl,
    siteName: "VidyaPath",
    title: "VidyaPath — School Management & Student Discovery Platform",
    description:
      "Every Student Has a Journey. Bilingual school administration and holistic student discovery platform.",
  },
  twitter: {
    card: "summary_large_image",
    title: "VidyaPath — School Management & Student Discovery Platform",
    description:
      "Every Student Has a Journey. Bilingual school administration and holistic student discovery platform.",
  },
};

export const viewport: Viewport = {
  themeColor: "#1E3A8A",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${notoKannada.variable}`}>
      <body className="min-h-screen antialiased bg-[#F8FAFC] text-slate-900">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
