import Link from 'next/link'
import Notice from '@/components/layout/Notice'

export default function NotFound() {
    return (
        <Notice title="Sayfa bulunamadı" text="Aradığınız sayfa yok veya taşınmış.">
            <Link href="/products" className="btn btn-brand">Ürünlere göz at</Link>
            <Link href="/" className="btn btn-outline">Ana sayfaya dön</Link>
        </Notice>
    )
}
