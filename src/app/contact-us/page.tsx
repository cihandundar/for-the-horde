"use client"
import Breadcrumb from '@/components/breadcrumb/Breadcrumb'
import Input from '@/components/input/Input'
import Image from 'next/image'
import React, { useState } from 'react'
import { toast } from 'react-toastify'

export default function ContactUs() {

    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [message, setMessage] = useState("");
    const [sending, setSending] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSending(true);
        try {
            const response = await fetch("/api/contact", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ name, email, message }),
            });
            if (!response.ok) {
                const data = await response.json().catch(() => null);
                throw new Error(data?.error);
            }
            toast.success("Mesajınız gönderildi");
            setName("");
            setEmail("");
            setMessage("");
        } catch (error) {
            toast.error((error instanceof Error && error.message) || "Mesaj gönderilemedi. Lütfen tekrar deneyin.");
        } finally {
            setSending(false);
        }
    };

    return (
        <>
            <Breadcrumb title="İletişim" />
            <section className="shell section grid lg:grid-cols-2 gap-12 lg:gap-20 items-center">
                <div>
                    <p className="text-xl max-w-[42ch]">Bir ürün veya siparişle ilgili sorunuz mu var? Bize yazın, en kısa sürede dönelim.</p>
                    <Image src="/images/about2.jpg" alt="" width={560} height={560} className="hidden lg:block w-full max-w-[460px] mt-6" />
                </div>
                <form onSubmit={handleSubmit} className="panel p-6 md:p-10 flex flex-col gap-5">
                    <Input value={name} onChange={(e) => setName(e.target.value)} label="Ad soyad" autoComplete="name" />
                    <Input value={email} onChange={(e) => setEmail(e.target.value)} label="E-posta" type="email" autoComplete="email" />
                    <Input value={message} onChange={(e) => setMessage(e.target.value)} label="Mesaj" rows={6} />
                    <button type="submit" disabled={sending} className="btn btn-brand">{sending ? 'Gönderiliyor...' : 'Mesajı gönder'}</button>
                </form>
            </section>
        </>
    )
}
