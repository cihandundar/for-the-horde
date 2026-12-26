"use client"
import Input from '@/components/input/Input'
import React, { useState } from 'react'
import { toast } from 'react-toastify'

export default function ContactForm() {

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
        <form onSubmit={handleSubmit} className="panel p-6 md:p-10 flex flex-col gap-5">
            <Input value={name} onChange={(e) => setName(e.target.value)} label="Ad soyad" autoComplete="name" />
            <Input value={email} onChange={(e) => setEmail(e.target.value)} label="E-posta" type="email" autoComplete="email" />
            <Input value={message} onChange={(e) => setMessage(e.target.value)} label="Mesaj" rows={6} />
            <button type="submit" disabled={sending} className="btn btn-brand">{sending ? 'Gönderiliyor...' : 'Mesajı gönder'}</button>
        </form>
    )
}
