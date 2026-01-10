import React from 'react';
import { CompactLayout } from '@/components/CompactLayout';
import { SEOHead } from '@/components/optimization/SEOHead';
import GroupTravelCoordination from '@/components/GroupTravelCoordination';

const GroupTravel = () => {
  return (
    <>
      <SEOHead 
        title="Voyage en Groupe - WEZON"
        description="Coordonnez vos voyages en famille ou entre amis. Partagez les itinéraires et divisez les frais facilement."
      />
      <CompactLayout>
        <div className="w-full max-w-4xl mx-auto p-4 sm:p-6">
          <h1 className="text-2xl font-bold mb-6">Voyage en Groupe</h1>
          <GroupTravelCoordination />
        </div>
      </CompactLayout>
    </>
  );
};

export default GroupTravel;
