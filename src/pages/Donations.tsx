import React from 'react';
import { DonationsHub } from '@/components/DonationsHub';
import { SEOHead } from '@/components/optimization/SEOHead';

const Donations = () => {
  return (
    <>
      <SEOHead
        title="Donations & Fundraising | WEZON"
        description="Support causes you care about. Donate to verified campaigns for medical, education, housing, and community projects across West Africa."
        keywords="donations, fundraising, charity, West Africa, Togo, Ghana, community support"
      />
      <div className="container mx-auto px-4 py-8">
        <DonationsHub />
      </div>
    </>
  );
};

export default Donations;
