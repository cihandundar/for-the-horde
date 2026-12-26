"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import React, { useEffect } from "react";
import type { IconType } from "react-icons";
import { FiGrid, FiHeart, FiSearch, FiSettings, FiShoppingCart, FiUser } from "react-icons/fi";
import { useSelector } from "react-redux";
import { RootState } from "@/redux/store";
import type { CategoryTile } from "@/lib/products";
import MobileMenu from "./MobileMenu";

const PAGE_TITLES: Record<string, string> = {
    "/": "Ana sayfa",
    "/home": "Ana sayfa",
    "/about-us": "Hakkımızda",
    "/blog": "Blog",
    "/contact-us": "İletişim",
    "/products": "Ürünler",
    "/favorites": "Favorilerim",
    "/profile": "Hesabım",
    "/cart": "Sepetim",
    "/signin": "Giriş yap",
    "/signup": "Kayıt ol",
};

const PAGES = [
    { name: "Blog", href: "/blog" },
    { name: "Hakkımızda", href: "/about-us" },
    { name: "İletişim", href: "/contact-us" },
];

function SearchForm() {
    const router = useRouter();

    const submit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const q = String(new FormData(e.currentTarget).get("q") ?? "").trim();
        router.push(q ? `/products?${new URLSearchParams({ q })}` : "/products");
    };

    return (
        <form onSubmit={submit} role="search" className="relative w-full text-ink">
            <input name="q" type="search" placeholder="Ürün, marka veya kategori ara" aria-label="Ürün ara" className="field !min-h-12 !rounded-xl !bg-surface !border-transparent !pr-14" />
            <button aria-label="Ara" className="absolute right-1 top-1 bottom-1 w-11 grid place-items-center rounded-lg bg-primary text-on-primary text-lg hover:bg-primary-dark"><FiSearch aria-hidden /></button>
        </form>
    );
}

/** An icon with its name below, and a number for the cart and favorites. */
function Action({ href, icon: Icon, label, count = 0, className = "" }: { href: string; icon: IconType; label: string; count?: number; className?: string }) {
    return (
        <Link href={href} aria-label={count > 0 ? `${label}, ${count} ürün` : undefined} className={`relative flex flex-col items-center justify-center gap-1 min-w-12 h-12 px-2 rounded-lg text-xs font-semibold whitespace-nowrap hover:text-brand ${className}`}>
            <span className="relative text-[1.375rem]">
                <Icon aria-hidden />
                {count > 0 && <span key={count} className="pop absolute -top-2 -right-2.5 min-w-4.5 h-4.5 px-1 grid place-items-center rounded-full bg-primary text-on-primary text-[0.6875rem] font-extrabold tabular-nums">{count}</span>}
            </span>
            <span className="max-sm:sr-only">{label}</span>
        </Link>
    );
}

export default function Navbar({ categories }: { categories: CategoryTile[] }): React.ReactElement {
    const { data: session } = useSession();
    const pathname = usePathname();
    const cartCount = useSelector((state: RootState) => state.cart.items.reduce((sum, item) => sum + item.quantity, 0));
    const favoriteCount = useSelector((state: RootState) => state.favorites.favorites.length);

    const home = session ? "/home" : "/";
    const isAdmin = session?.user?.role === "admin";
    const isCurrent = (href: string) => pathname === href || pathname.startsWith(`${href}/`);
    const shopLinks = [
        { name: "Tüm ürünler", href: "/products" },
        ...categories.map(({ name }) => ({ name, href: `/products?${new URLSearchParams({ category: name })}` })),
        { name: "İndirimdekiler", href: "/products?sale=true" },
    ];

    useEffect(() => {
        const title = PAGE_TITLES[pathname];
        document.title = title ? `${title} | Warcraft` : "Warcraft";
    }, [pathname]);

    return (
        <header className="sticky top-0 z-30">
            <div className="bg-white max-lg:border-b max-lg:border-line">
                <div className="shell flex flex-wrap items-center gap-x-3 lg:gap-x-10 py-3">
                    <MobileMenu categories={categories} pages={PAGES} />
                    <Link href={home} className="flex items-center gap-2.5 shrink-0">
                        <Image src="/images/logo-gold.png" alt="" width={48} height={48} priority className="w-10 h-10 lg:w-12 lg:h-12" />
                        <span className="wordmark text-lg lg:text-2xl">Warcraft</span>
                    </Link>
                    <div className="max-lg:order-last max-lg:w-full max-lg:mt-3 lg:flex-1 lg:max-w-2xl lg:mx-auto"><SearchForm /></div>
                    <div className="ml-auto lg:ml-0 flex items-center gap-0.5 sm:gap-2 -mr-2">
                        {isAdmin && <Action href="/admin" icon={FiSettings} label="Panel" className="max-sm:hidden" />}
                        <Action href={session ? "/profile" : "/signin"} icon={FiUser} label={session ? "Hesabım" : "Giriş yap"} />
                        <Action href="/favorites" icon={FiHeart} label="Favoriler" count={favoriteCount} className="max-sm:hidden" />
                        <Action href="/cart" icon={FiShoppingCart} label="Sepetim" count={cartCount} />
                    </div>
                </div>
            </div>

            <div className="hidden lg:block bg-white border-b border-line">
                <div className="shell flex items-center justify-between gap-8 text-[0.9375rem]">
                    <nav aria-label="Kategoriler" className="min-w-0">
                        <ul className="flex gap-6 overflow-x-auto [scrollbar-width:none]">
                            {shopLinks.map((link) => (
                                <li key={link.href}><Link href={link.href} className={`flex items-center gap-2 py-3 font-semibold whitespace-nowrap hover:text-brand ${link.href.endsWith("sale=true") ? "text-brand" : ""}`}>{link.href === "/products" && <FiGrid aria-hidden />}{link.name}</Link></li>
                            ))}
                        </ul>
                    </nav>
                    <nav aria-label="Kurumsal" className="shrink-0">
                        <ul className="flex gap-6 text-muted">
                            {PAGES.map((page) => (
                                <li key={page.href}><Link href={page.href} aria-current={isCurrent(page.href) ? "page" : undefined} className={`block py-3 hover:text-ink ${isCurrent(page.href) ? "text-ink font-semibold" : ""}`}>{page.name}</Link></li>
                            ))}
                        </ul>
                    </nav>
                </div>
            </div>
        </header>
    );
}
