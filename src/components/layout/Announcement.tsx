import React from 'react'
import { getContent } from '@/lib/site-content'

export default async function Announcement() {
    const { announcement } = await getContent()
    if (!announcement) return null
    return <div className="bg-gold text-on-gold text-sm font-semibold text-center px-5 py-2">{announcement}</div>
}
