import React from 'react';
import { CompactLayout } from '@/components/CompactLayout';
import { AgentLocationsAdmin } from '@/components/admin/AgentLocationsAdmin';
import { AgentLocationsMap } from '@/components/AgentLocationsMap';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Map, Table2 } from 'lucide-react';

const AdminAgents: React.FC = () => {
  return (
    <CompactLayout>
      <div className="container mx-auto px-4 py-6 space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Administration des Agents</h1>
          <p className="text-muted-foreground">
            Gérez les points de paiement en espèces pour le réseau Wezon
          </p>
        </div>

        <Tabs defaultValue="table" className="w-full">
          <TabsList className="grid w-full max-w-md grid-cols-2">
            <TabsTrigger value="table" className="flex items-center gap-2">
              <Table2 className="h-4 w-4" />
              Liste
            </TabsTrigger>
            <TabsTrigger value="map" className="flex items-center gap-2">
              <Map className="h-4 w-4" />
              Carte
            </TabsTrigger>
          </TabsList>

          <TabsContent value="table" className="mt-6">
            <AgentLocationsAdmin />
          </TabsContent>

          <TabsContent value="map" className="mt-6">
            <AgentLocationsMap className="h-[500px]" />
          </TabsContent>
        </Tabs>
      </div>
    </CompactLayout>
  );
};

export default AdminAgents;
