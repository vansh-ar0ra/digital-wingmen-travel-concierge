import type { Metadata } from "next";
import "./globals.css";
import "ol/ol.css";
import { Toaster } from "sonner";
import { AppLayoutWrapper } from "@/components/app-layout-wrapper";

export const metadata: Metadata = {
  title: "Digital Wingmen",
  description: "High-Agency Travel Workspace",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full" suppressHydrationWarning>
      <body className="h-full" suppressHydrationWarning>
        <AppLayoutWrapper>
          {children}
        </AppLayoutWrapper>
        <Toaster position="bottom-right" theme="dark" />
      </body>
    </html>
  );
}
