import React from 'react';
import AirportPickupCoordination from '@/components/AirportPickupCoordination';

const AirportTransfers = () => {
  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto p-6">
        <AirportPickupCoordination role="guest" />
      </div>
    </div>
  );
};

export default AirportTransfers;
