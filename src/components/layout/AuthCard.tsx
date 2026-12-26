import React from 'react'

export default function AuthCard({ title, children }: { title: string; children: React.ReactNode }) {
    return (
        <section className="bg-surface px-5 py-14 md:py-24 min-h-[70vh] flex items-center justify-center">
            <div className="panel w-full max-w-md p-6 md:p-10">
                <h1 className="heading text-3xl mb-8">{title}</h1>
                {children}
            </div>
        </section>
    )
}
