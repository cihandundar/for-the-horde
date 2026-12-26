import Image from "next/image";
import SectionHeader from "@/components/layout/SectionHeader";
import React from "react";

type SelectedImage = {
    id: number;
    src: string;
    title: string;
    desc: string;
};

const aboutCards: SelectedImage[] = [
    {
        id: 1,
        src: "/images/about2.jpg",
        title: "Düzenli stok yönetimi",
        desc: "Ekibimiz her ürünün doğru şekilde saklanmasını, takip edilmesini ve yönetilmesini sağlar. Gelişmiş depo sistemleri ve uzman kadromuzla stok sürecinin tamamı kontrolümüz altındadır.",
    },
    {
        id: 2,
        src: "/images/about1.jpg",
        title: "Sorunsuz sipariş süreci",
        desc: "Siparişin verildiği andan teslimata kadar tüm süreci otomasyonla ve özenle yürütüyoruz. Siparişiniz hızlı ve eksiksiz şekilde elinize ulaşır.",
    },
    {
        id: 3,
        src: "/images/about3.jpg",
        title: "Akıllı lojistik ve teknoloji",
        desc: "Barkod tarama ve modern araçlarla paketleme ve kargo sürecini iyileştiriyoruz. Teknoloji odaklı yaklaşımımız hataları azaltır, alışveriş deneyiminizi güzelleştirir.",
    },
];

export default function AboutCards() {
    return (
        <section className="section bg-surface">
            <div className="shell">
                <SectionHeader
                    title="Hakkımızda"
                    text="Kim olduğumuzu, neye önem verdiğimizi ve en yeni mobil teknolojiyi size nasıl ulaştırdığımızı keşfedin."
                    link={{ href: "/about-us", label: "Hikâyemizi okuyun" }}
                />
                <div className="grid md:grid-cols-3 gap-6">
                    {aboutCards.map((item) => (
                        <div key={item.id} className="panel overflow-hidden">
                            <Image src={item.src} alt="" width={640} height={640} className="w-full aspect-[4/3] object-contain bg-white" />
                            <div className="p-6 border-t border-line">
                                <h3 className="text-xl font-semibold">{item.title}</h3>
                                <p className="text-muted mt-2">{item.desc}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
