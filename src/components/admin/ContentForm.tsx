"use client"
import { useRouter } from 'next/navigation'
import React, { useId, useState } from 'react'
import { FiArrowUp, FiPlus, FiTrash2 } from 'react-icons/fi'
import { toast } from 'react-toastify'
import { SOCIAL_NETWORKS, type BannerTheme, type Service, type SiteContent } from '@/lib/content'
import ImageField from './ImageField'
import { adminRequest, errorMessage } from './request'
import { Card, inputClass, primaryButton, rowAction, secondaryButton } from './ui'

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
            <label htmlFor={id} className="block text-sm font-semibold mb-1.5">{label}</label>
            {rows
                ? <textarea {...props} rows={rows} onChange={(e) => onChange(e.target.value)} />
                : <input {...props} type="text" onChange={(e) => onChange(e.target.value)} />}
            {hint && <p className="text-xs text-muted mt-1.5">{hint}</p>}
        </div>
    )
}

function Choice<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: Record<T, string>; onChange: (value: T) => void }) {
    const id = useId()
    return (
        <div>
            <label htmlFor={id} className="block text-sm font-semibold mb-1.5">{label}</label>
            <select id={id} value={value} onChange={(e) => onChange(e.target.value as T)} className={inputClass}>
                {(Object.entries(options) as [T, string][]).map(([key, name]) => <option key={key} value={key}>{name}</option>)}
            </select>
        </div>
    )
}

const THEMES: Record<BannerTheme, string> = { red: 'Kırmızı', blue: 'Mavi', green: 'Yeşil', pink: 'Pembe', purple: 'Mor', gold: 'Sarı', light: 'Beyaz', dark: 'Siyah' }
const ICONS: Record<Service['icon'], string> = {
    truck: 'Kargo aracı', lock: 'Kilit', return: 'İade', support: 'Kulaklık', shield: 'Kalkan', card: 'Kart', gift: 'Hediye',
}

const SECTIONS = {
    home: ['Ana banner', 'Ana sayfanın en üstündeki büyük, dönen banner. Başlık boşsa görsel tüm alanı kaplar.'],
    banners: ['Yan bannerlar', 'Ana bannerın yanındaki iki küçük kutu.'],
    services: ['Hizmet şeridi', 'Bannerların altında ve ürün sayfalarında görünür. En fazla 4 kayıt.'],
    cta: ['Alt banner', 'Ana sayfada ve Hakkımızda sayfasında görünür. Gizlemek için başlığı boş bırakın.'],
    announcement: ['Duyuru', 'Sayfanın en üstündeki satır. Gizlemek için boş bırakın.'],
    about: ['Hakkımızda', 'Hakkımızda sayfasının bölümleri.'],
    faq: ['Sık sorulanlar', 'Ana sayfanın altındaki soru ve cevaplar.'],
    footer: ['Alt bilgi', 'Sayfanın en altı, sosyal medya adresleri ve iletişim sayfasındaki harita.'],
    legal: ['Yasal sayfalar', 'Boş bırakılan sayfa ve linki gizlenir.'],
} as const

