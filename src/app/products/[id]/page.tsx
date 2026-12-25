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

const featureLabel = (key: string) => {
    const label = key.replace(/_/g, ' ')
    return label.charAt(0).toUpperCase() + label.slice(1)
}

export default async function ProductDetail({ params }: Props) {
    const product = await getProduct((await params).id)
    if (!product) notFound()

    const features = Object.entries(product.features)

    return (
        <>
            <Breadcrumb title={product.name} />
            <section className="py-16 bg-white px-4">
                <div className="container max-w-screen-xl mx-auto grid md:grid-cols-2 gap-12 items-center">
                    <ProductGallery images={product.images} name={product.name} />

                    <div className="flex flex-col shadow-2xl md:p-10 p-5 rounded-2xl">
                        <div className="text-4xl font-bold">{product.name}</div>
                        <div className="font-thin mb-3 text-xl">{product.brand}</div>
                        {product.rating && (
                            <div className="flex items-center gap-2 mb-3">
                                <StarRating rating={product.rating.average} />
                                <span className="font-bold">{product.rating.average}</span>
                                <span className="font-thin">({product.rating.count} reviews)</span>
                            </div>
                        )}
                        <div className="flex items-center gap-3 mb-4">
                            <span className="bg-gray-900 text-white p-2 rounded-lg">{product.category}</span>
                            <span className="bg-gray-900 text-white p-2 rounded-lg">{product.sku}</span>
                        </div>
                        <p className="text-gray-700 mb-4 whitespace-pre-line">{product.description}</p>
                        {features.length > 0 && (
                            <dl className="grid grid-cols-2 lg:grid-cols-3 gap-2 mb-4">
                                {features.map(([key, value]) => (
                                    <div key={key} className="border border-gray-200 p-2 rounded-lg text-center">
                                        <dt className="text-sm text-gray-500">{featureLabel(key)}</dt>
                                        <dd>{value}</dd>
                                    </div>
                                ))}
                            </dl>
                        )}
                        <div className="text-4xl mb-2">{formatPrice(product.price)}</div>
                        <div className={`font-semibold mb-3 ${product.stock > 0 ? 'text-green-600' : 'text-red-600'}`}>
                            {product.stock > 0 ? 'In Stock' : 'Out of Stock'}
                        </div>
                        <ProductActions product={product} />
                    </div>
                </div>
            </section>
        </>
    )
}
