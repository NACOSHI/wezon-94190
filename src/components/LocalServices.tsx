import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Car, Users, MapPin, Phone, Camera, Utensils } from 'lucide-react';

interface Service {
  id: number;
  name: string;
  description: string;
  price: string;
  icon: React.ReactNode;
  category: string;
  contact: string;
}

const LocalServices = ({ country = 'togo' }: { country?: string }) => {
  const servicesByCountry: Record<string, Service[]> = {
    togo: [
      {
        id: 1,
        name: "Transport avec chauffeur",
        description: "Chauffeurs locaux expérimentés pour tous vos déplacements",
        price: "15,000 FCFA/jour",
        icon: <Car className="h-5 w-5" />,
        category: "Transport",
        contact: "+228 XX XX XX XX"
      },
      {
        id: 2,
        name: "Guide touristique local",
        description: "Découvrez la culture togolaise avec nos guides certifiés",
        price: "20,000 FCFA/jour",
        icon: <Users className="h-5 w-5" />,
        category: "Guide",
        contact: "+228 XX XX XX XX"
      },
      {
        id: 3,
        name: "Transfert aéroport",
        description: "Service de navette depuis/vers l'aéroport de Lomé-Tokoin",
        price: "10,000 FCFA",
        icon: <MapPin className="h-5 w-5" />,
        category: "Transport",
        contact: "+228 XX XX XX XX"
      }
    ],
    benin: [
      {
        id: 1,
        name: "Transport avec chauffeur",
        description: "Chauffeurs locaux expérimentés dans tout le Bénin",
        price: "18,000 FCFA/jour",
        icon: <Car className="h-5 w-5" />,
        category: "Transport",
        contact: "+229 XX XX XX XX"
      },
      {
        id: 2,
        name: "Guide touristique certifié",
        description: "Découvrez le patrimoine béninois avec nos guides experts",
        price: "25,000 FCFA/jour",
        icon: <Users className="h-5 w-5" />,
        category: "Guide",
        contact: "+229 XX XX XX XX"
      },
      {
        id: 3,
        name: "Transfert aéroport Cotonou",
        description: "Navette depuis/vers l'aéroport Cardinal Bernardin Gantin",
        price: "12,000 FCFA",
        icon: <MapPin className="h-5 w-5" />,
        category: "Transport",
        contact: "+229 XX XX XX XX"
      },
      {
        id: 4,
        name: "Tour des sites historiques",
        description: "Visite d'Ouidah, Abomey et sites du patrimoine UNESCO",
        price: "30,000 FCFA",
        icon: <Camera className="h-5 w-5" />,
        category: "Expérience",
        contact: "+229 XX XX XX XX"
      },
      {
        id: 5,
        name: "Cours de cuisine béninoise",
        description: "Apprenez à préparer le akassa, le pâté et autres spécialités",
        price: "20,000 FCFA",
        icon: <Utensils className="h-5 w-5" />,
        category: "Expérience",
        contact: "+229 XX XX XX XX"
      }
    ],
    burkinafaso: [
      {
        id: 1,
        name: "Transport 4x4 avec chauffeur",
        description: "Véhicules tout-terrain pour explorer le Burkina Faso",
        price: "25,000 FCFA/jour",
        icon: <Car className="h-5 w-5" />,
        category: "Transport",
        contact: "+226 XX XX XX XX"
      },
      {
        id: 2,
        name: "Guide culturel Mossi",
        description: "Découvrez la culture Mossi et les traditions burkinabé",
        price: "22,000 FCFA/jour",
        icon: <Users className="h-5 w-5" />,
        category: "Guide",
        contact: "+226 XX XX XX XX"
      },
      {
        id: 3,
        name: "Transfert aéroport Ouaga",
        description: "Navette depuis/vers l'aéroport Thomas Sankara",
        price: "8,000 FCFA",
        icon: <MapPin className="h-5 w-5" />,
        category: "Transport",
        contact: "+226 XX XX XX XX"
      },
      {
        id: 4,
        name: "Safari Nazinga",
        description: "Excursion au ranch de gibier de Nazinga",
        price: "45,000 FCFA",
        icon: <Camera className="h-5 w-5" />,
        category: "Expérience",
        contact: "+226 XX XX XX XX"
      },
      {
        id: 5,
        name: "Cours d'artisanat local",
        description: "Apprenez la poterie, le tissage et la sculpture sur bois",
        price: "15,000 FCFA",
        icon: <Utensils className="h-5 w-5" />,
        category: "Expérience",
        contact: "+226 XX XX XX XX"
      }
    ],
    ghana: [
      {
        id: 1,
        name: "Transport avec chauffeur",
        description: "Chauffeurs expérimentés pour Accra, Kumasi et Cape Coast",
        price: "80 GHS/jour",
        icon: <Car className="h-5 w-5" />,
        category: "Transport",
        contact: "+233 XX XX XX XX"
      },
      {
        id: 2,
        name: "Guide touristique Ashanti",
        description: "Découvrez l'histoire et la culture Ashanti",
        price: "100 GHS/jour",
        icon: <Users className="h-5 w-5" />,
        category: "Guide",
        contact: "+233 XX XX XX XX"
      },
      {
        id: 3,
        name: "Transfert aéroport Accra",
        description: "Navette depuis/vers l'aéroport Kotoka",
        price: "50 GHS",
        icon: <MapPin className="h-5 w-5" />,
        category: "Transport",
        contact: "+233 XX XX XX XX"
      },
      {
        id: 4,
        name: "Tour des châteaux",
        description: "Visite des châteaux de Cape Coast et Elmina",
        price: "150 GHS",
        icon: <Camera className="h-5 w-5" />,
        category: "Expérience",
        contact: "+233 XX XX XX XX"
      },
      {
        id: 5,
        name: "Cours de cuisine ghanéenne",
        description: "Apprenez à préparer le jollof, kelewele et banku",
        price: "80 GHS",
        icon: <Utensils className="h-5 w-5" />,
        category: "Expérience",
        contact: "+233 XX XX XX XX"
      }
    ],
    ivorycoast: [
      {
        id: 1,
        name: "Transport urbain avec chauffeur",
        description: "Chauffeurs professionnels à Abidjan et Yamoussoukro",
        price: "20,000 FCFA/jour",
        icon: <Car className="h-5 w-5" />,
        category: "Transport",
        contact: "+225 XX XX XX XX"
      },
      {
        id: 2,
        name: "Guide culturel Baoulé",
        description: "Découvrez les traditions Baoulé et l'art ivoirien",
        price: "25,000 FCFA/jour",
        icon: <Users className="h-5 w-5" />,
        category: "Guide",
        contact: "+225 XX XX XX XX"
      },
      {
        id: 3,
        name: "Transfert aéroport Abidjan",
        description: "Navette depuis/vers l'aéroport Félix Houphouët-Boigny",
        price: "12,000 FCFA",
        icon: <MapPin className="h-5 w-5" />,
        category: "Transport",
        contact: "+225 XX XX XX XX"
      },
      {
        id: 4,
        name: "Safari Parc de Taï",
        description: "Excursion dans la forêt tropicale classée UNESCO",
        price: "50,000 FCFA",
        icon: <Camera className="h-5 w-5" />,
        category: "Expérience",
        contact: "+225 XX XX XX XX"
      },
      {
        id: 5,
        name: "Atelier de sculpture",
        description: "Initiation à la sculpture traditionnelle ivoirienne",
        price: "18,000 FCFA",
        icon: <Utensils className="h-5 w-5" />,
        category: "Expérience",
        contact: "+225 XX XX XX XX"
      },
      {
        id: 6,
        name: "Tour des lagunes",
        description: "Découverte des lagunes d'Abidjan en pirogue",
        price: "15,000 FCFA",
        icon: <Camera className="h-5 w-5" />,
        category: "Expérience",
        contact: "+225 XX XX XX XX"
      }
    ]
  };

  const services = servicesByCountry[country] || servicesByCountry.togo;
  const categories: string[] = [...new Set(services.map((service: Service) => service.category))];

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-gray-800 mb-2">Services Locaux</h2>
        <p className="text-gray-600">Des services adaptés à vos besoins en Afrique de l'Ouest</p>
      </div>

      <div className="flex flex-wrap gap-2 justify-center">
        {categories.map((category: string) => (
          <Badge key={category} variant="outline" className="text-sm">
            {category}
          </Badge>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {services.map((service) => (
          <Card key={service.id} className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                {service.icon}
                {service.name}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-gray-600 text-sm">{service.description}</p>
              
              <div className="flex items-center justify-between">
                <Badge variant="secondary">{service.category}</Badge>
                <span className="font-bold text-orange-600">{service.price}</span>
              </div>

              <div className="flex items-center text-sm text-gray-500">
                <Phone className="h-4 w-4 mr-1" />
                {service.contact}
              </div>

              <Button className="w-full bg-gradient-to-r from-orange-500 to-red-500">
                Contacter
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default LocalServices;
