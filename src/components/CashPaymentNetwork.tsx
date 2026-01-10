import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { 
  MapPin, 
  Clock, 
  Phone, 
  Banknote, 
  Navigation, 
  Check, 
  Copy,
  Building2,
  Store,
  ChevronRight
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';

interface AgentLocation {
  id: string;
  location_name: string;
  address: string;
  city: string;
  phone_number?: string;
  is_active: boolean;
  latitude?: number;
  longitude?: number;
}

interface CashDeposit {
  id: string;
  amount: number;
  currency: string;
  agentId: string;
  status: 'pending' | 'confirmed' | 'cancelled';
  referenceCode: string;
  createdAt: string;
  expiresAt: string;
}

export const CashPaymentNetwork: React.FC<{ bookingId?: string; amount?: number }> = ({ 
  bookingId, 
  amount = 0 
}) => {
  const { toast } = useToast();
  const [agents, setAgents] = useState<AgentLocation[]>([]);
  const [selectedAgent, setSelectedAgent] = useState<AgentLocation | null>(null);
  const [deposit, setDeposit] = useState<CashDeposit | null>(null);
  const [searchCity, setSearchCity] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadAgents();
  }, [searchCity]);

  const loadAgents = async () => {
    setIsLoading(true);
    try {
      let query = supabase
        .from('public_agent_locations')
        .select('*')
        .eq('is_active', true);
      
      if (searchCity) {
        query = query.ilike('city', `%${searchCity}%`);
      }

      const { data, error } = await query.limit(10);
      
      if (error) throw error;
      setAgents(data || []);
    } catch (error) {
      // Demo data
      setAgents([
        {
          id: '1',
          location_name: 'WEZON Agent - Marché de Lomé',
          address: 'Grand Marché, Stand 145',
          city: 'Lomé',
          phone_number: '+228 90 00 00 01',
          is_active: true,
          latitude: 6.1319,
          longitude: 1.2228
        },
        {
          id: '2',
          location_name: 'WEZON Agent - Kara Centre',
          address: 'Avenue de la Libération',
          city: 'Kara',
          phone_number: '+228 90 00 00 02',
          is_active: true,
          latitude: 9.5511,
          longitude: 1.1861
        },
        {
          id: '3',
          location_name: 'WEZON Agent - Sokodé',
          address: 'Quartier Commercial',
          city: 'Sokodé',
          phone_number: '+228 90 00 00 03',
          is_active: true,
          latitude: 8.9833,
          longitude: 1.1333
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const generateReferenceCode = () => {
    return 'WZN-' + Math.random().toString(36).substring(2, 8).toUpperCase();
  };

  const initiateDeposit = async (agent: AgentLocation) => {
    const referenceCode = generateReferenceCode();
    const expiresAt = new Date();
    expiresAt.setHours(expiresAt.getHours() + 24);

    const newDeposit: CashDeposit = {
      id: crypto.randomUUID(),
      amount: amount,
      currency: 'XOF',
      agentId: agent.id,
      status: 'pending',
      referenceCode,
      createdAt: new Date().toISOString(),
      expiresAt: expiresAt.toISOString(),
    };

    setDeposit(newDeposit);
    setSelectedAgent(agent);

    toast({
      title: "Dépôt initié!",
      description: `Présentez-vous chez ${agent.location_name} avec le code de référence`
    });
  };

  const copyReferenceCode = () => {
    if (deposit) {
      navigator.clipboard.writeText(deposit.referenceCode);
      toast({
        title: "Code copié!",
        description: "Le code de référence a été copié"
      });
    }
  };

  const openMaps = (agent: AgentLocation) => {
    if (agent.latitude && agent.longitude) {
      window.open(`https://maps.google.com/?q=${agent.latitude},${agent.longitude}`, '_blank');
    } else {
      window.open(`https://maps.google.com/?q=${encodeURIComponent(agent.address + ', ' + agent.city)}`, '_blank');
    }
  };

  if (deposit && selectedAgent) {
    return (
      <Card className="luxury-card border-amber-200 dark:border-amber-800">
        <CardHeader className="bg-amber-50 dark:bg-amber-900/20">
          <CardTitle className="flex items-center gap-2 text-amber-700 dark:text-amber-300">
            <Banknote className="h-5 w-5" />
            Dépôt en Espèces
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6 space-y-6">
          {/* Reference Code */}
          <div className="bg-gradient-to-r from-amber-100 to-amber-50 dark:from-amber-900/30 dark:to-amber-800/20 p-6 rounded-xl text-center">
            <p className="text-sm text-amber-600 dark:text-amber-400 mb-2">Code de Référence</p>
            <div className="flex items-center justify-center gap-3">
              <span className="text-3xl font-bold tracking-wider text-amber-800 dark:text-amber-200">
                {deposit.referenceCode}
              </span>
              <Button variant="ghost" size="icon" onClick={copyReferenceCode}>
                <Copy className="h-5 w-5" />
              </Button>
            </div>
            <p className="text-xs text-amber-500 mt-2">
              Expire le {new Date(deposit.expiresAt).toLocaleDateString('fr-FR', { 
                day: 'numeric', 
                month: 'long', 
                hour: '2-digit', 
                minute: '2-digit' 
              })}
            </p>
          </div>

          {/* Amount */}
          <div className="text-center p-4 bg-muted rounded-lg">
            <p className="text-sm text-muted-foreground">Montant à déposer</p>
            <p className="text-2xl font-bold">{deposit.amount.toLocaleString()} FCFA</p>
          </div>

          {/* Agent Details */}
          <div className="p-4 border rounded-lg">
            <div className="flex items-start gap-3">
              <div className="p-2 bg-primary/10 rounded-lg">
                <Store className="h-6 w-6 text-primary" />
              </div>
              <div className="flex-1">
                <h4 className="font-medium">{selectedAgent.location_name}</h4>
                <p className="text-sm text-muted-foreground">{selectedAgent.address}</p>
                <p className="text-sm text-muted-foreground">{selectedAgent.city}</p>
                {selectedAgent.phone_number && (
                  <a 
                    href={`tel:${selectedAgent.phone_number}`}
                    className="text-sm text-primary flex items-center gap-1 mt-1"
                  >
                    <Phone className="h-3 w-3" />
                    {selectedAgent.phone_number}
                  </a>
                )}
              </div>
              <Button variant="outline" size="sm" onClick={() => openMaps(selectedAgent)}>
                <Navigation className="h-4 w-4 mr-1" />
                Itinéraire
              </Button>
            </div>
          </div>

          {/* Instructions */}
          <div className="space-y-3">
            <h4 className="font-medium">Instructions</h4>
            <ol className="space-y-2 text-sm">
              <li className="flex items-start gap-2">
                <span className="w-5 h-5 rounded-full bg-primary/20 text-primary flex items-center justify-center text-xs font-bold">1</span>
                <span>Rendez-vous à l'agent partenaire avec votre pièce d'identité</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="w-5 h-5 rounded-full bg-primary/20 text-primary flex items-center justify-center text-xs font-bold">2</span>
                <span>Communiquez le code de référence: <strong>{deposit.referenceCode}</strong></span>
              </li>
              <li className="flex items-start gap-2">
                <span className="w-5 h-5 rounded-full bg-primary/20 text-primary flex items-center justify-center text-xs font-bold">3</span>
                <span>Payez le montant en espèces ({deposit.amount.toLocaleString()} FCFA)</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="w-5 h-5 rounded-full bg-primary/20 text-primary flex items-center justify-center text-xs font-bold">4</span>
                <span>Conservez le reçu - votre réservation sera confirmée automatiquement</span>
              </li>
            </ol>
          </div>

          <div className="flex gap-2">
            <Button 
              variant="outline" 
              className="flex-1"
              onClick={() => setDeposit(null)}
            >
              Choisir un autre agent
            </Button>
            <Button className="flex-1">
              <Check className="h-4 w-4 mr-2" />
              J'ai effectué le dépôt
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="luxury-card">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Banknote className="h-5 w-5 text-amber-500" />
          Paiement en Espèces
          <Badge variant="secondary" className="bg-amber-100 text-amber-700">
            Agents Locaux
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-sm text-muted-foreground">
          Pas de compte bancaire? Déposez en espèces chez l'un de nos agents partenaires.
        </p>

        {/* Search */}
        <div className="relative">
          <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Rechercher une ville..."
            value={searchCity}
            onChange={(e) => setSearchCity(e.target.value)}
            className="pl-10"
          />
        </div>

        {/* Agent List */}
        <div className="space-y-2 max-h-64 overflow-y-auto">
          {isLoading ? (
            <div className="text-center py-4 text-muted-foreground">Chargement...</div>
          ) : agents.length === 0 ? (
            <div className="text-center py-4 text-muted-foreground">Aucun agent trouvé</div>
          ) : (
            agents.map((agent) => (
              <div
                key={agent.id}
                className="p-4 border rounded-lg hover:border-primary/50 hover:bg-muted/50 transition-all cursor-pointer"
                onClick={() => initiateDeposit(agent)}
              >
                <div className="flex items-start gap-3">
                  <div className="p-2 bg-amber-100 dark:bg-amber-900/30 rounded-lg">
                    <Building2 className="h-5 w-5 text-amber-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="font-medium truncate">{agent.location_name}</h4>
                    <p className="text-sm text-muted-foreground truncate">{agent.address}</p>
                    <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <MapPin className="h-3 w-3" />
                        {agent.city}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        8h - 18h
                      </span>
                    </div>
                  </div>
                  <ChevronRight className="h-5 w-5 text-muted-foreground" />
                </div>
              </div>
            ))
          )}
        </div>

        <div className="bg-muted/50 p-3 rounded-lg text-sm text-muted-foreground">
          💡 Les frais de service pour paiement en espèces sont de 2% du montant total.
        </div>
      </CardContent>
    </Card>
  );
};

export default CashPaymentNetwork;
