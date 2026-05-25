import React, { useState, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { useCountry, type CountryCode } from '@/contexts/CountryContext';
import { useNavigate } from 'react-router-dom';
import { AlertTriangle, Phone, Shield, Settings2, PhoneCall, Home, Heart, UserPlus, Star } from 'lucide-react';

interface SOSButtonProps {
  userId: string;
  currentBookingId?: string;
}

interface SavedContact {
  id: string;
  name: string;
  phone_number: string;
  relationship: string | null;
  is_primary: boolean;
}

interface Authority {
  service: string;
  number: string;
  description: string;
  kind: 'police' | 'fire' | 'medical' | 'support';
}

const SOS_NUMBER_KEY = 'wezon_sos_quick_number';
const SOS_NAME_KEY = 'wezon_sos_quick_name';

const AUTHORITIES: Record<CountryCode, Authority[]> = {
  togo: [
    { service: 'Police Nationale', number: '101', description: 'Urgences sécuritaires', kind: 'police' },
    { service: 'Pompiers', number: '118', description: 'Incendies & secours', kind: 'fire' },
    { service: 'SAMU', number: '8200', description: 'Urgences médicales', kind: 'medical' },
    { service: 'Support WEZON 24/7', number: '+22800000000', description: 'Assistance Wezon', kind: 'support' },
  ],
  benin: [
    { service: 'Police Nationale', number: '117', description: 'Urgences sécuritaires', kind: 'police' },
    { service: 'Pompiers', number: '118', description: 'Incendies & secours', kind: 'fire' },
    { service: 'SAMU', number: '115', description: 'Urgences médicales', kind: 'medical' },
    { service: 'Support WEZON 24/7', number: '+22900000000', description: 'Assistance Wezon', kind: 'support' },
  ],
  burkinafaso: [
    { service: 'Police Nationale', number: '17', description: 'Urgences sécuritaires', kind: 'police' },
    { service: 'Pompiers', number: '18', description: 'Incendies & secours', kind: 'fire' },
    { service: 'SAMU', number: '15', description: 'Urgences médicales', kind: 'medical' },
    { service: 'Support WEZON 24/7', number: '+22600000000', description: 'Assistance Wezon', kind: 'support' },
  ],
  ghana: [
    { service: 'Police Service', number: '191', description: 'Security emergencies', kind: 'police' },
    { service: 'Fire Service', number: '192', description: 'Fire & rescue', kind: 'fire' },
    { service: 'Ambulance', number: '193', description: 'Medical emergencies', kind: 'medical' },
    { service: 'WEZON Support 24/7', number: '+23300000000', description: 'Wezon assistance', kind: 'support' },
  ],
  ivorycoast: [
    { service: 'Police Nationale', number: '110', description: 'Urgences sécuritaires', kind: 'police' },
    { service: 'Pompiers', number: '180', description: 'Incendies & secours', kind: 'fire' },
    { service: 'SAMU', number: '185', description: 'Urgences médicales', kind: 'medical' },
    { service: 'Support WEZON 24/7', number: '+22500000000', description: 'Assistance Wezon', kind: 'support' },
  ],
  senegal: [
    { service: 'Police Nationale', number: '17', description: 'Urgences sécuritaires', kind: 'police' },
    { service: 'Pompiers', number: '18', description: 'Incendies & secours', kind: 'fire' },
    { service: 'SAMU', number: '15 15', description: 'Urgences médicales', kind: 'medical' },
    { service: 'Support WEZON 24/7', number: '+22100000000', description: 'Assistance Wezon', kind: 'support' },
  ],
};

const kindIcon = (k: Authority['kind']) => {
  switch (k) {
    case 'police': return <Shield className="w-4 h-4" />;
    case 'fire': return <AlertTriangle className="w-4 h-4" />;
    case 'medical': return <Heart className="w-4 h-4" />;
    default: return <Phone className="w-4 h-4" />;
  }
};

const dialNumber = (raw: string) => {
  const sanitized = raw.replace(/[^\d+]/g, '');
  if (sanitized) window.open(`tel:${sanitized}`, '_self');
};

export const SOSButton: React.FC<SOSButtonProps> = ({ userId, currentBookingId }) => {
  const { country } = useCountry();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [contacts, setContacts] = useState<SavedContact[]>([]);
  const [hostPhone, setHostPhone] = useState<string | null>(null);
  const [showChooser, setShowChooser] = useState(false);

  // Quick contact (orange button) - kept as-is
  const [quickNumber, setQuickNumber] = useState<string>(() => (typeof window !== 'undefined' ? localStorage.getItem(SOS_NUMBER_KEY) ?? '' : ''));
  const [quickName, setQuickName] = useState<string>(() => (typeof window !== 'undefined' ? localStorage.getItem(SOS_NAME_KEY) ?? '' : ''));
  const [showSettings, setShowSettings] = useState(false);
  const [draftNumber, setDraftNumber] = useState('');
  const [draftName, setDraftName] = useState('');

  const loadContacts = useCallback(async () => {
    try {
      const { data } = await supabase
        .from('emergency_contacts')
        .select('id,name,phone_number,relationship,is_primary')
        .eq('user_id', userId)
        .order('is_primary', { ascending: false });
      setContacts((data ?? []) as SavedContact[]);
    } catch (e) {
      console.error('Failed to load emergency contacts', e);
    }
  }, [userId]);

  const loadHostPhone = useCallback(async () => {
    if (!currentBookingId) { setHostPhone(null); return; }
    try {
      const { data } = await supabase.rpc('get_booking_contact_phone', { p_booking_id: currentBookingId });
      setHostPhone(typeof data === 'string' ? data : null);
    } catch {
      setHostPhone(null);
    }
  }, [currentBookingId]);

  useEffect(() => { loadContacts(); loadHostPhone(); }, [loadContacts, loadHostPhone]);

  const saveQuickContact = () => {
    const sanitized = draftNumber.replace(/[^\d+\s-]/g, '').trim().slice(0, 20);
    if (!sanitized) {
      toast({ title: 'Numéro invalide', description: 'Entrez un numéro de téléphone valide.', variant: 'destructive' });
      return;
    }
    const name = draftName.trim().slice(0, 60);
    localStorage.setItem(SOS_NUMBER_KEY, sanitized);
    localStorage.setItem(SOS_NAME_KEY, name);
    setQuickNumber(sanitized);
    setQuickName(name);
    setShowSettings(false);
    toast({ title: 'Contact SOS enregistré', description: name ? `${name} · ${sanitized}` : sanitized });
  };

  const openSettings = () => {
    setDraftNumber(quickNumber);
    setDraftName(quickName);
    setShowSettings(true);
  };

  const callQuickContact = () => {
    if (!quickNumber) { openSettings(); return; }
    dialNumber(quickNumber);
  };

  const openChooser = () => {
    loadContacts();
    loadHostPhone();
    setShowChooser(true);
  };

  const authorities = AUTHORITIES[country] ?? AUTHORITIES.togo;
  const hasAnyContact = contacts.length > 0 || !!hostPhone;

  return (
    <>
      <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-3">
        <div className="flex items-center gap-2">
          <Button
            onClick={openSettings}
            size="icon"
            variant="secondary"
            className="h-10 w-10 rounded-full shadow-lg"
            title="Configurer le contact SOS rapide"
            aria-label="Configurer le contact SOS rapide"
          >
            <Settings2 className="w-4 h-4" />
          </Button>
          <Button
            onClick={callQuickContact}
            size="lg"
            className="h-12 rounded-full bg-orange-500 hover:bg-orange-600 text-white shadow-xl px-4 gap-2"
            title={quickNumber ? `Appeler ${quickName || quickNumber}` : 'Définir un contact SOS'}
          >
            <PhoneCall className="w-5 h-5" />
            <span className="text-sm font-semibold max-w-[140px] truncate">
              {quickNumber ? (quickName || quickNumber) : 'Définir SOS'}
            </span>
          </Button>
        </div>
        <Button
          onClick={openChooser}
          size="lg"
          data-testid="sos-icon"
          aria-label="Bouton SOS"
          className="h-16 w-16 rounded-full bg-red-600 hover:bg-red-700 text-white shadow-2xl border-4 border-white dark:border-gray-800 pulse-animation"
        >
          <AlertTriangle data-testid="sos-icon" className="w-8 h-8" />
        </Button>
      </div>

      {/* SOS chooser: user picks who to call */}
      <Dialog open={showChooser} onOpenChange={setShowChooser}>
        <DialogContent className="sm:max-w-md max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-red-600 flex items-center gap-2">
              <AlertTriangle className="w-5 h-5" />
              SOS — Qui appeler ?
            </DialogTitle>
            <DialogDescription>
              Choisissez la personne ou le service à appeler immédiatement.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-5">
            {/* Host (if booking) */}
            {hostPhone && (
              <section>
                <h4 className="text-xs font-semibold uppercase text-muted-foreground mb-2 flex items-center gap-1.5">
                  <Home className="w-3.5 h-3.5" /> Hôte de votre réservation
                </h4>
                <button
                  onClick={() => { dialNumber(hostPhone); setShowChooser(false); }}
                  className="w-full flex items-center justify-between p-3 border rounded-lg hover:bg-accent text-left"
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-full bg-blue-500 text-white"><Home className="w-4 h-4" /></div>
                    <div>
                      <div className="font-medium text-sm">Appeler l'hôte</div>
                      <div className="text-xs text-muted-foreground">{hostPhone}</div>
                    </div>
                  </div>
                  <Phone className="w-4 h-4 text-muted-foreground" />
                </button>
              </section>
            )}

            {/* Saved contacts */}
            <section>
              <div className="flex items-center justify-between mb-2">
                <h4 className="text-xs font-semibold uppercase text-muted-foreground">Vos contacts de confiance</h4>
                <Button variant="ghost" size="sm" onClick={() => { setShowChooser(false); navigate('/safety'); }} className="h-6 px-2 text-xs">
                  <UserPlus className="w-3 h-3 mr-1" /> Gérer
                </Button>
              </div>
              {contacts.length === 0 ? (
                <div className="p-3 border border-dashed rounded-lg text-center space-y-2">
                  <p className="text-sm text-muted-foreground">Aucun contact enregistré.</p>
                  <Button size="sm" variant="outline" onClick={() => { setShowChooser(false); navigate('/safety'); }}>
                    <UserPlus className="w-4 h-4 mr-1" /> Ajouter un contact
                  </Button>
                </div>
              ) : (
                <div className="space-y-2">
                  {contacts.map((c) => (
                    <button
                      key={c.id}
                      onClick={() => { dialNumber(c.phone_number); setShowChooser(false); }}
                      className="w-full flex items-center justify-between p-3 border rounded-lg hover:bg-accent text-left"
                    >
                      <div className="flex items-center gap-3">
                        <div className="p-2 rounded-full bg-primary/10 text-primary">
                          <PhoneCall className="w-4 h-4" />
                        </div>
                        <div>
                          <div className="font-medium text-sm flex items-center gap-1.5">
                            {c.name}
                            {c.is_primary && <Star className="w-3 h-3 text-primary fill-primary" />}
                          </div>
                          <div className="text-xs text-muted-foreground">
                            {c.phone_number}{c.relationship ? ` · ${c.relationship}` : ''}
                          </div>
                        </div>
                      </div>
                      <Phone className="w-4 h-4 text-muted-foreground" />
                    </button>
                  ))}
                </div>
              )}
            </section>

            {/* Local authorities */}
            <section>
              <h4 className="text-xs font-semibold uppercase text-muted-foreground mb-2 flex items-center gap-1.5">
                <Shield className="w-3.5 h-3.5" /> Autorités locales
              </h4>
              <div className="space-y-2">
                {authorities.map((a) => (
                  <button
                    key={a.service}
                    onClick={() => { dialNumber(a.number); setShowChooser(false); }}
                    className="w-full flex items-center justify-between p-3 border rounded-lg hover:bg-accent text-left"
                  >
                    <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-full text-white ${
                        a.kind === 'police' ? 'bg-blue-600' :
                        a.kind === 'fire' ? 'bg-red-500' :
                        a.kind === 'medical' ? 'bg-green-500' : 'bg-orange-500'
                      }`}>
                        {kindIcon(a.kind)}
                      </div>
                      <div>
                        <div className="font-medium text-sm">{a.service}</div>
                        <div className="text-xs text-muted-foreground">{a.description}</div>
                      </div>
                    </div>
                    <Badge variant="outline">{a.number}</Badge>
                  </button>
                ))}
              </div>
            </section>

            {!hasAnyContact && (
              <p className="text-xs text-center text-muted-foreground">
                Astuce : enregistrez un proche dans « Sécurité » pour un appel en un tap.
              </p>
            )}

            <Button variant="outline" className="w-full" onClick={() => setShowChooser(false)}>
              Annuler
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Quick contact settings (orange button) */}
      <Dialog open={showSettings} onOpenChange={setShowSettings}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <PhoneCall className="w-5 h-5 text-orange-500" />
              Contact SOS rapide
            </DialogTitle>
            <DialogDescription>
              Définissez le numéro à appeler en un seul appui depuis le bouton orange.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="sos-name">Nom (optionnel)</Label>
              <Input id="sos-name" value={draftName} onChange={(e) => setDraftName(e.target.value)} placeholder="Maman, Ami, Médecin..." maxLength={60} />
            </div>
            <div>
              <Label htmlFor="sos-number">Numéro de téléphone</Label>
              <Input id="sos-number" type="tel" inputMode="tel" value={draftNumber} onChange={(e) => setDraftNumber(e.target.value)} placeholder="+228 90 00 00 00" maxLength={20} />
            </div>
            <div className="flex gap-3">
              <Button variant="outline" className="flex-1" onClick={() => setShowSettings(false)}>Annuler</Button>
              <Button className="flex-1 bg-orange-500 hover:bg-orange-600" onClick={saveQuickContact}>Enregistrer</Button>
            </div>
            {quickNumber && (
              <p className="text-xs text-muted-foreground text-center">
                Actuel: {quickName ? `${quickName} · ` : ''}{quickNumber}
              </p>
            )}
          </div>
        </DialogContent>
      </Dialog>

      <style dangerouslySetInnerHTML={{
        __html: `
          .pulse-animation { animation: pulse 2s infinite; }
          @keyframes pulse {
            0% { box-shadow: 0 0 0 0 rgba(239, 68, 68, 0.7); }
            70% { box-shadow: 0 0 0 10px rgba(239, 68, 68, 0); }
            100% { box-shadow: 0 0 0 0 rgba(239, 68, 68, 0); }
          }
        `
      }} />
    </>
  );
};
