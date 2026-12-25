"use client"
import { useEffect } from 'react'

export default function ErrorPage({ error, reset }: { error: Error; reset: () => void }) {
    useEffect(() => {
        console.error(error)
    }, [error])

    return (
        <section className="py-[75px] flex flex-col items-center gap-5 text-center px-4">
            <h1 className="text-4xl font-bold">Something went wrong</h1>
            <p>This page could not be loaded. Please try again.</p>
            <button onClick={reset} className="bg-gray-900 text-white py-3 px-10 rounded-lg cursor-pointer">Try again</button>
        </section>
    )
}
