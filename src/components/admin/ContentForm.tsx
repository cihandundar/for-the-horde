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
            {hint && <p className="text-sm text-muted mt-1">{hint}</p>}
        </div>
    )
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
    return (
        <details className="panel p-5">
            <summary className="text-lg font-semibold">{title}</summary>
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
                <div key={index} className="border border-line rounded-lg p-4 flex flex-col gap-4">
                    <div className="flex justify-between text-sm">
                        <span className="text-muted">{index + 1}</span>
                        <span className="flex gap-4">
                            {index > 0 && <button type="button" onClick={() => moveUp(index)} className="text-brand font-medium cursor-pointer">Yukarı taşı</button>}
                            <button type="button" onClick={() => onChange(items.filter((_, i) => i !== index))} className="text-red-700 cursor-pointer">Kaldır</button>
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
        if (!match) throw new Error(`Alt bilgi linki "${line.trim()}" şu biçimde olmalı: "Ad: /adres"`)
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
            toast.success('Kaydedildi')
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
            <Section title="Duyuru ve giriş alanı">
                <Text label="Duyuru" value={state.announcement} onChange={(announcement) => set({ announcement })} hint="Sayfanın en üstündeki satır. Gizlemek için boş bırakın." />
                <Text label="Giriş başlığı" value={state.hero.title} onChange={(title) => set({ hero: { ...state.hero, title } })} required />
                <Text label="Giriş metni" rows={2} value={state.hero.text} onChange={(text) => set({ hero: { ...state.hero, text } })} required />
                <Text label="Buton yazısı" value={state.hero.buttonText} onChange={(buttonText) => set({ hero: { ...state.hero, buttonText } })} hint="Butonu gizlemek için boş bırakın." />
                <Text label="Buton linki" value={state.hero.buttonLink} onChange={(buttonLink) => set({ hero: { ...state.hero, buttonLink } })} required />
            </Section>

            <Section title="Ana sayfa slider">
                <ListEditor items={state.heroSlides} onChange={(heroSlides) => set({ heroSlides })} empty={{ image: '', link: '/products' }} addLabel="Slayt ekle">
                    {(slide, change) => (
                        <>
                            <ImageField label="Görsel" max={1} value={slide.image ? [slide.image] : []} onChange={([image = '']) => change({ image })} />
                            <Text label="Link" value={slide.link} onChange={(link) => change({ link })} hint="Örneğin /products veya https://..." required />
                        </>
                    )}
                </ListEditor>
            </Section>

            <Section title="Hakkımızda sayfası">
                <ListEditor items={state.about} onChange={(about) => set({ about })} empty={{ title: '', text: '', image: '' }} addLabel="Bölüm ekle">
                    {(section, change) => (
                        <>
                            <Text label="Başlık (isteğe bağlı)" value={section.title} onChange={(title) => change({ title })} />
                            <Text label="Metin" rows={8} value={section.text} onChange={(text) => change({ text })} hint="Kalın yazı için **metin** yazın." required />
                            <ImageField label="Görsel (isteğe bağlı)" max={1} value={section.image ? [section.image] : []} onChange={([image = '']) => change({ image })} />
                        </>
                    )}
                </ListEditor>
            </Section>

            <Section title="Sıkça sorulan sorular">
                <ListEditor items={state.faq} onChange={(faq) => set({ faq })} empty={{ question: '', answer: '' }} addLabel="Soru ekle">
                    {(item, change) => (
                        <>
                            <Text label="Soru" value={item.question} onChange={(question) => change({ question })} required />
                            <Text label="Cevap" rows={3} value={item.answer} onChange={(answer) => change({ answer })} required />
                        </>
                    )}
                </ListEditor>
            </Section>

            <Section title="Alt bilgi (footer)">
                <Text label="Açıklama" value={state.footer.description} onChange={(description) => setFooter({ description })} required />
                {SOCIAL_NETWORKS.map((network) => (
                    <Text
                        key={network}
                        label={`${network === 'x' ? 'X' : network.charAt(0).toUpperCase() + network.slice(1)} adresi`}
                        value={state.footer.socials[network]}
                        onChange={(value) => setFooter({ socials: { ...state.footer.socials, [network]: value.trim() } })}
                        hint="İkonu gizlemek için boş bırakın."
                    />
                ))}
                <Text
                    label="Google Haritalar yerleştirme adresi"
                    value={state.footer.mapUrl}
                    onChange={(value) => setFooter({ mapUrl: value.trim() })}
                    hint="Google Haritalar: Paylaş, Harita yerleştir, src içindeki adresi kopyalayın. Haritayı gizlemek için boş bırakın."
                />
                <ListEditor items={state.columns} onChange={(columns) => set({ columns })} empty={{ title: '', links: '' }} addLabel="Link sütunu ekle">
                    {(column, change) => (
                        <>
                            <Text label="Sütun başlığı" value={column.title} onChange={(title) => change({ title })} required />
                            <Text label="Linkler" rows={5} value={column.links} onChange={(links) => change({ links })} hint='Her satıra bir tane, örneğin "Hakkımızda: /about-us".' />
                        </>
                    )}
                </ListEditor>
            </Section>

            <Section title="Yasal sayfalar">
                <Text label="Gizlilik Politikası" rows={12} value={state.privacy} onChange={(privacy) => set({ privacy })} hint="Sayfayı ve alt bilgideki linkini gizlemek için boş bırakın. Kalın yazı için **metin** yazın." />
                <Text label="Kullanım Koşulları" rows={12} value={state.terms} onChange={(terms) => set({ terms })} hint="Sayfayı ve alt bilgideki linkini gizlemek için boş bırakın." />
            </Section>

            <button type="submit" disabled={saving} className={`${primaryButton} self-start sticky bottom-4`}>{saving ? 'Kaydediliyor...' : 'Tümünü kaydet'}</button>
        </form>
    )
}
