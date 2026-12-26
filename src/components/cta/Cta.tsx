import Link from 'next/link'
import React from 'react'
import { getContent } from '@/lib/site-content'

export default async function Cta(): Promise<React.ReactElement | null> {
    const { cta } = await getContent()
    if (!cta.title) return null

    return (
        <section className="shell py-4 reveal">
            <div className="on-dark bg-primary text-white rounded-3xl overflow-hidden grid md:grid-cols-2 items-center gap-6 px-6 py-9 sm:px-10 lg:px-14">
                <div>
                    <h2 className="heading text-3xl md:text-5xl">{cta.title}</h2>
                    {cta.text && <p className="text-lg text-white/90 mt-3 max-w-[40ch]">{cta.text}</p>}
                    {cta.buttonText && <Link href={cta.buttonLink} className="btn bg-white text-ink hover:bg-white/90 mt-6 !px-7 !min-h-13">{cta.buttonText}</Link>}
                </div>
                {cta.image && <img src={cta.image} alt="" loading="lazy" className="float h-56 md:h-72 w-full object-contain" />}
            </div>
        </section>
    )
}
