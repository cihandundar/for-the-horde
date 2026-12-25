import React from 'react'

/** Shows plain text with its line breaks, and **text** as bold. */
export default function RichText({ text, className = '' }: { text: string; className?: string }) {
    return (
        <div className={`whitespace-pre-line break-words ${className}`}>
            {text.split(/\*\*(.+?)\*\*/g).map((part, index) => (index % 2 ? <strong key={index}>{part}</strong> : part))}
        </div>
    )
}
