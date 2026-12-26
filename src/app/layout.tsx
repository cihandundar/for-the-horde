import React from "react";
import type { Metadata } from "next";
import { Cinzel, Manrope } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/navbar/Navbar";
import Footer from "@/components/footer/Footer";
import NextAuthSessionProvider from "../../providers/NextAuthSessionProvider";
import ToastProvider from "../../providers/ToastProvider";
import StoreProvider from "./StoreProvider";
import StoreOnly from "@/components/admin/StoreOnly";
import Announcement from "@/components/layout/Announcement";
import CartDrawer from "@/components/cart/CartDrawer";
import { getCategoryTiles } from "@/lib/products";

const manrope = Manrope({
  subsets: ["latin", "latin-ext"],
  variable: "--font-manrope",
});

const cinzel = Cinzel({
  subsets: ["latin", "latin-ext"],
  weight: "700",
  variable: "--font-cinzel",
});

export const metadata: Metadata = {
  title: "Warcraft",
  description: "Akıllı telefon, aksesuar ve teknoloji ürünleri.",
};

// Statically generated pages pick up content changes within a minute even without a save in the panel.
export const revalidate = 60;

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const categories = await getCategoryTiles();

  return (
    <html lang="tr" className={`${manrope.variable} ${cinzel.variable}`}>
      <body className="antialiased">
        <StoreProvider>
          <NextAuthSessionProvider>
            <StoreOnly>
              <Announcement />
              <Navbar categories={categories} />
              <CartDrawer />
            </StoreOnly>
            <ToastProvider />
            {children}
          </NextAuthSessionProvider>
          <StoreOnly>
            <Footer />
          </StoreOnly>
        </StoreProvider>
      </body>
    </html>
  );
}
