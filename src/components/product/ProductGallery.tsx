"use client"
import React, { useState } from 'react'

export default function ProductGallery({ images, name }: { images: string[]; name: string }) {
    const [selected, setSelected] = useState(0)

    return (
        <div className="flex flex-col gap-4 w-full max-w-[500px] mx-auto">
            <img src={images[selected]} alt={name} className="w-full h-[400px] object-contain rounded-lg shadow-lg" />
            {images.length > 1 && (
                <div className="flex flex-wrap gap-3">
                    {images.map((image, index) => (
                        <button
                            key={index}
                            onClick={() => setSelected(index)}
                            aria-label={`Show image ${index + 1}`}
                            className={`cursor-pointer rounded-lg border-2 p-1 ${index === selected ? 'border-blue-500' : 'border-gray-200'}`}
                        >
                            <img src={image} alt="" className="w-20 h-20 object-contain" />
                        </button>
                    ))}
                </div>
            )}
        </div>
    )
}
