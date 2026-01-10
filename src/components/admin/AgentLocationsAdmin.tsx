import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Plus,
  Pencil,
  Trash2,
  MapPin,
  Phone,
  Mail,
  Building2,
  Search,
  RefreshCw,
  AlertCircle,
  CheckCircle,
  XCircle,
  Save
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useAgentLocationsForAdmin, AgentLocation } from '@/hooks/useAgentLocations';
import { supabase } from '@/integrations/supabase/client';
import { useQueryClient } from '@tanstack/react-query';

interface AgentFormData {
  location_name: string;
  address: string;
  city: string;
  phone_number: string;
  email: string;
  latitude: string;
  longitude: string;
  is_active: boolean;
}

const initialFormData: AgentFormData = {
  location_name: '',
  address: '',
  city: '',
  phone_number: '',
  email: '',
  latitude: '',
  longitude: '',
  is_active: true
};

export const AgentLocationsAdmin: React.FC = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [searchQuery, setSearchQuery] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [editingAgent, setEditingAgent] = useState<AgentLocation | null>(null);
  const [deletingAgent, setDeletingAgent] = useState<AgentLocation | null>(null);
  const [formData, setFormData] = useState<AgentFormData>(initialFormData);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { data: agents = [], isLoading, error, refetch } = useAgentLocationsForAdmin();

  // Filter agents by search
  const filteredAgents = agents.filter(agent =>
    agent.location_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    agent.city?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    agent.address?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleOpenDialog = (agent?: AgentLocation) => {
    if (agent) {
      setEditingAgent(agent);
      setFormData({
        location_name: agent.location_name || '',
        address: agent.address || '',
        city: agent.city || '',
        phone_number: agent.phone_number || '',
        email: agent.email || '',
        latitude: agent.latitude?.toString() || '',
        longitude: agent.longitude?.toString() || '',
        is_active: agent.is_active ?? true
      });
    } else {
      setEditingAgent(null);
      setFormData(initialFormData);
    }
    setIsDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setIsDialogOpen(false);
    setEditingAgent(null);
    setFormData(initialFormData);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        throw new Error('Vous devez être connecté');
      }

      const agentData = {
        location_name: formData.location_name,
        address: formData.address,
        city: formData.city,
        phone_number: formData.phone_number,
        email: formData.email || null,
        latitude: formData.latitude ? parseFloat(formData.latitude) : null,
        longitude: formData.longitude ? parseFloat(formData.longitude) : null,
        is_active: formData.is_active,
        agent_id: editingAgent?.agent_id || user.id
      };

      if (editingAgent) {
        // Update existing agent
        const { error } = await supabase
          .from('agent_locations')
          .update(agentData)
          .eq('id', editingAgent.id);

        if (error) throw error;

        toast({
          title: 'Agent mis à jour',
          description: `${formData.location_name} a été mis à jour avec succès`
        });
      } else {
        // Create new agent
        const { error } = await supabase
          .from('agent_locations')
          .insert(agentData);

        if (error) throw error;

        toast({
          title: 'Agent créé',
          description: `${formData.location_name} a été ajouté avec succès`
        });
      }

      // Refresh data
      queryClient.invalidateQueries({ queryKey: ['agent-locations-admin'] });
      queryClient.invalidateQueries({ queryKey: ['agent-locations-public'] });
      handleCloseDialog();
    } catch (err: any) {
      console.error('Error saving agent:', err);
      toast({
        title: 'Erreur',
        description: err.message || 'Impossible de sauvegarder l\'agent',
        variant: 'destructive'
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleToggleActive = async (agent: AgentLocation) => {
    try {
      const { error } = await supabase
        .from('agent_locations')
        .update({ is_active: !agent.is_active })
        .eq('id', agent.id);

      if (error) throw error;

      toast({
        title: agent.is_active ? 'Agent désactivé' : 'Agent activé',
        description: `${agent.location_name} a été ${agent.is_active ? 'désactivé' : 'activé'}`
      });

      queryClient.invalidateQueries({ queryKey: ['agent-locations-admin'] });
      queryClient.invalidateQueries({ queryKey: ['agent-locations-public'] });
    } catch (err: any) {
      toast({
        title: 'Erreur',
        description: err.message || 'Impossible de modifier le statut',
        variant: 'destructive'
      });
    }
  };

  const handleDelete = async () => {
    if (!deletingAgent) return;

    try {
      const { error } = await supabase
        .from('agent_locations')
        .delete()
        .eq('id', deletingAgent.id);

      if (error) throw error;

      toast({
        title: 'Agent supprimé',
        description: `${deletingAgent.location_name} a été supprimé`
      });

      queryClient.invalidateQueries({ queryKey: ['agent-locations-admin'] });
      queryClient.invalidateQueries({ queryKey: ['agent-locations-public'] });
      setIsDeleteDialogOpen(false);
      setDeletingAgent(null);
    } catch (err: any) {
      toast({
        title: 'Erreur',
        description: err.message || 'Impossible de supprimer l\'agent',
        variant: 'destructive'
      });
    }
  };

  const openDeleteDialog = (agent: AgentLocation) => {
    setDeletingAgent(agent);
    setIsDeleteDialogOpen(true);
  };

  return (
    <div className="space-y-6">
      <Card className="luxury-card">
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <CardTitle className="flex items-center gap-2">
              <Building2 className="h-5 w-5 text-amber-500" />
              Gestion des Agents Partenaires
              <Badge variant="secondary">
                {agents.length} agents
              </Badge>
            </CardTitle>
            <Button onClick={() => handleOpenDialog()}>
              <Plus className="h-4 w-4 mr-2" />
              Ajouter un Agent
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Search Bar */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Rechercher par nom, ville ou adresse..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>

          {/* Agents Table */}
          {isLoading ? (
            <div className="space-y-2">
              {Array.from({ length: 5 }).map((_, i) => (
                <Skeleton key={i} className="h-16 w-full" />
              ))}
            </div>
          ) : error ? (
            <div className="text-center py-8">
              <AlertCircle className="h-10 w-10 mx-auto text-destructive mb-3" />
              <p className="text-muted-foreground mb-3">
                Impossible de charger les agents
              </p>
              <Button variant="outline" size="sm" onClick={() => refetch()}>
                <RefreshCw className="h-4 w-4 mr-2" />
                Réessayer
              </Button>
            </div>
          ) : filteredAgents.length === 0 ? (
            <div className="text-center py-12">
              <Building2 className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <p className="text-lg font-medium mb-2">Aucun agent trouvé</p>
              <p className="text-sm text-muted-foreground mb-4">
                {searchQuery
                  ? 'Aucun résultat pour votre recherche'
                  : 'Commencez par ajouter votre premier agent partenaire'}
              </p>
              {!searchQuery && (
                <Button onClick={() => handleOpenDialog()}>
                  <Plus className="h-4 w-4 mr-2" />
                  Ajouter un Agent
                </Button>
              )}
            </div>
          ) : (
            <div className="rounded-md border overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Agent</TableHead>
                    <TableHead className="hidden md:table-cell">Ville</TableHead>
                    <TableHead className="hidden lg:table-cell">Contact</TableHead>
                    <TableHead className="hidden sm:table-cell">Coordonnées</TableHead>
                    <TableHead>Statut</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredAgents.map((agent) => (
                    <TableRow key={agent.id}>
                      <TableCell>
                        <div>
                          <p className="font-medium">{agent.location_name}</p>
                          <p className="text-sm text-muted-foreground truncate max-w-[200px]">
                            {agent.address}
                          </p>
                        </div>
                      </TableCell>
                      <TableCell className="hidden md:table-cell">
                        <Badge variant="outline">
                          <MapPin className="h-3 w-3 mr-1" />
                          {agent.city}
                        </Badge>
                      </TableCell>
                      <TableCell className="hidden lg:table-cell">
                        <div className="space-y-1 text-sm">
                          {agent.phone_number && (
                            <div className="flex items-center gap-1 text-muted-foreground">
                              <Phone className="h-3 w-3" />
                              {agent.phone_number}
                            </div>
                          )}
                          {agent.email && (
                            <div className="flex items-center gap-1 text-muted-foreground">
                              <Mail className="h-3 w-3" />
                              {agent.email}
                            </div>
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="hidden sm:table-cell">
                        {agent.latitude && agent.longitude ? (
                          <Badge variant="secondary" className="text-xs">
                            {Number(agent.latitude).toFixed(4)}, {Number(agent.longitude).toFixed(4)}
                          </Badge>
                        ) : (
                          <span className="text-xs text-muted-foreground">Non défini</span>
                        )}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Switch
                            checked={agent.is_active ?? false}
                            onCheckedChange={() => handleToggleActive(agent)}
                          />
                          {agent.is_active ? (
                            <CheckCircle className="h-4 w-4 text-green-500" />
                          ) : (
                            <XCircle className="h-4 w-4 text-muted-foreground" />
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleOpenDialog(agent)}
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="text-destructive hover:text-destructive"
                            onClick={() => openDeleteDialog(agent)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Add/Edit Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>
              {editingAgent ? 'Modifier l\'Agent' : 'Nouvel Agent Partenaire'}
            </DialogTitle>
            <DialogDescription>
              {editingAgent
                ? 'Modifiez les informations de cet agent partenaire'
                : 'Ajoutez un nouveau point de paiement en espèces'}
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid gap-4">
              <div className="space-y-2">
                <Label htmlFor="location_name">Nom du point de vente *</Label>
                <Input
                  id="location_name"
                  name="location_name"
                  value={formData.location_name}
                  onChange={handleInputChange}
                  placeholder="Ex: Boutique Awa Mobile"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="city">Ville *</Label>
                  <Input
                    id="city"
                    name="city"
                    value={formData.city}
                    onChange={handleInputChange}
                    placeholder="Ex: Lomé"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone_number">Téléphone *</Label>
                  <Input
                    id="phone_number"
                    name="phone_number"
                    value={formData.phone_number}
                    onChange={handleInputChange}
                    placeholder="+228 XX XX XX XX"
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="address">Adresse complète *</Label>
                <Input
                  id="address"
                  name="address"
                  value={formData.address}
                  onChange={handleInputChange}
                  placeholder="Ex: Quartier Bè, Rue du Marché"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">Email (optionnel)</Label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  placeholder="contact@agent.com"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="latitude">Latitude</Label>
                  <Input
                    id="latitude"
                    name="latitude"
                    type="number"
                    step="any"
                    value={formData.latitude}
                    onChange={handleInputChange}
                    placeholder="6.1725"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="longitude">Longitude</Label>
                  <Input
                    id="longitude"
                    name="longitude"
                    type="number"
                    step="any"
                    value={formData.longitude}
                    onChange={handleInputChange}
                    placeholder="1.2255"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
                <div>
                  <Label htmlFor="is_active" className="font-medium">Agent actif</Label>
                  <p className="text-sm text-muted-foreground">
                    L'agent sera visible pour les utilisateurs
                  </p>
                </div>
                <Switch
                  id="is_active"
                  checked={formData.is_active}
                  onCheckedChange={(checked) => setFormData(prev => ({ ...prev, is_active: checked }))}
                />
              </div>
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={handleCloseDialog}>
                Annuler
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? (
                  <>
                    <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                    Enregistrement...
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4 mr-2" />
                    {editingAgent ? 'Mettre à jour' : 'Créer'}
                  </>
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Supprimer l'agent</DialogTitle>
            <DialogDescription>
              Êtes-vous sûr de vouloir supprimer <strong>{deletingAgent?.location_name}</strong> ?
              Cette action est irréversible.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDeleteDialogOpen(false)}>
              Annuler
            </Button>
            <Button variant="destructive" onClick={handleDelete}>
              <Trash2 className="h-4 w-4 mr-2" />
              Supprimer
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AgentLocationsAdmin;
