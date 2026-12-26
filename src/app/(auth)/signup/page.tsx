"use client"
import Input from '@/components/input/Input'
import AuthCard from '@/components/layout/AuthCard'
import axios from 'axios';
import { useSession } from 'next-auth/react';
import Link from 'next/link'
import { useRouter } from 'next/navigation';
import React, { useEffect, useState } from 'react'
import { toast } from 'react-toastify';

export default function SignUpPage() {

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);

    const router = useRouter();
    const { status } = useSession();

    useEffect(() => {
        if (status === 'authenticated') router.replace('/home');
    }, [status, router]);

    const register = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            await axios.post("/api/auth/register", {
                email, password
            })

            toast.success('Kayıt tamamlandı, giriş yapabilirsiniz')

            router.push("/signin")

        } catch (error) {
            const message = axios.isAxiosError(error) ? error.response?.data?.error : null
            toast.error(message || 'Kayıt yapılamadı. Lütfen tekrar deneyin.')
        } finally {
            setLoading(false);
        }

    }

    return (
        <AuthCard title="Kayıt ol">
            <form className="flex flex-col gap-5" onSubmit={register}>
                <Input label='E-posta' type='email' autoComplete='email' value={email} onChange={(e) => setEmail(e.target.value)} disabled={loading} />
                <Input label='Şifre' autoComplete='new-password' minLength={8} hint="En az 8 karakter." value={password} onChange={(e) => setPassword(e.target.value)} disabled={loading} type='password' />
                <button type="submit" className="btn btn-brand mt-2" disabled={loading}>{loading ? 'Kaydediliyor...' : 'Kayıt ol'}</button>
            </form>
            <p className="text-muted mt-6">
                Zaten hesabınız var mı? <Link href="/signin" className="font-semibold text-ink underline underline-offset-4">Giriş yapın</Link>
            </p>
        </AuthCard>
    )
}
