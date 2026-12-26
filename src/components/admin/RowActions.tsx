"use client"
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import React, { useRef, useState } from 'react'
import { FiEdit2, FiExternalLink, FiTrash2 } from 'react-icons/fi'
import { toast } from 'react-toastify'
import { adminRequest, errorMessage } from './request'
import { iconAction, rowAction, secondaryButton } from './ui'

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

export const EditLink = ({ href, name }: { href: string; name: string }) => (
    <Link href={href} title="Düzenle" aria-label={`${name}: düzenle`} className={iconAction}><FiEdit2 aria-hidden /></Link>
)

export const ViewLink = ({ href, name }: { href: string; name: string }) => (
    <Link href={href} target="_blank" title="Sitede gör" aria-label={`${name}: sitede gör`} className={iconAction}><FiExternalLink aria-hidden /></Link>
)

export function DeleteButton({ path, name }: { path: string; name: string }) {
    const { busy, run } = useAction()
    const dialog = useRef<HTMLDialogElement>(null)

    return (
        <>
            <button disabled={busy} onClick={() => dialog.current?.showModal()} title="Sil" aria-label={`${name}: sil`} className={`${iconAction} hover:!text-bad`}>
                <FiTrash2 aria-hidden />
            </button>
            <dialog ref={dialog} aria-label="Silme onayı" className="m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl p-6 text-left text-ink bg-card border border-line backdrop:bg-black/70">
                <h2 className="text-xl font-semibold">Kalıcı olarak silinsin mi?</h2>
                <p className="text-muted mt-2 break-words whitespace-normal"><b className="text-ink">{name}</b> silinecek. Bu işlem geri alınamaz.</p>
                <div className="flex justify-end gap-3 mt-6">
                    <button autoFocus onClick={() => dialog.current?.close()} className={secondaryButton}>Vazgeç</button>
                    <button
                        onClick={() => {
                            dialog.current?.close()
                            run(path, 'DELETE', undefined, 'Silindi')
                        }}
                        className="btn !px-4 !min-h-10 bg-red-700 text-white hover:bg-red-600"
                    >
                        Sil
                    </button>
                </div>
            </dialog>
        </>
    )
}

/** A dropdown that saves its value as soon as it changes. */
export function SelectField({ path, field, value, options, label, disabled }: {
    path: string
    field: string
    value: string
    /** Stored value and shown name. */
    options: [value: string, name: string][]
    label: string
    disabled?: boolean
}) {
    const { busy, run } = useAction()
    return (
        <select
            value={value}
            aria-label={label}
            disabled={busy || disabled}
            onChange={(e) => run(path, 'PUT', { [field]: e.target.value }, 'Kaydedildi')}
            className="field !w-auto !min-h-9 !py-1 text-sm"
        >
            {!options.some(([option]) => option === value) && <option value={value} disabled>{value}</option>}
            {options.map(([option, name]) => <option key={option} value={option}>{name}</option>)}
        </select>
    )
}

export function ReadToggle({ id, read }: { id: string; read: boolean }) {
    const { busy, run } = useAction()
    return (
        <button disabled={busy} onClick={() => run(`messages/${id}`, 'PUT', { read: !read }, 'Kaydedildi')} className={rowAction}>
            {read ? 'Okunmadı yap' : 'Okundu yap'}
        </button>
    )
}
