"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import React, { useEffect, useRef, useState } from "react";
import { FiChevronRight, FiGrid, FiHeart, FiPercent, FiSettings, FiUser, FiX } from "react-icons/fi";
import ProductImage from "@/components/product/ProductImage";
import type { CategoryTile } from "@/lib/products";
import LogoutButton from "../logout/LogoutButton";

const thumb = "grid place-items-center w-11 h-11 shrink-0 rounded-lg text-lg";

/** The menu button and the panel it opens, for small screens. */
export default function MobileMenu({ categories, pages }: { categories: CategoryTile[]; pages: { name: string; href: string }[] }) {
    const { data: session } = useSession();
    const pathname = usePathname();
    const dialog = useRef<HTMLDialogElement>(null);
    const [open, setOpen] = useState(false);

    // <dialog> keeps the focus inside, closes with Escape and gives the focus back to the button.
    useEffect(() => {
        if (open) dialog.current?.showModal();
        else dialog.current?.close();
        document.documentElement.style.overflow = open ? "hidden" : "";
        return () => {
            document.documentElement.style.overflow = "";
        };
    }, [open]);

    useEffect(() => setOpen(false), [pathname]);

    useEffect(() => {
        const desktop = window.matchMedia("(min-width: 64rem)");
        const close = () => setOpen(false);
        desktop.addEventListener("change", close);
        return () => desktop.removeEventListener("change", close);
    }, []);

    const close = () => setOpen(false);
    const shop = [
        { name: "Tüm ürünler", href: "/products", icon: <span className={`${thumb} bg-ink text-gold`}><FiGrid aria-hidden /></span> },
        ...categories.map(({ name, image }) => ({
            name,
            href: `/products?${new URLSearchParams({ category: name })}`,
            icon: <ProductImage src={image} alt="" className="w-11 h-11 shrink-0 rounded-lg" />,
        })),
        { name: "İndirimdekiler", href: "/products?sale=true", icon: <span className={`${thumb} bg-bad/10 text-bad`}><FiPercent aria-hidden /></span> },
    ];

    return (
        <>
            <button className={`burger lg:hidden -ml-2.5 ${open ? "is-open" : ""}`} aria-label="Menüyü aç" aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen(true)}>
                <span /><span /><span />
            </button>

            <dialog ref={dialog} aria-label="Menü" className="drawer drawer-left" onClose={close} onClick={(e) => e.target === dialog.current && close()}>
                <div className="h-full flex flex-col">
                    <div className="on-dark bg-ink text-white shrink-0 px-5 pt-4 pb-5">
                        <div className="flex items-center justify-between">
                            <span className="flex items-center gap-2.5">
                                <Image src="/images/logo-gold.png" alt="" width={40} height={40} />
                                <span className="wordmark text-lg text-gold">Warcraft</span>
                            </span>
                            <button onClick={close} aria-label="Menüyü kapat" className="grid place-items-center w-11 h-11 -mr-2 rounded-full bg-white/10 text-xl hover:bg-white/20"><FiX aria-hidden /></button>
                        </div>
                        {session ? (
                            <Link href="/profile" onClick={close} className="flex items-center gap-3 mt-4 p-3 rounded-xl bg-white/10 hover:bg-white/15">
                                <FiUser aria-hidden className="text-xl text-gold shrink-0" />
                                <span className="min-w-0">
                                    <span className="block font-bold leading-tight">Hesabım</span>
                                    <span className="block text-sm text-white/75 truncate">{session.user?.email}</span>
                                </span>
                                <FiChevronRight aria-hidden className="ml-auto shrink-0" />
                            </Link>
                        ) : (
                            <div className="grid grid-cols-2 gap-2.5 mt-4">
                                <Link href="/signin" onClick={close} className="btn btn-brand">Giriş yap</Link>
                                <Link href="/signup" onClick={close} className="btn bg-white/10 hover:bg-white/20">Kayıt ol</Link>
                            </div>
                        )}
                    </div>

                    <div className="flex-1 overflow-y-auto overscroll-contain px-3 py-4">
                        <nav aria-label="Alışveriş">
                            <ul>
                                {shop.map(({ name, href, icon }, index) => (
                                    <li key={href} className="drawer-item" style={{ "--i": index } as React.CSSProperties}>
                                        <Link href={href} onClick={close} className="group flex items-center gap-3.5 p-2 rounded-xl font-bold hover:bg-surface active:bg-surface">
                                            {icon}
                                            <span className="min-w-0 break-words">{name}</span>
                                            <FiChevronRight aria-hidden className="ml-auto mr-1 shrink-0 text-muted transition-transform group-hover:translate-x-0.5" />
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </nav>
                        <nav aria-label="Diğer sayfalar" className="drawer-item border-t border-line mt-3 pt-3" style={{ "--i": shop.length } as React.CSSProperties}>
                            <ul className="grid grid-cols-2">
                                {pages.map(({ name, href }) => (
                                    <li key={href}><Link href={href} onClick={close} aria-current={pathname === href ? "page" : undefined} className="flex items-center min-h-11 px-3 rounded-lg text-muted hover:bg-surface hover:text-ink aria-[current]:text-ink aria-[current]:font-bold">{name}</Link></li>
                                ))}
                            </ul>
                        </nav>
                    </div>

                    <div className="shrink-0 grid grid-cols-2 gap-2.5 p-4 [&>:last-child:nth-child(odd)]:col-span-2 border-t border-line pb-[calc(1rem+env(safe-area-inset-bottom))]">
                        <Link href="/favorites" onClick={close} className="btn btn-outline !px-3"><FiHeart aria-hidden /> Favoriler</Link>
                        {session?.user?.role === "admin" && <Link href="/admin" onClick={close} className="btn btn-outline !px-3"><FiSettings aria-hidden /> Panel</Link>}
                        {session && <LogoutButton />}
                    </div>
                </div>
            </dialog>
        </>
    );
}
