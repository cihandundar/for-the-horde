import Link from 'next/link'
import React from 'react'
import { FiArrowRight } from 'react-icons/fi'

export default function SectionHeader({ title, link }: { title: string; link?: { href: string; label: string } }) {
    return (
        <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-2 mb-5 md:mb-6">
            <h2 className="heading text-2xl md:text-[1.75rem]">{title}</h2>
            {link && (
                <Link href={link.href} className="inline-flex items-center gap-1.5 font-bold min-h-11 hover:text-brand">
                    {link.label} <FiArrowRight aria-hidden />
                </Link>
            )}
        </div>
    )
}
