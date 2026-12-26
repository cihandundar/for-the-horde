import React from 'react'

/** A centered message with actions, for empty, error and result pages. */
export default function Notice({ icon, title, text, children }: {
    icon?: React.ReactNode
    title: string
    text: React.ReactNode
    children?: React.ReactNode
}) {
    return (
        <section className="shell section min-h-[60vh] flex flex-col items-center justify-center text-center">
            {icon && <div aria-hidden className="text-5xl text-brand mb-5">{icon}</div>}
            <h1 className="heading text-3xl md:text-5xl">{title}</h1>
            <div className="text-lg text-muted mt-4 max-w-[48ch]">{text}</div>
            {children && <div className="flex flex-wrap justify-center gap-3 mt-8">{children}</div>}
        </section>
    )
}
