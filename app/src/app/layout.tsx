import type { Metadata } from "next";
import "./globals.css";
import { Schibsted_Grotesk, Newsreader } from "next/font/google";
import { TooltipProvider } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

const sans = Schibsted_Grotesk({ subsets: ["latin"], variable: "--font-sans" });
const serif = Newsreader({ subsets: ["latin"], style: "italic", variable: "--font-newsreader" });
const serifUp = Newsreader({ subsets: ["latin"], variable: "--font-newsreader-up" });

export const metadata: Metadata = {
  title: "Vector Lab — 3D linear algebra viewer",
  description: "Interactive 3D vector addition, linear combinations, dot and cross products, and matrix transformations.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={cn("dark font-sans antialiased", sans.variable, serif.variable, serifUp.variable)} suppressHydrationWarning>
      <body><TooltipProvider>{children}</TooltipProvider></body>
    </html>
  );
}
