import Image from 'next/image'
import React from 'react'
import Breadcrumb from '@/components/breadcrumb/Breadcrumb'
import ContactForm from '@/components/contact/ContactForm'
import { getContent } from '@/lib/site-content'

export default async function ContactUs() {
    const { footer } = await getContent()

    return (
        <>
            <Breadcrumb title="İletişim" />
            <section className="shell py-6 md:py-8 grid lg:grid-cols-2 gap-8 lg:gap-14 items-start">
                <div>
                    <p className="text-lg max-w-[46ch]">Bir ürün veya siparişle ilgili sorunuz mu var? Bize yazın, en kısa sürede dönelim.</p>
                    {footer.mapUrl ? (
                        <iframe
                            src={footer.mapUrl}
                            className="w-full h-72 lg:h-[24rem] mt-6 rounded-2xl border-0"
                            allowFullScreen
                            loading="lazy"
                            referrerPolicy="no-referrer-when-downgrade"
                            title="Harita"
                        />
                    ) : <Image src="/images/contact.jpg" alt="" width={560} height={560} className="hidden lg:block w-full max-w-[420px] mt-4" />}
                </div>
                <ContactForm />
            </section>
        </>
    )
}
