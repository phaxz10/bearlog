import type { Metadata } from "next";
import {
  JetBrains_Mono,
  Plus_Jakarta_Sans,
  Source_Serif_4,
} from "next/font/google";
import { cookies } from "next/headers";
import { QueryProvider } from "@/components/providers/query-provider";
import { SonnerProvider } from "@/components/providers/sonner-provider";
import "./globals.css";
import Script from "next/script";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://bearlog.app";

const plusJakartaSans = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta-sans",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
});

const sourceSerif = Source_Serif_4({
  variable: "--font-source-serif",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "BearLog",
    template: "%s | BearLog",
  },
  description: "Tell your users what changed. Keep your wallet.",
  applicationName: "BearLog",
  keywords: [
    "changelog",
    "product updates",
    "embeddable widget",
    "release notes",
    "indie developers",
    "saas",
  ],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    url: "/",
    title: "BearLog",
    description: "Tell your users what changed. Keep your wallet.",
    siteName: "BearLog",
    images: [
      {
        url: "/og.png",
        width: 1200,
        height: 630,
        alt: "BearLog - Your changelog. Without the bloat.",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "BearLog",
    description: "Tell your users what changed. Keep your wallet.",
    images: ["/og.png"],
  },
  robots: {
    index: true,
    follow: true,
  },
  icons: {
    icon: [
      { url: "/logo.webp", type: "image/webp" },
      { url: "/android-icon-192x192.png", sizes: "192x192", type: "image/png" },
    ],
    apple: [
      { url: "/apple-icon-180x180.png", sizes: "180x180", type: "image/png" },
    ],
    shortcut: ["/apple-icon.png"],
  },
};

type ThemeMode = "light" | "dark";

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const cookieStore = await cookies();
  const theme = cookieStore.get("theme");
  const themeMode: ThemeMode =
    theme?.value === "dark" || theme?.value === "light" ? theme.value : "light";

  return (
    <html lang="en" data-theme={themeMode} suppressHydrationWarning>
      {process.env.NODE_ENV === "development" && (
        <head>
          <Script
            src="//unpkg.com/react-scan/dist/auto.global.js"
            crossOrigin="anonymous"
            strategy="beforeInteractive"
          />
        </head>
      )}
      <body
        className={`${plusJakartaSans.variable} ${jetbrainsMono.variable} ${sourceSerif.variable} font-sans antialiased`}
      >
        <QueryProvider>
          {children}
          <SonnerProvider />
        </QueryProvider>
        <Script
          src="https://app.lemonsqueezy.com/js/lemon.js"
          strategy="afterInteractive"
        />
        <script
          src="https://www.bearlog.app/widget.js"
          data-project="bearlog"
          data-mode="floating"
          data-position="bottom-right"
          data-color="#8b5e3c"
          data-text="What's New"
          defer
        ></script>
      </body>
    </html>
  );
}
