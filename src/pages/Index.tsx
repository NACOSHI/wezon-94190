import React from 'react';
import { motion } from 'framer-motion';
import { CompactLayout } from "@/components/CompactLayout";
import { GlobalSearchBar } from "@/components/search/GlobalSearchBar";
import { SEOHead } from "@/components/optimization/SEOHead";
import { Badge } from "@/components/ui/badge";
import {
  Building,
  Car,
  UtensilsCrossed,
  Sparkles,
  Plane,
  Crown,
  Globe,
  Wrench,
  Shield,
  Star,
  Users,
  Heart,
  Zap,
  Lock,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

const services = [
  { label: 'Logements', icon: Building, path: '/properties', tone: 'from-primary/15 to-primary/5', iconBg: 'bg-primary/15 text-primary' },
  { label: 'Voitures', icon: Car, path: '/car-rentals', tone: 'from-accent/15 to-accent/5', iconBg: 'bg-accent/15 text-accent-foreground' },
  { label: 'Restaurants', icon: UtensilsCrossed, path: '/restaurants', tone: 'from-primary/15 to-primary/5', iconBg: 'bg-primary/15 text-primary' },
  { label: 'Expériences', icon: Sparkles, path: '/experiences', tone: 'from-accent/15 to-accent/5', iconBg: 'bg-accent/15 text-accent-foreground' },
  { label: 'Transferts aéroport', icon: Plane, path: '/airport-transfers', tone: 'from-primary/15 to-primary/5', iconBg: 'bg-primary/15 text-primary' },
  { label: 'VIP', icon: Crown, path: '/vip-dashboard', tone: 'from-accent/15 to-accent/5', iconBg: 'bg-accent/15 text-accent-foreground' },
  { label: 'Carte voyageurs', icon: Globe, path: '/guest-map', tone: 'from-primary/15 to-primary/5', iconBg: 'bg-primary/15 text-primary' },
  { label: 'Outils', icon: Wrench, path: '/tools', tone: 'from-accent/15 to-accent/5', iconBg: 'bg-accent/15 text-accent-foreground' },
];

const countries = [
  { name: 'Togo', flag: '🇹🇬' },
  { name: 'Bénin', flag: '🇧🇯' },
  { name: 'Ghana', flag: '🇬🇭' },
  { name: "Côte d'Ivoire", flag: '🇨🇮' },
  { name: 'Sénégal', flag: '🇸🇳' },
  { name: 'Burkina Faso', flag: '🇧🇫' },
  { name: 'Nigeria', flag: '🇳🇬' },
];

const Index = () => {
  const navigate = useNavigate();

  return (
    <>
      <SEOHead
        title="Wezon — Voyagez en Afrique de l'Ouest"
        description="Logements, voitures, restaurants et expériences au Togo et en Afrique de l'Ouest. Hôtes locaux vérifiés, paiements sécurisés."
        keywords="Togo voyage, Afrique de l'Ouest, hébergement, location voiture, expériences"
      />

      <CompactLayout>
        <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-10">
          {/* Hero + search */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="text-center mb-6"
          >
            <h1 className="text-3xl sm:text-4xl font-bold mb-2 leading-tight">
              L'Afrique de l'Ouest, à portée de main.
            </h1>
            <p className="text-muted-foreground mb-5">
              Réservez un logement, une voiture, une table — en toute confiance.
            </p>
            <GlobalSearchBar />
            <p className="mt-3 text-xs text-muted-foreground flex items-center justify-center gap-1.5">
              <Lock className="h-3.5 w-3.5 text-primary" />
              Hôtes vérifiés en personne. Paiement protégé jusqu'à l'arrivée.
            </p>
          </motion.div>

          {/* Trust strip */}
          <div className="flex flex-wrap items-center justify-center gap-2 mb-5 text-xs sm:text-sm">
            <Badge variant="secondary" className="gap-1.5">
              <Users className="h-3.5 w-3.5" /> 50 000+ voyageurs
            </Badge>
            <Badge variant="secondary" className="gap-1.5">
              <Star className="h-3.5 w-3.5 fill-accent text-accent" /> 4.9 / 5
            </Badge>
            <Badge variant="secondary" className="gap-1.5">
              <Shield className="h-3.5 w-3.5" /> Paiements sécurisés
            </Badge>
          </div>

          {/* Diaspora + Lite quick entries */}
          <div className="grid grid-cols-2 gap-3 mb-6">
            <motion.button
              onClick={() => navigate('/diaspora/membership')}
              whileTap={{ scale: 0.97 }}
              className="relative overflow-hidden rounded-2xl border border-primary/30 bg-gradient-to-br from-primary/20 via-primary/10 to-transparent p-4 text-left flex items-center gap-3 hover:border-primary/60 transition-all"
            >
              <div className="w-11 h-11 rounded-xl bg-primary/20 text-primary flex items-center justify-center shrink-0">
                <Heart className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold leading-tight">Mode Diaspora</p>
                <p className="text-[11px] text-muted-foreground leading-tight mt-0.5">Prenez soin des vôtres, à distance</p>
              </div>
            </motion.button>
            <motion.button
              onClick={() => navigate('/lite')}
              whileTap={{ scale: 0.97 }}
              className="relative overflow-hidden rounded-2xl border border-accent/30 bg-gradient-to-br from-accent/20 via-accent/10 to-transparent p-4 text-left flex items-center gap-3 hover:border-accent/60 transition-all"
            >
              <div className="w-11 h-11 rounded-xl bg-accent/20 text-accent-foreground flex items-center justify-center shrink-0">
                <Zap className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold leading-tight">Version Lite</p>
                <p className="text-[11px] text-muted-foreground leading-tight mt-0.5">Faible connexion · ultra rapide</p>
              </div>
            </motion.button>
          </div>


          {/* Service tiles — 2 columns, big */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="grid grid-cols-2 gap-3 sm:gap-4 mb-10"
          >
            {services.map((s, i) => (
              <motion.button
                key={s.path}
                onClick={() => navigate(s.path)}
                whileHover={{ y: -3 }}
                whileTap={{ scale: 0.97 }}
                transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                className={`relative overflow-hidden rounded-3xl border border-border/40 bg-gradient-to-br ${s.tone} p-5 sm:p-7 text-left aspect-[4/3] sm:aspect-[5/3] flex flex-col justify-between hover:border-primary/40 hover:shadow-lg transition-all`}
              >
                <div className={`w-12 h-12 sm:w-14 sm:h-14 rounded-2xl ${s.iconBg} flex items-center justify-center`}>
                  <s.icon className="h-6 w-6 sm:h-7 sm:w-7" />
                </div>
                <div>
                  <h3 className="text-base sm:text-lg font-semibold text-foreground">
                    {s.label}
                  </h3>
                </div>
              </motion.button>
            ))}
          </motion.div>

          {/* Country flags */}
          <div className="text-center">
            <p className="text-xs text-muted-foreground mb-3 flex items-center justify-center gap-1.5">
              <Globe className="h-3.5 w-3.5" />
              Disponible en Afrique de l'Ouest
            </p>
            <div className="flex flex-wrap justify-center gap-2">
              {countries.map((c) => (
                <span
                  key={c.name}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-card border border-border/40 text-xs sm:text-sm"
                >
                  <span>{c.flag}</span>
                  <span className="text-muted-foreground">{c.name}</span>
                </span>
              ))}
            </div>
          </div>
        </div>
      </CompactLayout>
    </>
  );
};

export default Index;
