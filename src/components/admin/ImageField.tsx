"use client"
import React, { useState } from 'react'
import { FiStar, FiTrash2, FiUpload } from 'react-icons/fi'
import { toast } from 'react-toastify'
import { adminRequest, errorMessage } from './request'
import { inputClass, secondaryButton } from './ui'

interface Props {
    label: string
    value: string[]
    max: number
    onChange: (value: string[]) => void
}

export default function ImageField({ label, value, max, onChange }: Props) {
    const [url, setUrl] = useState('')
    const [uploading, setUploading] = useState(false)

    // A single-image field replaces its image; a list adds to the end.
    const add = (images: string[]) => onChange(max === 1 ? images.slice(-1) : [...value, ...images].slice(0, max))

    const upload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = Array.from(e.target.files ?? [])
        e.target.value = ''
        setUploading(true)
        const uploaded: string[] = []
        try {
            for (const file of files) {
                const body = new FormData()
                body.append('file', file)
                uploaded.push((await adminRequest('upload', 'POST', body)).imageUrl)
            }
        } catch (error) {
            toast.error(errorMessage(error))
        } finally {
            if (uploaded.length) add(uploaded)
            setUploading(false)
        }
    }

    const small = 'grid place-items-center w-8 h-8 rounded-md bg-black/70 text-white hover:bg-black'

    return (
        <fieldset className="min-w-0">
            <legend className="text-sm font-semibold mb-1.5">{label}</legend>
            <div className="flex flex-wrap gap-3">
                {value.map((image, index) => (
                    <div key={`${image}-${index}`} className="relative w-32 h-32 rounded-xl border border-line bg-[repeating-conic-gradient(#e9e9ec_0_25%,#fff_0_50%)] bg-[length:16px_16px] overflow-hidden">
                        <img src={image} alt="" className="w-full h-full object-contain" />
                        <div className="absolute right-1.5 top-1.5 flex gap-1">
                            {index > 0 && <button type="button" title="Ana görsel yap" aria-label="Ana görsel yap" className={small} onClick={() => onChange([image, ...value.filter((_, i) => i !== index)])}><FiStar aria-hidden /></button>}
                            <button type="button" title="Kaldır" aria-label="Görseli kaldır" className={small} onClick={() => onChange(value.filter((_, i) => i !== index))}><FiTrash2 aria-hidden /></button>
                        </div>
                        {max > 1 && index === 0 && <span className="absolute left-1.5 bottom-1.5 px-2 py-0.5 rounded-md bg-primary text-on-primary text-xs font-bold">Ana görsel</span>}
                    </div>
                ))}
                {(max === 1 || value.length < max) && (
                    <label className="w-32 h-32 rounded-xl border border-dashed border-line-strong grid place-content-center justify-items-center gap-2 text-sm text-muted text-center cursor-pointer hover:border-primary hover:text-ink focus-within:border-primary focus-within:text-ink">
                        <FiUpload aria-hidden className="text-xl" />
                        {uploading ? 'Yükleniyor...' : max === 1 && value.length ? 'Değiştir' : 'Görsel yükle'}
                        <input type="file" accept="image/jpeg,image/png,image/gif,image/webp" multiple={max > 1} disabled={uploading} onChange={upload} className="sr-only" />
                    </label>
                )}
            </div>
            <div className="flex gap-2 mt-3">
                <input
                    type="url"
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    placeholder="veya https:// görsel adresi yapıştırın"
                    aria-label={`${label} adresi`}
                    className={inputClass}
                />
                <button
                    type="button"
                    disabled={!url.startsWith('https://')}
                    className={secondaryButton}
                    onClick={() => {
                        add([url.trim()])
                        setUrl('')
                    }}
                >
                    Ekle
                </button>
            </div>
        </fieldset>
    )
}
