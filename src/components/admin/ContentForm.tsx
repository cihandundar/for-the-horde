"use client"
import { useRouter } from 'next/navigation'
import React, { useId, useState } from 'react'
import { toast } from 'react-toastify'
import { SOCIAL_NETWORKS, type SiteContent } from '@/lib/content'
import ImageField from './ImageField'
import { adminRequest, errorMessage } from './request'
import { inputClass, primaryButton, secondaryButton } from './ui'

function Text({ label, value, onChange, rows, hint, required }: {
    label: string
    value: string
    onChange: (value: string) => void
    rows?: number
    hint?: string
    required?: boolean
}) {
    const id = useId()
    const props = { id, value, required, className: inputClass }
    return (
        <div>
            <label htmlFor={id} className="block font-medium mb-1">{label}</label>
            {rows
                ? <textarea {...props} rows={rows} onChange={(e) => onChange(e.target.value)} />
                : <input {...props} type="text" onChange={(e) => onChange(e.target.value)} />}
            {hint && <p className="text-sm text-gray-500 mt-1">{hint}</p>}
        </div>
    )
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
    return (
        <details className="bg-white rounded-lg shadow p-5">
            <summary className="text-xl font-bold cursor-pointer">{title}</summary>
            <div className="flex flex-col gap-5 mt-5">{children}</div>
        </details>
    )
}

/** Edits a list whose entries can be added, removed and moved up. */
function ListEditor<T extends object>({ items, onChange, empty, addLabel, children }: {
    items: T[]
    onChange: (items: T[]) => void
    empty: T
    addLabel: string
    children: (item: T, change: (values: Partial<T>) => void) => React.ReactNode
}) {
    const moveUp = (index: number) => {
        const next = [...items]
        next.splice(index - 1, 0, next.splice(index, 1)[0])
        onChange(next)
    }

    return (
        <>
            {items.map((item, index) => (
                <div key={index} className="border border-gray-200 rounded-lg p-4 flex flex-col gap-4">
                    <div className="flex justify-between text-sm">
                        <span className="text-gray-500">{index + 1}</span>
                        <span className="flex gap-4">
                            {index > 0 && <button type="button" onClick={() => moveUp(index)} className="text-blue-600 cursor-pointer">Move up</button>}
                            <button type="button" onClick={() => onChange(items.filter((_, i) => i !== index))} className="text-red-600 cursor-pointer">Remove</button>
                        </span>
                    </div>
                    {children(item, (values) => onChange(items.map((other, i) => (i === index ? { ...other, ...values } : other))))}
                </div>
            ))}
            <button type="button" onClick={() => onChange([...items, empty])} className={`${secondaryButton} self-start`}>{addLabel}</button>
        </>
    )
}

// Footer links are edited as text, one "Name: address" per line.
const toState = (content: SiteContent) => ({
    ...content,
    columns: content.footer.columns.map((column) => ({
        title: column.title,
        links: column.links.map((link) => `${link.label}: ${link.href}`).join('\n'),
    })),
})

const parseLinks = (text: string) =>
    text.split('\n').filter((line) => line.trim()).map((line) => {
        const match = line.match(/^(.+?):\s*((?:\/|https:|mailto:).*)$/)
        if (!match) throw new Error(`Footer link "${line.trim()}" must look like "Name: /address"`)
        return { label: match[1].trim(), href: match[2].trim() }
    })

