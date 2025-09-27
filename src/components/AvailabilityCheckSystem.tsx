import React, { useState, useEffect } from 'react';
import { Calendar, CheckCircle, AlertTriangle, Clock, Bell, Settings, RefreshCw, Eye, Trash2 } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from 'sonner';
import { Progress } from '@/components/ui/progress';

interface ListingItem {
  id: string;
  title: string;
  type: 'accommodation' | 'restaurant' | 'car_rental' | 'service';
  category: string;
  status: 'available' | 'unavailable' | 'maintenance' | 'booked';
  lastChecked: string;
  nextCheck: string;
  autoCheckEnabled: boolean;
  checkFrequency: 'daily' | 'weekly' | 'manual';
  responseRate: number; // Percentage of successful checks
  location: string;
  price: number;
  currency: string;
  images: string[];
  host: {
    id: string;
    name: string;
    phone: string;
    email: string;
    responseTime: number; // Average hours to respond
  };
  issues: Array<{
    id: string;
    type: 'no_response' | 'unavailable' | 'quality_concern' | 'price_change';
    description: string;
    severity: 'low' | 'medium' | 'high';
    createdAt: string;
    resolved: boolean;
  }>;
  analytics: {
    viewsLastWeek: number;
    bookingsLastWeek: number;
    inquiriesLastWeek: number;
  };
}

interface DailyCheckSystem {
  isRunning: boolean;
  lastRunTime: string;
  nextRunTime: string;
  totalListings: number;
  checkedToday: number;
  issuesFound: number;
  successRate: number;
  averageResponseTime: number;
}

interface AvailabilityCheckSystemProps {
  hostId?: string;
  isAdminView?: boolean;
}

