import React from 'react';
import AirportPickupCoordination from '@/components/AirportPickupCoordination';
import { SEOHead } from '@/components/optimization/SEOHead';

const AirportTransfers = () => {
  return (
    <>
      <SEOHead
        title="Transferts Aéroport en Afrique de l'Ouest | Wezon"
        description="Réservez un chauffeur de confiance pour vos transferts aéroport à Lomé, Cotonou, Accra, Abidjan, Ouagadougou et Dakar."
        keywords="transfert aéroport Lomé, navette Cotonou, chauffeur Accra, taxi aéroport Afrique de l'Ouest"
      />
      <div className="min-h-screen bg-background">
        <div className="container mx-auto p-6">
          <AirportPickupCoordination role="guest" />
        </div>
      </div>
    </>
  );
};

export default AirportTransfers;