export default function ContentForm({ content }: { content: SiteContent }) {
    const router = useRouter()
    const [state, setState] = useState(() => toState(content))
    const [saving, setSaving] = useState(false)
    const set = (values: Partial<typeof state>) => setState((current) => ({ ...current, ...values }))
    const setFooter = (values: Partial<SiteContent['footer']>) => set({ footer: { ...state.footer, ...values } })

    const save = async (e: React.FormEvent) => {
        e.preventDefault()
        setSaving(true)
        try {
            const { columns, ...body } = state
            await adminRequest('content', 'PUT', {
                ...body,
                footer: { ...body.footer, columns: columns.map((column) => ({ title: column.title, links: parseLinks(column.links) })) },
            })
            toast.success('Saved')
            router.refresh()
        } catch (error) {
            toast.error(errorMessage(error))
        } finally {
            setSaving(false)
        }
    }

    // noValidate: the browser cannot point at an invalid field inside a closed section; the server's message names it.
    return (
        <form onSubmit={save} noValidate className="flex flex-col gap-5 max-w-3xl">
            <Section title="Home page slider">
                <ListEditor items={state.heroSlides} onChange={(heroSlides) => set({ heroSlides })} empty={{ image: '', link: '/products' }} addLabel="Add slide">
                    {(slide, change) => (
                        <>
                            <ImageField label="Image" max={1} value={slide.image ? [slide.image] : []} onChange={([image = '']) => change({ image })} />
                            <Text label="Link" value={slide.link} onChange={(link) => change({ link })} hint="For example /products or https://..." required />
                        </>
                    )}
                </ListEditor>
            </Section>

            <Section title="About Us page">
                <ListEditor items={state.about} onChange={(about) => set({ about })} empty={{ title: '', text: '', image: '' }} addLabel="Add section">
                    {(section, change) => (
                        <>
                            <Text label="Title (optional)" value={section.title} onChange={(title) => change({ title })} />
                            <Text label="Text" rows={8} value={section.text} onChange={(text) => change({ text })} hint="Write **text** for bold." required />
                            <ImageField label="Image (optional)" max={1} value={section.image ? [section.image] : []} onChange={([image = '']) => change({ image })} />
                        </>
                    )}
                </ListEditor>
            </Section>

            <Section title="FAQ">
                <ListEditor items={state.faq} onChange={(faq) => set({ faq })} empty={{ question: '', answer: '' }} addLabel="Add question">
                    {(item, change) => (
                        <>
                            <Text label="Question" value={item.question} onChange={(question) => change({ question })} required />
                            <Text label="Answer" rows={3} value={item.answer} onChange={(answer) => change({ answer })} required />
                        </>
                    )}
                </ListEditor>
            </Section>

            <Section title="Footer">
                <Text label="Description" value={state.footer.description} onChange={(description) => setFooter({ description })} required />
                {SOCIAL_NETWORKS.map((network) => (
                    <Text
                        key={network}
                        label={`${network === 'x' ? 'X' : network.charAt(0).toUpperCase() + network.slice(1)} address`}
                        value={state.footer.socials[network]}
                        onChange={(value) => setFooter({ socials: { ...state.footer.socials, [network]: value.trim() } })}
                        hint="Leave empty to hide the icon."
                    />
                ))}
                <Text
                    label="Google Maps embed address"
                    value={state.footer.mapUrl}
                    onChange={(value) => setFooter({ mapUrl: value.trim() })}
                    hint="In Google Maps: Share, Embed a map, then copy the address inside src. Leave empty to hide the map."
                />
                <ListEditor items={state.columns} onChange={(columns) => set({ columns })} empty={{ title: '', links: '' }} addLabel="Add link column">
                    {(column, change) => (
                        <>
                            <Text label="Column title" value={column.title} onChange={(title) => change({ title })} required />
                            <Text label="Links" rows={5} value={column.links} onChange={(links) => change({ links })} hint='One per line, for example "About Us: /about-us".' />
                        </>
                    )}
                </ListEditor>
            </Section>

            <Section title="Legal pages">
                <Text label="Privacy Policy" rows={12} value={state.privacy} onChange={(privacy) => set({ privacy })} hint="Leave empty to hide the page and its footer link. Write **text** for bold." />
                <Text label="Terms of Service" rows={12} value={state.terms} onChange={(terms) => set({ terms })} hint="Leave empty to hide the page and its footer link." />
            </Section>

            <button type="submit" disabled={saving} className={`${primaryButton} self-start`}>{saving ? 'Saving...' : 'Save all'}</button>
        </form>
    )
}
