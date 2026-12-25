"use client"
import { useRouter } from 'next/navigation'
import React, { useState } from 'react'
import { toast } from 'react-toastify'
import { adminRequest, errorMessage } from './request'

function useAction() {
    const router = useRouter()
    const [busy, setBusy] = useState(false)

    const run = async (path: string, method: string, body: unknown, success: string) => {
        setBusy(true)
        try {
            await adminRequest(path, method, body)
            toast.success(success)
            router.refresh()
        } catch (error) {
            toast.error(errorMessage(error))
        } finally {
            setBusy(false)
        }
    }

    return { busy, run }
}

export function DeleteButton({ path, name }: { path: string; name: string }) {
    const { busy, run } = useAction()
    return (
        <button
            disabled={busy}
            onClick={() => {
                if (window.confirm(`Delete "${name}"? This cannot be undone.`)) run(path, 'DELETE', undefined, 'Deleted')
            }}
            className="text-red-600 hover:underline cursor-pointer disabled:opacity-50"
        >
            Delete
        </button>
    )
}

/** A dropdown that saves its value as soon as it changes. */
export function SelectField({ path, field, value, options, label, disabled }: {
    path: string
    field: string
    value: string
    options: readonly string[]
    label: string
    disabled?: boolean
}) {
    const { busy, run } = useAction()
    return (
        <select
            value={value}
            aria-label={label}
            disabled={busy || disabled}
            onChange={(e) => run(path, 'PUT', { [field]: e.target.value }, 'Saved')}
            className="border border-gray-300 rounded-lg px-2 py-1 bg-white cursor-pointer disabled:opacity-50"
        >
            {!options.includes(value) && <option value={value} disabled>{value}</option>}
            {options.map((option) => <option key={option} value={option}>{option}</option>)}
        </select>
    )
}

export function ReadToggle({ id, read }: { id: string; read: boolean }) {
    const { busy, run } = useAction()
    return (
        <button
            disabled={busy}
            onClick={() => run(`messages/${id}`, 'PUT', { read: !read }, 'Saved')}
            className="text-blue-600 hover:underline cursor-pointer disabled:opacity-50"
        >
            {read ? 'Mark as unread' : 'Mark as read'}
        </button>
    )
}
