import React, { useId } from "react";

const STAR = "M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.286 3.97a1 1 0 00.95.69h4.18c.969 0 1.371 1.24.588 1.81l-3.39 2.462a1 1 0 00-.364 1.118l1.287 3.97c.3.92-.755 1.688-1.54 1.118l-3.39-2.462a1 1 0 00-1.175 0l-3.39 2.462c-.784.57-1.838-.197-1.54-1.118l1.287-3.97a1 1 0 00-.364-1.118L2.044 9.397c-.783-.57-.38-1.81.588-1.81h4.18a1 1 0 00.95-.69l1.286-3.97z";

/** Stars rounded to the nearest half. */
export default function StarRating({ rating, maxStars = 5 }: { rating: number; maxStars?: number }) {
    const id = useId();
    const rounded = Math.min(maxStars, Math.max(0, Math.round((Number(rating) || 0) * 2) / 2));

    return (
        <span role="img" aria-label={`${maxStars} üzerinden ${rating} yıldız`} className="inline-flex">
            {Array.from({ length: maxStars }, (_, index) => {
                const fill = Math.min(1, Math.max(0, rounded - index)) * 100;
                return (
                    <svg key={index} className="w-4 h-4" viewBox="0 0 20 20" aria-hidden>
                        <linearGradient id={`${id}-${index}`}>
                            <stop offset={`${fill}%`} stopColor="#e0a100" />
                            <stop offset={`${fill}%`} stopColor="#d3d7e2" />
                        </linearGradient>
                        <path d={STAR} fill={`url(#${id}-${index})`} />
                    </svg>
                );
            })}
        </span>
    );
}
