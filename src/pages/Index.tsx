import React from 'react';
import { CompactLayout } from "@/components/CompactLayout";
import { LandingHero } from "@/components/home/LandingHero";
import { VIPServices } from "@/components/home/VIPServices";
import { GlobalSearchBar } from "@/components/search/GlobalSearchBar";
import { DashboardGrid } from "@/components/dashboard/DashboardGrid";
import { SEOHead } from "@/components/optimization/SEOHead";
import { ReviewsTestimonials } from "@/components/home/ReviewsTestimonials";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Building, Car, UtensilsCrossed, MapPin, ArrowRight, Globe } from "lucide-react";
import { useNavigate } from "react-router-dom";

const Index = () => {
  const navigate = useNavigate();

  const quickLinks = [
    { label: 'Logements', icon: Building, path: '/properties', color: 'bg-primary/10 text-primary' },
    { label: 'Voitures', icon: Car, path: '/car-rentals', color: 'bg-accent/10 text-accent-foreground' },
    { label: 'Restaurants', icon: UtensilsCrossed, path: '/restaurants', color: 'bg-primary/10 text-primary' },
    { label: 'Expériences', icon: MapPin, path: '/experiences', color: 'bg-accent/10 text-accent-foreground' },
    { label: 'Carte Voyageurs', icon: Globe, path: '/guest-map', color: 'bg-primary/10 text-primary' },
  ];

  return (
    <>
      <SEOHead 
        title="Wezon — Voyagez en Afrique de l'Ouest"
        description="Réservez logements, voitures, restaurants et expériences au Togo et en Afrique de l'Ouest. Hôtes locaux vérifiés, paiements sécurisés."
        keywords="Togo voyage, Afrique de l'Ouest hébergement, location voiture Lomé, restaurant Accra, expériences culturelles"
        structuredData={[
          {
            "@context": "https://schema.org",
            "@type": "WebSite",
            "name": "Wezon",
            "description": "Plateforme de voyage et d'hospitalité pour l'Afrique de l'Ouest",
            "url": "https://wezon-app.lovable.app",
            "potentialAction": {
              "@type": "SearchAction",
              "target": "https://wezon-app.lovable.app/properties?q={search_term_string}",
              "query-input": "required name=search_term_string"
            }
          },
          {
            "@context": "https://schema.org",
            "@type": "Organization",
            "name": "Wezon",
            "url": "https://wezon-app.lovable.app",
            "email": "info@wezon.co",
            "areaServed": ["Togo", "Bénin", "Ghana", "Côte d'Ivoire", "Burkina Faso", "Sénégal", "Nigeria"],
            "sameAs": [
              "https://facebook.com/wezon",
              "https://instagram.com/wezon"
            ]
          }
        ]}
      />
      
      <CompactLayout>
        <div className="w-full max-w-7xl mx-auto">
          {/* Search Bar */}
          <div className="p-4 sm:p-6 pb-4">
            <GlobalSearchBar />
          </div>

          {/* Quick Access Links */}
          <div className="px-4 sm:px-6 pb-6">
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              {quickLinks.map((link) => (
                <button
                  key={link.path}
                  onClick={() => navigate(link.path)}
                  className={`flex items-center gap-3 p-4 rounded-2xl border border-border/40 hover:border-primary/30 transition-all hover:shadow-md ${link.color}`}
                >
                  <link.icon className="h-5 w-5 shrink-0" />
                  <span className="font-medium text-sm">{link.label}</span>
                </button>
              ))}
            </div>
          </div>
          
          {/* Landing Hero Section */}
          <div className="px-4 sm:px-6 pb-6 sm:pb-10">
            <LandingHero />
          </div>

          {/* VIP Services Section */}
          <div className="px-4 sm:px-6 pb-6 sm:pb-10">
            <VIPServices />
          </div>

          {/* Reviews & Testimonials */}
          <div className="px-4 sm:px-6 pb-6 sm:pb-10">
            <ReviewsTestimonials />
          </div>
          
          {/* Dashboard Grid */}
          <DashboardGrid />
        
          {/* Host CTA */}
          <div className="px-4 sm:px-6 mb-6">
            <Card className="border-border/40 overflow-hidden">
              <CardContent className="p-6 flex items-center justify-between gap-4">
                <div>
                  <Badge variant="secondary" className="mb-2">Hôtes</Badge>
                  <h3 className="text-lg font-semibold text-foreground">Devenez hôte sur Wezon</h3>
                  <p className="text-sm text-muted-foreground mt-1">
                    Partagez votre logement, voiture ou expérience et gagnez un revenu supplémentaire.
                  </p>
                </div>
                <Button 
                  onClick={() => navigate('/host-dashboard')}
                  className="shrink-0"
                >
                  Commencer
                  <ArrowRight className="h-4 w-4 ml-2" />
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </CompactLayout>
    </>
  );
};

export default Index;
