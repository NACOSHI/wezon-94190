import React from 'react';
import { CompactLayout } from "@/components/CompactLayout";
import { SEOHead } from "@/components/optimization/SEOHead";
import { PropertyGrid } from "@/components/listings/PropertyGrid";
import { GlobalSearchBar } from "@/components/search/GlobalSearchBar";
import { FiltersDrawer } from "@/components/search/FiltersDrawer";
import { StickyMapPanel } from "@/components/search/StickyMapPanel";
import { useFilteredProperties } from "@/hooks/useFilteredProperties";
import { Loader2 } from "lucide-react";

const Properties = () => {
  const { data: properties = [], isLoading } = useFilteredProperties();

  const itemListSchema = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    "name": "Logements Premium en Afrique de l'Ouest",
    "itemListElement": properties.slice(0, 20).map((p: any, i: number) => ({
      "@type": "ListItem",
      "position": i + 1,
      "item": {
        "@type": "LodgingBusiness",
        "name": p.title,
        "address": { "@type": "PostalAddress", "addressLocality": p.location },
        "priceRange": p.price_per_night ? `${p.price_per_night} FCFA` : undefined,
        "image": Array.isArray(p.images) ? p.images[0] : undefined
      }
    }))
  };

  return (
    <>
      <SEOHead
        title="Logements Premium en Afrique de l'Ouest | Wezon"
        description="Découvrez villas de luxe, appartements modernes et hébergements authentiques au Togo, Bénin et dans toute l'Afrique de l'Ouest."
        keywords="logements Togo, villas Lomé, appartements Cotonou, hébergements Afrique de l'Ouest"
        structuredData={itemListSchema}
      />
      
      <CompactLayout>
        <div className="p-6 space-y-6">
          {/* Search and Filters Header */}
          <div className="space-y-4">
            <GlobalSearchBar />
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                  Logements Premium
                </h1>
                <p className="text-muted-foreground mt-1">
                  {isLoading ? 'Chargement...' : `${properties.length} hébergements disponibles`}
                </p>
              </div>
              <FiltersDrawer />
            </div>
          </div>

          {/* Two-column layout: Properties + Map */}
          <div className="grid xl:grid-cols-[1fr_400px] gap-6">
            {/* Properties Grid */}
            <div>
              {isLoading ? (
                <div className="flex items-center justify-center py-12">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
              ) : properties.length === 0 ? (
                <div className="text-center py-12">
                  <p className="text-muted-foreground">Aucun logement ne correspond à vos critères.</p>
                </div>
              ) : (
                <PropertyGrid properties={properties} />
              )}
            </div>

            {/* Sticky Map Panel (hidden on mobile/tablet) */}
            <StickyMapPanel />
          </div>
        </div>
      </CompactLayout>
    </>
  );
};

export default Properties;