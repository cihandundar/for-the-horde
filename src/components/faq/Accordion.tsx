"use client"

import { useState } from "react"
import type { FaqItem } from "@/lib/content"

export default function Accordion({ items }: { items: FaqItem[] }) {
    const [openIndex, setOpenIndex] = useState<number | null>(null)

    const toggle = (index: number) => {
        setOpenIndex(prev => (prev === index ? null : index))
    }

    return (

        <section id="faq" className="scroll-mt-24 py-[75px] bg-white sm:px-0 px-2">
            <div className="text-4xl text-center font-bold mb-5">
                FAQ
            </div>

            <div className="grid grid-cols-12 gap-4 max-w-screen-xl mx-auto mt-10">
                {items.map((item, index) => (
                    <div key={index} className="col-span-12 md:col-span-6 border border-gray-300 rounded-lg overflow-hidden ">
                        <button
                            onClick={() => toggle(index)}
                            className="w-full text-left py-4 px-6 font-semibold flex justify-between items-center cursor-pointer bg-gray-100 hover:bg-gray-200 transition-colors"
                        >
                            {item.question}
                            <span className={`transition-transform duration-300 ${openIndex === index ? "rotate-180" : ""}`}>
                                ▼
                            </span>
                        </button>
                        <div
                            className={`overflow-hidden transition-all duration-300 px-6 ${openIndex === index ? "max-h-96 overflow-y-auto py-2" : "max-h-0"
                                }`}
                        >
                            <p className="text-gray-700 whitespace-pre-line">{item.answer}</p>
                        </div>
                    </div>
                ))}
            </div>
        </section>
    )
}
