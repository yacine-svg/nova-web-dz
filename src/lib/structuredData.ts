import { categories, services, site } from "@/config/site";

/** What Google reads about the business: who, where, which services and prices. Built from config/site.ts, so it always matches the page. */
export function structuredData() {
  return {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    name: site.name,
    url: site.url,
    image: `${site.url}/opengraph-image.png`,
    logo: `${site.url}/logo.png`,
    telephone: `+${site.whatsapp}`,
    areaServed: { "@type": "Country", name: "Algérie" },
    address: { "@type": "PostalAddress", addressCountry: "DZ" },
    sameAs: [site.instagramUrl],
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "Services",
      itemListElement: services.map((s) => ({
        "@type": "Offer",
        itemOffered: { "@type": "Service", name: s.name, description: s.blurb, category: categories.find((c) => c.id === s.category)?.label },
        ...(s.price !== null && {
          priceSpecification: {
            "@type": "PriceSpecification",
            priceCurrency: "DZD",
            ...(s.priceMax || s.from ? { minPrice: s.price, ...(s.priceMax && { maxPrice: s.priceMax }) } : { price: s.price }),
          },
        }),
      })),
    },
  };
}