const AvailabilityCheckSystem: React.FC<AvailabilityCheckSystemProps> = ({
  hostId,
  isAdminView = false
}) => {
  const [listings, setListings] = useState<ListingItem[]>([]);
  const [system, setSystem] = useState<DailyCheckSystem>({
    isRunning: false,
    lastRunTime: '',
    nextRunTime: '',
    totalListings: 0,
    checkedToday: 0,
    issuesFound: 0,
    successRate: 95.2,
    averageResponseTime: 2.5
  });
  const [isLoading, setIsLoading] = useState(true);
  const [selectedListing, setSelectedListing] = useState<ListingItem | null>(null);
  const [checkInProgress, setCheckInProgress] = useState<string[]>([]);
  const [filters, setFilters] = useState({
    status: 'all',
    type: 'all',
    issues: 'all'
  });

  // Mock data - in real app, this would come from API
  useEffect(() => {
    loadMockData();
  }, []);

  const loadMockData = async () => {
    setIsLoading(true);
    
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    const mockListings: ListingItem[] = [
      {
        id: 'listing_001',
        title: 'Appartement moderne centre-ville',
        type: 'accommodation',
        category: 'Appartement',
        status: 'available',
        lastChecked: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(), // 2 hours ago
        nextCheck: new Date(Date.now() + 22 * 60 * 60 * 1000).toISOString(), // in 22 hours
        autoCheckEnabled: true,
        checkFrequency: 'daily',
        responseRate: 98.5,
        location: 'Lomé, Togo',
        price: 25000,
        currency: 'FCFA',
        images: ['img1.jpg', 'img2.jpg'],
        host: {
          id: 'host_001',
          name: 'Marie Kofi',
          phone: '+228 90 12 34 56',
          email: 'marie@example.com',
          responseTime: 1.2
        },
        issues: [],
        analytics: {
          viewsLastWeek: 245,
          bookingsLastWeek: 8,
          inquiriesLastWeek: 15
        }
      },
      {
        id: 'listing_002',
        title: 'Restaurant Chez Mama',
        type: 'restaurant',
        category: 'Restaurant local',
        status: 'unavailable',
        lastChecked: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
        nextCheck: new Date(Date.now() + 18 * 60 * 60 * 1000).toISOString(),
        autoCheckEnabled: true,
        checkFrequency: 'daily',
        responseRate: 85.2,
        location: 'Cotonou, Bénin',
        price: 3500,
        currency: 'FCFA',
        images: ['dish1.jpg', 'resto1.jpg'],
        host: {
          id: 'host_002',
          name: 'Mama Adjoa',
          phone: '+229 95 67 89 01',
          email: 'mama@example.com',
          responseTime: 4.5
        },
        issues: [
          {
            id: 'issue_001',
            type: 'no_response',
            description: 'Hôte ne répond pas depuis 24h',
            severity: 'high',
            createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
            resolved: false
          }
        ],
        analytics: {
          viewsLastWeek: 89,
          bookingsLastWeek: 3,
          inquiriesLastWeek: 7
        }
      },
      {
        id: 'listing_003',
        title: 'Toyota Corolla 2020',
        type: 'car_rental',
        category: 'Berline',
        status: 'booked',
        lastChecked: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(),
        nextCheck: new Date(Date.now() + 23 * 60 * 60 * 1000).toISOString(),
        autoCheckEnabled: true,
        checkFrequency: 'daily',
        responseRate: 92.1,
        location: 'Ouagadougou, Burkina Faso',
        price: 45000,
        currency: 'FCFA',
        images: ['car1.jpg', 'car2.jpg'],
        host: {
          id: 'host_003',
          name: 'Jean Baptiste',
          phone: '+226 70 11 22 33',
          email: 'jean@example.com',
          responseTime: 3.1
        },
        issues: [
          {
            id: 'issue_002',
            type: 'quality_concern',
            description: 'Images de véhicule floues signalées',
            severity: 'medium',
            createdAt: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(),
            resolved: false
          }
        ],
        analytics: {
          viewsLastWeek: 156,
          bookingsLastWeek: 5,
          inquiriesLastWeek: 12
        }
      }
    ];

    setListings(mockListings);
    setSystem(prev => ({
      ...prev,
      totalListings: mockListings.length,
      checkedToday: mockListings.filter(l => 
        new Date(l.lastChecked).toDateString() === new Date().toDateString()
      ).length,
      issuesFound: mockListings.reduce((acc, l) => acc + l.issues.filter(i => !i.resolved).length, 0),
      lastRunTime: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
      nextRunTime: new Date(Date.now() + 22 * 60 * 60 * 1000).toISOString()
    }));
    
    setIsLoading(false);
  };

  const runManualCheck = async (listingId: string) => {
    setCheckInProgress(prev => [...prev, listingId]);
    
    try {
      // Simulate check process
      await new Promise(resolve => setTimeout(resolve, 3000));
      
      // Update listing status
      setListings(prev => prev.map(listing => 
        listing.id === listingId 
          ? { 
              ...listing, 
              lastChecked: new Date().toISOString(),
              nextCheck: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()
            }
          : listing
      ));
      
      toast.success('Vérification terminée avec succès');
    } catch (error) {
      toast.error('Erreur lors de la vérification');
    } finally {
      setCheckInProgress(prev => prev.filter(id => id !== listingId));
    }
  };

  const runSystemCheck = async () => {
    setSystem(prev => ({ ...prev, isRunning: true }));
    
    try {
      // Simulate system-wide check
      for (let i = 0; i < listings.length; i++) {
        await new Promise(resolve => setTimeout(resolve, 1000));
        // Update progress here if needed
      }
      
      setSystem(prev => ({
        ...prev,
        isRunning: false,
        lastRunTime: new Date().toISOString(),
        nextRunTime: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
        checkedToday: listings.length
      }));
      
      toast.success('Vérification système terminée');
    } catch (error) {
      toast.error('Erreur lors de la vérification système');
      setSystem(prev => ({ ...prev, isRunning: false }));
    }
  };

  const toggleAutoCheck = (listingId: string) => {
    setListings(prev => prev.map(listing =>
      listing.id === listingId
        ? { ...listing, autoCheckEnabled: !listing.autoCheckEnabled }
        : listing
    ));
  };

  const updateCheckFrequency = (listingId: string, frequency: 'daily' | 'weekly' | 'manual') => {
    setListings(prev => prev.map(listing =>
      listing.id === listingId
        ? { ...listing, checkFrequency: frequency }
        : listing
    ));
  };

  const resolveIssue = (listingId: string, issueId: string) => {
    setListings(prev => prev.map(listing =>
      listing.id === listingId
        ? {
            ...listing,
            issues: listing.issues.map(issue =>
              issue.id === issueId ? { ...issue, resolved: true } : issue
            )
          }
        : listing
    ));
    toast.success('Problème marqué comme résolu');
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'available': return 'bg-green-500';
      case 'unavailable': return 'bg-red-500';
      case 'maintenance': return 'bg-yellow-500';
      case 'booked': return 'bg-blue-500';
      default: return 'bg-gray-500';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'available': return 'Disponible';
      case 'unavailable': return 'Indisponible';
      case 'maintenance': return 'Maintenance';
      case 'booked': return 'Réservé';
      default: return status;
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'accommodation': return '🏠';
      case 'restaurant': return '🍽️';
      case 'car_rental': return '🚗';
      case 'service': return '⚙️';
      default: return '📋';
    }
  };

  const filteredListings = listings.filter(listing => {
    if (filters.status !== 'all' && listing.status !== filters.status) return false;
    if (filters.type !== 'all' && listing.type !== filters.type) return false;
    if (filters.issues !== 'all') {
      if (filters.issues === 'with_issues' && listing.issues.filter(i => !i.resolved).length === 0) return false;
      if (filters.issues === 'no_issues' && listing.issues.filter(i => !i.resolved).length > 0) return false;
    }
    return true;
  });

  const renderSystemOverview = () => (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center">
            <CheckCircle className="h-8 w-8 text-green-600" />
            <div className="ml-4">
              <p className="text-sm font-medium text-muted-foreground">Vérifiés aujourd'hui</p>
              <p className="text-2xl font-bold">{system.checkedToday}/{system.totalListings}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-6">
          <div className="flex items-center">
            <AlertTriangle className="h-8 w-8 text-orange-600" />
            <div className="ml-4">
              <p className="text-sm font-medium text-muted-foreground">Problèmes détectés</p>
              <p className="text-2xl font-bold">{system.issuesFound}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-6">
          <div className="flex items-center">
            <Clock className="h-8 w-8 text-blue-600" />
            <div className="ml-4">
              <p className="text-sm font-medium text-muted-foreground">Taux de succès</p>
              <p className="text-2xl font-bold">{system.successRate}%</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-6">
          <div className="flex items-center">
            <Bell className="h-8 w-8 text-purple-600" />
            <div className="ml-4">
              <p className="text-sm font-medium text-muted-foreground">Temps de réponse moyen</p>
              <p className="text-2xl font-bold">{system.averageResponseTime}h</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );

  const renderListingCard = (listing: ListingItem) => {
    const hasUnresolvedIssues = listing.issues.filter(i => !i.resolved).length > 0;
    const isChecking = checkInProgress.includes(listing.id);
    
    return (
      <Card key={listing.id} className={`${hasUnresolvedIssues ? 'border-orange-200 bg-orange-50/30' : ''}`}>
        <CardContent className="p-6">
          <div className="flex items-start justify-between mb-4">
            <div className="flex items-start gap-3">
              <span className="text-2xl">{getTypeIcon(listing.type)}</span>
              <div>
                <h3 className="font-semibold">{listing.title}</h3>
                <p className="text-sm text-muted-foreground">{listing.location}</p>
                <div className="flex items-center gap-2 mt-1">
                  <Badge className={getStatusColor(listing.status)}>
                    {getStatusLabel(listing.status)}
                  </Badge>
                  {hasUnresolvedIssues && (
                    <Badge variant="destructive">
                      {listing.issues.filter(i => !i.resolved).length} problème(s)
                    </Badge>
                  )}
                </div>
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              <Button
                size="sm"
                variant="outline"
                onClick={() => runManualCheck(listing.id)}
                disabled={isChecking}
              >
                {isChecking ? (
                  <RefreshCw className="h-4 w-4 animate-spin" />
                ) : (
                  <RefreshCw className="h-4 w-4" />
                )}
              </Button>
              <Button size="sm" variant="outline" onClick={() => setSelectedListing(listing)}>
                <Eye className="h-4 w-4" />
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            <div>
              <p className="text-muted-foreground">Dernière vérification</p>
              <p className="font-medium">
                {new Date(listing.lastChecked).toLocaleString('fr-FR', {
                  day: '2-digit',
                  month: '2-digit',
                  hour: '2-digit',
                  minute: '2-digit'
                })}
              </p>
            </div>
            
            <div>
              <p className="text-muted-foreground">Taux de réponse</p>
              <p className="font-medium">{listing.responseRate}%</p>
            </div>
            
            <div>
              <p className="text-muted-foreground">Vues (7j)</p>
              <p className="font-medium">{listing.analytics.viewsLastWeek}</p>
            </div>
            
            <div>
              <p className="text-muted-foreground">Réservations (7j)</p>
              <p className="font-medium">{listing.analytics.bookingsLastWeek}</p>
            </div>
          </div>

          <div className="flex items-center justify-between mt-4 pt-4 border-t">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <Switch
                  checked={listing.autoCheckEnabled}
                  onCheckedChange={() => toggleAutoCheck(listing.id)}
                />
                <Label className="text-sm">Vérification auto</Label>
              </div>
              
              <Select
                value={listing.checkFrequency}
                onValueChange={(value: any) => updateCheckFrequency(listing.id, value)}
              >
                <SelectTrigger className="w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="daily">Quotidienne</SelectItem>
                  <SelectItem value="weekly">Hebdomadaire</SelectItem>
                  <SelectItem value="manual">Manuelle</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="text-sm text-muted-foreground">
              Prochaine vérification: {new Date(listing.nextCheck).toLocaleString('fr-FR', {
                day: '2-digit',
                month: '2-digit',
                hour: '2-digit',
                minute: '2-digit'
              })}
            </div>
          </div>

          {hasUnresolvedIssues && (
            <div className="mt-4 p-3 bg-orange-50 border border-orange-200 rounded-lg">
              <h4 className="font-medium text-orange-800 mb-2">Problèmes non résolus:</h4>
              <div className="space-y-2">
                {listing.issues.filter(i => !i.resolved).map(issue => (
                  <div key={issue.id} className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-orange-700">{issue.description}</p>
                      <p className="text-xs text-orange-600">
                        Sévérité: {issue.severity} • {new Date(issue.createdAt).toLocaleDateString('fr-FR')}
                      </p>
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => resolveIssue(listing.id, issue.id)}
                    >
                      Résoudre
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    );
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <RefreshCw className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Vérification de Disponibilité</h2>
          <p className="text-muted-foreground">
            Contrôle automatique quotidien des annonces actives
          </p>
        </div>
        
        <div className="flex items-center gap-2">
          <Button variant="outline" disabled={system.isRunning}>
            <Settings className="h-4 w-4 mr-2" />
            Paramètres
          </Button>
          <Button onClick={runSystemCheck} disabled={system.isRunning}>
            {system.isRunning ? (
              <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
            ) : (
              <RefreshCw className="h-4 w-4 mr-2" />
            )}
            Vérifier tout
          </Button>
        </div>
      </div>

      {renderSystemOverview()}

      <Tabs defaultValue="listings" className="w-full">
        <TabsList>
          <TabsTrigger value="listings">Annonces ({filteredListings.length})</TabsTrigger>
          <TabsTrigger value="issues">Problèmes ({system.issuesFound})</TabsTrigger>
          <TabsTrigger value="analytics">Statistiques</TabsTrigger>
        </TabsList>

        <TabsContent value="listings" className="space-y-6">
          <Card>
            <CardContent className="p-6">
              <div className="flex gap-4">
                <Select value={filters.status} onValueChange={(value) => setFilters(prev => ({ ...prev, status: value }))}>
                  <SelectTrigger className="w-40">
                    <SelectValue placeholder="Statut" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tous les statuts</SelectItem>
                    <SelectItem value="available">Disponible</SelectItem>
                    <SelectItem value="unavailable">Indisponible</SelectItem>
                    <SelectItem value="booked">Réservé</SelectItem>
                    <SelectItem value="maintenance">Maintenance</SelectItem>
                  </SelectContent>
                </Select>

                <Select value={filters.type} onValueChange={(value) => setFilters(prev => ({ ...prev, type: value }))}>
                  <SelectTrigger className="w-40">
                    <SelectValue placeholder="Type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tous les types</SelectItem>
                    <SelectItem value="accommodation">Logements</SelectItem>
                    <SelectItem value="restaurant">Restaurants</SelectItem>
                    <SelectItem value="car_rental">Location auto</SelectItem>
                    <SelectItem value="service">Services</SelectItem>
                  </SelectContent>
                </Select>

                <Select value={filters.issues} onValueChange={(value) => setFilters(prev => ({ ...prev, issues: value }))}>
                  <SelectTrigger className="w-40">
                    <SelectValue placeholder="Problèmes" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tous</SelectItem>
                    <SelectItem value="with_issues">Avec problèmes</SelectItem>
                    <SelectItem value="no_issues">Sans problèmes</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          <div className="space-y-4">
            {filteredListings.map(renderListingCard)}
          </div>
        </TabsContent>

        <TabsContent value="issues">
          <Card>
            <CardContent className="p-6">
              <p>Vue détaillée des problèmes détectés lors des vérifications.</p>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="analytics">
          <Card>
            <CardContent className="p-6">
              <p>Statistiques et tendances des vérifications.</p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default AvailabilityCheckSystem;