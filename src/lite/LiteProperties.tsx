import React from 'react';
import { LiteList } from './LiteList';
import { toast } from 'sonner';

const LiteProperties = () => (
  <LiteList
    title="Logements"
    table="properties"
    titleField="title"
    subtitleField="city"
    priceField="price_per_night"
    emptyText="Aucun logement disponible pour le moment."
    onBook={(it) => toast.success(`Demande envoyée pour ${it.title}`)}
  />
);

export default LiteProperties;
