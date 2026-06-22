import React from 'react';
import { LiteList } from './LiteList';
import { toast } from 'sonner';

const LiteRestaurants = () => (
  <LiteList
    title="Restaurants"
    table="restaurants"
    titleField="name"
    subtitleField="city"
    emptyText="Aucun restaurant disponible."
    ctaLabel="Réserver"
    onBook={(it) => toast.success(`Table demandée chez ${it.title}`)}
  />
);

export default LiteRestaurants;
