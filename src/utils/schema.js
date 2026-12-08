import { siteConfig } from "@/config/site";
import { absoluteUrl } from "@/utils/seo";
import { DEFAULTS, mapsUrl, socialLinksFrom } from "@/utils/settings";

/**
 * JSON-LD builders. Pass the result to <SEO jsonLd={[...]} />.
 * Only facts the site already shows are used (config/site.js plus the
 * business details from /admin/settings/).
 */

function postalAddress(address) {
  return {
    "@type": "PostalAddress",
    streetAddress: [address.street, address.locality].filter(Boolean).join(", "),
    addressLocality: address.city,
    addressRegion: address.region,
    addressCountry: siteConfig.address.countryCode,
  };
}

/**
 * WebSite schema for the homepage. Google uses `name` and `alternateName`
 * for the site name shown above each search result.
 */
export function websiteSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${siteConfig.url}/#website`,
    name: siteConfig.name,
    alternateName: [siteConfig.legalName, "Chitnam Penguins"],
    url: absoluteUrl("/"),
    description: siteConfig.description,
    inLanguage: "en-NG",
    publisher: { "@id": `${siteConfig.url}/#organization` },
  };
}

export function organizationSchema(business = DEFAULTS.business) {
  const phone = business.phones?.[0]?.tel;
  return {
    "@context": "https://schema.org",
    "@type": "EducationalOrganization",
    "@id": `${siteConfig.url}/#organization`,
    name: siteConfig.legalName,
    alternateName: siteConfig.name,
    url: absoluteUrl("/"),
    logo: {
      "@type": "ImageObject",
      url: absoluteUrl(siteConfig.logo.src),
      width: siteConfig.logo.width,
      height: siteConfig.logo.height,
    },
    image: absoluteUrl(siteConfig.defaultOgImage.src),
    description: siteConfig.description,
    foundingDate: String(siteConfig.foundingYear),
    email: business.email,
    ...(phone && { telephone: phone }),
    address: postalAddress(business.address),
    ...(phone && {
      contactPoint: {
        "@type": "ContactPoint",
        contactType: "customer service",
        telephone: phone,
        email: business.email,
        areaServed: "NG",
        availableLanguage: ["English"],
      },
    }),
    sameAs: socialLinksFrom(business.social).map((link) => link.href),
  };
}

/**
 * LocalBusiness for the Port Harcourt office (local search).
 * Opening hours are omitted: staff enter them as free text in settings,
 * which can't be turned into reliable structured hours.
 */
export function localBusinessSchema(business = DEFAULTS.business) {
  return {
    "@context": "https://schema.org",
    "@type": ["LocalBusiness", "EducationalOrganization"],
    "@id": `${siteConfig.url}/#office`,
    name: siteConfig.legalName,
    description: siteConfig.description,
    url: absoluteUrl("/"),
    image: absoluteUrl(siteConfig.defaultOgImage.src),
    logo: absoluteUrl(siteConfig.logo.src),
    email: business.email,
    telephone: business.phones?.[0]?.tel,
    address: postalAddress(business.address),
    hasMap: mapsUrl(business.address),
    areaServed: [
      { "@type": "City", name: "Port Harcourt" },
      { "@type": "Country", name: "Nigeria" },
    ],
    knowsAbout: ["Study abroad", "University admissions", "Student visas", "Career counselling", "Pre-departure preparation"],
    parentOrganization: { "@id": `${siteConfig.url}/#organization` },
  };
}

/** @param {{ title: string, seoDescription: string, slug: string }} service */
export function serviceSchema(service, path) {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name: service.title,
    description: service.seoDescription,
    url: absoluteUrl(path),
    serviceType: service.title,
    areaServed: { "@type": "Country", name: "Nigeria" },
    provider: { "@id": `${siteConfig.url}/#organization` },
  };
}

/** BlogPosting structured data for an article page. */
export function articleSchema(post, path) {
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.seoDescription || post.excerpt,
    url: absoluteUrl(path),
    mainEntityOfPage: absoluteUrl(path),
    datePublished: post.publishedAt,
    dateModified: post.updatedAt || post.publishedAt,
    ...(post.coverImage && { image: [post.coverImage] }),
    ...(post.category && { articleSection: post.category.name }),
    // Group bylines (slug ending "-team", e.g. the seeded "chitnam-advisory-team")
    // are organisations, not people.
    author:
      post.author && !post.author.slug?.endsWith("-team")
        ? { "@type": "Person", name: post.author.name, ...(post.author.role && { jobTitle: post.author.role }) }
        : { "@type": "Organization", name: post.author?.name || siteConfig.legalName, url: absoluteUrl("/") },
    publisher: { "@id": `${siteConfig.url}/#organization` },
    inLanguage: "en-NG",
  };
}

/** @param {{ question: string, answer: string }[]} faqs — must match the visible FAQ text. */
export function faqSchema(faqs) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: { "@type": "Answer", text: faq.answer },
    })),
  };
}

/** @param {{ label: string, href: string }[]} items — first item should be Home. */
export function breadcrumbSchema(items) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.label,
      item: absoluteUrl(item.href),
    })),
  };
}
