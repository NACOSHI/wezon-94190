import { useEffect } from 'react';

interface SEOHeadProps {
  title?: string;
  description?: string;
  keywords?: string;
  image?: string;
  url?: string;
  type?: 'website' | 'article';
  structuredData?: object;
}

export const SEOHead = ({
  title = 'Wezon - Travel & Hospitality Platform for West Africa',
  description = 'Discover unique accommodations, restaurants, and experiences across Togo and West Africa. Book with local hosts and enjoy authentic cultural experiences.',
  keywords = 'travel, accommodation, restaurants, Togo, West Africa, booking, hospitality, cultural experiences',
  image = '/wezon-og-image.jpg',
  url = 'https://wezon.co',
  type = 'website',
  structuredData
}: SEOHeadProps) => {
  
  useEffect(() => {
    // Update document title
    document.title = title;
    
    // Update meta tags
    const updateMeta = (name: string, content: string) => {
      let meta = document.querySelector(`meta[name="${name}"]`) as HTMLMetaElement;
      if (!meta) {
        meta = document.createElement('meta');
        meta.name = name;
        document.head.appendChild(meta);
      }
      meta.content = content;
    };

    const updateProperty = (property: string, content: string) => {
      let meta = document.querySelector(`meta[property="${property}"]`) as HTMLMetaElement;
      if (!meta) {
        meta = document.createElement('meta');
        meta.setAttribute('property', property);
        document.head.appendChild(meta);
      }
      meta.content = content;
    };

    // Basic meta tags
    updateMeta('description', description);
    updateMeta('keywords', keywords);
    updateMeta('viewport', 'width=device-width, initial-scale=1');
    updateMeta('robots', 'index, follow');
    
    // Open Graph tags
    updateProperty('og:title', title);
    updateProperty('og:description', description);
    updateProperty('og:image', image);
    updateProperty('og:url', url);
    updateProperty('og:type', type);
    updateProperty('og:site_name', 'Wezon');
    
    // Twitter tags
    updateMeta('twitter:card', 'summary_large_image');
    updateMeta('twitter:title', title);
    updateMeta('twitter:description', description);
    updateMeta('twitter:image', image);
    
    // Structured data
    if (structuredData) {
      let script = document.querySelector('script[type="application/ld+json"]') as HTMLScriptElement;
      if (!script) {
        script = document.createElement('script');
        script.type = 'application/ld+json';
        document.head.appendChild(script);
      }
      script.textContent = JSON.stringify(structuredData);
    }
    
    // Language and locale
    document.documentElement.lang = 'en';
    updateProperty('og:locale', 'en_US');
    updateProperty('og:locale:alternate', 'fr_FR');
    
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