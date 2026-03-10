import React from 'react';
import { CompactLayout } from '@/components/CompactLayout';
import { SEOHead } from '@/components/optimization/SEOHead';
import { GuestActivityMap } from '@/components/map/GuestActivityMap';

const GuestMap = () => {
  return (
    <>
      <SEOHead
        title="Carte des Voyageurs | Wezon"
        description="Visualisez en temps réel où les voyageurs recherchent et réservent sur Wezon en Afrique de l'Ouest."
      />
      <CompactLayout>
        <div className="p-4 sm:p-6 space-y-6">
          <div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
              Carte des Voyageurs
            </h1>
            <p className="text-muted-foreground mt-1">
              Géolocalisation des voyageurs, destinations et services Wezon
            </p>
          </div>
          <GuestActivityMap />
        </div>
      </CompactLayout>
    </>
  );
};

export default GuestMap;