/** Edits a list whose entries can be added, removed and moved up. */
function ListEditor<T extends object>({ items, onChange, empty, addLabel, max = Infinity, children }: {
    items: T[]
    onChange: (items: T[]) => void
    empty: NoInfer<T>
    addLabel: string
    max?: number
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
                <div key={index} className="border border-line rounded-xl p-4 md:p-5 flex flex-col gap-4 bg-surface/30">
                    <div className="flex items-center justify-between text-sm -mt-1">
                        <span className="font-semibold text-muted">{index + 1}.</span>
                        <span className="flex -mr-2">
                            {index > 0 && <button type="button" onClick={() => moveUp(index)} className={rowAction}><FiArrowUp aria-hidden /> Yukarı taşı</button>}
                            <button type="button" onClick={() => onChange(items.filter((_, i) => i !== index))} className={`${rowAction} hover:!text-bad`}><FiTrash2 aria-hidden /> Kaldır</button>
                        </span>
                    </div>
                    {children(item, (values) => onChange(items.map((other, i) => (i === index ? { ...other, ...values } : other))))}
                </div>
            ))}
            {items.length < max && <button type="button" onClick={() => onChange([...items, empty])} className={`${secondaryButton} self-start`}><FiPlus aria-hidden /> {addLabel}</button>}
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
    const [active, setActive] = useState<keyof typeof SECTIONS>('home')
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

    const setCta = (values: Partial<SiteContent['cta']>) => set({ cta: { ...state.cta, ...values } })
    const [title, description] = SECTIONS[active]

    // noValidate: the browser cannot point at an invalid field of a hidden section; the server's message names it.
    return (
        <form onSubmit={save} noValidate className="grid lg:grid-cols-[14rem_minmax(0,1fr)] gap-5 items-start">
            <nav aria-label="Bölümler" className="panel p-2 flex lg:flex-col gap-0.5 overflow-x-auto lg:sticky lg:top-22">
                {(Object.keys(SECTIONS) as (keyof typeof SECTIONS)[]).map((key) => (
                    <button
                        key={key}
                        type="button"
                        onClick={() => setActive(key)}
                        aria-current={active === key || undefined}
                        className={`px-3 min-h-10 rounded-lg text-left text-sm whitespace-nowrap ${active === key ? 'bg-primary/15 font-semibold' : 'text-ink-soft hover:bg-surface'}`}
                    >
                        {SECTIONS[key][0]}
                    </button>
                ))}
            </nav>
            <div className="min-w-0 max-w-3xl">
                <Card title={title} text={description}>
                    <div className="flex flex-col gap-5">
                            {active === 'home' && (
                                <>
                                <ListEditor items={state.heroSlides} onChange={(heroSlides) => set({ heroSlides })} empty={{ image: '', link: '/products', title: '', text: '', buttonText: '', theme: 'dark' }} addLabel="Slayt ekle">
                                    {(slide, change) => (
                                        <>
                                            <Text label="Başlık" value={slide.title ?? ''} onChange={(title) => change({ title })} />
                                            <Text label="Metin" rows={2} value={slide.text ?? ''} onChange={(text) => change({ text })} />
                                            <div className="grid sm:grid-cols-2 gap-4">
                                                <Text label="Buton yazısı" value={slide.buttonText ?? ''} onChange={(buttonText) => change({ buttonText })} hint="Butonu gizlemek için boş bırakın." />
                                                <Text label="Link" value={slide.link} onChange={(link) => change({ link })} hint="Örneğin /products veya https://..." required />
                                            </div>
                                            <Choice label="Arka plan" value={slide.theme ?? 'dark'} options={THEMES} onChange={(theme) => change({ theme })} />
                                            <ImageField label="Görsel" max={1} value={slide.image ? [slide.image] : []} onChange={([image = '']) => change({ image })} />
                                        </>
                                    )}
                                </ListEditor>
                                </>
                            )}
                            {active === 'banners' && (
                                <>
                                <ListEditor items={state.banners} onChange={(banners) => set({ banners })} empty={{ title: '', text: '', image: '', link: '/products', theme: 'light' }} max={2} addLabel="Banner ekle">
                                    {(banner, change) => (
                                        <>
                                            <Text label="Başlık" value={banner.title} onChange={(title) => change({ title })} required />
                                            <Text label="Metin" value={banner.text} onChange={(text) => change({ text })} />
                                            <div className="grid sm:grid-cols-2 gap-4">
                                                <Text label="Link" value={banner.link} onChange={(link) => change({ link })} required />
                                                <Choice label="Arka plan" value={banner.theme} options={THEMES} onChange={(theme) => change({ theme })} />
                                            </div>
                                            <ImageField label="Görsel" max={1} value={banner.image ? [banner.image] : []} onChange={([image = '']) => change({ image })} />
                                        </>
                                    )}
                                </ListEditor>
                                </>
                            )}
                            {active === 'services' && (
                                <>
                                <ListEditor items={state.services} onChange={(services) => set({ services })} empty={{ icon: 'truck', title: '', text: '' }} max={4} addLabel="Hizmet ekle">
                                    {(service, change) => (
                                        <>
                                            <div className="grid sm:grid-cols-2 gap-4">
                                                <Text label="Başlık" value={service.title} onChange={(title) => change({ title })} required />
                                                <Choice label="İkon" value={service.icon} options={ICONS} onChange={(icon) => change({ icon })} />
                                            </div>
                                            <Text label="Metin" value={service.text} onChange={(text) => change({ text })} />
                                        </>
                                    )}
                                </ListEditor>
                                </>
                            )}
                            {active === 'cta' && (
                                <>
                                <Text label="Başlık" value={state.cta.title} onChange={(title) => setCta({ title })} />
                                <Text label="Metin" rows={2} value={state.cta.text} onChange={(text) => setCta({ text })} />
                                <div className="grid sm:grid-cols-2 gap-4">
                                    <Text label="Buton yazısı" value={state.cta.buttonText} onChange={(buttonText) => setCta({ buttonText })} />
                                    <Text label="Buton linki" value={state.cta.buttonLink} onChange={(buttonLink) => setCta({ buttonLink })} required />
                                </div>
                                <ImageField label="Görsel" max={1} value={state.cta.image ? [state.cta.image] : []} onChange={([image = '']) => setCta({ image })} />
                                </>
                            )}
                            {active === 'announcement' && (
                                <>
                                <Text label="Duyuru metni" value={state.announcement} onChange={(announcement) => set({ announcement })} />
                                </>
                            )}
                            {active === 'about' && (
                                <>
                                <ListEditor items={state.about} onChange={(about) => set({ about })} empty={{ title: '', text: '', image: '' }} addLabel="Bölüm ekle">
                                    {(section, change) => (
                                        <>
                                            <Text label="Başlık (isteğe bağlı)" value={section.title} onChange={(title) => change({ title })} />
                                            <Text label="Metin" rows={8} value={section.text} onChange={(text) => change({ text })} hint="Kalın yazı için **metin** yazın." required />
                                            <ImageField label="Görsel (isteğe bağlı)" max={1} value={section.image ? [section.image] : []} onChange={([image = '']) => change({ image })} />
                                        </>
                                    )}
                                </ListEditor>
                                </>
                            )}
                            {active === 'faq' && (
                                <>
                                <ListEditor items={state.faq} onChange={(faq) => set({ faq })} empty={{ question: '', answer: '' }} addLabel="Soru ekle">
                                    {(item, change) => (
                                        <>
                                            <Text label="Soru" value={item.question} onChange={(question) => change({ question })} required />
                                            <Text label="Cevap" rows={3} value={item.answer} onChange={(answer) => change({ answer })} required />
                                        </>
                                    )}
                                </ListEditor>
                                </>
                            )}
                            {active === 'footer' && (
                                <>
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
                                </>
                            )}
                            {active === 'legal' && (
                                <>
                                <Text label="Gizlilik Politikası" rows={12} value={state.privacy} onChange={(privacy) => set({ privacy })} hint="Sayfayı ve alt bilgideki linkini gizlemek için boş bırakın. Kalın yazı için **metin** yazın." />
                                <Text label="Kullanım Koşulları" rows={12} value={state.terms} onChange={(terms) => set({ terms })} hint="Sayfayı ve alt bilgideki linkini gizlemek için boş bırakın." />
                                </>
                            )}
                    </div>
                </Card>
                <div className="sticky bottom-0 z-10 flex items-center gap-4 py-4 bg-[#151618]/90 backdrop-blur">
                    <button type="submit" disabled={saving} className={primaryButton}>{saving ? 'Kaydediliyor...' : 'Tümünü kaydet'}</button>
                    <span className="text-xs text-muted">Tüm bölümleri kaydeder.</span>
                </div>
            </div>
        </form>
    )
}
