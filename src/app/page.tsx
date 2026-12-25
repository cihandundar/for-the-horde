import AboutCards from "@/components/about/AboutCards";
import Accordion from "@/components/faq/Accordion";
import Blogs from "@/components/blogs/Blogs";
import Hero from "@/components/hero/Hero";
import OurServices from "@/components/our-services/OurServices";
import { getContent } from "@/lib/site-content";
import PopularProducts from "@/components/popular-products/PopularProducts";

export default async function Home() {
  const { heroSlides, faq } = await getContent();

  return (
    <>
      {heroSlides.length > 0 && <Hero slides={heroSlides} />}
      <AboutCards />
      <OurServices />
      <PopularProducts />
      <Blogs />
      {faq.length > 0 && <Accordion items={faq} />}
    </>
  );
}
