import React from "react";
import { FiCreditCard, FiGift, FiHeadphones, FiLock, FiRefreshCw, FiShield, FiTruck } from "react-icons/fi";
import type { Service } from "@/lib/content";

const ICONS = { truck: FiTruck, lock: FiLock, return: FiRefreshCw, support: FiHeadphones, shield: FiShield, card: FiCreditCard, gift: FiGift };

export default function OurServices({ services }: { services: Service[] }): React.ReactElement | null {
    if (services.length === 0) return null;
    return (
        <section aria-label="Hizmetlerimiz" className="shell py-4 reveal">
            <ul className="rounded-3xl bg-white grid grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-5 p-5 md:px-8">
                {services.map(({ icon, title, text }, index) => {
                    const Icon = ICONS[icon] ?? FiShield;
                    return (
                        <li key={index} className="flex max-sm:flex-col sm:items-center gap-x-3.5 gap-y-2">
                            <span aria-hidden className="grid place-items-center w-12 h-12 shrink-0 rounded-full bg-primary/8 text-brand text-xl"><Icon /></span>
                            <div>
                                <div className="font-bold leading-tight">{title}</div>
                                {text && <p className="text-sm text-muted">{text}</p>}
                            </div>
                        </li>
                    );
                })}
            </ul>
        </section>
    );
}
