"use client"
import { useEffect } from 'react'
import Notice from '@/components/layout/Notice'

export default function ErrorPage({ error, reset }: { error: Error; reset: () => void }) {
    useEffect(() => {
        console.error(error)
    }, [error])

    return (
        <Notice title="Bir sorun oluştu" text="Sayfa yüklenemedi. Lütfen tekrar deneyin.">
            <button onClick={reset} className="btn btn-brand">Tekrar dene</button>
        </Notice>
    )
}
