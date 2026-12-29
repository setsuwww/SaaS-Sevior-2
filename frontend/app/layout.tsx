import type { Metadata } from "next";
import { Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { TooltipProvider } from "@/_components/ui/tooltip";
import { AuthProvider } from "@/_providers/AuthProvider";
import { cn } from "@/_lib/utils";
import { Toaster } from "@/_components/ui/sonner";
import { QueryProvider } from "@/_providers/QueryProvider";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-plus-jakarta",
  weight: ["400", "500", "600", "700", "800"],
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
  title: "Sevior | Multi-Tenant Agency & Project SaaS",
  description: "Delivery Intelligence Software-as-a-Service for modern development agencies.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={cn("font-sans", plusJakarta.variable, jetbrainsMono.variable)}
    >
      <body className="antialiased bg-ivory-200 text-charcoal-900 dark:bg-charcoal-950 dark:text-ivory-100 selection:bg-forest-200 selection:text-charcoal-900">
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
