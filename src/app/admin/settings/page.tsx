import { redirect } from 'next/navigation'
import React from 'react'
import SettingsForm from '@/components/admin/SettingsForm'
import { PageHeader } from '@/components/admin/ui'
import { getAdmin } from '@/lib/admin'
import { getSettings } from '@/lib/settings'

export default async function AdminSettingsPage() {
    if (!(await getAdmin())) redirect('/')

    return (
        <>
            <PageHeader title="Ayarlar" text="Vergi, kargo ve kuponlar. Değişiklikler sepet ve ödemede hemen geçerli olur." />
            <SettingsForm settings={await getSettings()} />
        </>
    )
}
