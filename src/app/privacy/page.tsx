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
            <Breadcrumb title="Privacy Policy" />
            <section className="py-[75px] px-4 bg-white">
                <RichText text={privacy} className="max-w-screen-md mx-auto text-lg" />
            </section>
        </>
    )
}
