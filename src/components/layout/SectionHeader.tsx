import Link from 'next/link'
import React from 'react'
import { FiArrowRight } from 'react-icons/fi'

export default function SectionHeader({ title, text, link }: {
    title: string
    text?: string
    link?: { href: string; label: string }
}) {
    return (
        <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4 mb-8 md:mb-10">
            <div>
                <h2 className="heading text-3xl md:text-4xl">{title}</h2>
                {text && <p className="text-muted text-lg mt-3 max-w-2xl">{text}</p>}
            </div>
            {link && (
                <Link href={link.href} className="inline-flex items-center gap-2 font-semibold border-b-2 border-brand pb-1 hover:text-brand">
                    {link.label} <FiArrowRight aria-hidden />
                </Link>
            )}
        </div>
    )
}
