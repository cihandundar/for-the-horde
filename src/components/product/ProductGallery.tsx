"use client"
import React, { useState } from 'react'
import ProductImage from './ProductImage'

export default function ProductGallery({ images, name }: { images: string[]; name: string }) {
    const [selected, setSelected] = useState(0)

    return (
        <div className="flex flex-col gap-3 lg:sticky lg:top-24">
            <ProductImage src={images[selected]} alt={name} className="aspect-square rounded-2xl" />
            {images.length > 1 && (
                <div className="flex flex-wrap gap-3">
                    {images.map((image, index) => (
                        <button
                            key={index}
                            onClick={() => setSelected(index)}
                            aria-label={`${index + 1}. görseli göster`}
                            aria-pressed={index === selected}
                            className={`rounded-lg border-2 overflow-hidden ${index === selected ? 'border-ink' : 'border-transparent hover:border-line'}`}
                        >
                            <ProductImage src={image} alt="" className="w-20 h-20" />
                        </button>
                    ))}
                </div>
            )}
        </div>
    )
}
