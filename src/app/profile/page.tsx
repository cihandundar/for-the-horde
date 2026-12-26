"use client";

import { useSession } from "next-auth/react";
import Link from "next/link";
import React, { useEffect, useState } from "react";
import { FiTrash2, FiUser } from "react-icons/fi";
import { useSelector, useDispatch } from "react-redux";
import { RootState, AppDispatch } from "@/redux/store";

import Input from "@/components/input/Input";
import Notice from "@/components/layout/Notice";
import ProductImage from "@/components/product/ProductImage";
import ProfileImageUpload from "@/components/profile/ProfileImageUpload";
import { FavoriteProduct, removeFromFavorites } from "@/redux/features/favoriteSlice";
import { addToCart } from "@/redux/features/cardSlice";
import { formatPrice } from "@/lib/format";
import { orderStatusClass, orderStatusLabel } from "@/lib/order-status";
import { toast } from "react-toastify";


interface OrderItem {
    name: string;
    image: string | null;
    quantity: number;
    amount: number;
}

interface Order {
    id: string;
    date: string;
    total: number;
    status: string;
    items: OrderItem[] | null;
}

const GENDERS: Record<string, string> = { male: 'Erkek', female: 'Kadın', other: 'Diğer' };

const Panel = ({ title, children }: { title: string; children: React.ReactNode }) => (
    <section className="panel p-5 md:p-7">
        <h2 className="text-xl font-semibold mb-5">{title}</h2>
        {children}
    </section>
);

