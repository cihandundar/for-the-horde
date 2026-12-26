import Image from 'next/image'
import Link from 'next/link'
import React from 'react'

export default function Cta(): React.ReactElement {
    return (
        <section className="shell section">
            <div className="bg-surface rounded-2xl overflow-hidden grid md:grid-cols-2 items-center">
                <div className="p-8 md:p-14">
                    <h2 className="heading text-3xl md:text-5xl">Yenilenmeye hazır mısınız?</h2>
                    <p className="text-lg text-muted mt-4 max-w-[36ch]">En yeni akıllı telefonları keşfedin. Güçlü, şık ve uygun fiyatlı.</p>
                    <Link href="/products" className="btn btn-brand mt-8">Alışverişe başlayın</Link>
                </div>
                <Image src="/images/cta-phone.jpg" alt="" width={465} height={890} className="h-72 md:h-96 w-auto mx-auto pb-8 md:py-8 md:pb-8 mix-blend-multiply" />
            </div>
        </section>
    )
}
