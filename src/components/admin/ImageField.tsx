"use client"
import React, { useState } from 'react'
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

    return (
        <fieldset className="flex flex-col gap-3">
            <legend className="font-medium mb-1">{label}</legend>
            <div className="flex flex-wrap gap-3">
                {value.map((image, index) => (
                    <div key={`${image}-${index}`} className="border border-line rounded-lg p-2 flex flex-col items-center gap-1 text-sm">
                        <img src={image} alt="" className="w-24 h-24 object-contain" />
                        {max > 1 && index === 0 && <span className="text-muted">Ana görsel</span>}
                        {index > 0 && (
                            <button type="button" className="text-brand font-medium cursor-pointer" onClick={() => onChange([image, ...value.filter((_, i) => i !== index)])}>
                                Ana görsel yap
                            </button>
                        )}
                        <button type="button" className="text-red-700 cursor-pointer" onClick={() => onChange(value.filter((_, i) => i !== index))}>
                            Kaldır
                        </button>
                    </div>
                ))}
            </div>
            <input
                type="file"
                aria-label={`${label}: dosya yükle`}
                accept="image/jpeg,image/png,image/gif,image/webp"
                multiple={max > 1}
                disabled={uploading}
                onChange={upload}
                className="text-sm file:mr-3 file:px-4 file:py-2 file:rounded-lg file:border-0 file:bg-surface file:font-medium file:cursor-pointer"
            />
            <div className="flex gap-2">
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
            {uploading && <span className="text-sm text-muted">Yükleniyor...</span>}
        </fieldset>
    )
}
