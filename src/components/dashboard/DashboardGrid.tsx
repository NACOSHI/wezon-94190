import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Building, 
  UtensilsCrossed, 
  MapPin, 
  Star, 
  Eye,
  Calendar,
  TrendingUp,
  Users,
  Car,
  Sparkles,
  Brush,
  Rss
} from 'lucide-react';
import { useNavigate } from "react-router-dom";
import { useIsMobile } from "@/hooks/use-mobile";
import TechNewsFeed from "@/components/TechNewsFeed";

interface QuickStatsProps {
  title: string;
  value: string;
  change: string;
  icon: React.ReactNode;
  trend: 'up' | 'down' | 'neutral';
}

const QuickStats: React.FC<QuickStatsProps> = ({ title, value, change, icon, trend }) => {
  const isMobile = useIsMobile();
  const trendColor = trend === 'up' ? 'text-emerald-500' : trend === 'down' ? 'text-destructive' : 'text-muted-foreground';
  
  return (
    <Card className="luxury-card hover-scale active:scale-95 transition-transform">
      <CardContent className={isMobile ? "p-5" : "p-4"}>
        <div className="flex items-center justify-between">
          <div>
            <p className={`${isMobile ? 'text-base' : 'text-sm'} text-muted-foreground`}>{title}</p>
            <p className={`${isMobile ? 'text-3xl' : 'text-2xl'} font-bold`}>{value}</p>
            <p className={`${isMobile ? 'text-sm' : 'text-xs'} ${trendColor} flex items-center gap-1`}>
              <TrendingUp className={isMobile ? "h-4 w-4" : "h-3 w-3"} />
              {change}
            </p>
          </div>
          <div className="text-primary/60">
            {React.cloneElement(icon as React.ReactElement, {
              className: isMobile ? "h-10 w-10" : "h-8 w-8"
            })}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

interface CompactPropertyCardProps {
  property: any;
}

const CompactPropertyCard: React.FC<CompactPropertyCardProps> = ({ property }) => {
  const isMobile = useIsMobile();
  
  return (
    <Card className="luxury-card hover-scale group cursor-pointer active:scale-95 transition-transform">
      <CardContent className={isMobile ? "p-5" : "p-4"}>
        <div className="flex gap-4">
          <img 
            src={property.image} 
            alt={property.title}
            className={`${isMobile ? 'w-20 h-20' : 'w-16 h-16'} rounded-lg object-cover`}
          />
          <div className="flex-1 min-w-0">
            <h4 className={`font-semibold ${isMobile ? 'text-base' : 'text-sm'} truncate`}>{property.title}</h4>
            <p className={`${isMobile ? 'text-sm' : 'text-xs'} text-muted-foreground truncate`}>{property.location}</p>
            <div className="flex items-center gap-2 mt-1">
              <Badge variant="secondary" className={isMobile ? "text-sm" : "text-xs"}>{property.type}</Badge>
              <div className="flex items-center gap-1">
                <Star className={`${isMobile ? 'h-4 w-4' : 'h-3 w-3'} fill-yellow-500 text-yellow-500`} />
                <span className={isMobile ? "text-sm" : "text-xs"}>{property.rating}</span>
              </div>
            </div>
          </div>
          <div className="text-right">
            <p className={`font-bold ${isMobile ? 'text-base' : 'text-sm'}`}>{property.price.toLocaleString()} F</p>
            <p className={`${isMobile ? 'text-sm' : 'text-xs'} text-muted-foreground`}>par nuit</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

interface CompactRestaurantCardProps {
  restaurant: any;
}

const CompactRestaurantCard: React.FC<CompactRestaurantCardProps> = ({ restaurant }) => {
  const isMobile = useIsMobile();
  
  return (
    <Card className="luxury-card hover-scale group cursor-pointer active:scale-95 transition-transform">
      <CardContent className={isMobile ? "p-5" : "p-4"}>
        <div className="flex gap-4">
          <img 
            src={restaurant.image} 
            alt={restaurant.name}
            className={`${isMobile ? 'w-20 h-20' : 'w-16 h-16'} rounded-lg object-cover`}
          />
          <div className="flex-1 min-w-0">
            <h4 className={`font-semibold ${isMobile ? 'text-base' : 'text-sm'} truncate`}>{restaurant.name}</h4>
            <p className={`${isMobile ? 'text-sm' : 'text-xs'} text-muted-foreground truncate`}>{restaurant.location}</p>
            <div className="flex items-center gap-2 mt-1">
              <Badge variant="secondary" className={isMobile ? "text-sm" : "text-xs"}>{restaurant.cuisine.join(', ')}</Badge>
              <div className="flex items-center gap-1">
                <Star className={`${isMobile ? 'h-4 w-4' : 'h-3 w-3'} fill-yellow-500 text-yellow-500`} />
                <span className={isMobile ? "text-sm" : "text-xs"}>{restaurant.rating}</span>
              </div>
            </div>
          </div>
          <div className="text-right">
            <p className={`font-bold ${isMobile ? 'text-base' : 'text-sm'}`}>{restaurant.priceRange}</p>
            <p className={`${isMobile ? 'text-sm' : 'text-xs'} text-muted-foreground`}>{restaurant.type}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export const DashboardGrid: React.FC = () => {
  const navigate = useNavigate();
  
  // Mock data
  const stats = [
    {
      title: "Vues totales",
      value: "12.3k",
      change: "+12% ce mois",
      icon: <Eye className="h-5 w-5" />,
      trend: 'up' as const
    },
    {
      title: "Réservations",
      value: "89",
      change: "+8% ce mois",
      icon: <Calendar className="h-5 w-5" />,
      trend: 'up' as const
    },
    {
      title: "Visiteurs",
      value: "2.4k",
      change: "+5% ce mois",
      icon: <Users className="h-5 w-5" />,
      trend: 'up' as const
    }
  ];

  const properties = [
    {
      id: 1,
      title: "Villa Luxueuse Lomé",
      location: "Lomé, Togo",
      price: 75000,
      rating: 4.8,
      image: "/placeholder.svg",
      type: "Villa"
    },
    {
      id: 2,
      title: "Appartement Centre-ville",
      location: "Kara, Togo",
      price: 35000,
      rating: 4.5,
      image: "/placeholder.svg",
      type: "Appartement"
    }
  ];

  const restaurants = [
    {
      id: 1,
      name: "Le Jardin Secret",
      location: "Lomé, Togo",
      cuisine: ["Français", "Africain"],
      priceRange: "$$$",
      rating: 4.5,
      image: "/placeholder.svg",
      type: "Fine Dining"
    },
    {
      id: 2,
      name: "Chez Mama",
      location: "Sokodé, Togo",
      cuisine: ["Traditionnel"],
      priceRange: "$",
      rating: 4.2,
      image: "/placeholder.svg",
      type: "Local"
    }
  ];

  return (
    <div className="p-6 space-y-6">
      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {stats.map((stat, index) => (
          <QuickStats key={index} {...stat} />
        ))}
      </div>

      {/* Main Content Tabs */}
      <Tabs defaultValue="properties" className="space-y-4">
        <div className="flex items-center justify-between">
          <TabsList className="luxury-card grid grid-cols-6 w-full max-w-3xl">
            <TabsTrigger value="properties" className="flex items-center gap-2">
              <Building className="h-4 w-4" />
              <span className="hidden sm:inline">Logements</span>
            </TabsTrigger>
            <TabsTrigger value="restaurants" className="flex items-center gap-2">
              <UtensilsCrossed className="h-4 w-4" />
              <span className="hidden sm:inline">Restaurants</span>
            </TabsTrigger>
            <TabsTrigger value="car-rental" className="flex items-center gap-2">
              <Car className="h-4 w-4" />
              <span className="hidden sm:inline">Voitures</span>
            </TabsTrigger>
            <TabsTrigger value="cleaning" className="flex items-center gap-2">
              <Brush className="h-4 w-4" />
              <span className="hidden sm:inline">Nettoyage</span>
            </TabsTrigger>
            <TabsTrigger value="experiences" className="flex items-center gap-2">
              <MapPin className="h-4 w-4" />
              <span className="hidden sm:inline">Expériences</span>
            </TabsTrigger>
            <TabsTrigger value="tech-news" className="flex items-center gap-2">
              <Rss className="h-4 w-4" />
              <span className="hidden sm:inline">Tech News</span>
            </TabsTrigger>
          </TabsList>
          
          <Button className="luxury-button">
            Voir tout
          </Button>
        </div>

        <TabsContent value="properties" className="space-y-4">
          <Card className="luxury-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Building className="h-5 w-5" />
                Logements Populaires
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {properties.map(property => (
                <CompactPropertyCard key={property.id} property={property} />
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="restaurants" className="space-y-4">
          <Card className="luxury-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <UtensilsCrossed className="h-5 w-5" />
                Restaurants Recommandés
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {restaurants.map(restaurant => (
                <CompactRestaurantCard key={restaurant.id} restaurant={restaurant} />
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="car-rental" className="space-y-4">
          <Card className="luxury-card bg-gradient-to-r from-blue-50 to-purple-50 border-blue-200">
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Car className="h-5 w-5 text-blue-600" />
                  🚗 Services de Location de Voitures
                </div>
                <Badge className="bg-blue-500 text-white">
                  <Sparkles className="h-3 w-3 mr-1" />
                  NOUVEAU
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="text-center py-4">
                <div className="text-4xl mb-3">🚗</div>
                <h3 className="text-lg font-semibold mb-2 text-blue-800">
                  Location de Voitures à travers l'Afrique de l'Ouest
                </h3>
                <p className="text-sm text-blue-600 mb-4">
                  Véhicules vérifiés • Assurance incluse • Support 24/7
                </p>
                <div className="grid grid-cols-2 gap-3 mb-4 text-xs">
                  <div className="bg-white p-2 rounded border">
                    <div className="font-semibold text-green-600">✓ Économique</div>
                    <div className="text-gray-600">À partir de 25$/jour</div>
                  </div>
                  <div className="bg-white p-2 rounded border">
                    <div className="font-semibold text-purple-600">✓ Luxe</div>
                    <div className="text-gray-600">À partir de 95$/jour</div>
                  </div>
                  <div className="bg-white p-2 rounded border">
                    <div className="font-semibold text-blue-600">✓ SUV</div>
                    <div className="text-gray-600">À partir de 75$/jour</div>
                  </div>
                  <div className="bg-white p-2 rounded border">
                    <div className="font-semibold text-green-600">✓ Électrique</div>
                    <div className="text-gray-600">À partir de 85$/jour</div>
                  </div>
                </div>
                <Button 
                  onClick={() => navigate('/car-rental')}
                  className="bg-blue-600 hover:bg-blue-700 text-white"
                >
                  <Car className="h-4 w-4 mr-2" />
                  Explorer les Véhicules
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="cleaning" className="space-y-4">
          <Card className="luxury-card bg-gradient-to-r from-green-50 to-blue-50 border-green-200">
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Brush className="h-5 w-5 text-green-600" />
                  🧽 Services de Nettoyage Professionnel
                </div>
                <Badge className="bg-green-500 text-white">
                  <Sparkles className="h-3 w-3 mr-1" />
                  ACTIF
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="text-center py-4">
                <div className="text-4xl mb-3">🧽</div>
                <h3 className="text-lg font-semibold mb-2 text-green-800">
                  Nettoyage Automatique pour les Grandes Villes
                </h3>
                <p className="text-sm text-green-600 mb-4">
                  Obligatoire dans les grandes villes • Professionnels certifiés • Payé par les invités
                </p>
                <div className="grid grid-cols-2 gap-3 mb-4 text-xs">
                  <div className="bg-white p-2 rounded border">
                    <div className="font-semibold text-green-600">✓ Automatique</div>
                    <div className="text-gray-600">Déclenché après checkout</div>
                  </div>
                  <div className="bg-white p-2 rounded border">
                    <div className="font-semibold text-blue-600">✓ Professionnel</div>
                    <div className="text-gray-600">Équipe certifiée</div>
                  </div>
                  <div className="bg-white p-2 rounded border">
                    <div className="font-semibold text-purple-600">✓ Documentation</div>
                    <div className="text-gray-600">Photos avant/après</div>
                  </div>
                  <div className="bg-white p-2 rounded border">
                    <div className="font-semibold text-orange-600">✓ Évaluation</div>
                    <div className="text-gray-600">Système multi-parties</div>
                  </div>
                </div>
                <Button 
                  onClick={() => navigate('/cleaning-services')}
                  className="bg-green-600 hover:bg-green-700 text-white"
                >
                  <Brush className="h-4 w-4 mr-2" />
                  Gérer le Nettoyage
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="experiences" className="space-y-4">
          <Card className="luxury-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MapPin className="h-5 w-5" />
                Expériences Culturelles
              </CardTitle>
            </CardHeader>
            <CardContent className="text-center py-8">
              <h3 className="text-lg font-semibold mb-2 bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                Bientôt Disponible
              </h3>
              <p className="text-muted-foreground text-sm">
                Découvrez des expériences culturelles uniques à travers le Togo.
              </p>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="tech-news" className="space-y-4">
          <TechNewsFeed maxItems={15} />
        </TabsContent>
      </Tabs>
    </div>
  );
};