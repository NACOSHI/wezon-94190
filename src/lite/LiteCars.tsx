import React from 'react';
import { LiteList } from './LiteList';
import { toast } from 'sonner';

const LiteCars = () => (
  <LiteList
    title="Voitures"
    table="cars"
    titleField="model"
    subtitleField="city"
    priceField="price_per_day"
    emptyText="Aucune voiture disponible."
    onBook={(it) => toast.success(`Demande envoyée pour ${it.title}`)}
  />
);

export default LiteCars;
