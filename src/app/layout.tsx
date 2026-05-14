import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { ThemeProvider } from "next-themes";
import { QueryClientProvider } from "@/components/providers/query-provider";
import "./globals.css";
import { Toaster } from "@/components/ui/sonner";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Don Phisher | Enterprise Security Awareness Platform",
  description:
    "Don Phisher by Cysec Don — Enterprise-grade security awareness training and ethical phishing simulation platform. Protect your organization with realistic threat simulations.",
  keywords: [
    "Don Phisher",
    "Cysec Don",
    "phishing simulation",
    "security awareness",
    "enterprise security",
    "phishing training",
    "SOC 2",
    "GDPR",
    "incident response",
  ],
  authors: [{ name: "Cysec Don" }],
  icons: {
    icon: "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>🛡️</text></svg>",
  },
  openGraph: {
    title: "Don Phisher | Enterprise Security Awareness Platform",
    description:
      "Enterprise-grade security awareness training and ethical phishing simulation platform by Cysec Don",
    siteName: "Don Phisher",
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
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem
          disableTransitionOnChange
        >
          <QueryClientProvider>
            {children}
            <Toaster />
          </QueryClientProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
