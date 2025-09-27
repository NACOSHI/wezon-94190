import React from 'react';
import { CompactLayout } from "@/components/CompactLayout";
import { SEOHead } from "@/components/optimization/SEOHead";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MapPin, Calendar, Users } from 'lucide-react';

const Experiences = () => {
  return (
    <>
      <SEOHead 
        title="Expériences Culturelles Uniques | Wezon"
        description="Plongez dans la richesse culturelle de l'Afrique de l'Ouest avec nos expériences authentiques et immersives."
        keywords="expériences Togo, culture africaine, tours guidés, activités culturelles"
      />
      
      <CompactLayout>
        <div className="p-6">
          <header className="mb-8">
            <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
              Expériences Culturelles
            </h1>
            <p className="text-muted-foreground mt-2">
              Immergez-vous dans la richesse culturelle de l'Afrique de l'Ouest
            </p>
          </header>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <Card className="luxury-card hover-scale">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MapPin className="h-5 w-5 text-primary" />
                  Tours Culturels
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  Découvrez l'histoire et les traditions locales avec nos guides experts.
                </p>
              </CardContent>
            </Card>
            
            <Card className="luxury-card hover-scale">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calendar className="h-5 w-5 text-primary" />
                  Festivals & Événements
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  Participez aux célébrations traditionnelles et festivals culturels.
                </p>
              </CardContent>
            </Card>
            
            <Card className="luxury-card hover-scale">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5 text-primary" />
                  Rencontres Locales
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  Connectez-vous avec les communautés locales pour des échanges authentiques.
                </p>
              </CardContent>
            </Card>
          </div>
          
          <Card className="luxury-card mt-8 text-center">
            <CardContent className="py-12">
              <h3 className="text-2xl font-semibold mb-4 bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                Bientôt Disponible
              </h3>
              <p className="text-muted-foreground max-w-2xl mx-auto">
                Nous préparons des expériences culturelles uniques qui vous permettront de découvrir 
                l'âme de l'Afrique de l'Ouest. Restez connectés pour être les premiers informés !
              </p>
            </CardContent>
          </Card>
        </div>
      </CompactLayout>
    </>
  );
};

export default Experiences;