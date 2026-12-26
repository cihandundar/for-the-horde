import { revalidatePath } from "next/cache";
import { NextRequest } from "next/server";
import type { Prisma } from "@/generated/prisma";
import { AdminError, adminRoute, imageUrl, link, readBody, text, type Body } from "@/lib/admin";
import { BANNER_THEMES, SERVICE_ICONS, SOCIAL_NETWORKS, type SiteContent } from "@/lib/content";
import prismadb from "@/lib/prismadb";
import { CONTENT_ID } from "@/lib/site-content";

function list(value: unknown, label: string, max: number): Body[] {
    if (!Array.isArray(value) || value.length > max || value.some((item) => !item || typeof item !== "object")) {
        throw new AdminError(`${label}: en fazla ${max} kayıt olabilir`);
    }
    return value;
}

function object(value: unknown, label: string): Body {
    if (!value || typeof value !== "object" || Array.isArray(value)) throw new AdminError(`Geçersiz ${label}`);
    return value as Body;
}

const optional = <T>(value: unknown, parse: () => T): T | "" => (value === "" || value === undefined ? "" : parse());

/** Falls back to the first option, for entries saved before the option existed. */
const oneOf = <T extends string>(options: readonly T[], value: unknown): T => options.find((option) => option === value) ?? options[0];

function parseContent(body: Body): SiteContent {
    const footer = object(body.footer, "footer");
    const socials = object(footer.socials, "sosyal medya");
    const mapUrl = optional(footer.mapUrl, () => link(footer.mapUrl, "Harita adresi"));
    if (mapUrl && !mapUrl.startsWith("https://www.google.com/maps/embed")) {
        throw new AdminError("Harita adresi şununla başlamalı: https://www.google.com/maps/embed");
    }

    const cta = object(body.cta, "alt banner");

    return {
        announcement: optional(body.announcement, () => text(body, "announcement", "Duyuru", 200)),
        heroSlides: list(body.heroSlides, "Ana banner", 20).map((slide) => ({
            image: imageUrl(slide.image, "Ana banner görseli"),
            link: link(slide.link, "Ana banner linki"),
            title: optional(slide.title, () => text(slide, "title", "Ana banner başlığı", 100)),
            text: optional(slide.text, () => text(slide, "text", "Ana banner metni", 300)),
            buttonText: optional(slide.buttonText, () => text(slide, "buttonText", "Ana banner buton yazısı", 40)),
            theme: oneOf(BANNER_THEMES, slide.theme),
        })),
        banners: list(body.banners, "Yan banner", 2).map((banner) => ({
            title: text(banner, "title", "Yan banner başlığı", 60),
            text: optional(banner.text, () => text(banner, "text", "Yan banner metni", 120)),
            image: imageUrl(banner.image, "Yan banner görseli"),
            link: link(banner.link, "Yan banner linki"),
            theme: oneOf(BANNER_THEMES, banner.theme),
        })),
        services: list(body.services, "Hizmetler", 4).map((service) => ({
            icon: oneOf(SERVICE_ICONS, service.icon),
            title: text(service, "title", "Hizmet başlığı", 40),
            text: optional(service.text, () => text(service, "text", "Hizmet metni", 80)),
        })),
        cta: {
            title: optional(cta.title, () => text(cta, "title", "Alt banner başlığı", 100)),
            text: optional(cta.text, () => text(cta, "text", "Alt banner metni", 300)),
            buttonText: optional(cta.buttonText, () => text(cta, "buttonText", "Alt banner buton yazısı", 40)),
            buttonLink: link(cta.buttonLink, "Alt banner linki"),
            image: optional(cta.image, () => imageUrl(cta.image, "Alt banner görseli")),
        },
        about: list(body.about, "Hakkımızda bölümleri", 20).map((section) => ({
            title: optional(section.title, () => text(section, "title", "Hakkımızda başlığı")),
            text: text(section, "text", "Hakkımızda metni", 10_000),
            image: optional(section.image, () => imageUrl(section.image, "Hakkımızda görseli")),
        })),
        faq: list(body.faq, "SSS", 50).map((item) => ({
            question: text(item, "question", "Soru", 300),
            answer: text(item, "answer", "Cevap", 3000),
        })),
        footer: {
            description: text(footer, "description", "Alt bilgi açıklaması", 500),
            mapUrl,
            socials: Object.fromEntries(SOCIAL_NETWORKS.map((network) => [
                network,
                optional(socials[network], () => {
                    const url = link(socials[network], `${network} adresi`);
                    if (!url.startsWith("https://")) throw new AdminError(`${network} adresi https:// ile başlamalı`);
                    return url;
                }),
            ])) as SiteContent["footer"]["socials"],
            columns: list(footer.columns, "Alt bilgi sütunları", 5).map((column) => ({
                title: text(column, "title", "Alt bilgi sütun başlığı", 50),
                links: list(column.links, "Alt bilgi linkleri", 15).map((item) => ({
                    label: text(item, "label", "Alt bilgi link adı", 80),
                    href: link(item.href, "Alt bilgi link adresi"),
                })),
            })),
        },
        privacy: optional(body.privacy, () => text(body, "privacy", "Gizlilik Politikası", 100_000)),
        terms: optional(body.terms, () => text(body, "terms", "Kullanım Koşulları", 100_000)),
    };
}

export async function PUT(request: NextRequest) {
    return adminRoute(async () => {
        const data = parseContent(await readBody(request)) as unknown as Prisma.InputJsonObject;
        await prismadb.content.upsert({ where: { id: CONTENT_ID }, create: { id: CONTENT_ID, data }, update: { data } });
        // The footer is on every page, so all generated pages are refreshed.
        revalidatePath("/", "layout");
    });
}
