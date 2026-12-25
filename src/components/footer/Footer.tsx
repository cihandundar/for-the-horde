import Image from 'next/image'
import Link from 'next/link'
import React from 'react'
import { SOCIAL_NETWORKS } from '@/lib/content'
import { getContent } from '@/lib/site-content'
import { FaFacebook, FaInstagram, FaTiktok } from "react-icons/fa";
import { FaSquareXTwitter } from "react-icons/fa6";

const SOCIAL_ICONS = {
    facebook: FaFacebook,
    instagram: FaInstagram,
    x: FaSquareXTwitter,
    tiktok: FaTiktok,
}

const Footer = async () => {
    const { footer, privacy, terms } = await getContent();
    const currentYear = new Date().getFullYear();
    return (
        <>
            <footer className='bg-gray-100 py-[75px]'>
                <div className='container max-w-screen-xl mx-auto'>

                    <div className="grid grid-cols-12 md:gap-10 lg:px-0 px-4">
                        <div className="flex flex-col gap-5 lg:col-span-3 col-span-12  lg:mb-0 mb-5">
                            <Link href={"/"}>
                                <Image
                                    src="/images/logo.png"
                                    alt="Logo"
                                    width={75}
                                    height={75}
                                />
                            </Link>
                            <div >
                                {footer.description}
                            </div>

                            <div className="flex gap-4 items-center text-2xl">
                                {SOCIAL_NETWORKS.filter((network) => footer.socials[network]).map((network) => {
                                    const Icon = SOCIAL_ICONS[network]
                                    return (
                                        <a key={network} href={footer.socials[network]} target="_blank" rel="noopener noreferrer" aria-label={network}>
                                            <Icon />
                                        </a>
                                    )
                                })}
                            </div>

                            <Image src={"/images/payment-logo.png"} alt="PaymentLogo" width={300} height={100} />

                        </div>
                        <div className="flex flex-col lg:flex-row justify-between flex-wrap lg:col-span-5 col-span-12">
                            {footer.columns.map((column) => (
                                <div key={column.title} className="flex flex-col mb-5 lg:mb-0">
                                    <div className="text-xl italic font-bold mb-5">{column.title}</div>
                                    <ul className="flex flex-col gap-3 text-sm">
                                        {column.links.map((link) => (
                                            <li key={link.label}><Link href={link.href}>{link.label}</Link></li>
                                        ))}
                                    </ul>
                                </div>
                            ))}
                        </div>
                        <div className="lg:col-span-4 col-span-12">

                            {footer.mapUrl && (
                            <iframe
                                src={footer.mapUrl}
                                className="w-full h-full rounded-lg shadow-lg"
                                style={{ border: 0 }}
                                allowFullScreen
                                loading="lazy"
                                referrerPolicy="no-referrer-when-downgrade"
                                title="Map"
                            />
                            )}

                        </div>

                    </div >

                </div >

            </footer >
            <div className="bg-black">
                <div className="py-4 text-center">
                    <div className="text-white">
                        © {currentYear} Warcraft. All rights reserved.
                    </div>
                    {(privacy || terms) && (
                        <div className="text-white text-sm mt-2 flex justify-center gap-4">
                            {privacy && <Link href="/privacy" className="hover:underline">Privacy Policy</Link>}
                            {terms && <Link href="/terms" className="hover:underline">Terms of Service</Link>}
                        </div>
                    )}
                </div>
            </div>
        </>
    )
}

export default Footer