const OrderHistory = () => {
    const [orders, setOrders] = useState<Order[] | null>(null);
    const [error, setError] = useState(false);
    const [expandedOrder, setExpandedOrder] = useState<string | null>(null);

    useEffect(() => {
        fetch('/api/orders')
            .then((response) => (response.ok ? response.json() : Promise.reject(new Error(`Status ${response.status}`))))
            .then((data) => setOrders(data.orders))
            .catch((err) => {
                console.error('Error fetching orders:', err);
                setError(true);
            });
    }, []);

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('tr-TR', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    if (!orders) {
        return (
            <Panel title="Siparişlerim">
                <p className={error ? 'text-red-700' : 'text-muted'}>
                    {error ? 'Siparişleriniz yüklenemedi. Lütfen daha sonra tekrar deneyin.' : 'Siparişler yükleniyor...'}
                </p>
            </Panel>
        );
    }

    if (orders.length === 0) {
        return <Panel title="Siparişlerim"><p className="text-muted">Henüz siparişiniz yok. İlk alışverişinizden sonra burada görünecek.</p></Panel>;
    }

    return (
        <Panel title={`Siparişlerim (${orders.length})`}>
            <ul className="border-t border-line">
                {orders.map((order) => {
                    const expanded = expandedOrder === order.id;
                    return (
                        <li key={order.id} className="border-b border-line py-5">
                            <div className="flex flex-wrap items-center gap-4">
                                <ProductImage src={order.items?.[0]?.image} alt="" className="w-16 h-16 rounded-lg" />
                                <div className="flex-1 min-w-40">
                                    <p className="font-semibold">Sipariş {order.id.slice(-8).toUpperCase()}</p>
                                    <p className="text-sm text-muted">{formatDate(order.date)}</p>
                                    <p className="text-sm text-muted">
                                        {order.items?.reduce((sum, item) => sum + item.quantity, 0) ?? 0} ürün, {formatPrice(order.total)}
                                    </p>
                                </div>
                                <span className={`px-2.5 py-1 rounded-md text-sm font-medium ${orderStatusClass(order.status)}`}>{orderStatusLabel(order.status)}</span>
                                <button onClick={() => setExpandedOrder(expanded ? null : order.id)} aria-expanded={expanded} className="btn btn-outline !px-4">
                                    {expanded ? 'Detayı gizle' : 'Detayı gör'}
                                </button>
                            </div>
                            {expanded && (
                                <ul className="mt-4 flex flex-col gap-3">
                                    {order.items?.map((item, index) => (
                                        <li key={index} className="flex items-center gap-4">
                                            <ProductImage src={item.image} alt="" className="w-12 h-12 rounded-lg" />
                                            <span className="flex-1 min-w-0 break-words">{item.name} <span className="text-muted">x {item.quantity}</span></span>
                                            <span className="font-semibold tabular-nums">{formatPrice(item.amount)}</span>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </li>
                    );
                })}
            </ul>
        </Panel>
    );
};

const FavoriteProducts = () => {
    const favorites = useSelector((state: RootState) => state.favorites.favorites);
    const dispatch = useDispatch<AppDispatch>();

    const handleRemoveFromFavorites = (productId: string) => {
        dispatch(removeFromFavorites(productId));
    };

    const handleAddToCart = (product: FavoriteProduct) => {
        dispatch(addToCart({ id: product.id, name: product.name, price: product.price, image: product.image, quantity: 1 }));
    };


    if (favorites.length === 0) {
        return <Panel title="Favorilerim"><p className="text-muted">Henüz favoriniz yok. Bir ürünün kalbine dokunun, burada saklansın.</p></Panel>;
    }

    return (
        <Panel title={`Favorilerim (${favorites.length})`}>
            <ul className="grid sm:grid-cols-2 gap-4">
                {favorites.map((product) => (
                    <li key={product.id} className="flex gap-4 border border-line rounded-xl p-3">
                        <Link href={`/products/${product.id}`} className="shrink-0">
                            <ProductImage src={product.image} alt="" className="w-24 h-24 rounded-lg" />
                        </Link>
                        <div className="flex-1 min-w-0 flex flex-col">
                            <Link href={`/products/${product.id}`} className="font-semibold line-clamp-2 hover:underline">{product.name}</Link>
                            <span className="tabular-nums">{formatPrice(product.price)}</span>
                            <div className="flex gap-2 mt-auto pt-2">
                                <button onClick={() => handleAddToCart(product)} className="btn btn-ink flex-1 !px-3 text-sm">Sepete ekle</button>
                                <button
                                    onClick={() => handleRemoveFromFavorites(product.id)}
                                    aria-label={`${product.name} ürününü favorilerden çıkar`}
                                    className="btn btn-outline !px-3"
                                >
                                    <FiTrash2 aria-hidden />
                                </button>
                            </div>
                        </div>
                    </li>
                ))}
            </ul>
        </Panel>
    );
};

interface UserProfile {
    id: string;
    email: string;
    name: string | null;
    surname: string | null;
    phone: string | null;
    dateOfBirth: string | null;
    gender: string | null;
    address: string | null;
    city: string | null;
    country: string | null;
    postalCode: string | null;
    profileImage: string | null;
    bio: string | null;
    profilePercent: number;
    createdAt: string;
    updatedAt: string;
}

const EMPTY_FORM = {
    name: '',
    surname: '',
    phone: '',
    dateOfBirth: '',
    gender: '',
    address: '',
    city: '',
    country: '',
    postalCode: '',
    profileImage: '',
    bio: ''
};

type ProfileForm = typeof EMPTY_FORM;

const toFormData = (user: UserProfile): ProfileForm => ({
    name: user.name || '',
    surname: user.surname || '',
    phone: user.phone || '',
    dateOfBirth: user.dateOfBirth ? user.dateOfBirth.split('T')[0] : '',
    gender: user.gender || '',
    address: user.address || '',
    city: user.city || '',
    country: user.country || '',
    postalCode: user.postalCode || '',
    profileImage: user.profileImage || '',
    bio: user.bio || ''
});

export default function ProfilePage() {
    const { data: session, status } = useSession();
    const [user, setUser] = useState<UserProfile | null>(null);
    const [isEditing, setIsEditing] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [loadError, setLoadError] = useState(false);
    const [formData, setFormData] = useState<ProfileForm>(EMPTY_FORM);

    const userEmail = session?.user?.email;
    useEffect(() => {
        if (!userEmail) return;
        fetch('/api/profile/update')
            .then((response) => (response.ok ? response.json() : Promise.reject(new Error(`Status ${response.status}`))))
            .then((data) => {
                setUser(data.user);
                setFormData(toFormData(data.user));
            })
            .catch((error) => {
                console.error('Error fetching profile:', error);
                setLoadError(true);
            });
    }, [userEmail]);

    const handleToggleEdit = () => {
        // Discard unsaved changes when editing starts or is cancelled.
        if (user) setFormData(toFormData(user));
        setIsEditing((editing) => !editing);
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };



    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);

        try {
            const response = await fetch('/api/profile/update', {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(formData),
            });

            const data = await response.json();
            if (data.user) {
                setUser(data.user);
                setIsEditing(false);
                toast.success('Profil güncellendi');
            } else {
                toast.error(data.error || 'Profil güncellenemedi');
            }
        } catch (error) {
            console.error('Error updating profile:', error);
            toast.error('Profil güncellenemedi');
        } finally {
            setIsLoading(false);
        }
    };

    if (status === "loading") return <Notice title="Profilim" text="Yükleniyor..." />;
    if (!session) {
        return (
            <Notice title="Profilim" text="Profilinizi ve siparişlerinizi görmek için giriş yapın.">
                <Link href="/signin" className="btn btn-brand">Giriş yap</Link>
            </Notice>
        );
    }
    if (loadError) return <Notice title="Profilim" text="Profiliniz yüklenemedi. Lütfen daha sonra tekrar deneyin." />;
    if (!user) return <Notice title="Profilim" text="Yükleniyor..." />;

    const details = [
        ['Ad', user.name],
        ['Soyad', user.surname],
        ['Telefon', user.phone],
        ['Doğum tarihi', user.dateOfBirth && new Date(user.dateOfBirth).toLocaleDateString('tr-TR', { timeZone: 'UTC' })],
        ['Cinsiyet', GENDERS[user.gender ?? ''] ?? user.gender],
        ['Adres', user.address],
        ['Şehir', user.city],
        ['Ülke', user.country],
        ['Posta kodu', user.postalCode],
    ];
    const field = (name: keyof ProfileForm) => ({ name, value: formData[name], onChange: handleInputChange, required: false });

    return (
        <div className="bg-surface">
            <section className="shell py-10 md:py-14 flex flex-col gap-6">
                <div className="flex flex-wrap items-center gap-5">
                    {user.profileImage
                        ? <img src={user.profileImage} alt="" className="w-20 h-20 rounded-full object-cover" />
                        : <span className="w-20 h-20 rounded-full bg-ink text-white grid place-items-center text-3xl"><FiUser aria-hidden /></span>}
                    <div className="flex-1 min-w-56">
                        <h1 className="heading text-3xl md:text-4xl break-words">
                            {user.name && user.surname ? `${user.name} ${user.surname}` : 'Profilim'}
                        </h1>
                        <p className="text-muted mt-1 break-all">{user.email}</p>
                    </div>
                </div>

                <div className="grid lg:grid-cols-[360px_1fr] gap-6 items-start">
                    <Panel title="Bilgilerim">
                        {user.profilePercent < 100 && (
                            <div className="mb-6">
                                <label htmlFor="completion" className="text-sm text-muted">Profilin %{user.profilePercent} kadarı tamamlandı</label>
                                <progress id="completion" max={100} value={user.profilePercent} />
                            </div>
                        )}
                        {isEditing ? (
                            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                                <ProfileImageUpload
                                    currentImageUrl={formData.profileImage}
                                    onImageChange={(imageUrl) => setFormData(prev => ({ ...prev, profileImage: imageUrl }))}
                                    disabled={isLoading}
                                />
                                <Input label="Ad" autoComplete="given-name" {...field('name')} />
                                <Input label="Soyad" autoComplete="family-name" {...field('surname')} />
                                <Input label="Telefon" type="tel" autoComplete="tel" {...field('phone')} />
                                <Input label="Doğum tarihi" type="date" autoComplete="bday" {...field('dateOfBirth')} />
                                <Input label="Cinsiyet" {...field('gender')}>
                                    <option value="">Seçin</option>
                                    {Object.entries(GENDERS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                                </Input>
                                <Input label="Adres" autoComplete="street-address" {...field('address')} />
                                <Input label="Şehir" autoComplete="address-level2" {...field('city')} />
                                <Input label="Ülke" autoComplete="country-name" {...field('country')} />
                                <Input label="Posta kodu" autoComplete="postal-code" {...field('postalCode')} />
                                <Input label="Hakkımda" rows={4} {...field('bio')} />
                                <div className="flex gap-3">
                                    <button type="submit" disabled={isLoading} className="btn btn-brand flex-1">{isLoading ? 'Kaydediliyor...' : 'Kaydet'}</button>
                                    <button type="button" onClick={handleToggleEdit} className="btn btn-outline">Vazgeç</button>
                                </div>
                            </form>
                        ) : (
                            <>
                                <dl className="border-t border-line">
                                    {details.map(([label, value]) => (
                                        <div key={label} className="flex justify-between gap-4 py-2.5 border-b border-line">
                                            <dt className="text-muted">{label}</dt>
                                            <dd className="text-right break-words min-w-0">{value || '-'}</dd>
                                        </div>
                                    ))}
                                </dl>
                                {user.bio && <p className="mt-4 break-words whitespace-pre-line">{user.bio}</p>}
                                <button onClick={handleToggleEdit} className="btn btn-outline w-full mt-6">Profili düzenle</button>
                            </>
                        )}
                    </Panel>
                    <div className="flex flex-col gap-6 min-w-0">
                        <OrderHistory />
                        <FavoriteProducts />
                    </div>
                </div>
            </section>
        </div>
    );
}
