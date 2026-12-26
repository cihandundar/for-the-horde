import Link from 'next/link'
import { notFound } from 'next/navigation'
import React from 'react'
import Breadcrumb from '@/components/breadcrumb/Breadcrumb'
import ProductActions from '@/components/product/ProductActions'
import Price from '@/components/product/Price'
import ProductGrid from '@/components/product/ProductGrid'
import SectionHeader from '@/components/layout/SectionHeader'
import { FiCheck } from 'react-icons/fi'
import ProductGallery from '@/components/product/ProductGallery'
import StarRating from '@/components/rating/StarRating'
import { formatPrice } from '@/lib/format'
import { getProduct, getRelatedProducts } from '@/lib/products'
import { getContent } from '@/lib/site-content'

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

    const [related, { services }] = await Promise.all([getRelatedProducts(product), getContent()])
    const features = Object.entries(product.features)
    const saving = product.oldPrice && product.oldPrice - product.price

    return (
        <>
            <Breadcrumb title={product.name} compact />
            <section className="shell py-6 md:py-8 grid lg:grid-cols-[1.15fr_1fr] gap-8 lg:gap-14 items-start">
                <ProductGallery images={product.images} name={product.name} />

                <div>
                    <div className="text-muted">
                        <Link href={`/products?${new URLSearchParams({ brand: product.brand })}`} className="font-bold text-ink hover:underline underline-offset-4">{product.brand}</Link>
                        <span aria-hidden> / </span>
                        <Link href={`/products?${new URLSearchParams({ category: product.category })}`} className="hover:underline underline-offset-4">{product.category}</Link>
                    </div>
                    <h1 className="heading text-2xl md:text-4xl mt-2 break-words">{product.name}</h1>
                    {product.rating && (
                        <div className="flex items-center gap-2 mt-3 text-muted">
                            <StarRating rating={product.rating.average} /> {product.rating.average} ({product.rating.count} değerlendirme)
                        </div>
                    )}

                    <div className="panel p-5 md:p-6 mt-6">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <Price price={product.price} oldPrice={product.oldPrice} className="text-3xl md:text-4xl" />
                            <span className={`font-bold ${product.stock > 5 ? 'text-good' : product.stock > 0 ? 'text-warn' : 'text-bad'}`}>{stockLabel(product.stock)}</span>
                        </div>
                        {saving && <p className="text-bad font-semibold mt-1">{formatPrice(saving)} kazancınız var</p>}
                        <p className="text-sm text-muted mt-1 mb-5">Vergi ve kargo sepette eklenir.</p>
                        <ProductActions product={product} />
                    </div>

                    {services.length > 0 && (
                        <ul className="grid sm:grid-cols-2 gap-x-6 gap-y-3 mt-6">
                            {services.map((service, index) => (
                                <li key={index} className="flex gap-2.5"><FiCheck aria-hidden className="text-good text-lg shrink-0 mt-0.5" /><span><b>{service.title}</b> <span className="text-muted text-sm block">{service.text}</span></span></li>
                            ))}
                        </ul>
                    )}
                </div>
            </section>

            <section className="shell pb-10 grid lg:grid-cols-[1.15fr_1fr] gap-8 lg:gap-14 items-start">
                <div>
                    <h2 className="heading text-xl md:text-2xl mb-3">Ürün açıklaması</h2>
                    <p className="leading-relaxed max-w-[65ch] whitespace-pre-line break-words">{product.description}</p>
                </div>
                <div>
                    <h2 className="heading text-xl md:text-2xl mb-3">Özellikler</h2>
                    <dl className="rounded-xl overflow-hidden">
                        {[...features, ['Stok kodu', product.sku]].map(([key, value]) => (
                            <div key={key} className="grid grid-cols-[2fr_3fr] gap-4 px-4 py-3 odd:bg-surface">
                                <dt className="text-muted">{featureLabel(key)}</dt>
                                <dd className="font-semibold break-words min-w-0">{value}</dd>
                            </div>
                        ))}
                    </dl>
                </div>
            </section>

            {related.length > 0 && (
                <section className="shell pb-8">
                    <SectionHeader title="Benzer ürünler" link={{ href: `/products?${new URLSearchParams({ category: product.category })}`, label: 'Tümünü gör' }} />
                    <ProductGrid products={related} loading={false} error={false} empty="" />
                </section>
            )}
        </>
    )
}
