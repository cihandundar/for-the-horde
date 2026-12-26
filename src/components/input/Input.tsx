import React, { ChangeEvent, useId } from 'react'

type Field = HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement

interface InputProps {
    label: string
    value: string
    onChange: (event: ChangeEvent<Field>) => void
    disabled?: boolean
    type?: string
    name?: string
    required?: boolean
    autoComplete?: string
    minLength?: number
    hint?: string
    /** Shows a multi-line field with this many lines. */
    rows?: number
    /** Shows a select. Pass its <option> elements. */
    children?: React.ReactNode
}

export default function Input({ label, hint, type = 'text', required = true, rows, minLength, children, ...rest }: InputProps) {
    const id = useId()
    const props = { ...rest, id, required, className: 'field', 'aria-describedby': hint ? `${id}-hint` : undefined }

    return (
        <div className="w-full text-left">
            <label htmlFor={id} className="block font-medium mb-1.5">{label}</label>
            {children
                ? <select {...props}>{children}</select>
                : rows
                    ? <textarea {...props} rows={rows} />
                    : <input {...props} type={type} minLength={minLength} />}
            {hint && <p id={`${id}-hint`} className="text-sm text-muted mt-1.5">{hint}</p>}
        </div>
    )
}
