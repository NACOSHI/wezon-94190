
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Calendar, MapPin, Users, Music } from 'lucide-react';

const CulturalEvents = ({ country = 'togo' }: { country?: string }) => {
  const eventsByCountry = {
    togo: [
      {
        id: 1,
        name: "Festival des Divinités Noires",
        date: "Août 2024",
        location: "Aneho",
        description: "Célébration de la culture vaudou et des traditions ancestrales",
        type: "Festival",
        icon: <Music className="h-5 w-5" />
      },
      {
        id: 2,
        name: "Marché de Kpalimé",
        date: "Tous les mercredis",
        location: "Kpalimé",
        description: "Grand marché traditionnel avec produits locaux et artisanat",
        type: "Marché",
        icon: <Users className="h-5 w-5" />
      },
      {
        id: 3,
        name: "Festival Ewé",
        date: "Septembre 2024",
        location: "Région Maritime",
        description: "Célébration de la culture Ewé avec danses et musiques traditionnelles",
        type: "Festival",
        icon: <Music className="h-5 w-5" />
      }
    ],
    benin: [
      {
        id: 1,
        name: "Festival Vaudou",
        date: "Janvier 2025",
        location: "Ouidah",
        description: "Célébration internationale du vaudou béninois",
        type: "Festival",
        icon: <Music className="h-5 w-5" />
      },
      {
        id: 2,
        name: "Marché de Dantokpa",
        date: "Tous les jours",
        location: "Cotonou",
        description: "Plus grand marché d'Afrique de l'Ouest",
        type: "Marché",
        icon: <Users className="h-5 w-5" />
      },
      {
        id: 3,
        name: "Festival des Arts du Bénin",
        date: "Décembre 2024",
        location: "Porto-Novo",
        description: "Exposition d'art traditionnel et contemporain",
        type: "Festival",
        icon: <Music className="h-5 w-5" />
      },
      {
        id: 4,
        name: "Fête des Ignames",
        date: "Août 2024",
        location: "Savalou",
        description: "Célébration de la récolte des ignames",
        type: "Tradition",
        icon: <Users className="h-5 w-5" />
      }
    ],
    burkinafaso: [
      {
        id: 1,
        name: "FESPACO",
        date: "Février 2025",
        location: "Ouagadougou",
        description: "Festival Panafricain du Cinéma et de la Télévision",
        type: "Festival",
        icon: <Music className="h-5 w-5" />
      },
      {
        id: 2,
        name: "SIAO",
        date: "Octobre 2024",
        location: "Ouagadougou",
        description: "Salon International de l'Artisanat de Ouagadougou",
        type: "Marché",
        icon: <Users className="h-5 w-5" />
      },
      {
        id: 3,
        name: "Festival Jazz à Ouaga",
        date: "Mai 2024",
        location: "Ouagadougou",
        description: "Festival international de jazz",
        type: "Festival",
        icon: <Music className="h-5 w-5" />
      },
      {
        id: 4,
        name: "Marché de Rood-Woko",
        date: "Tous les 3 jours",
        location: "Ouagadougou",
        description: "Grand marché traditionnel burkinabé",
        type: "Marché",
        icon: <Users className="h-5 w-5" />
      }
    ],
    ghana: [
      {
        id: 1,
        name: "Homowo Festival",
        date: "Août 2024",
        location: "Accra",
        description: "Festival traditionnel Ga célébrant la récolte",
        type: "Festival",
        icon: <Music className="h-5 w-5" />
      },
      {
        id: 2,
        name: "Makola Market",
        date: "Tous les jours",
        location: "Accra",
        description: "Plus grand marché du Ghana",
        type: "Marché",
        icon: <Users className="h-5 w-5" />
      },
      {
        id: 3,
        name: "Aboakyir Festival",
        date: "Mai 2024",
        location: "Winneba",
        description: "Festival de chasse aux antilopes",
        type: "Festival",
        icon: <Music className="h-5 w-5" />
      },
      {
        id: 4,
        name: "Panafest",
        date: "Juillet 2024",
        location: "Cape Coast",
        description: "Festival panafricain des arts et de la culture",
        type: "Festival",
        icon: <Music className="h-5 w-5" />
      },
      {
        id: 5,
        name: "Kejetia Market",
        date: "Tous les jours",
        location: "Kumasi",
        description: "Plus grand marché ouvert d'Afrique de l'Ouest",
        type: "Marché",
        icon: <Users className="h-5 w-5" />
      }
    ],
    ivorycoast: [
      {
        id: 1,
        name: "Festival des Masques",
        date: "Novembre 2024",
        location: "Man",
        description: "Célébration des masques traditionnels Dan et Yacouba",
        type: "Festival",
        icon: <Music className="h-5 w-5" />
      },
      {
        id: 2,
        name: "Marché de Treichville",
        date: "Tous les jours",
        location: "Abidjan",
        description: "Grand marché central d'Abidjan",
        type: "Marché",
        icon: <Users className="h-5 w-5" />
      },
      {
        id: 3,
        name: "FEMUA",
        date: "Mars 2024",
        location: "Abidjan",
        description: "Festival des Musiques Urbaines d'Anoumabo",
        type: "Festival",
        icon: <Music className="h-5 w-5" />
      },
      {
        id: 4,
        name: "Festival Popo Carnaval",
        date: "Avril 2024",
        location: "Bonoua",
        description: "Carnaval traditionnel Abouré",
        type: "Festival",
        icon: <Music className="h-5 w-5" />
      },
      {
        id: 5,
        name: "Fête de la Tabaski",
        date: "Variable",
        location: "Tout le pays",
        description: "Célébration musulmane de l'Aïd al-Adha",
        type: "Tradition",
        icon: <Users className="h-5 w-5" />
      },
      {
        id: 6,
        name: "Marché de Bouaké",
        date: "Tous les mercredis",
        location: "Bouaké",
        description: "Grand marché du centre du pays",
        type: "Marché",
        icon: <Users className="h-5 w-5" />
      }
    ]
  };

  const events = eventsByCountry[country] || eventsByCountry.togo;

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'Festival': return 'bg-purple-100 text-purple-800';
      case 'Marché': return 'bg-green-100 text-green-800';
      case 'Tradition': return 'bg-orange-100 text-orange-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-gray-800 mb-2">Événements Culturels</h2>
        <p className="text-gray-600">Découvrez les traditions et festivités locales</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {events.map((event) => (
          <Card key={event.id} className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                {event.icon}
                {event.name}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-gray-600 text-sm">{event.description}</p>
              
              <div className="space-y-2">
                <div className="flex items-center text-sm text-gray-500">
                  <Calendar className="h-4 w-4 mr-2" />
                  {event.date}
                </div>
                <div className="flex items-center text-sm text-gray-500">
                  <MapPin className="h-4 w-4 mr-2" />
                  {event.location}
                </div>
              </div>

              <div className="flex items-center justify-between">
                <Badge className={getTypeColor(event.type)}>
                  {event.type}
                </Badge>
                <Button size="sm" variant="outline">
                  En savoir plus
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default CulturalEvents;
