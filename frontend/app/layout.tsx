import type { Metadata } from "next";
import { Geist_Mono, Instrument_Sans, Space_Grotesk } from "next/font/google";
import "./globals.css";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/_providers/AuthProvider";
import { cn } from "@/_lib/utils";
import { Toaster } from "@/components/ui/sonner";
import { QueryProvider } from "@/_providers/QueryProvider";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-grotesk",
  weight: ["400", "500", "600", "700"],
});

const instrumentSans = Instrument_Sans({
  subsets: ["latin"],
  variable: "--font-instrument",
  weight: ["400", "500", "600", "700"],
});

const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Sevior | Multi-Tenant Agency & Project SaaS",
  description:
    "Delivery Intelligence Software-as-a-Service for modern development agencies.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={cn(
        "font-sans",
        spaceGrotesk.variable,
        instrumentSans.variable,
        geistMono.variable
      )}
    >
      <body className="antialiased bg-snow-100 text-espresso-900 dark:bg-espresso-950 dark:text-snow-100 selection:bg-brown-200 selection:text-espresso-900">
        <QueryProvider>
          <AuthProvider>
            <TooltipProvider>
              <Toaster />
              {children}
            </TooltipProvider>
          </AuthProvider>
        </QueryProvider>
      </body>
    </html>
  );
}
