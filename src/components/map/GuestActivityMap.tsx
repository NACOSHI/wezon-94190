import React, { useEffect, useRef, useState, useCallback } from 'react';
import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Map, MapPin, Download, Users, Globe, Building, Car,
  UtensilsCrossed, Plane, Sparkles, Eye
} from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import {
  useGuestActivityData,
  useGuestActivitySummary,
  useGuestOriginSummary,
  GuestActivitySummary
} from '@/hooks/useGuestActivityMap';
import { usePublicAgentLocations } from '@/hooks/useAgentLocations';
import { GuestMapPDFExport } from './GuestMapPDFExport';

const SERVICE_ICONS: Record<string, string> = {
  accommodation: '🏠',
  car_rental: '🚗',
  restaurant: '🍽️',
  experience: '🎯',
  airport_transfer: '✈️',
  cleaning: '🧽',
  donation: '💝',
};

const SERVICE_COLORS: Record<string, string> = {
  accommodation: '#f59e0b',
  car_rental: '#3b82f6',
  restaurant: '#ef4444',
  experience: '#8b5cf6',
  airport_transfer: '#06b6d4',
  cleaning: '#10b981',
  donation: '#ec4899',
};

interface GuestActivityMapProps {
  className?: string;
}

export const GuestActivityMap: React.FC<GuestActivityMapProps> = ({ className = '' }) => {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<mapboxgl.Map | null>(null);
  const markersRef = useRef<mapboxgl.Marker[]>([]);
  const [mapboxToken, setMapboxToken] = useState<string | null>(null);
  const [isMapLoaded, setIsMapLoaded] = useState(false);
  const [activeLayer, setActiveLayer] = useState<'destinations' | 'origins' | 'agents'>('destinations');
  const [showPDFExport, setShowPDFExport] = useState(false);

  const { data: activities = [], isLoading: loadingActivities } = useGuestActivityData();
  const { data: destinationSummary = [] } = useGuestActivitySummary();
  const { data: originSummary = [] } = useGuestOriginSummary();
  const { data: agents = [] } = usePublicAgentLocations();

  // Fetch Mapbox token
  useEffect(() => {
    const fetchToken = async () => {
      try {
        const { data, error } = await supabase.functions.invoke('get-mapbox-token');
        if (error) throw error;
        setMapboxToken(data?.token);
      } catch {
        setMapboxToken(import.meta.env.VITE_MAPBOX_PUBLIC_TOKEN || '');
      }
    };
    fetchToken();
  }, []);

  // Init map
  useEffect(() => {
    if (!mapContainer.current || !mapboxToken || map.current) return;

    mapboxgl.accessToken = mapboxToken;
    map.current = new mapboxgl.Map({
      container: mapContainer.current,
      style: 'mapbox://styles/mapbox/dark-v11',
      center: [1.2, 8.0],
      zoom: 5,
    });

    map.current.addControl(new mapboxgl.NavigationControl(), 'top-right');
    map.current.on('load', () => setIsMapLoaded(true));

    return () => {
      map.current?.remove();
      map.current = null;
    };
  }, [mapboxToken]);

  const clearMarkers = useCallback(() => {
    markersRef.current.forEach(m => m.remove());
    markersRef.current = [];
  }, []);

  const addSummaryMarkers = useCallback((summaries: GuestActivitySummary[], color: string, isOrigin: boolean) => {
    if (!map.current || !isMapLoaded) return;
    clearMarkers();

    const bounds = new mapboxgl.LngLatBounds();
    let hasCoords = false;

    summaries.forEach(s => {
      if (!s.latitude || !s.longitude) return;
      hasCoords = true;
      const lng = Number(s.longitude);
      const lat = Number(s.latitude);

      const size = Math.min(60, Math.max(30, 20 + s.count * 3));
      const el = document.createElement('div');
      el.style.cssText = `
        width: ${size}px; height: ${size}px; background: ${color};
        border-radius: 50%; display: flex; align-items: center; justify-content: center;
        color: white; font-weight: bold; font-size: ${size > 40 ? 14 : 11}px;
        border: 3px solid white; box-shadow: 0 4px 12px rgba(0,0,0,0.4);
        cursor: pointer; transition: transform 0.2s;
      `;
      el.textContent = String(s.count);
      el.addEventListener('mouseenter', () => { el.style.transform = 'scale(1.2)'; });
      el.addEventListener('mouseleave', () => { el.style.transform = 'scale(1)'; });

      const servicesList = s.services.map(svc => `${SERVICE_ICONS[svc] || '📍'} ${svc}`).join('<br/>');
      const popup = new mapboxgl.Popup({ offset: 15, maxWidth: '260px' }).setHTML(`
        <div style="padding:8px">
          <h4 style="margin:0 0 4px; font-weight:bold; font-size:14px">${s.city}, ${s.country}</h4>
          <p style="margin:0 0 6px; color:#888; font-size:12px">
            ${isOrigin ? '👤 Guests from here' : '🎯 Booking destination'}
          </p>
          <p style="margin:0 0 4px; font-size:13px"><strong>${s.count}</strong> ${isOrigin ? 'guests' : 'bookings'}</p>
          <div style="font-size:12px">${servicesList}</div>
        </div>
      `);

      const marker = new mapboxgl.Marker(el)
        .setLngLat([lng, lat])
        .setPopup(popup)
        .addTo(map.current!);

      markersRef.current.push(marker);
      bounds.extend([lng, lat]);
    });

    if (hasCoords) {
      map.current.fitBounds(bounds, { padding: 60, maxZoom: 10 });
    }
  }, [isMapLoaded, clearMarkers]);

  const addAgentMarkers = useCallback(() => {
    if (!map.current || !isMapLoaded) return;
    clearMarkers();

    const bounds = new mapboxgl.LngLatBounds();
    let hasCoords = false;

    agents.forEach(a => {
      if (!a.latitude || !a.longitude) return;
      hasCoords = true;
      const lng = Number(a.longitude);
      const lat = Number(a.latitude);

      const el = document.createElement('div');
      el.style.cssText = `
        width: 36px; height: 36px; background: #f59e0b;
        border-radius: 50%; display: flex; align-items: center; justify-content: center;
        border: 2px solid white; box-shadow: 0 2px 8px rgba(0,0,0,0.3);
        cursor: pointer; font-size: 16px;
      `;
      el.textContent = '🏢';

      const popup = new mapboxgl.Popup({ offset: 15 }).setHTML(`
        <div style="padding:8px">
          <h4 style="margin:0 0 2px; font-weight:bold">${a.location_name}</h4>
          <p style="margin:0; color:#888; font-size:12px">${a.address}, ${a.city}</p>
        </div>
      `);

      const marker = new mapboxgl.Marker(el)
        .setLngLat([lng, lat])
        .setPopup(popup)
        .addTo(map.current!);

      markersRef.current.push(marker);
      bounds.extend([lng, lat]);
    });

    if (hasCoords) {
      map.current.fitBounds(bounds, { padding: 60, maxZoom: 10 });
    }
  }, [isMapLoaded, agents, clearMarkers]);

  // Update markers on layer change
  useEffect(() => {
    if (!isMapLoaded) return;
    if (activeLayer === 'destinations') {
      addSummaryMarkers(destinationSummary, '#f59e0b', false);
    } else if (activeLayer === 'origins') {
      addSummaryMarkers(originSummary, '#3b82f6', true);
    } else {
      addAgentMarkers();
    }
  }, [activeLayer, isMapLoaded, destinationSummary, originSummary, addSummaryMarkers, addAgentMarkers]);

  const totalGuests = originSummary.reduce((t, s) => t + s.count, 0);
  const totalBookings = destinationSummary.reduce((t, s) => t + s.count, 0);
  const allServices = [...new Set(activities.map(a => a.service_type))];

  if (!mapboxToken) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Map className="h-5 w-5" />
            Carte d'Activité des Voyageurs
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Skeleton className="h-96 w-full rounded-lg" />
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      <Card className={`overflow-hidden ${className}`}>
        <CardHeader className="pb-3">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <CardTitle className="flex items-center gap-2 text-lg">
              <Globe className="h-5 w-5 text-primary" />
              Carte d'Activité des Voyageurs
            </CardTitle>
            <div className="flex items-center gap-2">
              <Badge variant="secondary" className="gap-1">
                <Users className="h-3 w-3" />
                {totalGuests} voyageurs
              </Badge>
              <Badge variant="outline" className="gap-1">
                <Eye className="h-3 w-3" />
                {totalBookings} réservations
              </Badge>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowPDFExport(true)}
                className="gap-1"
              >
                <Download className="h-4 w-4" />
                PDF
              </Button>
            </div>
          </div>

          {/* Layer Tabs */}
          <Tabs value={activeLayer} onValueChange={(v) => setActiveLayer(v as any)} className="mt-2">
            <TabsList className="grid grid-cols-3 w-full max-w-md">
              <TabsTrigger value="destinations" className="gap-1 text-xs">
                <MapPin className="h-3 w-3" />
                Destinations
              </TabsTrigger>
              <TabsTrigger value="origins" className="gap-1 text-xs">
                <Users className="h-3 w-3" />
                Origines
              </TabsTrigger>
              <TabsTrigger value="agents" className="gap-1 text-xs">
                <Building className="h-3 w-3" />
                Agents
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </CardHeader>

        <CardContent className="p-0 relative">
          <div ref={mapContainer} className="h-[500px] w-full" />

          {(loadingActivities || !isMapLoaded) && (
            <div className="absolute inset-0 bg-background/80 flex items-center justify-center">
              <div className="text-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-2" />
                <p className="text-sm text-muted-foreground">Chargement de la carte...</p>
              </div>
            </div>
          )}

          {/* Services Legend */}
          <div className="absolute bottom-4 left-4 bg-background/90 backdrop-blur rounded-lg p-3 shadow-lg max-w-xs">
            <p className="text-xs font-medium mb-2">Services Wezon</p>
            <div className="grid grid-cols-2 gap-1">
              {Object.entries(SERVICE_ICONS).map(([key, icon]) => (
                <div key={key} className="flex items-center gap-1 text-xs text-muted-foreground">
                  <span
                    className="w-2.5 h-2.5 rounded-full inline-block"
                    style={{ background: SERVICE_COLORS[key] || '#888' }}
                  />
                  <span>{icon} {key.replace('_', ' ')}</span>
                </div>
              ))}
            </div>
          </div>
        </CardContent>

        {/* Summary Stats */}
        <div className="border-t p-4">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { label: 'Pays couverts', value: [...new Set(destinationSummary.map(s => s.country))].length, icon: Globe },
              { label: 'Villes actives', value: destinationSummary.length, icon: MapPin },
              { label: 'Services actifs', value: allServices.length, icon: Sparkles },
              { label: 'Agents terrain', value: agents.length, icon: Building },
            ].map(stat => (
              <div key={stat.label} className="text-center p-2 rounded-lg bg-muted/50">
                <stat.icon className="h-4 w-4 mx-auto mb-1 text-primary" />
                <p className="text-lg font-bold">{stat.value}</p>
                <p className="text-xs text-muted-foreground">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </Card>

      {showPDFExport && (
        <GuestMapPDFExport
          destinationSummary={destinationSummary}
          originSummary={originSummary}
          agents={agents}
          activities={activities}
          allServices={allServices}
          onClose={() => setShowPDFExport(false)}
        />
      )}
    </>
  );
};

export default GuestActivityMap;
