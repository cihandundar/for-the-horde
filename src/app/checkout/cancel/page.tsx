import Link from 'next/link'
import React from 'react'
import { FiXCircle } from 'react-icons/fi'
import Notice from '@/components/layout/Notice'

export default function CancelPage() {
    return (
        <Notice icon={<FiXCircle />} title="Ödeme iptal edildi" text="Kartınızdan ücret alınmadı. Sepetiniz duruyor.">
            <Link href="/cart" className="btn btn-brand">Sepete dön</Link>
            <Link href="/products" className="btn btn-outline">Alışverişe devam et</Link>
        </Notice>
    )
}
