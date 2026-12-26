import Link from 'next/link'
import { notFound } from 'next/navigation'
import React from 'react'
import Breadcrumb from '@/components/breadcrumb/Breadcrumb'
import ProductActions from '@/components/product/ProductActions'
import ProductGallery from '@/components/product/ProductGallery'
import StarRating from '@/components/rating/StarRating'
import { formatPrice } from '@/lib/format'
import { getProduct } from '@/lib/products'

interface Props {
    params: Promise<{ id: string }>
}

const FEATURE_LABELS: Record<string, string> = {
    color: 'Renk',
    warranty: 'Garanti',
    release_year: 'Çıkış yılı',
    storage: 'Depolama',
    battery: 'Batarya',
    screen_size: 'Ekran boyutu',
    display: 'Ekran',
    camera: 'Kamera',
    processor: 'İşlemci',
    weight: 'Ağırlık',
    material: 'Malzeme',
    connectivity: 'Bağlantı',
    operating_system: 'İşletim sistemi',
}

/** Known English keys of older products are translated; others are shown as written in the panel. */
const featureLabel = (key: string) => {
    const known = FEATURE_LABELS[key.trim().toLowerCase().replace(/\s+/g, '_')]
    if (known) return known
    const label = key.replace(/_/g, ' ')
    return label.charAt(0).toLocaleUpperCase('tr') + label.slice(1)
}

const stockLabel = (stock: number) => {
    if (stock <= 0) return 'Tükendi'
    return stock <= 5 ? `Son ${stock} ürün` : 'Stokta'
}

export default async function ProductDetail({ params }: Props) {
    const product = await getProduct((await params).id)
    if (!product) notFound()

    const features = Object.entries(product.features)

    return (
        <>
            <Breadcrumb title={product.name} compact />
            <section className="shell py-8 md:py-14 grid lg:grid-cols-2 gap-10 lg:gap-16 items-start">
                <ProductGallery images={product.images} name={product.name} />

                <div>
                    <div className="text-muted">
                        {product.brand} /{' '}
                        <Link href={`/products?${new URLSearchParams({ category: product.category })}`} className="underline underline-offset-4 hover:text-ink">{product.category}</Link>
                    </div>
                    <h1 className="heading !normal-case text-3xl md:text-5xl mt-2 break-words">{product.name}</h1>
                    {product.rating && (
                        <div className="flex items-center gap-2 mt-4 text-muted">
                            <StarRating rating={product.rating.average} /> {product.rating.average} ({product.rating.count} değerlendirme)
                        </div>
                    )}
                    <div className="flex flex-wrap items-baseline gap-4 mt-6">
                        <span className="text-4xl font-bold tabular-nums">{formatPrice(product.price)}</span>
                        <span className={`font-medium ${product.stock > 0 ? 'text-green-700' : 'text-red-700'}`}>{stockLabel(product.stock)}</span>
                    </div>
                    <div className="mt-6"><ProductActions product={product} /></div>
                    <p className="text-lg mt-8 max-w-[65ch] whitespace-pre-line">{product.description}</p>

                    <h2 className="text-xl font-semibold mt-10 mb-2">Özellikler</h2>
                    <dl className="border-t border-line">
                        {[...features, ['SKU', product.sku]].map(([key, value]) => (
                            <div key={key} className="flex justify-between gap-6 py-3 border-b border-line">
                                <dt className="text-muted">{featureLabel(key)}</dt>
                                <dd className="font-medium text-right break-words min-w-0">{value}</dd>
                            </div>
                        ))}
                    </dl>
                </div>
            </section>
        </>
    )
}
