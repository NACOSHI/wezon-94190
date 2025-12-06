import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Crown, 
  Plane, 
  Car, 
  Sparkles, 
  Shield, 
  Clock, 
  Star,
  Briefcase,
  Wine,
  Camera,
  Users,
  Headphones,
  ArrowRight,
  CheckCircle2,
  MapPin,
  Gem
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface VIPService {
  id: string;
  icon: React.ElementType;
  title: string;
  description: string;
  features: string[];
  price: string;
  popular?: boolean;
}

export const VIPServices = () => {
  const navigate = useNavigate();

  const vipServices: VIPService[] = [
    {
      id: 'private-jet',
      icon: Plane,
      title: "Jet Privé & Hélicoptère",
      description: "Voyagez en toute discrétion avec nos services aériens privés entre les capitales ouest-africaines.",
      features: [
        "Vols privés inter-capitales",
        "Transferts héliportés",
        "Formalités VIP aéroport",
        "Salon privé d'attente"
      ],
      price: "À partir de 2,500,000 FCFA"
    },
    {
      id: 'luxury-chauffeur',
      icon: Car,
      title: "Chauffeur Privé Premium",
      description: "Véhicules de luxe avec chauffeurs professionnels disponibles 24/7.",
      features: [
        "Mercedes Classe S & BMW Série 7",
        "Chauffeurs bilingues formés",
        "Service 24/7",
        "WiFi & rafraîchissements à bord"
      ],
      price: "À partir de 150,000 FCFA/jour",
      popular: true
    },
    {
      id: 'concierge',
      icon: Headphones,
      title: "Conciergerie Personnelle",
      description: "Un assistant dédié pour organiser chaque détail de votre séjour.",
      features: [
        "Assistant personnel 24/7",
        "Réservations restaurants exclusifs",
        "Accès événements privés",
        "Services sur mesure"
      ],
      price: "À partir de 75,000 FCFA/jour"
    },
    {
      id: 'private-chef',
      icon: Wine,
      title: "Chef Privé & Gastronomie",
      description: "Chefs étoilés à domicile pour des expériences culinaires inoubliables.",
      features: [
        "Chefs cuisiniers privés",
        "Menus personnalisés",
        "Cours de cuisine africaine",
        "Sommelier & cave à vin"
      ],
      price: "À partir de 200,000 FCFA/repas"
    },
    {
      id: 'yacht-cruise',
      icon: Gem,
      title: "Croisières & Yachts",
      description: "Explorez les côtes ouest-africaines à bord de yachts de luxe.",
      features: [
        "Yachts privés avec équipage",
        "Croisières côtières",
        "Pêche sportive VIP",
        "Événements sur l'eau"
      ],
      price: "À partir de 500,000 FCFA/jour"
    },
    {
      id: 'exclusive-experiences',
      icon: Camera,
      title: "Expériences Exclusives",
      description: "Accès à des expériences culturelles et aventures réservées aux VIP.",
      features: [
        "Safari privé au Ghana",
        "Rencontres avec artistes locaux",
        "Visites de plantations privées",
        "Cérémonies traditionnelles VIP"
      ],
      price: "Sur demande",
      popular: true
    }
  ];

  const benefits = [
    { icon: Clock, text: "Réponse sous 30 minutes" },
    { icon: Shield, text: "Confidentialité garantie" },
    { icon: Users, text: "Réseau d'élite local" },
    { icon: Star, text: "Service 5 étoiles" }
  ];

  return (
    <section className="relative py-16 overflow-hidden">
      {/* Premium background */}
      <div className="absolute inset-0 bg-gradient-to-b from-secondary/5 via-transparent to-accent/5" />
      <div className="absolute top-20 right-10 w-64 h-64 bg-accent/10 rounded-full blur-3xl" />
      <div className="absolute bottom-20 left-10 w-80 h-80 bg-primary/5 rounded-full blur-3xl" />

      <div className="relative z-10">
        {/* Header */}
        <div className="text-center mb-12">
          <Badge className="mb-4 px-4 py-1.5 bg-gradient-to-r from-accent/20 to-primary/20 text-foreground border-accent/30">
            <Crown className="h-4 w-4 mr-2 text-accent" />
            Services VIP Exclusifs
          </Badge>
          <h2 className="text-3xl sm:text-4xl font-bold mb-4">
            L'Excellence pour les 
            <span className="text-gradient"> Voyageurs d'Exception</span>
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Des services premium sur mesure pour transformer votre voyage en Afrique de l'Ouest 
            en une expérience inoubliable.
          </p>
        </div>

        {/* Benefits bar */}
        <div className="flex flex-wrap justify-center gap-6 mb-12">
          {benefits.map((benefit, index) => (
            <div key={index} className="flex items-center gap-2 text-sm text-muted-foreground">
              <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                <benefit.icon className="h-4 w-4 text-primary" />
              </div>
              {benefit.text}
            </div>
          ))}
        </div>

        {/* Services grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
          {vipServices.map((service) => (
            <Card 
              key={service.id} 
              className={`luxury-card relative overflow-hidden group ${
                service.popular ? 'ring-2 ring-accent/50' : ''
              }`}
            >
              {service.popular && (
                <div className="absolute top-4 right-4">
                  <Badge className="bg-accent text-accent-foreground">
                    <Sparkles className="h-3 w-3 mr-1" />
                    Populaire
                  </Badge>
                </div>
              )}
              
              <CardHeader className="pb-4">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <service.icon className="h-7 w-7 text-primary" />
                </div>
                <CardTitle className="text-xl">{service.title}</CardTitle>
                <CardDescription className="text-muted-foreground">
                  {service.description}
                </CardDescription>
              </CardHeader>
              
              <CardContent className="pt-0">
                <ul className="space-y-2 mb-6">
                  {service.features.map((feature, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-sm">
                      <CheckCircle2 className="h-4 w-4 text-primary mt-0.5 shrink-0" />
                      <span className="text-muted-foreground">{feature}</span>
                    </li>
                  ))}
                </ul>
                
                <div className="pt-4 border-t border-border/50">
                  <p className="text-sm font-semibold text-primary mb-3">{service.price}</p>
                  <Button 
                    variant="outline" 
                    className="w-full border-primary/30 hover:bg-primary/5 group/btn"
                    onClick={() => navigate('/vip-dashboard')}
                  >
                    Réserver
                    <ArrowRight className="h-4 w-4 ml-2 group-hover/btn:translate-x-1 transition-transform" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* CTA Section */}
        <Card className="bg-gradient-to-r from-secondary via-secondary/90 to-secondary text-secondary-foreground overflow-hidden relative">
          <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4wNSI+PHBhdGggZD0iTTM2IDM0djZoNnYtNmgtNnptMC0yNHY2aDZ2LTZoLTZ6bTI0IDI0djZoNnYtNmgtNnptMC0yNHY2aDZ2LTZoLTZ6Ii8+PC9nPjwvZz48L3N2Zz4=')] opacity-50" />
          <CardContent className="p-8 lg:p-12 relative z-10">
            <div className="flex flex-col lg:flex-row items-center justify-between gap-8">
              <div className="text-center lg:text-left">
                <div className="flex items-center justify-center lg:justify-start gap-2 mb-4">
                  <Crown className="h-8 w-8 text-accent" />
                  <span className="text-accent font-semibold">WEZON VIP Club</span>
                </div>
                <h3 className="text-2xl lg:text-3xl font-bold mb-4">
                  Rejoignez le Cercle des Privilégiés
                </h3>
                <p className="text-secondary-foreground/80 max-w-lg">
                  Accédez à des avantages exclusifs, des tarifs préférentiels et un service 
                  de conciergerie dédié pour tous vos voyages en Afrique de l'Ouest.
                </p>
              </div>
              <div className="flex flex-col gap-4">
                <Button 
                  size="lg" 
                  className="bg-accent text-accent-foreground hover:bg-accent/90 px-8"
                  onClick={() => navigate('/vip-dashboard')}
                >
                  <Briefcase className="h-5 w-5 mr-2" />
                  Devenir Membre VIP
                </Button>
                <Button 
                  size="lg" 
                  variant="outline" 
                  className="border-secondary-foreground/30 text-secondary-foreground hover:bg-secondary-foreground/10"
                  onClick={() => navigate('/vip-dashboard?tab=consultation')}
                >
                  <MapPin className="h-5 w-5 mr-2" />
                  Contacter un Conseiller
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </section>
  );
};
