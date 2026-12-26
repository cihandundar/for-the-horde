"use client"
import { useRouter } from 'next/navigation'
import React, { useState } from 'react'
import { toast } from 'react-toastify'
import ImageField from './ImageField'
import { adminRequest, errorMessage } from './request'
import { inputClass, primaryButton, secondaryButton } from './ui'

export type Field = { name: string; label: string; hint?: string; /** Shown in the narrow column on the right. */ side?: boolean } & (
    | { type: 'text' | 'textarea' | 'checkbox' | 'image' | 'images' | 'tags' | 'pairs' }
    | { type: 'number'; step: string; min: number; optional?: boolean }
    | { type: 'select'; options: string[] }
)

type Value = string | boolean | string[]
type Values = Record<string, unknown>

// Form state holds what the inputs show; toBody converts it to what the API expects.
function toState(field: Field, value: unknown): Value {
    switch (field.type) {
        case 'checkbox': return value === true
        case 'images': return Array.isArray(value) ? value : []
        case 'image': return value ? [String(value)] : []
        case 'tags': return Array.isArray(value) ? value.join(', ') : ''
        case 'pairs': return Object.entries(value ?? {}).map(([key, item]) => `${key}: ${item}`).join('\n')
        default: return value === undefined || value === null ? '' : String(value)
    }
}

function toBody(field: Field, value: Value): unknown {
    switch (field.type) {
        case 'number': return value === '' ? null : Number(value)
        case 'image': return (value as string[])[0] ?? ''
        case 'tags': return String(value).split(',').map((tag) => tag.trim()).filter(Boolean)
        case 'pairs':
            return Object.fromEntries(String(value).split('\n').filter((line) => line.trim()).map((line) => {
                const separator = line.indexOf(':')
                if (separator < 1) throw new Error(`${field.label}: her satırı "Ad: değer" biçiminde yazın`)
                return [line.slice(0, separator).trim(), line.slice(separator + 1).trim()]
            }))
        default: return value
    }
}

export default function ResourceForm({ resource, id, fields, initial = {} }: {
    resource: string
    id?: string
    fields: Field[]
    initial?: Values
}) {
    const router = useRouter()
    const [values, setValues] = useState<Record<string, Value>>(() =>
        Object.fromEntries(fields.map((field) => [field.name, toState(field, initial[field.name])]))
    )
    const [saving, setSaving] = useState(false)
    const set = (name: string, value: Value) => setValues((current) => ({ ...current, [name]: value }))

    const submit = async (e: React.FormEvent) => {
        e.preventDefault()
        setSaving(true)
        try {
            const body = Object.fromEntries(fields.map((field) => [field.name, toBody(field, values[field.name])]))
            await adminRequest(id ? `${resource}/${id}` : resource, id ? 'PUT' : 'POST', body)
            toast.success('Kaydedildi')
            router.push(`/admin/${resource}`)
            router.refresh()
        } catch (error) {
            toast.error(errorMessage(error))
            setSaving(false)
        }
    }

    const renderInput = (field: Field) => {
        const value = values[field.name] as string
        const common = {
            id: field.name,
            value,
            className: inputClass,
            onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => set(field.name, e.target.value),
        }
        switch (field.type) {
            case 'textarea': return <textarea {...common} rows={field.name === 'content' ? 18 : 8} required />
            case 'pairs': return <textarea {...common} rows={6} />
            case 'number': return <input {...common} type="number" step={field.step} min={field.min} required={!field.optional} />
            case 'select':
                return (
                    <select {...common} required>
                        <option value="" disabled>Seçin</option>
                        {field.options.map((option) => <option key={option}>{option}</option>)}
                    </select>
                )
            default: return <input {...common} type="text" required={field.type === 'text'} />
        }
    }

    const renderField = (field: Field) => {
        if (field.type === 'image' || field.type === 'images') {
            return (
                <ImageField
                    key={field.name}
                    label={field.label}
                    max={field.type === 'image' ? 1 : 10}
                    value={values[field.name] as string[]}
                    onChange={(value) => set(field.name, value)}
                />
            )
        }
        if (field.type === 'checkbox') {
            return (
                <label key={field.name} className="flex items-center justify-between gap-3 min-h-10 cursor-pointer font-medium">
                    {field.label}
                    <input type="checkbox" role="switch" className="switch" checked={values[field.name] as boolean} onChange={(e) => set(field.name, e.target.checked)} />
                </label>
            )
        }
        return (
            <div key={field.name}>
                <label htmlFor={field.name} className="block text-sm font-semibold mb-1.5">{field.label}</label>
                {renderInput(field)}
                {field.hint && <p className="text-xs text-muted mt-1.5">{field.hint}</p>}
            </div>
        )
    }

    const main = fields.filter((field) => !field.side)
    const side = fields.filter((field) => field.side)

    return (
        <form onSubmit={submit} className={side.length ? '' : '!max-w-2xl'}>
            <div className={side.length ? 'grid lg:grid-cols-[1fr_320px] gap-6 items-start' : ''}>
                <div className="panel p-5 md:p-6 flex flex-col gap-6 min-w-0">{main.map(renderField)}</div>
                {side.length > 0 && <div className="panel p-5 md:p-6 flex flex-col gap-5">{side.map(renderField)}</div>}
            </div>
            <div className="sticky bottom-0 z-10 flex gap-3 py-4 mt-2 bg-[#151618]/90 backdrop-blur">
                <button type="submit" disabled={saving} className={primaryButton}>{saving ? 'Kaydediliyor...' : 'Kaydet'}</button>
                <button type="button" onClick={() => router.push(`/admin/${resource}`)} className={secondaryButton}>Vazgeç</button>
            </div>
        </form>
    )
}
