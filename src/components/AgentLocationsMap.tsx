import React, { useEffect, useRef, useState } from 'react';
import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Map, MapPin, Phone, Navigation, X, Building2 } from 'lucide-react';
import { usePublicAgentLocations, useAgentContactInfo, PublicAgentLocation } from '@/hooks/useAgentLocations';
import { supabase } from '@/integrations/supabase/client';

interface AgentLocationsMapProps {
  onSelectAgent?: (agent: PublicAgentLocation) => void;
  selectedAgentId?: string;
  className?: string;
}

export const AgentLocationsMap: React.FC<AgentLocationsMapProps> = ({
  onSelectAgent,
  selectedAgentId,
  className = ''
}) => {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<mapboxgl.Map | null>(null);
  const markersRef = useRef<mapboxgl.Marker[]>([]);
  const [mapboxToken, setMapboxToken] = useState<string | null>(null);
  const [selectedAgent, setSelectedAgent] = useState<PublicAgentLocation | null>(null);
  const [isMapLoaded, setIsMapLoaded] = useState(false);

  const { data: agents = [], isLoading } = usePublicAgentLocations();
  
  // Fetch contact info securely when an agent is selected
  const { data: contactInfo } = useAgentContactInfo(selectedAgent?.id || null);

  // Fetch Mapbox token from edge function
  useEffect(() => {
    const fetchToken = async () => {
      try {
        const { data, error } = await supabase.functions.invoke('get-mapbox-token');
        if (error) throw error;
        setMapboxToken(data?.token);
      } catch (err) {
        console.error('Failed to fetch Mapbox token:', err);
        // Fallback for development - you should set this in secrets
        setMapboxToken(import.meta.env.VITE_MAPBOX_PUBLIC_TOKEN || '');
      }
    };
    fetchToken();
  }, []);

  // Initialize map
  useEffect(() => {
    if (!mapContainer.current || !mapboxToken || map.current) return;

    mapboxgl.accessToken = mapboxToken;

    map.current = new mapboxgl.Map({
      container: mapContainer.current,
      style: 'mapbox://styles/mapbox/light-v11',
      center: [1.2255, 6.1725], // Togo center (Lomé)
      zoom: 6,
      pitch: 0,
    });

    map.current.addControl(
      new mapboxgl.NavigationControl({
        visualizePitch: true,
      }),
      'top-right'
    );

    map.current.on('load', () => {
      setIsMapLoaded(true);
    });

    return () => {
      map.current?.remove();
      map.current = null;
    };
  }, [mapboxToken]);

  // Add markers for agents
  useEffect(() => {
    if (!map.current || !isMapLoaded || agents.length === 0) return;

    // Clear existing markers
    markersRef.current.forEach(marker => marker.remove());
    markersRef.current = [];

    const bounds = new mapboxgl.LngLatBounds();
    let hasValidCoords = false;

    agents.forEach((agent) => {
      if (agent.latitude && agent.longitude) {
        hasValidCoords = true;
        const lng = Number(agent.longitude);
        const lat = Number(agent.latitude);

        // Create custom marker element using DOM API for security
        const el = document.createElement('div');
        el.className = 'agent-marker';
        
        const markerDiv = document.createElement('div');
        markerDiv.className = 'w-10 h-10 bg-amber-500 rounded-full flex items-center justify-center shadow-lg cursor-pointer hover:bg-amber-600 transition-colors border-2 border-white';
        
        // Create SVG element safely
        const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        svg.setAttribute('width', '20');
        svg.setAttribute('height', '20');
        svg.setAttribute('viewBox', '0 0 24 24');
        svg.setAttribute('fill', 'none');
        svg.setAttribute('stroke', 'white');
        svg.setAttribute('stroke-width', '2');
        svg.setAttribute('stroke-linecap', 'round');
        svg.setAttribute('stroke-linejoin', 'round');
        
        const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        path.setAttribute('d', 'M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z');
        svg.appendChild(path);
        
        const polyline = document.createElementNS('http://www.w3.org/2000/svg', 'polyline');
        polyline.setAttribute('points', '9 22 9 12 15 12 15 22');
        svg.appendChild(polyline);
        
        markerDiv.appendChild(svg);
        el.appendChild(markerDiv);

        el.addEventListener('click', () => {
          setSelectedAgent(agent);
          onSelectAgent?.(agent);
          
          // Fly to location
          map.current?.flyTo({
            center: [lng, lat],
            zoom: 14,
            duration: 1000
          });
        });

        const marker = new mapboxgl.Marker(el)
          .setLngLat([lng, lat])
          .addTo(map.current!);

        markersRef.current.push(marker);
        bounds.extend([lng, lat]);
      }
    });

    // Fit map to show all markers
    if (hasValidCoords && markersRef.current.length > 0) {
      map.current.fitBounds(bounds, {
        padding: 50,
        maxZoom: 12
      });
    }
  }, [agents, isMapLoaded, onSelectAgent]);

  // Highlight selected agent
  useEffect(() => {
    if (selectedAgentId) {
      const agent = agents.find(a => a.id === selectedAgentId);
      if (agent) {
        setSelectedAgent(agent);
        if (agent.latitude && agent.longitude && map.current) {
          map.current.flyTo({
            center: [Number(agent.longitude), Number(agent.latitude)],
            zoom: 14,
            duration: 1000
          });
        }
      }
    }
  }, [selectedAgentId, agents]);

  const openDirections = (agent: PublicAgentLocation) => {
    if (agent.latitude && agent.longitude) {
      window.open(`https://maps.google.com/?q=${agent.latitude},${agent.longitude}`, '_blank');
    } else if (agent.address && agent.city) {
      window.open(`https://maps.google.com/?q=${encodeURIComponent(agent.address + ', ' + agent.city)}`, '_blank');
    }
  };

  const callAgent = (phone: string) => {
    window.open(`tel:${phone}`, '_self');
  };

  if (!mapboxToken) {
    return (
      <Card className={`luxury-card ${className}`}>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Map className="h-5 w-5" />
            Carte des Agents
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-80 flex items-center justify-center bg-muted rounded-lg">
            <div className="text-center">
              <Skeleton className="h-8 w-8 mx-auto mb-2 rounded" />
              <p className="text-sm text-muted-foreground">Chargement de la carte...</p>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className={`luxury-card overflow-hidden ${className}`}>
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Map className="h-5 w-5 text-amber-500" />
            Carte des Agents
          </div>
          <Badge variant="secondary" className="bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300">
            {agents.length} agents
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0 relative">
        {/* Map Container */}
        <div ref={mapContainer} className="h-80 w-full" />

        {/* Loading Overlay */}
        {(isLoading || !isMapLoaded) && (
          <div className="absolute inset-0 bg-background/80 flex items-center justify-center">
            <div className="text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-2" />
              <p className="text-sm text-muted-foreground">Chargement...</p>
            </div>
          </div>
        )}

        {/* Selected Agent Card */}
        {selectedAgent && (
          <div className="absolute bottom-4 left-4 right-4 z-10">
            <Card className="luxury-card shadow-xl">
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  <div className="p-2 bg-amber-100 dark:bg-amber-900/30 rounded-lg shrink-0">
                    <Building2 className="h-5 w-5 text-amber-600 dark:text-amber-400" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h4 className="font-medium truncate">{selectedAgent.location_name}</h4>
                        <p className="text-sm text-muted-foreground truncate">{selectedAgent.address}</p>
                        <p className="text-xs text-muted-foreground">{selectedAgent.city}</p>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="shrink-0 h-6 w-6"
                        onClick={() => setSelectedAgent(null)}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                    <div className="flex gap-2 mt-3">
                      {contactInfo?.phone_number && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => callAgent(contactInfo.phone_number)}
                        >
                          <Phone className="h-3 w-3 mr-1" />
                          Appeler
                        </Button>
                      )}
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => openDirections(selectedAgent)}
                      >
                        <Navigation className="h-3 w-3 mr-1" />
                        Itinéraire
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default AgentLocationsMap;
