import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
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
  ChevronRight,
  RefreshCw,
  AlertCircle,
  Map,
  List
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { usePublicAgentLocations, useAgentContactInfo, AgentLocation as AgentLocationHook } from '@/hooks/useAgentLocations';
import { supabase } from '@/integrations/supabase/client';
import { AgentLocationsMap } from './AgentLocationsMap';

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

interface AgentLocation {
  id: string;
  location_name: string;
  address: string;
  city: string;
  phone_number?: string;
  email?: string | null;
  is_active: boolean | null;
  latitude?: number | null;
  longitude?: number | null;
  agent_id: string;
}

export const CashPaymentNetwork: React.FC<{ bookingId?: string; amount?: number }> = ({ 
  bookingId, 
  amount = 0 
}) => {
  const { toast } = useToast();
  const [selectedAgent, setSelectedAgent] = useState<AgentLocation | null>(null);
  const [deposit, setDeposit] = useState<CashDeposit | null>(null);
  const [searchCity, setSearchCity] = useState('');
  const [selectedAgentId, setSelectedAgentId] = useState<string | null>(null);

  // Fetch agent locations from database
  const { 
    data: agents = [], 
    isLoading, 
    error, 
    refetch 
  } = usePublicAgentLocations();

  // Fetch contact info for selected agent (requires authentication)
  const { data: agentContactInfo } = useAgentContactInfo(selectedAgentId);

  // Filter agents by city
  const filteredAgents = agents.filter(agent => 
    !searchCity || agent.city?.toLowerCase().includes(searchCity.toLowerCase()) ||
    agent.location_name?.toLowerCase().includes(searchCity.toLowerCase())
  );

  // Get unique cities for suggestions
  const uniqueCities = [...new Set(agents.map(a => a.city).filter(Boolean))];

  const generateReferenceCode = () => {
    return 'WZN-' + Math.random().toString(36).substring(2, 8).toUpperCase();
  };

  const initiateDeposit = async (agent: AgentLocation) => {
    const referenceCode = generateReferenceCode();
    const expiresAt = new Date();
    expiresAt.setHours(expiresAt.getHours() + 24);

    // Get the authenticated user
    const { data: { user } } = await supabase.auth.getUser();

    // Create payment transaction record
    if (user && bookingId) {
      try {
        await supabase.from('payment_transactions').insert({
          booking_id: bookingId,
          user_id: user.id,
          amount: amount,
          currency: 'XOF',
          payment_method: 'cash_deposit',
          payment_provider: 'wezon_agent',
          payment_status: 'pending',
          transaction_id: referenceCode,
          metadata: {
            agent_id: agent.id,
            agent_location: agent.location_name,
            agent_city: agent.city
          }
        });
      } catch (err) {
        console.error('Failed to create payment transaction:', err);
      }
    }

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
    setSelectedAgentId(agent.id);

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

  const callAgent = (phoneNumber: string) => {
    window.open(`tel:${phoneNumber}`, '_self');
  };

  // Display phone from contact info if available, otherwise from agent data
  const getPhoneNumber = () => {
    if (agentContactInfo?.phone_number) return agentContactInfo.phone_number;
    if (selectedAgent?.phone_number) return selectedAgent.phone_number;
    return null;
  };

  if (deposit && selectedAgent) {
    const phoneNumber = getPhoneNumber();
    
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
                {phoneNumber && (
                  <button 
                    onClick={() => callAgent(phoneNumber)}
                    className="text-sm text-primary flex items-center gap-1 mt-1 hover:underline"
                  >
                    <Phone className="h-3 w-3" />
                    {phoneNumber}
                  </button>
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
              onClick={() => {
                setDeposit(null);
                setSelectedAgent(null);
                setSelectedAgentId(null);
              }}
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

  const handleSelectAgentFromMap = (agent: AgentLocationHook) => {
    initiateDeposit(agent as AgentLocation);
  };

  return (
    <Card className="luxury-card">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Banknote className="h-5 w-5 text-amber-500" />
          Paiement en Espèces
          <Badge variant="secondary" className="bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300">
            {agents.length} Agents
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-sm text-muted-foreground">
          Pas de compte bancaire? Déposez en espèces chez l'un de nos agents partenaires.
        </p>

        <Tabs defaultValue="list" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="list" className="flex items-center gap-2">
              <List className="h-4 w-4" />
              Liste
            </TabsTrigger>
            <TabsTrigger value="map" className="flex items-center gap-2">
              <Map className="h-4 w-4" />
              Carte
            </TabsTrigger>
          </TabsList>

          <TabsContent value="list" className="mt-4 space-y-4">
            {/* Search */}
            <div className="relative">
              <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Rechercher une ville..."
                value={searchCity}
                onChange={(e) => setSearchCity(e.target.value)}
                className="pl-10"
                list="city-suggestions"
              />
              <datalist id="city-suggestions">
                {uniqueCities.map(city => (
                  <option key={city} value={city} />
                ))}
              </datalist>
            </div>

            {/* Agent List */}
            <div className="space-y-2 max-h-80 overflow-y-auto">
              {isLoading ? (
                // Loading skeletons
                Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="p-4 border rounded-lg">
                    <div className="flex items-start gap-3">
                      <Skeleton className="h-10 w-10 rounded-lg" />
                      <div className="flex-1 space-y-2">
                        <Skeleton className="h-4 w-3/4" />
                        <Skeleton className="h-3 w-1/2" />
                        <Skeleton className="h-3 w-1/4" />
                      </div>
                    </div>
                  </div>
                ))
              ) : error ? (
                // Error state
                <div className="text-center py-8">
                  <AlertCircle className="h-10 w-10 mx-auto text-destructive mb-3" />
                  <p className="text-muted-foreground mb-3">
                    Impossible de charger les agents partenaires
                  </p>
                  <Button variant="outline" size="sm" onClick={() => refetch()}>
                    <RefreshCw className="h-4 w-4 mr-2" />
                    Réessayer
                  </Button>
                </div>
              ) : filteredAgents.length === 0 ? (
                // Empty state
                <div className="text-center py-8">
                  <Building2 className="h-10 w-10 mx-auto text-muted-foreground mb-3" />
                  <p className="text-muted-foreground">
                    {searchCity 
                      ? `Aucun agent trouvé à "${searchCity}"`
                      : "Aucun agent disponible pour le moment"
                    }
                  </p>
                  {searchCity && (
                    <Button 
                      variant="link" 
                      size="sm" 
                      onClick={() => setSearchCity('')}
                      className="mt-2"
                    >
                      Voir tous les agents
                    </Button>
                  )}
                </div>
              ) : (
                // Agent list
                filteredAgents.map((agent) => (
                  <div
                    key={agent.id}
                    className="p-4 border rounded-lg hover:border-primary/50 hover:bg-muted/50 transition-all cursor-pointer group"
                    onClick={() => initiateDeposit(agent)}
                  >
                    <div className="flex items-start gap-3">
                      <div className="p-2 bg-amber-100 dark:bg-amber-900/30 rounded-lg group-hover:bg-amber-200 dark:group-hover:bg-amber-800/40 transition-colors">
                        <Building2 className="h-5 w-5 text-amber-600 dark:text-amber-400" />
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
                          {agent.phone_number && (
                            <span className="flex items-center gap-1">
                              <Phone className="h-3 w-3" />
                              Appeler
                            </span>
                          )}
                        </div>
                      </div>
                      <ChevronRight className="h-5 w-5 text-muted-foreground group-hover:text-primary transition-colors" />
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Stats */}
            {!isLoading && !error && agents.length > 0 && (
              <div className="grid grid-cols-2 gap-2 pt-2">
                <div className="bg-muted/50 p-3 rounded-lg text-center">
                  <p className="text-2xl font-bold text-amber-600">{agents.length}</p>
                  <p className="text-xs text-muted-foreground">Agents actifs</p>
                </div>
                <div className="bg-muted/50 p-3 rounded-lg text-center">
                  <p className="text-2xl font-bold text-amber-600">{uniqueCities.length}</p>
                  <p className="text-xs text-muted-foreground">Villes couvertes</p>
                </div>
              </div>
            )}
          </TabsContent>

          <TabsContent value="map" className="mt-4">
            <AgentLocationsMap 
              onSelectAgent={handleSelectAgentFromMap}
              className="h-80"
            />
          </TabsContent>
        </Tabs>

        <div className="bg-muted/50 p-3 rounded-lg text-sm text-muted-foreground">
          💡 Les frais de service pour paiement en espèces sont de 2% du montant total.
        </div>
      </CardContent>
    </Card>
  );
};

export default CashPaymentNetwork;
