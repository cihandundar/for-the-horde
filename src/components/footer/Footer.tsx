import Image from 'next/image'
import Link from 'next/link'
import React from 'react'
import { FaFacebook, FaInstagram, FaTiktok } from 'react-icons/fa'
import { FaSquareXTwitter } from 'react-icons/fa6'
import { SOCIAL_NETWORKS } from '@/lib/content'
import { getContent } from '@/lib/site-content'

const SOCIAL_ICONS = {
    facebook: FaFacebook,
    instagram: FaInstagram,
    x: FaSquareXTwitter,
    tiktok: FaTiktok,
}

const Footer = async () => {
    const { footer, privacy, terms } = await getContent()
    const socials = SOCIAL_NETWORKS.filter((network) => footer.socials[network])

    return (
        <footer className="bg-ink text-white">
            <div className={`shell py-14 md:py-20 grid gap-12 ${footer.mapUrl ? 'lg:grid-cols-[1.1fr_1.6fr_1.2fr]' : 'lg:grid-cols-[1fr_2fr]'}`}>
                <div className="flex flex-col items-start gap-6">
                    <Link href="/" className="flex items-center gap-3">
                        <Image src="/images/logo-gold.png" alt="" width={64} height={64} />
                        <span className="heading text-3xl text-gold">Warcraft</span>
                    </Link>
                    <p className="text-white/75 max-w-[36ch]">{footer.description}</p>
                    {socials.length > 0 && (
                        <div className="flex gap-2 -ml-2.5">
                            {socials.map((network) => {
                                const Icon = SOCIAL_ICONS[network]
                                return (
                                    <a key={network} href={footer.socials[network]} target="_blank" rel="noopener noreferrer" aria-label={network} className="grid place-items-center w-11 h-11 rounded-lg text-2xl hover:bg-ink-soft">
                                        <Icon aria-hidden />
                                    </a>
                                )
                            })}
                        </div>
                    )}
                    <Image src="/images/payment-logo.png" alt="PayPal, Visa, Mastercard ve American Express" width={240} height={43} />
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-8">
                    {footer.columns.map((column) => (
                        <div key={column.title}>
                            <h2 className="font-semibold text-lg mb-3 text-gold">{column.title}</h2>
                            <ul>
                                {column.links.map((link) => (
                                    <li key={link.label}><Link href={link.href} className="inline-block py-1.5 text-white/75 hover:text-white hover:underline underline-offset-4">{link.label}</Link></li>
                                ))}
                            </ul>
                        </div>
                    ))}
                </div>

                {footer.mapUrl && (
                    <iframe
                        src={footer.mapUrl}
                        className="w-full h-64 lg:h-full min-h-56 rounded-xl border-0"
                        allowFullScreen
                        loading="lazy"
                        referrerPolicy="no-referrer-when-downgrade"
                        title="Harita"
                    />
                )}
            </div>
            <div className="border-t border-white/15">
                <div className="shell py-5 flex flex-wrap justify-between gap-x-8 gap-y-2 text-sm text-white/75">
                    <span>© {new Date().getFullYear()} Warcraft. Tüm hakları saklıdır.</span>
                    {(privacy || terms) && (
                        <span className="flex gap-6">
                            {privacy && <Link href="/privacy" className="hover:text-white hover:underline">Gizlilik Politikası</Link>}
                            {terms && <Link href="/terms" className="hover:text-white hover:underline">Kullanım Koşulları</Link>}
                        </span>
                    )}
                </div>
            </div>
        </footer>
    )
}

export default Footer
