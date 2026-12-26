export const BANNER_THEMES = ["red", "blue", "green", "pink", "purple", "gold", "light", "dark"] as const;
export type BannerTheme = (typeof BANNER_THEMES)[number];

/** A slide of the main banner. Without a title the picture fills the slide. */
export interface HeroSlide {
    image: string;
    link: string;
    title: string;
    text: string;
    buttonText: string;
    theme: BannerTheme;
}

export interface Banner {
    title: string;
    text: string;
    image: string;
    link: string;
    theme: BannerTheme;
}

export const SERVICE_ICONS = ["truck", "lock", "return", "support", "shield", "card", "gift"] as const;

export interface Service {
    icon: (typeof SERVICE_ICONS)[number];
    title: string;
    text: string;
}

export interface AboutSection {
    title: string;
    text: string;
    image: string;
}

export interface FaqItem {
    question: string;
    answer: string;
}

export const SOCIAL_NETWORKS = ["facebook", "instagram", "x", "tiktok"] as const;

export interface FooterContent {
    description: string;
    mapUrl: string;
    socials: Record<(typeof SOCIAL_NETWORKS)[number], string>;
    columns: { title: string; links: { label: string; href: string }[] }[];
}

export interface SiteContent {
    /** The line above the header. Empty hides it. */
    announcement: string;
    heroSlides: HeroSlide[];
    /** Small tiles next to the main banner. */
    banners: Banner[];
    services: Service[];
    /** The wide banner near the end of the home page. An empty title hides it. */
    cta: { title: string; text: string; buttonText: string; buttonLink: string; image: string };
    about: AboutSection[];
    faq: FaqItem[];
    footer: FooterContent;
    privacy: string;
    terms: string;
}

