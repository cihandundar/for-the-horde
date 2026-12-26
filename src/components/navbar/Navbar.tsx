"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import React, { useEffect, useState } from "react";
import { FiMenu, FiSearch, FiShoppingBag, FiUser, FiX } from "react-icons/fi";
import { useSelector } from "react-redux";
import { RootState } from "@/redux/store";
import LogoutButton from "../logout/LogoutButton";

const PAGE_TITLES: Record<string, string> = {
    "/": "Ana sayfa",
    "/home": "Ana sayfa",
    "/about-us": "Hakkımızda",
    "/blog": "Blog",
    "/contact-us": "İletişim",
    "/products": "Ürünler",
    "/profile": "Profilim",
    "/cart": "Sepetim",
    "/signin": "Giriş yap",
    "/signup": "Kayıt ol",
};

function SearchForm({ onDone }: { onDone?: () => void }) {
    const router = useRouter();

    const submit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const q = String(new FormData(e.currentTarget).get("q") ?? "").trim();
        router.push(q ? `/products?${new URLSearchParams({ q })}` : "/products");
        onDone?.();
    };

    return (
        <form onSubmit={submit} role="search" className="relative w-full">
            <FiSearch aria-hidden className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
            <input name="q" type="search" placeholder="Ürün ara" aria-label="Ürün ara" className="field !pl-10" />
        </form>
    );
}

const Navbar = (): React.ReactElement => {
    const { data: session } = useSession();
    const pathname = usePathname();
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const cartCount = useSelector((state: RootState) => state.cart.items.reduce((sum, item) => sum + item.quantity, 0));

    const home = session ? "/home" : "/";
    const routes = [
        { name: "Ana sayfa", href: home },
        { name: "Ürünler", href: "/products" },
        { name: "Blog", href: "/blog" },
        { name: "Hakkımızda", href: "/about-us" },
        { name: "İletişim", href: "/contact-us" },
        ...(session?.user?.role === "admin" ? [{ name: "Panel", href: "/admin" }] : []),
    ];
    const isCurrent = (href: string) => pathname === href || (href !== "/" && pathname.startsWith(`${href}/`));

    useEffect(() => {
        document.body.style.overflow = isMenuOpen ? "hidden" : "";
        return () => {
            document.body.style.overflow = "";
        };
    }, [isMenuOpen]);

    useEffect(() => {
        const title = PAGE_TITLES[pathname];
        document.title = title ? `${title} | Warcraft` : "Warcraft";
    }, [pathname]);

    const closeMenu = () => setIsMenuOpen(false);
    const iconButton = "relative grid place-items-center w-11 h-11 rounded-lg text-xl hover:bg-ink-soft";

    return (
        <header className="sticky top-0 z-30 bg-ink text-white border-b border-white/15">
            <div className="shell flex items-center gap-2 lg:gap-8 h-[72px]">
                <Link href={home} className="flex items-center gap-2 sm:gap-3 shrink-0" onClick={closeMenu}>
                    <Image src="/images/logo-gold.png" alt="" width={52} height={52} priority className="w-11 h-11 sm:w-13 sm:h-13" />
                    <span className="heading text-lg sm:text-2xl text-gold">Warcraft</span>
                </Link>

                <nav aria-label="Ana menü" className="hidden lg:block">
                    <ul className="flex gap-6">
                        {routes.map((route) => (
                            <li key={route.name}>
                                <Link
                                    href={route.href}
                                    aria-current={isCurrent(route.href) ? "page" : undefined}
                                    className={`block py-2 font-medium border-b-2 whitespace-nowrap ${isCurrent(route.href) ? "border-gold text-gold" : "border-transparent hover:border-white/40"}`}
                                >
                                    {route.name}
                                </Link>
                            </li>
                        ))}
                    </ul>
                </nav>

                <div className="ml-auto flex items-center sm:gap-1">
                    <div className="hidden xl:block w-52 mr-2"><SearchForm /></div>
                    <Link href="/products" aria-label="Ürün ara" className={`${iconButton} hidden lg:grid xl:hidden`}><FiSearch aria-hidden /></Link>
                    {session && <Link href="/profile" aria-label="Profilim" className={iconButton}><FiUser aria-hidden /></Link>}
                    <Link href="/cart" aria-label={`Sepet, ${cartCount} ürün`} className={iconButton}>
                        <FiShoppingBag aria-hidden />
                        {cartCount > 0 && (
                            <span className="absolute top-0.5 right-0 min-w-5 h-5 px-1 grid place-items-center rounded-full bg-gold text-ink text-xs font-bold tabular-nums">
                                {cartCount}
                            </span>
                        )}
                    </Link>
                    <div className="hidden lg:flex items-center gap-2 ml-2">
                        {session ? <LogoutButton /> : (
                            <>
                                <Link href="/signin" className="btn border border-white/30 hover:border-white !px-5 whitespace-nowrap">Giriş yap</Link>
                                <Link href="/signup" className="btn btn-brand !px-5 whitespace-nowrap">Kayıt ol</Link>
                            </>
                        )}
                    </div>
                    <button
                        className={`${iconButton} lg:hidden`}
                        aria-label={isMenuOpen ? "Menüyü kapat" : "Menüyü aç"}
                        aria-expanded={isMenuOpen}
                        onClick={() => setIsMenuOpen(!isMenuOpen)}
                    >
                        {isMenuOpen ? <FiX aria-hidden /> : <FiMenu aria-hidden />}
                    </button>
                </div>
            </div>

            {isMenuOpen && (
                <div className="lg:hidden absolute inset-x-0 top-full h-[calc(100dvh-72px)] overflow-y-auto bg-ink border-t border-white/15">
                    <div className="shell py-6 flex flex-col gap-6">
                        <SearchForm onDone={closeMenu} />
                        <nav aria-label="Ana menü">
                            <ul>
                                {routes.map((route) => (
                                    <li key={route.name} className="border-b border-white/15">
                                        <Link
                                            href={route.href}
                                            onClick={closeMenu}
                                            aria-current={isCurrent(route.href) ? "page" : undefined}
                                            className={`heading block py-4 text-2xl ${isCurrent(route.href) ? "text-gold" : ""}`}
                                        >
                                            {route.name}
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </nav>
                        {session ? <LogoutButton /> : (
                            <div className="grid grid-cols-2 gap-3">
                                <Link href="/signin" onClick={closeMenu} className="btn border border-white/30">Giriş yap</Link>
                                <Link href="/signup" onClick={closeMenu} className="btn btn-brand">Kayıt ol</Link>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </header>
    );
};

export default Navbar;
