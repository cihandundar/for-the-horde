import AboutCards from "@/components/about/AboutCards";
import Accordion from "@/components/faq/Accordion";
import Cta from "@/components/cta/Cta";
import Blogs from "@/components/blogs/Blogs";
import Hero from "@/components/hero/Hero";
import OurServices from "@/components/our-services/OurServices";
import { getContent } from "@/lib/site-content";
import PopularProducts from "@/components/popular-products/PopularProducts";

export default async function Home() {
  const { hero, heroSlides, faq } = await getContent();

  return (
    <>
      <Hero hero={hero} slides={heroSlides} />
      <OurServices />
      <PopularProducts />
      <AboutCards />
      <Blogs />
      {faq.length > 0 && <Accordion items={faq} />}
      <Cta />
    </>
  );
}