/** Shown until the content is saved for the first time in the admin panel. */
export const DEFAULT_CONTENT: SiteContent = {
    "announcement": "Mobil hayatınızı yenileyin: en yeni akıllı telefonlar cazip fiyatlarla burada!",
    "heroSlides": [
        {
            "image": "/images/phones-lineup.webp",
            "link": "/products",
            "title": "Yeni telefonunuz burada",
            "text": "Güvendiğiniz markalardan akıllı telefon, tablet ve aksesuarlar.",
            "buttonText": "Alışverişe başlayın",
            "theme": "blue"
        },
        {
            "image": "/images/devices-pair.webp",
            "link": "/products?sort=price-asc",
            "title": "Bütçenize uygun modeli bulun",
            "text": "Ürünleri marka, kategori ve fiyata göre filtreleyin.",
            "buttonText": "Fiyatlara bakın",
            "theme": "gold"
        },
        {
            "image": "/images/laptop-tablet.webp",
            "link": "/products",
            "title": "Evde de ofiste de yanınızda",
            "text": "Tablet, bilgisayar ve aksesuarları bir arada bulun.",
            "buttonText": "Modelleri inceleyin",
            "theme": "purple"
        }
    ],
    "banners": [
        {
            "title": "Kulaklık ve saat",
            "text": "Telefonunuzu tamamlayan aksesuarlar",
            "image": "/images/audio-watch.webp",
            "link": "/products",
            "theme": "pink"
        },
        {
            "title": "Bilgisayar ve tablet",
            "text": "İş, okul ve eğlence için",
            "image": "/images/laptop-tablet.webp",
            "link": "/products",
            "theme": "green"
        }
    ],
    "services": [
        {
            "icon": "truck",
            "title": "Hızlı kargo",
            "text": "3-7 iş gününde teslimat"
        },
        {
            "icon": "lock",
            "title": "Güvenli ödeme",
            "text": "Stripe altyapısıyla"
        },
        {
            "icon": "return",
            "title": "14 gün iade",
            "text": "Kullanılmamış ürünlerde"
        },
        {
            "icon": "support",
            "title": "Destek",
            "text": "Bize yazın, yanıtlayalım"
        }
    ],
    "cta": {
        "title": "Masanız da cebiniz de yenilensin",
        "text": "Telefon, bilgisayar ve aksesuarları tek siparişte alın.",
        "buttonText": "Tüm ürünleri gör",
        "buttonLink": "/products",
        "image": "/images/phone-laptop.webp"
    },
    "about": [
        {
            "title": "",
            "text": "**Warcraft**'a hoş geldiniz. En yeni akıllı telefonlar, mobil aksesuarlar ve kaçırılmayacak fırsatlar için güvenilir adresiniz.\n\n**Warcraft** olarak teknolojinin ulaşılabilir, güvenilir ve heyecan verici olması gerektiğine inanıyoruz. Yenilik tutkusu ve müşteri memnuniyeti hedefiyle kurulduk. Amacımız, günlük hayatınızı kolaylaştıran modern mobil cihazları size ulaştırmak. İster teknoloji meraklısı olun, ister iş için güçlü bir cihaz arayın, ister sadece güvenilir bir telefon isteyin, size uygun ürün bizde.",
            "image": "/images/about1.jpg"
        },
        {
            "title": "Yolculuğumuz",
            "text": "Teknoloji tutkunu küçük bir ekip olarak başladık, bugün mobil pazarın önde gelen çevrimiçi mağazalarından biriyiz. Büyümemizin arkasında kaliteye, uygun fiyata ve iyi müşteri hizmetine verdiğimiz önem var. Yıllar içinde Apple, Samsung, Xiaomi, OnePlus gibi dünyanın önde gelen mobil markalarıyla çalıştık. Böylece en yeni cihazlar piyasaya çıkar çıkmaz müşterilerimize ulaşıyor.",
            "image": "/images/about2.jpg"
        },
        {
            "title": "Neler sunuyoruz",
            "text": "**En yeni akıllı telefonlar:** Amiral gemisi modellerden bütçe dostu seçeneklere, her ihtiyaca uygun geniş bir telefon yelpazesi.\n\n**Orijinal aksesuarlar:** Performans ve uyumluluk için özenle seçilmiş şarj aletleri, kılıflar, kulaklıklar ve daha fazlası.\n\n**Özel fırsatlar:** Düzenli kampanyalar, kısa süreli indirimler ve sezon teklifleri.\n\n**Uzman desteği:** Ürün önerisi, sipariş soruları ve satış sonrası destek için ekibimiz yanınızda.",
            "image": "/images/about3.jpg"
        },
        {
            "title": "Neden biz?",
            "text": "**Güvenilir kalite:** Sattığımız her ürün %100 orijinaldir ve kalite kontrolünden geçer.\n\n**Hızlı ve güvenli kargo:** Siparişinizi hızlı ve güvenli şekilde kapınıza getiririz.\n\n**Önce müşteri:** Memnuniyetiniz önceliğimizdir. Alışverişinizin rahat ve keyifli geçmesi için çalışırız.\n\n**Kolay iade ve garanti:** Sattığımız her ürünün arkasındayız, gönül rahatlığıyla alışveriş yapın.",
            "image": ""
        },
        {
            "title": "Vizyonumuz",
            "text": "Ürün seçimi, müşteri deneyimi ve dijital kolaylıkta örnek gösterilen, mobil teknolojinin önde gelen çevrimiçi platformu olmak. Herkesin iletişim kurmak, üretmek ve gelişmek için ihtiyaç duyduğu cihazlara kolayca ulaşabildiği bir dünya hayal ediyoruz.",
            "image": ""
        }
    ],
    "faq": [
        {
            "question": "Sattığınız telefonlar sıfır ve orijinal mi?",
            "answer": "Evet. Tüm telefonlarımız %100 sıfır ve kapalı kutudur, doğrudan yetkili distribütörlerden veya üreticilerden temin edilir."
        },
        {
            "question": "Telefonlar garantili mi?",
            "answer": "Evet. Her cihaz, markaya göre genellikle 12 ile 24 ay arasında değişen resmi üretici garantisiyle gelir."
        },
        {
            "question": "Yurt dışına gönderim yapıyor musunuz?",
            "answer": "Evet, birçok ülkeye gönderim yapıyoruz. Kargo ücreti ve teslimat süresi ülkeye göre değişir."
        },
        {
            "question": "Siparişim ne kadar sürede gelir?",
            "answer": "Siparişler genellikle 24 saat içinde hazırlanır ve bulunduğunuz yere göre 3-7 iş günü içinde teslim edilir."
        },
        {
            "question": "Memnun kalmazsam telefonu iade edebilir veya değiştirebilir miyim?",
            "answer": "Evet. Ürün kullanılmamış ve orijinal kutusunda olduğu sürece 14 gün içinde iade edebilir veya değiştirebilirsiniz."
        },
        {
            "question": "Fiyatlara vergi dahil mi?",
            "answer": "Gösterilen fiyatlara vergiler ve gümrük ücretleri dahil değildir. Varsa ek ücretler ödeme sırasında veya teslimatta bulunduğunuz yere göre hesaplanır."
        },
        {
            "question": "Taksitle ödeme yapabilir miyim?",
            "answer": "Evet. Ülkenize ve uygunluk durumunuza göre, ödeme sırasında seçili ödeme sağlayıcılarıyla taksit yapılabilir."
        },
        {
            "question": "Yenilenmiş telefon satıyor musunuz?",
            "answer": "Ağırlıklı olarak sıfır cihaz satıyoruz. Zaman zaman, durumu ayrıntılı olarak açıklanan sertifikalı yenilenmiş telefonlar da sunuyoruz."
        },
        {
            "question": "Siparişimi nasıl takip ederim?",
            "answer": "Siparişiniz kargoya verildiğinde, teslimatı izleyebilmeniz için e-posta veya SMS ile bir takip numarası gönderilir."
        },
        {
            "question": "Sitenizden alışveriş yapmak güvenli mi?",
            "answer": "Evet. Kişisel bilgileriniz ve ödeme bilgileriniz güvenli şifreleme ve güvenilir ödeme altyapısıyla korunur."
        }
    ],
    "footer": {
        "description": "Warcraft: akıllı telefon, aksesuar ve teknoloji ürünlerinde güvenilir adresiniz.",
        "mapUrl": "https://www.google.com/maps/embed?pb=!1m14!1m8!1m3!1d3005.2923866964675!2d-117.76699!3d33.658297!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x80dcde82907fe8bb%3A0xcb7104743d635730!2sBlizzard%20Entertainment!5e1!3m2!1str!2sus!4v1751053897312!5m2!1str!2sus",
        "socials": {
            "facebook": "",
            "instagram": "",
            "x": "",
            "tiktok": ""
        },
        "columns": [
            {
                "title": "Alışveriş",
                "links": [
                    {
                        "label": "Tüm ürünler",
                        "href": "/products"
                    },
                    {
                        "label": "En uygun fiyatlar",
                        "href": "/products?sort=price-asc"
                    },
                    {
                        "label": "Sepetim",
                        "href": "/cart"
                    }
                ]
            },
            {
                "title": "Destek",
                "links": [
                    {
                        "label": "Sıkça sorulan sorular",
                        "href": "/#faq"
                    },
                    {
                        "label": "İletişim",
                        "href": "/contact-us"
                    },
                    {
                        "label": "Siparişlerim",
                        "href": "/profile"
                    }
                ]
            },
            {
                "title": "Kurumsal",
                "links": [
                    {
                        "label": "Hakkımızda",
                        "href": "/about-us"
                    },
                    {
                        "label": "Blog",
                        "href": "/blog"
                    }
                ]
            }
        ]
    },
    "privacy": "",
    "terms": ""
};
