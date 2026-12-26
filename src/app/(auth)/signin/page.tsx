"use client"
import Input from '@/components/input/Input'
import AuthCard from '@/components/layout/AuthCard'
import Link from 'next/link'
import React, { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation';
import { toast } from 'react-toastify';
import { signIn, useSession } from 'next-auth/react';

export default function LoginPage() {

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const router = useRouter();
    const { status } = useSession();

    useEffect(() => {
        if (status === 'authenticated') router.replace('/home');
    }, [status, router]);

    const login = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        const login = await signIn("credentials", {
            email,
            password,
            redirect: false,
        });

        if (login?.ok) {
            toast.success('Giriş yapıldı')
            router.push("/home")
        } else if (login?.error) {
            toast.error(login.error)
        }

        setLoading(false);
    }

    return (
        <AuthCard title="Giriş yap">
            <form className="flex flex-col gap-5" onSubmit={login}>
                <Input label='E-posta' type='email' autoComplete='email' value={email} onChange={(e) => setEmail(e.target.value)} disabled={loading} />
                <Input label='Şifre' autoComplete='current-password' value={password} onChange={(e) => setPassword(e.target.value)} disabled={loading} type='password' />
                <button type="submit" className="btn btn-brand mt-2" disabled={loading}>{loading ? 'Giriş yapılıyor...' : 'Giriş yap'}</button>
            </form>
            <p className="text-muted mt-6">
                Hesabınız yok mu? <Link href="/signup" className="font-semibold text-ink underline underline-offset-4">Kayıt olun</Link>
            </p>
        </AuthCard>
    )
}
