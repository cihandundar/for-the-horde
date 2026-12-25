import React from "react";
import type { Metadata } from "next";
import { Montserrat } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/navbar/Navbar";
import Footer from "@/components/footer/Footer";
import NextAuthSessionProvider from "../../providers/NextAuthSessionProvider";
import ToastProvider from "../../providers/ToastProvider";
import StoreProvider from "./StoreProvider";
import StoreOnly from "@/components/admin/StoreOnly";
import Cta from "@/components/cta/Cta";

const montserrat = Montserrat({
  subsets: ["latin"],
  variable: "--font-montserrat",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Warcraft",
  description: "Smartphones, accessories and tech gadgets.",
};

// Statically generated pages pick up content changes within a minute even without a save in the panel.
export const revalidate = 60;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${montserrat.variable} antialiased`}>
        <StoreProvider>
          <NextAuthSessionProvider>
            <StoreOnly><Navbar /></StoreOnly>
            <ToastProvider />
            {children}
          </NextAuthSessionProvider>
          <StoreOnly>
            <Cta />
            <Footer />
          </StoreOnly>
        </StoreProvider>
      </body>
    </html>
  );
}
