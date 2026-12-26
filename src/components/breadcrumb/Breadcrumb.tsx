"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import React from "react";

const NAMES: Record<string, string> = {
    products: "Ürünler",
    blog: "Blog",
    "about-us": "Hakkımızda",
    "contact-us": "İletişim",
};

const formatSegment = (segment: string) =>
    NAMES[segment] ?? segment
        .replace(/-/g, " ")
        .replace(/\b\w/g, (char) => char.toUpperCase());

interface BreadcrumbProps {
    title?: string;
    /** Hides the large title when the page shows its own, such as a product page. */
    compact?: boolean;
}

const Breadcrumb: React.FC<BreadcrumbProps> = ({ title, compact }) => {
    const segments = usePathname().split("/").filter(Boolean);
    if (segments.length === 0) return null;

    const currentTitle = title || formatSegment(segments[segments.length - 1]);

    return (
        <section className="bg-surface border-b border-line">
            <div className={`shell ${compact ? "py-4" : "py-8 md:py-12"}`}>
                <nav aria-label="Sayfa yolu" className="text-sm text-muted">
                    <ol className="flex flex-wrap items-center gap-2">
                        <li>
                            <Link href="/" className="hover:text-ink hover:underline">Ana sayfa</Link>
                        </li>
                        {segments.map((segment, index) => {
                            const isLast = index === segments.length - 1;
                            return (
                                <li key={index} className="flex items-center gap-2">
                                    <span aria-hidden>/</span>
                                    {isLast ? (
                                        <span aria-current="page" className="text-ink font-medium">{currentTitle}</span>
                                    ) : (
                                        <Link href={"/" + segments.slice(0, index + 1).join("/")} className="hover:text-ink hover:underline">
                                            {formatSegment(segment)}
                                        </Link>
                                    )}
                                </li>
                            );
                        })}
                    </ol>
                </nav>
                {!compact && <h1 className="heading text-3xl md:text-5xl mt-3 break-words">{currentTitle}</h1>}
            </div>
        </section>
    );
};

export default Breadcrumb;
