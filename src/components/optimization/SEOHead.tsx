import { useEffect } from 'react';

const SITE_URL = 'https://wezon-app.lovable.app';

interface SEOHeadProps {
  title?: string;
  description?: string;
  keywords?: string;
  image?: string;
  /** Absolute URL or path. If omitted, uses the current route. */
  url?: string;
  type?: 'website' | 'article';
  structuredData?: object | object[];
}

const toAbsolute = (value: string) => {
  if (/^https?:\/\//i.test(value)) return value;
  if (typeof window !== 'undefined' && window.location?.origin) {
    return new URL(value, window.location.origin).toString();
  }
  return `${SITE_URL}${value.startsWith('/') ? value : `/${value}`}`;
};

export const SEOHead = ({
  title = 'Wezon — Voyagez en Afrique de l\'Ouest',
  description = 'Réservez logements, voitures, restaurants et expériences au Togo et en Afrique de l\'Ouest. Hôtes vérifiés, paiements sécurisés.',
  keywords = 'travel, accommodation, restaurants, Togo, West Africa, booking, hospitality',
  image = `${SITE_URL}/wezon-og-image.jpg`,
  url,
  type = 'website',
  structuredData
}: SEOHeadProps) => {

  useEffect(() => {
    document.title = title;

    const resolvedUrl = toAbsolute(
      url ?? (typeof window !== 'undefined' ? window.location.pathname + window.location.search : '/')
    );
    const resolvedImage = toAbsolute(image);

    const updateMeta = (name: string, content: string) => {
      let meta = document.querySelector(`meta[name="${name}"]`) as HTMLMetaElement | null;
      if (!meta) {
        meta = document.createElement('meta');
        meta.name = name;
        document.head.appendChild(meta);
      }
      meta.content = content;
    };

    const updateProperty = (property: string, content: string) => {
      let meta = document.querySelector(`meta[property="${property}"]`) as HTMLMetaElement | null;
      if (!meta) {
        meta = document.createElement('meta');
        meta.setAttribute('property', property);
        document.head.appendChild(meta);
      }
      meta.content = content;
    };

    updateMeta('description', description);
    updateMeta('keywords', keywords);
    updateMeta('viewport', 'width=device-width, initial-scale=1');
    updateMeta('robots', 'index, follow');

    updateProperty('og:title', title);
    updateProperty('og:description', description);
    updateProperty('og:image', resolvedImage);
    updateProperty('og:url', resolvedUrl);
    updateProperty('og:type', type);
    updateProperty('og:site_name', 'Wezon');
    updateProperty('og:locale', 'fr_FR');
    updateProperty('og:locale:alternate', 'en_US');

    updateMeta('twitter:card', 'summary_large_image');
    updateMeta('twitter:title', title);
    updateMeta('twitter:description', description);
    updateMeta('twitter:image', resolvedImage);

    // Self-referencing canonical per route
    let canonical = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }
    canonical.href = resolvedUrl;

    // Per-page structured data (managed via data attribute so we can clean up)
    const existing = document.querySelectorAll('script[data-seo-head="true"]');
    existing.forEach((node) => node.remove());

    if (structuredData) {
      const items = Array.isArray(structuredData) ? structuredData : [structuredData];
      items.forEach((item) => {
        const script = document.createElement('script');
        script.type = 'application/ld+json';
        script.setAttribute('data-seo-head', 'true');
        script.textContent = JSON.stringify(item);
        document.head.appendChild(script);
      });
    }

    document.documentElement.lang = 'fr';
  }, [title, description, keywords, image, url, type, structuredData]);

  return null;
};

export const generatePropertyStructuredData = (property: any) => ({
  "@context": "https://schema.org",
  "@type": "LodgingBusiness",
  "name": property.title,
  "description": property.description,
  "address": {
    "@type": "PostalAddress",
    "addressLocality": property.location
  },
  "priceRange": `${property.price_per_night} FCFA`,
  "amenityFeature": property.amenities?.map((amenity: string) => ({
    "@type": "LocationFeatureSpecification",
    "name": amenity
  })),
  "image": property.images
});

export const generateRestaurantStructuredData = (restaurant: any) => ({
  "@context": "https://schema.org",
  "@type": "Restaurant",
  "name": restaurant.name,
  "description": restaurant.description,
  "address": {
    "@type": "PostalAddress",
    "addressLocality": restaurant.location
  },
  "priceRange": restaurant.price_range,
  "servesCuisine": restaurant.cuisine_types,
  "telephone": restaurant.phone,
  "image": restaurant.images
});

export const generateFAQStructuredData = (
  faqs: Array<{ question: string; answer: string }>
) => ({
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "mainEntity": faqs.map((f) => ({
    "@type": "Question",
    "name": f.question,
    "acceptedAnswer": { "@type": "Answer", "text": f.answer }
  }))
});
