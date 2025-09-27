import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MapPin, Star, TrendingUp, Users } from 'lucide-react';

export const HeroSection = () => {
  const trendingDestinations = [
    {
      id: 1,
      name: "Lomé Plage",
      location: "Togo",
      rating: 4.8,
      trending: "+25%",
      image: "/placeholder.svg",
      description: "Plages dorées et culture vibrante"
    },
    {
      id: 2,
      name: "Cotonou Centre",
      location: "Bénin",
      rating: 4.6,
      trending: "+18%",
      image: "/placeholder.svg",
      description: "Cœur économique de l'Afrique de l'Ouest"
    }
  ];

  return (
    <div className="space-y-6">
      {/* Welcome Hero */}
      <Card className="luxury-card bg-gradient-to-br from-primary/5 via-accent/5 to-primary/10 border-primary/20">
        <CardContent className="p-8 text-center">
          <h1 className="text-4xl font-bold mb-4 bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
            Bienvenue sur Wezon
          </h1>
          <p className="text-xl text-muted-foreground mb-6 max-w-2xl mx-auto">
            Découvrez l'authenticité de l'Afrique de l'Ouest à travers des expériences uniques
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" className="luxury-button">
              Explorer les Logements
            </Button>
            <Button size="lg" variant="outline" className="border-primary/20">
              Découvrir les Restaurants
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Trending Destinations */}
      <Card className="luxury-card">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-primary" />
            Destinations Tendance
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {trendingDestinations.map((destination) => (
              <div key={destination.id} className="flex gap-4 p-4 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors cursor-pointer">
                <img 
                  src={destination.image} 
                  alt={destination.name}
                  className="w-16 h-16 rounded-lg object-cover"
                />
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <h4 className="font-semibold">{destination.name}</h4>
                    <Badge variant="secondary" className="text-xs text-emerald-600 bg-emerald-100">
                      {destination.trending}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground flex items-center gap-1 mb-1">
                    <MapPin className="h-3 w-3" />
                    {destination.location}
                  </p>
                  <p className="text-xs text-muted-foreground">{destination.description}</p>
                  <div className="flex items-center gap-1 mt-2">
                    <Star className="h-3 w-3 fill-yellow-500 text-yellow-500" />
                    <span className="text-xs font-medium">{destination.rating}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="luxury-card text-center">
          <CardContent className="p-6">
            <Users className="h-8 w-8 text-primary mx-auto mb-2" />
            <h3 className="text-2xl font-bold">1000+</h3>
            <p className="text-sm text-muted-foreground">Voyageurs satisfaits</p>
          </CardContent>
        </Card>
        
        <Card className="luxury-card text-center">
          <CardContent className="p-6">
            <MapPin className="h-8 w-8 text-primary mx-auto mb-2" />
            <h3 className="text-2xl font-bold">50+</h3>
            <p className="text-sm text-muted-foreground">Destinations uniques</p>
          </CardContent>
        </Card>
        
        <Card className="luxury-card text-center">
          <CardContent className="p-6">
            <Star className="h-8 w-8 text-primary mx-auto mb-2" />
            <h3 className="text-2xl font-bold">4.8</h3>
            <p className="text-sm text-muted-foreground">Note moyenne</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};