import React from "react";
import { FiCreditCard, FiGift, FiHeadphones, FiLock, FiRefreshCw, FiShield, FiTruck } from "react-icons/fi";
import type { Service } from "@/lib/content";

const ICONS = { truck: FiTruck, lock: FiLock, return: FiRefreshCw, support: FiHeadphones, shield: FiShield, card: FiCreditCard, gift: FiGift };

export default function OurServices({ services }: { services: Service[] }): React.ReactElement | null {
    if (services.length === 0) return null;
    return (
        <section aria-label="Hizmetlerimiz" className="shell pt-4">
            <ul className="panel grid grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-5 p-5 md:px-8">
                {services.map(({ icon, title, text }, index) => {
                    const Icon = ICONS[icon] ?? FiShield;
                    return (
                        <li key={index} className="flex max-sm:flex-col sm:items-center gap-x-3.5 gap-y-2">
                            <Icon aria-hidden className="text-2xl text-brand shrink-0" />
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
