import React from 'react'
import { FiImage } from 'react-icons/fi'

/** A product photo on a tinted tile. White photo backgrounds blend into the tile. */
export default function ProductImage({ src, alt, className = '' }: { src?: string | null; alt: string; className?: string }) {
    return (
        <div className={`bg-surface overflow-hidden grid place-items-center ${className}`}>
            {src
                ? <img src={src} alt={alt} loading="lazy" className="w-full h-full object-contain mix-blend-multiply" />
                : <FiImage aria-hidden className="text-3xl text-muted" />}
        </div>
    )
}
