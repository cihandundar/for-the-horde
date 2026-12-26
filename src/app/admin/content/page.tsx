import { redirect } from 'next/navigation'
import React from 'react'
import ContentForm from '@/components/admin/ContentForm'
import { PageHeader } from '@/components/admin/ui'
import { getAdmin } from '@/lib/admin'
import { readContent } from '@/lib/site-content'

export default async function AdminContentPage() {
    if (!(await getAdmin())) redirect('/')

    return (
        <>
            <PageHeader title="Site içeriği" text="Mağazadaki metin ve görselleri buradan düzenleyin." />
            {/* Not getContent(): editing the fallback after a database error would overwrite the saved texts. */}
            <ContentForm content={await readContent()} />
        </>
    )
}
