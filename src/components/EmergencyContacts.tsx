
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Phone, Shield, Heart, MapPin, AlertTriangle } from 'lucide-react';

const EmergencyContacts = ({ country = 'togo' }: { country?: string }) => {
  const emergencyContactsByCountry = {
    togo: [
      {
        service: "Police Nationale",
        number: "101",
        description: "Urgences sécuritaires et criminelles",
        icon: <Shield className="h-5 w-5" />,
        color: "bg-blue-500"
      },
      {
        service: "Pompiers",
        number: "118",
        description: "Incendies et secours d'urgence",
        icon: <AlertTriangle className="h-5 w-5" />,
        color: "bg-red-500"
      },
      {
        service: "SAMU (Urgences médicales)",
        number: "8200",
        description: "Urgences médicales et ambulances",
        icon: <Heart className="h-5 w-5" />,
        color: "bg-green-500"
      },
      {
        service: "CHU Lomé",
        number: "+228 22 21 30 01",
        description: "Hôpital principal de Lomé",
        icon: <Heart className="h-5 w-5" />,
        color: "bg-blue-600"
      },
      {
        service: "Support WEZON 24/7",
        number: "+228 XX XX XX XX",
        description: "Assistance voyageurs WEZON",
        icon: <Phone className="h-5 w-5" />,
        color: "bg-orange-500"
      },
      {
        service: "Ambassade de France",
        number: "+228 22 23 46 30",
        description: "Pour les citoyens français",
        icon: <MapPin className="h-5 w-5" />,
        color: "bg-purple-500"
      }
    ],
    benin: [
      {
        service: "Police Nationale",
        number: "117",
        description: "Urgences sécuritaires et criminelles",
        icon: <Shield className="h-5 w-5" />,
        color: "bg-blue-500"
      },
      {
        service: "Pompiers",
        number: "118",
        description: "Incendies et secours d'urgence",
        icon: <AlertTriangle className="h-5 w-5" />,
        color: "bg-red-500"
      },
      {
        service: "SAMU (Urgences médicales)",
        number: "115",
        description: "Urgences médicales et ambulances",
        icon: <Heart className="h-5 w-5" />,
        color: "bg-green-500"
      },
      {
        service: "CNHU Cotonou",
        number: "+229 21 30 01 00",
        description: "Hôpital principal de Cotonou",
        icon: <Heart className="h-5 w-5" />,
        color: "bg-blue-600"
      },
      {
        service: "Support WEZON 24/7",
        number: "+229 XX XX XX XX",
        description: "Assistance voyageurs WEZON",
        icon: <Phone className="h-5 w-5" />,
        color: "bg-orange-500"
      },
      {
        service: "Ambassade de France",
        number: "+229 21 30 25 00",
        description: "Pour les citoyens français",
        icon: <MapPin className="h-5 w-5" />,
        color: "bg-purple-500"
      }
    ],
    burkinafaso: [
      {
        service: "Police Nationale",
        number: "17",
        description: "Urgences sécuritaires et criminelles",
        icon: <Shield className="h-5 w-5" />,
        color: "bg-blue-500"
      },
      {
        service: "Pompiers",
        number: "18",
        description: "Incendies et secours d'urgence",
        icon: <AlertTriangle className="h-5 w-5" />,
        color: "bg-red-500"
      },
      {
        service: "SAMU (Urgences médicales)",
        number: "15",
        description: "Urgences médicales et ambulances",
        icon: <Heart className="h-5 w-5" />,
        color: "bg-green-500"
      },
      {
        service: "CHU Yalgado",
        number: "+226 25 30 67 00",
        description: "Hôpital principal de Ouagadougou",
        icon: <Heart className="h-5 w-5" />,
        color: "bg-blue-600"
      },
      {
        service: "Support WEZON 24/7",
        number: "+226 XX XX XX XX",
        description: "Assistance voyageurs WEZON",
        icon: <Phone className="h-5 w-5" />,
        color: "bg-orange-500"
      },
      {
        service: "Ambassade de France",
        number: "+226 25 49 20 00",
        description: "Pour les citoyens français",
        icon: <MapPin className="h-5 w-5" />,
        color: "bg-purple-500"
      }
    ],
    ghana: [
      {
        service: "Ghana Police Service",
        number: "191",
        description: "Urgences sécuritaires et criminelles",
        icon: <Shield className="h-5 w-5" />,
        color: "bg-blue-500"
      },
      {
        service: "Fire Service",
        number: "192",
        description: "Incendies et secours d'urgence",
        icon: <AlertTriangle className="h-5 w-5" />,
        color: "bg-red-500"
      },
      {
        service: "Ambulance Service",
        number: "193",
        description: "Urgences médicales et ambulances",
        icon: <Heart className="h-5 w-5" />,
        color: "bg-green-500"
      },
      {
        service: "Korle-Bu Hospital",
        number: "+233 30 267 4401",
        description: "Hôpital principal d'Accra",
        icon: <Heart className="h-5 w-5" />,
        color: "bg-blue-600"
      },
      {
        service: "Support WEZON 24/7",
        number: "+233 XX XX XX XX",
        description: "Assistance voyageurs WEZON",
        icon: <Phone className="h-5 w-5" />,
        color: "bg-orange-500"
      },
      {
        service: "French Embassy",
        number: "+233 30 214 5500",
        description: "Pour les citoyens français",
        icon: <MapPin className="h-5 w-5" />,
        color: "bg-purple-500"
      }
    ],
    ivorycoast: [
      {
        service: "Police Nationale",
        number: "110",
        description: "Urgences sécuritaires et criminelles",
        icon: <Shield className="h-5 w-5" />,
        color: "bg-blue-500"
      },
      {
        service: "Pompiers",
        number: "180",
        description: "Incendies et secours d'urgence",
        icon: <AlertTriangle className="h-5 w-5" />,
        color: "bg-red-500"
      },
      {
        service: "SAMU (Urgences médicales)",
        number: "185",
        description: "Urgences médicales et ambulances",
        icon: <Heart className="h-5 w-5" />,
        color: "bg-green-500"
      },
      {
        service: "CHU de Treichville",
        number: "+225 27 21 35 95 95",
        description: "Hôpital principal d'Abidjan",
        icon: <Heart className="h-5 w-5" />,
        color: "bg-blue-600"
      },
      {
        service: "Support WEZON 24/7",
        number: "+225 XX XX XX XX",
        description: "Assistance voyageurs WEZON",
        icon: <Phone className="h-5 w-5" />,
        color: "bg-orange-500"
      },
      {
        service: "Ambassade de France",
        number: "+225 27 20 04 04 04",
        description: "Pour les citoyens français",
        icon: <MapPin className="h-5 w-5" />,
        color: "bg-purple-500"
      }
    ]
  };

  const emergencyContacts = emergencyContactsByCountry[country] || emergencyContactsByCountry.togo;

  const handleCall = (number: string) => {
    window.open(`tel:${number}`, '_self');
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-red-600">
          <AlertTriangle className="h-5 w-5" />
          Contacts d'Urgence
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {emergencyContacts.map((contact, index) => (
          <div key={index} className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50">
            <div className="flex items-center gap-3">
              <div className={`p-2 rounded-full ${contact.color} text-white`}>
                {contact.icon}
              </div>
              <div>
                <div className="font-medium">{contact.service}</div>
                <div className="text-sm text-gray-500">{contact.description}</div>
              </div>
            </div>
            <Button
              size="sm"
              onClick={() => handleCall(contact.number)}
              className="bg-red-500 hover:bg-red-600"
            >
              <Phone className="h-4 w-4 mr-1" />
              {contact.number}
            </Button>
          </div>
        ))}
        
        <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
          <div className="flex items-center gap-2 text-yellow-800">
            <AlertTriangle className="h-4 w-4" />
            <span className="font-medium">Important</span>
          </div>
          <p className="text-sm text-yellow-700 mt-1">
            En cas d'urgence médicale grave, appelez immédiatement le SAMU ou rendez-vous à l'hôpital le plus proche.
          </p>
        </div>
      </CardContent>
    </Card>
  );
};

export default EmergencyContacts;
