import { notFound } from 'next/navigation'
import React from 'react'
import Breadcrumb from '@/components/breadcrumb/Breadcrumb'
import RichText from '@/components/content/RichText'
import { getContent } from '@/lib/site-content'

export default async function TermsPage() {
    const { terms } = await getContent()
    if (!terms) notFound()

    return (
        <>
            <Breadcrumb title="Kullanım Koşulları" />
            <section className="shell section">
                <RichText text={terms} className="max-w-[70ch] text-lg" />
            </section>
        </>
    )
}
