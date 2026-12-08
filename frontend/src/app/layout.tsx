import type { Metadata } from "next";
import { Cormorant_Garamond, DM_Sans } from "next/font/google";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-serif",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
});

export const metadata: Metadata = {
  title: "KALA — Coffee & Moments",
  description: "Every Moment Matters. Make Time for Good Coffee.",
  icons: {
    icon: "/images/kala-monogram.png",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id" className={`${cormorant.variable} ${dmSans.variable}`}>
      <body className="bg-[#F3EBDD] text-[#211C19] font-sans antialiased selection:bg-[#A47755] selection:text-[#F3EBDD]">
        {children}
      </body>
    </html>
  );
}