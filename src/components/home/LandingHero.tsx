import React from 'react';
import { motion } from 'framer-motion';
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  MapPin, 
  Star, 
  Shield, 
  Plane, 
  Home, 
  Utensils, 
  Car, 
  Sparkles,
  ArrowRight,
  Play,
  Users,
  Globe,
  CreditCard
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const LandingHero = () => {
  const navigate = useNavigate();

  const features = [
    { icon: Home, label: "1000+ Logements", sublabel: "Vérifiés" },
    { icon: Utensils, label: "200+ Restaurants", sublabel: "Locaux" },
    { icon: Car, label: "Transport", sublabel: "Fiable" },
    { icon: Shield, label: "Paiements", sublabel: "Sécurisés" },
  ];

  const countries = [
    { name: "Togo", flag: "🇹🇬" },
    { name: "Bénin", flag: "🇧🇯" },
    { name: "Ghana", flag: "🇬🇭" },
    { name: "Côte d'Ivoire", flag: "🇨🇮" },
    { name: "Sénégal", flag: "🇸🇳" },
    { name: "Burkina Faso", flag: "🇧🇫" },
  ];

  return (
    <section className="relative overflow-hidden">
      {/* Background with animated gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-accent/5 to-primary/10" />
      <div className="absolute top-0 right-0 w-96 h-96 bg-primary/10 rounded-full blur-3xl animate-pulse" />
      <div className="absolute bottom-0 left-0 w-80 h-80 bg-accent/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
      
      <div className="relative z-10 py-12 lg:py-20">
        {/* Top badges */}
        <motion.div 
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="flex flex-wrap justify-center gap-2 mb-8"
        >
          <Badge variant="secondary" className="px-4 py-1.5 text-sm bg-primary/10 text-primary border-primary/20">
            <Sparkles className="h-3.5 w-3.5 mr-1.5" />
            #1 Plateforme Voyage Afrique de l'Ouest
          </Badge>
          <Badge variant="outline" className="px-4 py-1.5 text-sm">
            <Star className="h-3.5 w-3.5 mr-1.5 fill-accent text-accent" />
            4.9/5 - 10,000+ avis
          </Badge>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.15 }}
          className="text-center max-w-4xl mx-auto mb-10"
        >
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold mb-6 leading-tight">
            Découvrez l'
            <span className="text-gradient">Afrique de l'Ouest</span>
            <br />
            Comme Jamais Auparavant
          </h1>
          <p className="text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto mb-8">
            Réservez des logements authentiques, savourez la cuisine locale, et vivez des expériences uniques 
            avec des hôtes locaux vérifiés dans 6 pays.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button 
              size="lg" 
              className="luxury-button text-primary-foreground px-8 py-6 text-lg"
              onClick={() => navigate('/properties')}
            >
              <Home className="h-5 w-5 mr-2" />
              Explorer les Logements
              <ArrowRight className="h-5 w-5 ml-2" />
            </Button>
            <Button 
              size="lg" 
              variant="outline" 
              className="px-8 py-6 text-lg border-primary/30 hover:bg-primary/5"
              onClick={() => navigate('/experiences')}
            >
              <Play className="h-5 w-5 mr-2" />
              Voir les Expériences
            </Button>
          </div>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="grid grid-cols-2 lg:grid-cols-4 gap-4 max-w-4xl mx-auto mb-12"
        >
          {features.map((feature, index) => (
            <div 
              key={index}
              className="luxury-card p-5 text-center group cursor-pointer"
            >
              <div className="w-12 h-12 mx-auto mb-3 rounded-xl bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                <feature.icon className="h-6 w-6 text-primary" />
              </div>
              <h3 className="font-semibold text-foreground">{feature.label}</h3>
              <p className="text-sm text-muted-foreground">{feature.sublabel}</p>
            </div>
          ))}
        </motion.div>

        {/* Countries strip */}
        <div className="text-center">
          <p className="text-sm text-muted-foreground mb-4 flex items-center justify-center gap-2">
            <Globe className="h-4 w-4" />
            Disponible dans 6 pays d'Afrique de l'Ouest
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            {countries.map((country, index) => (
              <Badge 
                key={index}
                variant="secondary" 
                className="px-4 py-2 text-sm bg-card hover:bg-muted transition-colors cursor-pointer"
              >
                <span className="mr-2">{country.flag}</span>
                {country.name}
              </Badge>
            ))}
        </motion.div>
        </div>

        {/* Trust indicators */}
        <div className="mt-12 pt-8 border-t border-border/50">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 text-center">
            <div>
              <div className="flex items-center justify-center gap-2 text-2xl font-bold text-foreground">
                <Users className="h-6 w-6 text-primary" />
                50,000+
              </div>
              <p className="text-sm text-muted-foreground">Voyageurs satisfaits</p>
            </div>
            <div>
              <div className="flex items-center justify-center gap-2 text-2xl font-bold text-foreground">
                <Home className="h-6 w-6 text-primary" />
                1,200+
              </div>
              <p className="text-sm text-muted-foreground">Hébergements vérifiés</p>
            </div>
            <div>
              <div className="flex items-center justify-center gap-2 text-2xl font-bold text-foreground">
                <Shield className="h-6 w-6 text-primary" />
                100%
              </div>
              <p className="text-sm text-muted-foreground">Paiements sécurisés</p>
            </div>
            <div>
              <div className="flex items-center justify-center gap-2 text-2xl font-bold text-foreground">
                <CreditCard className="h-6 w-6 text-primary" />
                15+
              </div>
              <p className="text-sm text-muted-foreground">Modes de paiement</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
