import React from "react";
import { FiHeadphones, FiLock, FiRefreshCw, FiTruck } from "react-icons/fi";

const SERVICES = [
    { icon: FiTruck, title: "Hızlı kargo", text: "24 saatte hazırlanır, 3-7 iş gününde teslim edilir." },
    { icon: FiLock, title: "Güvenli ödeme", text: "Kart ödemeleri Stripe altyapısıyla alınır." },
    { icon: FiRefreshCw, title: "14 gün iade", text: "Kullanılmamış ürünü kutusuyla iade edin veya değiştirin." },
    { icon: FiHeadphones, title: "Gerçek destek", text: "Bize yazın, ekibimiz yanıtlasın." },
];

export default function OurServices(): React.ReactElement {
    return (
        <section aria-label="Hizmetlerimiz" className="border-b border-line">
            <ul className="shell grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-6 py-8">
                {SERVICES.map(({ icon: Icon, title, text }) => (
                    <li key={title} className="flex gap-4">
                        <Icon aria-hidden className="text-2xl text-brand shrink-0 mt-0.5" />
                        <div>
                            <div className="font-semibold">{title}</div>
                            <p className="text-sm text-muted">{text}</p>
                        </div>
                    </li>
                ))}
            </ul>
        </section>
    );
}
