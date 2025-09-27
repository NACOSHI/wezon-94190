
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Briefcase, Building, Users, Receipt, FileText, Calendar, Clock, CreditCard } from 'lucide-react';

const BusinessTravel = () => {
  const [bookingType, setBookingType] = useState('individual');
  const [companyName, setCompanyName] = useState('');
  const [employeeCount, setEmployeeCount] = useState('');

  const corporateFeatures = [
    {
      icon: Building,
      title: "Comptes d'entreprise",
      description: "Gestion centralisée des réservations et paiements",
      benefits: ["Facturation unique", "Reporting détaillé", "Contrôle des dépenses"]
    },
    {
      icon: Users,
      title: "Réservations en groupe",
      description: "Organisez des voyages pour toute votre équipe",
      benefits: ["Tarifs négociés", "Gestion simplifiée", "Support dédié"]
    },
    {
      icon: Receipt,
      title: "Facturation et comptabilité",
      description: "Factures adaptées aux besoins professionnels",
      benefits: ["TVA incluse", "Export comptable", "Historique complet"]
    },
    {
      icon: Calendar,
      title: "Planification avancée",
      description: "Outils pour planifier vos voyages d'affaires",
      benefits: ["Calendrier partagé", "Approbations", "Politiques voyage"]
    }
  ];

  const packageDeals = [
    {
      name: "Pack Startup",
      price: "À partir de 50,000 FCFA/mois",
      features: ["Jusqu'à 5 employés", "Support email", "Facturation mensuelle", "Reporting basique"],
      color: "bg-blue-500"
    },
    {
      name: "Pack PME",
      price: "À partir de 150,000 FCFA/mois", 
      features: ["Jusqu'à 50 employés", "Support prioritaire", "Tarifs négociés", "Reporting avancé", "Gestionnaire dédié"],
      color: "bg-green-500",
      popular: true
    },
    {
      name: "Pack Entreprise",
      price: "Sur devis",
      features: ["Employés illimités", "Support 24/7", "Tarifs sur mesure", "API personnalisée", "Formation équipe"],
      color: "bg-purple-500"
    }
  ];

  const businessServices = [
    { name: "Transport VIP", description: "Véhicules haut de gamme avec chauffeur", price: "Sur devis" },
    { name: "Salles de réunion", description: "Espaces équipés pour vos meetings", price: "25,000 FCFA/jour" },
    { name: "Concierge d'affaires", description: "Assistant personnel pour vos déplacements", price: "15,000 FCFA/jour" },
    { name: "Service traiteur", description: "Repas et collations pour vos événements", price: "8,000 FCFA/personne" }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card className="bg-gradient-to-r from-blue-600 to-purple-600 text-white">
        <CardContent className="p-6">
          <div className="flex items-center gap-3 mb-4">
            <Briefcase className="h-8 w-8" />
            <h1 className="text-2xl font-bold">WEZON Business</h1>
          </div>
          <p className="text-lg opacity-90">
            Solutions de voyage d'affaires pour entreprises en Afrique de l'Ouest
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Badge className="bg-white/20 text-white">Factures TVA</Badge>
            <Badge className="bg-white/20 text-white">Support dédié</Badge>
            <Badge className="bg-white/20 text-white">Tarifs préférentiels</Badge>
          </div>
        </CardContent>
      </Card>

      {/* Corporate Features */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {corporateFeatures.map((feature, index) => {
          const IconComponent = feature.icon;
          return (
            <Card key={index} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <CardTitle className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                    <IconComponent className="h-5 w-5 text-blue-600" />
                  </div>
                  {feature.title}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600 mb-4">{feature.description}</p>
                <div className="space-y-1">
                  {feature.benefits.map((benefit, idx) => (
                    <div key={idx} className="flex items-center gap-2 text-sm">
                      <div className="w-1.5 h-1.5 bg-green-500 rounded-full"></div>
                      {benefit}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Pricing Packages */}
      <Card>
        <CardHeader>
          <CardTitle>Formules d'abonnement</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {packageDeals.map((pack, index) => (
              <div key={index} className={`relative border-2 rounded-lg p-6 ${pack.popular ? 'border-green-500' : 'border-gray-200'}`}>
                {pack.popular && (
                  <Badge className="absolute -top-3 left-1/2 transform -translate-x-1/2 bg-green-500">
                    Populaire
                  </Badge>
                )}
                
                <div className="text-center mb-4">
                  <h3 className="text-xl font-bold">{pack.name}</h3>
                  <div className="text-2xl font-bold text-orange-600 mt-2">{pack.price}</div>
                </div>
                
                <div className="space-y-3 mb-6">
                  {pack.features.map((feature, idx) => (
                    <div key={idx} className="flex items-start gap-2 text-sm">
                      <div className="w-1.5 h-1.5 bg-green-500 rounded-full mt-1.5 flex-shrink-0"></div>
                      {feature}
                    </div>
                  ))}
                </div>
                
                <Button className={`w-full ${pack.color} hover:opacity-90`}>
                  {pack.name === "Pack Entreprise" ? "Demander un devis" : "Choisir ce plan"}
                </Button>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Business Services */}
      <Card>
        <CardHeader>
          <CardTitle>Services additionnels</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {businessServices.map((service, index) => (
              <div key={index} className="flex justify-between items-center p-4 border rounded-lg">
                <div>
                  <h4 className="font-medium">{service.name}</h4>
                  <p className="text-sm text-gray-600">{service.description}</p>
                </div>
                <div className="text-right">
                  <div className="font-bold text-orange-600">{service.price}</div>
                  <Button size="sm" variant="outline" className="mt-1">
                    Ajouter
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Quick Setup Form */}
      <Card>
        <CardHeader>
          <CardTitle>Configuration rapide</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Type de réservation</label>
              <Select value={bookingType} onValueChange={setBookingType}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="individual">Réservation individuelle</SelectItem>
                  <SelectItem value="group">Réservation de groupe</SelectItem>
                  <SelectItem value="corporate">Compte d'entreprise</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div className="space-y-2">
              <label className="text-sm font-medium">Nom de l'entreprise</label>
              <Input
                placeholder="Votre entreprise"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
              />
            </div>
          </div>

          {bookingType === 'corporate' && (
            <div className="space-y-2">
              <label className="text-sm font-medium">Nombre d'employés</label>
              <Select value={employeeCount} onValueChange={setEmployeeCount}>
                <SelectTrigger>
                  <SelectValue placeholder="Sélectionner" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1-5">1-5 employés</SelectItem>
                  <SelectItem value="6-20">6-20 employés</SelectItem>
                  <SelectItem value="21-50">21-50 employés</SelectItem>
                  <SelectItem value="51-200">51-200 employés</SelectItem>
                  <SelectItem value="200+">Plus de 200 employés</SelectItem>
                </SelectContent>
              </Select>
            </div>
          )}

          <div className="flex gap-2">
            <Button className="flex-1 bg-gradient-to-r from-blue-500 to-purple-500">
              Créer le compte
            </Button>
            <Button variant="outline">
              Demander une démo
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Benefits */}
      <Card className="bg-orange-50">
        <CardContent className="p-6">
          <h3 className="text-lg font-bold mb-4 text-orange-800">Pourquoi choisir WEZON Business ?</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
            <div className="flex items-start gap-2">
              <Clock className="h-4 w-4 text-orange-600 mt-0.5" />
              <div>
                <div className="font-medium">Économie de temps</div>
                <div className="text-gray-600">Réservations et gestion centralisées</div>
              </div>
            </div>
            <div className="flex items-start gap-2">
              <CreditCard className="h-4 w-4 text-orange-600 mt-0.5" />
              <div>
                <div className="font-medium">Contrôle des coûts</div>
                <div className="text-gray-600">Budgets et approbations automatiques</div>
              </div>
            </div>
            <div className="flex items-start gap-2">
              <FileText className="h-4 w-4 text-orange-600 mt-0.5" />
              <div>
                <div className="font-medium">Reporting complet</div>
                <div className="text-gray-600">Analyses et rapports détaillés</div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default BusinessTravel;
