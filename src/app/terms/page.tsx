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
            <Breadcrumb title="Terms of Service" />
            <section className="py-[75px] px-4 bg-white">
                <RichText text={terms} className="max-w-screen-md mx-auto text-lg" />
            </section>
        </>
    )
}
