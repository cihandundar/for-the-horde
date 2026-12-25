export interface HeroSlide {
    image: string;
    link: string;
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
    heroSlides: HeroSlide[];
    about: AboutSection[];
    faq: FaqItem[];
    footer: FooterContent;
    privacy: string;
    terms: string;
}

/** Shown until the content is saved for the first time in the admin panel. */
export const DEFAULT_CONTENT: SiteContent = {
    "heroSlides": [
        {
            "image": "/images/hero1.jpg",
            "link": "/products"
        },
        {
            "image": "/images/hero2.jpg",
            "link": "/products"
        },
        {
            "image": "/images/hero3.jpg",
            "link": "/products"
        },
        {
            "image": "/images/hero4.jpg",
            "link": "/products"
        },
        {
            "image": "/images/hero5.jpg",
            "link": "/products"
        },
        {
            "image": "/images/hero6.jpg",
            "link": "/products"
        }
    ],
    "about": [
        {
            "title": "",
            "text": "Welcome to **Warcraft**, your trusted destination for the latest smartphones, mobile accessories, and unbeatable deals in mobile technology.\nAt **Warcraft**, we believe that technology should be accessible, reliable, and exciting. Founded with a passion for innovation and customer satisfaction, our mission is to empower individuals with cutting-edge mobile devices that enhance their everyday lives. Whether you are a tech enthusiast, a business professional, or someone simply looking for a reliable phone to stay connected, we’ve got the right product for you.",
            "image": "/images/about1.jpg"
        },
        {
            "title": "Our Journey",
            "text": "Since our inception, we’ve grown from a small team of tech lovers into a leading online retailer in the mobile market. Our growth is powered by a relentless commitment to quality, value, and outstanding customer service. Over the years, we’ve partnered with some of the world’s top mobile brands including Apple, Samsung, Xiaomi, OnePlus, and more — ensuring that our customers have access to the newest devices and innovations as soon as they hit the market.",
            "image": "/images/about2.jpg"
        },
        {
            "title": "What We Offer",
            "text": "**Latest Smartphones:** From flagship models to budget-friendly choices, we offer a wide range of smartphones tailored to every need and lifestyle.\n\n**Authentic Accessories:** Chargers, cases, headphones, and more — all carefully selected for performance and compatibility.\n\n**Exclusive Deals:** Regular promotions, flash sales, and seasonal offers designed to bring you the best value.\n\n**Expert Support:** Our knowledgeable team is always ready to help — whether it’s product recommendations, order inquiries, or after-sales assistance.",
            "image": "/images/about3.jpg"
        },
        {
            "title": "Why Choose Us?",
            "text": "**Trusted Quality:** Every product we sell is 100% original and thoroughly inspected for quality and performance.\n\n**Fast & Secure Shipping:** We deliver quickly and safely, right to your doorstep.\n\n**Customer-First Approach:** Your satisfaction is our top priority. We are here to ensure your shopping experience is smooth and enjoyable.\n\n**Easy Returns & Warranty:** Shop with confidence knowing that we stand behind every product we sell.",
            "image": ""
        },
        {
            "title": "Our Vision",
            "text": "To become the leading online platform for mobile technology, recognized for excellence in product curation, customer experience, and digital convenience. We envision a world where everyone has easy access to the devices they need to communicate, create, and grow.",
            "image": ""
        }
    ],
    "faq": [
        {
            "question": "Are the smartphones you sell brand new and original?",
            "answer": "Yes, all the smartphones we offer are 100% brand new, sealed, and sourced directly from authorized distributors or manufacturers."
        },
        {
            "question": "Do your phones come with a warranty?",
            "answer": "Absolutely. Every device comes with an official manufacturer warranty, typically ranging from 12 to 24 months, depending on the brand."
        },
        {
            "question": "Do you ship internationally?",
            "answer": "Yes, we offer international shipping to many countries. Shipping costs and delivery times vary depending on the destination."
        },
        {
            "question": "How long does it take to receive my order?",
            "answer": "Orders are usually processed within 24 hours and delivered within 3–7 business days, depending on your location."
        },
        {
            "question": "Can I return or exchange a phone if I’m not satisfied?",
            "answer": "Yes, we offer a 14-day return and exchange policy, as long as the product is unused and in its original packaging."
        },
        {
            "question": "Are your prices inclusive of taxes?",
            "answer": "Prices displayed do not include taxes or customs duties. Any applicable charges will be calculated at checkout or upon delivery, based on your location."
        },
        {
            "question": "Can I pay in installments?",
            "answer": "Yes, we support installment payments through select payment providers during checkout, depending on your country and eligibility."
        },
        {
            "question": "Do you sell refurbished phones?",
            "answer": "We specialize in brand new devices, but we occasionally offer certified refurbished phones with detailed condition descriptions."
        },
        {
            "question": "How can I track my order?",
            "answer": "Once your order is shipped, you will receive a tracking number via email or SMS to follow the delivery progress."
        },
        {
            "question": "Is it safe to shop on your website?",
            "answer": "Yes, our website uses secure encryption and trusted payment gateways to ensure your personal and payment information is protected."
        }
    ],
    "footer": {
        "description": "Warcraft - Your trusted partner in smartphones, accessories and tech gadgets.",
        "mapUrl": "https://www.google.com/maps/embed?pb=!1m14!1m8!1m3!1d3005.2923866964675!2d-117.76699!3d33.658297!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x80dcde82907fe8bb%3A0xcb7104743d635730!2sBlizzard%20Entertainment!5e1!3m2!1str!2sus!4v1751053897312!5m2!1str!2sus",
        "socials": {
            "facebook": "",
            "instagram": "",
            "x": "",
            "tiktok": ""
        },
        "columns": [
            {
                "title": "Shop",
                "links": [
                    {
                        "label": "Smartphones",
                        "href": "/products"
                    },
                    {
                        "label": "Accessories",
                        "href": "/products"
                    },
                    {
                        "label": "Tablets",
                        "href": "/products"
                    },
                    {
                        "label": "Deals",
                        "href": "/products"
                    }
                ]
            },
            {
                "title": "Support",
                "links": [
                    {
                        "label": "FAQ",
                        "href": "/#faq"
                    },
                    {
                        "label": "Shipping & Returns",
                        "href": "/#faq"
                    },
                    {
                        "label": "Warranty Policy",
                        "href": "/#faq"
                    },
                    {
                        "label": "Track My Order",
                        "href": "/profile"
                    }
                ]
            },
            {
                "title": "Company",
                "links": [
                    {
                        "label": "About Us",
                        "href": "/about-us"
                    },
                    {
                        "label": "Blog / News",
                        "href": "/blog"
                    }
                ]
            }
        ]
    },
    "privacy": "",
    "terms": ""
};
