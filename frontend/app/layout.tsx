import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Sevior — Multi-Tenant Agency & Project Management",
  description: "Enterprise agency and software engineering operations platform.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-snow-100 text-espresso-900 antialiased">
        {children}
      </body>
    </html>
  );
}
