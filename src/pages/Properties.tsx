import React from 'react';
import { CompactLayout } from "@/components/CompactLayout";
import { SEOHead } from "@/components/optimization/SEOHead";
import { PropertyGrid } from "@/components/listings/PropertyGrid";

const mockProperties = [
  {
    id: 1,
    title: "Villa Océan Luxe",
    location: "Lomé Plage, Togo",
    price: 85000,
    rating: 4.9,
    reviews: 47,
    image: "/placeholder.svg",
    amenities: ["WiFi gratuit", "Piscine privée", "Vue océan", "Parking", "Climatisation"],
    type: "Villa",
    services: [
      { name: "Petit-déjeuner", price: 15000, description: "Continental local" },
      { name: "Transfert aéroport", price: 25000, description: "Service VIP" }
    ]
  },
  {
    id: 2,
    title: "Loft Moderne Centre-ville",
    location: "Cotonou Centre, Bénin",
    price: 55000,
    rating: 4.7,
    reviews: 23,
    image: "/placeholder.svg",
    amenities: ["WiFi haut débit", "Cuisine équipée", "Bureau", "Sécurité 24h"],
    type: "Appartement",
    services: [
      { name: "Ménage quotidien", price: 10000, description: "Service premium" }
    ]
  },
  {
    id: 3,
    title: "Maison Traditionnelle",
    location: "Kara, Togo",
    price: 35000,
    rating: 4.6,
    reviews: 31,
    image: "/placeholder.svg",
    amenities: ["Jardin tropical", "Cuisine traditionnelle", "Calme", "Parking"],
    type: "Maison",
    services: []
  }
];

const Properties = () => {
  return (
    <>
      <SEOHead 
        title="Logements Premium en Afrique de l'Ouest | Wezon"
        description="Découvrez des villas de luxe, appartements modernes et hébergements authentiques au Togo, Bénin et dans toute l'Afrique de l'Ouest."
        keywords="logements Togo, villas Lomé, appartements Cotonou, hébergements Afrique de l'Ouest"
      />
      
      <CompactLayout>
        <div className="p-6">
          <header className="mb-8">
            <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
              Logements Premium
            </h1>
            <p className="text-muted-foreground mt-2">
              Découvrez des hébergements d'exception à travers l'Afrique de l'Ouest
            </p>
          </header>
          
          <PropertyGrid properties={mockProperties} />
        </div>
      </CompactLayout>
    </>
  );
};

export default Properties;