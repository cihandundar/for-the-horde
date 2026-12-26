import React from 'react'
import Breadcrumb from '../../components/breadcrumb/Breadcrumb'
import RichText from '@/components/content/RichText'
import { getContent } from '@/lib/site-content'
import Cta from '@/components/cta/Cta'

export default async function AboutUs() {
    const { about } = await getContent()

    return (
        <>
            <Breadcrumb title="Hakkımızda" />
            <div className="shell section flex flex-col gap-16 md:gap-24">
                {about.map((section, index) => (
                    <section key={index} className={section.image ? 'grid lg:grid-cols-2 gap-8 lg:gap-16 items-center' : 'max-w-3xl'}>
                        {section.image && (
                            <img src={section.image} alt="" loading="lazy" className={`w-full max-w-[520px] mx-auto rounded-2xl ${index % 2 ? 'lg:order-last' : ''}`} />
                        )}
                        <div>
                            {section.title && <h2 className="heading text-3xl md:text-4xl mb-5">{section.title}</h2>}
                            <RichText text={section.text} className="text-lg max-w-[65ch]" />
                        </div>
                    </section>
                ))}
            </div>
            <Cta />
        </>
    )
}
