import Link from 'next/link'
import React from 'react'
import { FiArrowRight } from 'react-icons/fi'

export default function SectionHeader({ title, link, children }: { title: string; link?: { href: string; label: string }; children?: React.ReactNode }) {
    return (
        <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-2 mb-4 md:mb-5">
            <h2 className="heading text-2xl md:text-[1.75rem]">{title}</h2>
            <div className="flex items-center gap-5">
            {link && (
                <Link href={link.href} className="inline-flex items-center gap-1.5 font-bold min-h-11 text-brand hover:underline underline-offset-4">
                    {link.label} <FiArrowRight aria-hidden />
                </Link>
            )}
            {children}
            </div>
        </div>
    )
}
