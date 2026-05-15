import * as React from 'react';
import { motion } from 'framer-motion';
import { EmergencyContactsManager } from '@/components/safety/EmergencyContactsManager';
import { EmbassyDirectory } from '@/components/safety/EmbassyDirectory';
import { TripShare } from '@/components/safety/TripShare';
import { SafeZoneList } from '@/components/safety/SafeZoneList';
import { WomenOnlyRideToggle } from '@/components/safety/WomenOnlyRideToggle';
import { ShieldCheck } from 'lucide-react';
import { SEOHead } from '@/components/optimization/SEOHead';

const Safety = () => (
  <>
  <SEOHead
    title="Sécurité du voyageur — SOS, contacts & ambassades | Wezon"
    description="Gérez vos contacts d'urgence, partagez votre trajet en temps réel, accédez aux ambassades et zones sûres en Afrique de l'Ouest."
    keywords="sécurité voyage, SOS, ambassades Afrique de l'Ouest, partage trajet"
  />
  <motion.div
    initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
    className="container mx-auto p-4 md:p-6 space-y-6 max-w-5xl"
  >
    <header className="flex items-center gap-3">
      <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
        <ShieldCheck className="w-5 h-5 text-primary" />
      </div>
      <div>
        <h1 className="text-2xl md:text-3xl font-bold">Sécurité du voyageur</h1>
        <p className="text-sm text-muted-foreground">SOS, contacts de confiance, ambassades, partage de trajet et zones sûres</p>
      </div>
    </header>

    <div className="grid gap-6 md:grid-cols-2">
      <EmergencyContactsManager />
      <EmbassyDirectory />
      <TripShare />
      <SafeZoneList />
      <div className="md:col-span-2"><WomenOnlyRideToggle /></div>
    </div>
  </motion.div>
  </>
);

export default Safety;
