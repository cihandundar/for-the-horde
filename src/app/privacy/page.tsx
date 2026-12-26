import { notFound } from 'next/navigation'
import React from 'react'
import Breadcrumb from '@/components/breadcrumb/Breadcrumb'
import RichText from '@/components/content/RichText'
import { getContent } from '@/lib/site-content'

export default async function PrivacyPage() {
    const { privacy } = await getContent()
    if (!privacy) notFound()

    return (
        <>
            <Breadcrumb title="Gizlilik Politikası" />
            <section className="shell section">
                <RichText text={privacy} className="max-w-[70ch] text-lg" />
            </section>
        </>
    )
}
