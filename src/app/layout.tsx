import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "AI Receptionist Dashboard",
  description:
    "Demo dashboard: AI chat, WhatsApp, leads, appointments, analytics — Next.js, Firebase, OpenAI.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      translate="no"
      className={`${geistSans.variable} ${geistMono.variable} notranslate h-full antialiased`}
      data-gramm="false"
      data-gramm_editor="false"
      data-grammarly="false"
      data-enable-grammarly="false"
      data-grammarly-ignore="true"
      suppressHydrationWarning
    >
      <head>
        <meta name="google" content="notranslate" />
      </head>
      <body
        className="min-h-full flex flex-col notranslate"
        translate="no"
        data-gramm="false"
        data-gramm_editor="false"
        data-grammarly="false"
        data-enable-grammarly="false"
        data-grammarly-ignore="true"
        suppressHydrationWarning
      >
        {children}
      </body>
    </html>
  );
}
