import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "AI Chat Hub - Multi-Model AI Assistant",
  description: "Advanced chatbot platform powered by OpenAI and Anthropic AI models. Features admin panel, model management, and real-time streaming.",
  keywords: ["AI Chat", "OpenAI", "Anthropic", "Chatbot", "GPT-4", "Claude", "AI Assistant"],
  authors: [{ name: "AI Chat Hub Team" }],
  icons: {
    icon: "https://z-cdn.chatglm.cn/z-ai/static/logo.svg",
  },
  openGraph: {
    title: "AI Chat Hub",
    description: "Multi-model AI assistant platform with advanced admin controls",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground`}
      >
        {children}
        <Toaster />
      </body>
    </html>
  );
}
