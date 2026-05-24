import React from 'react';
import { CompactLayout } from "@/components/CompactLayout";
import { SEOHead } from "@/components/optimization/SEOHead";
import { RestaurantGrid } from "@/components/listings/RestaurantGrid";
import ChefLivestreams from "@/components/restaurants/ChefLivestreams";
import LocalDishDiscovery from "@/components/restaurants/LocalDishDiscovery";

const mockRestaurants = [
  {
    id: 1,
    name: "Saveurs du Golfe",
    title: "Saveurs du Golfe",
    location: "Lomé Marina, Togo",
    cuisine: ["Fruits de mer", "Africaine", "Française"],
    priceRange: "$$$",
    rating: 4.8,
    reviews: 156,
    image: "/placeholder.svg",
    features: ["Vue mer", "Terrasse", "Musique live", "Parking valet"],
    type: "Fine Dining",
    openingHours: "18h00 - 00h00",
    isVerifiedByAgent: true,
    hygieneRating: 5,
    services: [
      { name: "Menu dégustation", price: 45000, description: "7 services avec accord mets-vins" },
      { name: "Privatisation", price: 500000, description: "Salle privée jusqu'à 30 personnes" }
    ]
  },
  {
    id: 2,
    name: "Chez Tante Marie",
    title: "Chez Tante Marie",
    location: "Cotonou Ganhi, Bénin",
    cuisine: ["Traditionnelle", "Béninoise"],
    priceRange: "$",
    rating: 4.6,
    reviews: 203,
    image: "/placeholder.svg",
    features: ["Ambiance familiale", "Plats du terroir", "Musique locale"],
    type: "Local",
    openingHours: "11h00 - 22h00",
    isVerifiedByAgent: true,
    hygieneRating: 4,
    services: [
      { name: "Cours de cuisine", price: 25000, description: "Apprenez les secrets de la cuisine béninoise" }
    ]
  }
];

const Restaurants = () => {
  const restaurantSchema = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    "name": "Restaurants en Afrique de l'Ouest",
    "itemListElement": mockRestaurants.map((r, i) => ({
      "@type": "ListItem",
      "position": i + 1,
      "item": {
        "@type": "Restaurant",
        "name": r.name,
        "address": { "@type": "PostalAddress", "addressLocality": r.location },
        "servesCuisine": r.cuisine,
        "priceRange": r.priceRange,
        "aggregateRating": {
          "@type": "AggregateRating",
          "ratingValue": r.rating,
          "reviewCount": r.reviews
        }
      }
    }))
  };

  return (
    <>
      <SEOHead
        title="Restaurants Authentiques d'Afrique de l'Ouest | Wezon"
        description="Savourez la cuisine traditionnelle et moderne dans les meilleurs restaurants du Togo, Bénin et Burkina Faso."
        keywords="restaurants Togo, cuisine africaine, restaurants Lomé, gastronomie Cotonou"
        structuredData={restaurantSchema}
      />
      
      <CompactLayout>
        <div className="p-6">
          <header className="mb-8">
            <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
              Saveurs Africaines
            </h1>
            <p className="text-muted-foreground mt-2">
              Une palette de saveurs authentiques et modernes
            </p>
          </header>
          
          <RestaurantGrid restaurants={mockRestaurants} />

          <div className="mt-10 space-y-10">
            <ChefLivestreams />
            <LocalDishDiscovery />
          </div>
        </div>
      </CompactLayout>
    </>
  );
};

export default Restaurants;