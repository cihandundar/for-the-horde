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
                    <div key={`${image}-${index}`} className="border border-gray-200 rounded-lg p-2 flex flex-col items-center gap-1 text-sm">
                        <img src={image} alt="" className="w-24 h-24 object-contain" />
                        {max > 1 && index === 0 && <span className="text-gray-500">Main image</span>}
                        {index > 0 && (
                            <button type="button" className="text-blue-600 cursor-pointer" onClick={() => onChange([image, ...value.filter((_, i) => i !== index)])}>
                                Make main
                            </button>
                        )}
                        <button type="button" className="text-red-600 cursor-pointer" onClick={() => onChange(value.filter((_, i) => i !== index))}>
                            Remove
                        </button>
                    </div>
                ))}
            </div>
            <input
                type="file"
                aria-label={`Upload ${label}`}
                accept="image/jpeg,image/png,image/gif,image/webp"
                multiple={max > 1}
                disabled={uploading}
                onChange={upload}
                className="text-sm file:mr-3 file:px-4 file:py-2 file:rounded-lg file:border-0 file:bg-gray-200 file:cursor-pointer"
            />
            <div className="flex gap-2">
                <input
                    type="url"
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    placeholder="or paste an https:// image address"
                    aria-label={`${label} address`}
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
                    Add
                </button>
            </div>
            {uploading && <span className="text-sm text-gray-500">Uploading...</span>}
        </fieldset>
    )
}
