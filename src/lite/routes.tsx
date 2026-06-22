import React, { Suspense, lazy } from 'react';
import { Route } from 'react-router-dom';

const LiteHome = lazy(() => import('./LiteHome'));
const LiteProperties = lazy(() => import('./LiteProperties'));
const LiteCars = lazy(() => import('./LiteCars'));
const LiteRestaurants = lazy(() => import('./LiteRestaurants'));
const LiteCleaning = lazy(() => import('./LiteCleaning'));

const Fallback = () => (
  <div className="min-h-screen flex items-center justify-center text-sm text-muted-foreground">
    Chargement…
  </div>
);

const wrap = (el: React.ReactNode) => <Suspense fallback={<Fallback />}>{el}</Suspense>;

export const liteRoutes = (
  <>
    <Route path="/lite" element={wrap(<LiteHome />)} />
    <Route path="/lite/properties" element={wrap(<LiteProperties />)} />
    <Route path="/lite/cars" element={wrap(<LiteCars />)} />
    <Route path="/lite/restaurants" element={wrap(<LiteRestaurants />)} />
    <Route path="/lite/cleaning" element={wrap(<LiteCleaning />)} />
  </>
);
