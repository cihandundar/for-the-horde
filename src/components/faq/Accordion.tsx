import React from "react"
import { FiPlus } from "react-icons/fi"
import SectionHeader from "@/components/layout/SectionHeader"
import type { FaqItem } from "@/lib/content"

export default function Accordion({ items }: { items: FaqItem[] }) {
    return (
        <section id="faq" className="section scroll-mt-16">
            <div className="shell grid lg:grid-cols-[1fr_2fr] gap-x-16">
                <SectionHeader title="Sıkça sorulan sorular" />
                <div className="border-t border-line">
                    {items.map((item, index) => (
                        <details key={index} name="faq" className="group border-b border-line">
                            <summary className="flex items-center justify-between gap-6 py-5 text-lg font-semibold list-none [&::-webkit-details-marker]:hidden">
                                {item.question}
                                <FiPlus aria-hidden className="shrink-0 text-xl text-brand transition-transform group-open:rotate-45" />
                            </summary>
                            <p className="text-muted pb-6 max-w-[65ch] whitespace-pre-line">{item.answer}</p>
                        </details>
                    ))}
                </div>
            </div>
        </section>
    )
}
