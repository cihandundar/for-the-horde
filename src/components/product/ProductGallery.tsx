"use client"
import React, { useState } from 'react'
import ProductImage from './ProductImage'

export default function ProductGallery({ images, name }: { images: string[]; name: string }) {
    const [selected, setSelected] = useState(0)

    return (
        <div className="grid md:grid-cols-[5rem_1fr] gap-3">
            <ProductImage src={images[selected]} alt={name} className={`[&_img]:object-contain aspect-square max-h-[36rem] w-full rounded-2xl ${images.length > 1 ? 'md:order-last' : 'md:col-span-2'}`} />
            {images.length > 1 && (
                <div className="flex flex-wrap md:flex-col gap-2">
                    {images.map((image, index) => (
                        <button
                            key={index}
                            onClick={() => setSelected(index)}
                            aria-label={`${index + 1}. görseli göster`}
                            aria-pressed={index === selected}
                            className={`rounded-lg border-2 overflow-hidden ${index === selected ? 'border-ink' : 'border-transparent hover:border-line'}`}
                        >
                            <ProductImage src={image} alt="" className="w-16 h-16 md:w-full md:h-[4.75rem]" />
                        </button>
                    ))}
                </div>
            )}
        </div>
    )
}
