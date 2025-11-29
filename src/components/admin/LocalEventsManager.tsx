import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Switch } from '@/components/ui/switch';
import { Slider } from '@/components/ui/slider';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { 
  Calendar as CalendarIcon,
  Plus,
  Trash2,
  Check,
  X,
  Loader2,
  MapPin,
  Zap
} from 'lucide-react';
import { format } from 'date-fns';

interface LocalEvent {
  id: string;
  name: string;
  description: string | null;
  location: string;
  start_date: string;
  end_date: string;
  impact_radius_km: number;
  price_multiplier: number;
  event_type: string;
  is_verified: boolean;
  created_at: string;
}

const EVENT_TYPES = [
  { value: 'festival', label: 'Festival' },
  { value: 'conference', label: 'Conference' },
  { value: 'sports', label: 'Sports Event' },
  { value: 'holiday', label: 'Holiday' },
  { value: 'concert', label: 'Concert' },
  { value: 'exhibition', label: 'Exhibition' },
  { value: 'religious', label: 'Religious Event' },
  { value: 'other', label: 'Other' },
];

const WEST_AFRICAN_CITIES = [
  'Lomé', 'Sokodé', 'Kara', 'Atakpamé', // Togo
  'Cotonou', 'Porto-Novo', 'Parakou', // Benin
  'Ouagadougou', 'Bobo-Dioulasso', // Burkina Faso
  'Accra', 'Kumasi', 'Tamale', // Ghana
  'Abidjan', 'Yamoussoukro', 'Bouaké', // Côte d'Ivoire
  'Dakar', 'Saint-Louis', 'Thiès', // Senegal
];

export const LocalEventsManager: React.FC = () => {
  const { toast } = useToast();
  const [events, setEvents] = useState<LocalEvent[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);

  const [newEvent, setNewEvent] = useState({
    name: '',
    description: '',
    location: '',
    event_type: 'festival',
    price_multiplier: 1.2,
    impact_radius_km: 50,
  });
  const [startDate, setStartDate] = useState<Date>();
  const [endDate, setEndDate] = useState<Date>();

  useEffect(() => {
    loadEvents();
  }, []);

  const loadEvents = async () => {
    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from('local_events')
        .select('*')
        .order('start_date', { ascending: true });

      if (error) throw error;
      setEvents((data || []) as LocalEvent[]);
    } catch (error) {
      console.error('Error loading events:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const addEvent = async () => {
    if (!newEvent.name || !newEvent.location || !startDate || !endDate) {
      toast({
        title: 'Missing Information',
        description: 'Please fill in all required fields.',
        variant: 'destructive',
      });
      return;
    }

    setIsSaving(true);
    try {
      const { data, error } = await supabase
        .from('local_events')
        .insert({
          name: newEvent.name,
          description: newEvent.description || null,
          location: newEvent.location,
          event_type: newEvent.event_type,
          price_multiplier: newEvent.price_multiplier,
          impact_radius_km: newEvent.impact_radius_km,
          start_date: format(startDate, 'yyyy-MM-dd'),
          end_date: format(endDate, 'yyyy-MM-dd'),
          is_verified: false,
        })
        .select()
        .single();

      if (error) throw error;

      setEvents([...events, data as LocalEvent]);
      setNewEvent({
        name: '',
        description: '',
        location: '',
        event_type: 'festival',
        price_multiplier: 1.2,
        impact_radius_km: 50,
      });
      setStartDate(undefined);
      setEndDate(undefined);
      setShowAddForm(false);

      toast({
        title: 'Event Added',
        description: 'The event has been submitted for review.',
      });
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to add event.',
        variant: 'destructive',
      });
    } finally {
      setIsSaving(false);
    }
  };

  const toggleVerification = async (eventId: string, currentStatus: boolean) => {
    try {
      const { error } = await supabase
        .from('local_events')
        .update({ is_verified: !currentStatus })
        .eq('id', eventId);

      if (error) throw error;

      setEvents(events.map(e => 
        e.id === eventId ? { ...e, is_verified: !currentStatus } : e
      ));

      toast({
        title: currentStatus ? 'Event Unverified' : 'Event Verified',
        description: `Event has been ${currentStatus ? 'unverified' : 'verified and will now affect pricing'}.`,
      });
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to update event status.',
        variant: 'destructive',
      });
    }
  };

  const deleteEvent = async (eventId: string) => {
    try {
      const { error } = await supabase
        .from('local_events')
        .delete()
        .eq('id', eventId);

      if (error) throw error;

      setEvents(events.filter(e => e.id !== eventId));
      toast({
        title: 'Event Deleted',
        description: 'The event has been removed.',
      });
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to delete event.',
        variant: 'destructive',
      });
    }
  };

  if (isLoading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-8">
          <Loader2 className="h-6 w-6 animate-spin" />
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Zap className="h-5 w-5" />
                Local Events
              </CardTitle>
              <CardDescription>
                Manage events that affect dynamic pricing in the region
              </CardDescription>
            </div>
            <Button onClick={() => setShowAddForm(!showAddForm)}>
              <Plus className="h-4 w-4 mr-2" />
              Add Event
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Add Event Form */}
          {showAddForm && (
            <div className="border rounded-lg p-4 space-y-4 bg-muted/50">
              <h4 className="font-medium">New Event</h4>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Event Name *</Label>
                  <Input
                    placeholder="e.g., FESPACO Film Festival"
                    value={newEvent.name}
                    onChange={(e) => setNewEvent({ ...newEvent, name: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Location *</Label>
                  <Select
                    value={newEvent.location}
                    onValueChange={(value) => setNewEvent({ ...newEvent, location: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select city" />
                    </SelectTrigger>
                    <SelectContent>
                      {WEST_AFRICAN_CITIES.map((city) => (
                        <SelectItem key={city} value={city}>
                          {city}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label>Description</Label>
                <Textarea
                  placeholder="Brief description of the event..."
                  value={newEvent.description}
                  onChange={(e) => setNewEvent({ ...newEvent, description: e.target.value })}
                  rows={2}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Event Type</Label>
                  <Select
                    value={newEvent.event_type}
                    onValueChange={(value) => setNewEvent({ ...newEvent, event_type: value })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {EVENT_TYPES.map((type) => (
                        <SelectItem key={type.value} value={type.value}>
                          {type.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Impact Radius (km)</Label>
                  <Input
                    type="number"
                    value={newEvent.impact_radius_km}
                    onChange={(e) => setNewEvent({ 
                      ...newEvent, 
                      impact_radius_km: parseInt(e.target.value) || 50 
                    })}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Start Date *</Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button variant="outline" className="w-full justify-start">
                        <CalendarIcon className="h-4 w-4 mr-2" />
                        {startDate ? format(startDate, 'PPP') : 'Select date'}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0">
                      <Calendar
                        mode="single"
                        selected={startDate}
                        onSelect={setStartDate}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                </div>
                <div className="space-y-2">
                  <Label>End Date *</Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button variant="outline" className="w-full justify-start">
                        <CalendarIcon className="h-4 w-4 mr-2" />
                        {endDate ? format(endDate, 'PPP') : 'Select date'}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0">
                      <Calendar
                        mode="single"
                        selected={endDate}
                        onSelect={setEndDate}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label>Price Multiplier</Label>
                  <Badge variant="outline">
                    +{Math.round((newEvent.price_multiplier - 1) * 100)}%
                  </Badge>
                </div>
                <Slider
                  value={[newEvent.price_multiplier * 100]}
                  onValueChange={([value]) => setNewEvent({
                    ...newEvent,
                    price_multiplier: value / 100,
                  })}
                  min={100}
                  max={200}
                  step={5}
                />
              </div>

              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setShowAddForm(false)}>
                  Cancel
                </Button>
                <Button onClick={addEvent} disabled={isSaving}>
                  {isSaving ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                  Submit Event
                </Button>
              </div>
            </div>
          )}

          {/* Events List */}
          {events.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              No events found. Add your first event to start affecting dynamic pricing.
            </div>
          ) : (
            <div className="space-y-3">
              {events.map((event) => (
                <div
                  key={event.id}
                  className={`p-4 border rounded-lg ${
                    event.is_verified ? 'bg-green-50 dark:bg-green-950/20 border-green-200' : ''
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <h4 className="font-medium">{event.name}</h4>
                        <Badge variant="outline">{event.event_type}</Badge>
                        {event.is_verified ? (
                          <Badge className="bg-green-500">Verified</Badge>
                        ) : (
                          <Badge variant="secondary">Pending</Badge>
                        )}
                      </div>
                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <MapPin className="h-3 w-3" />
                          {event.location}
                        </span>
                        <span className="flex items-center gap-1">
                          <CalendarIcon className="h-3 w-3" />
                          {format(new Date(event.start_date), 'MMM d')} - {format(new Date(event.end_date), 'MMM d, yyyy')}
                        </span>
                        <Badge variant="outline" className="text-orange-600">
                          +{Math.round((event.price_multiplier - 1) * 100)}%
                        </Badge>
                      </div>
                      {event.description && (
                        <p className="text-sm text-muted-foreground mt-1">{event.description}</p>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => toggleVerification(event.id, event.is_verified)}
                        title={event.is_verified ? 'Unverify' : 'Verify'}
                      >
                        {event.is_verified ? (
                          <X className="h-4 w-4 text-orange-500" />
                        ) : (
                          <Check className="h-4 w-4 text-green-500" />
                        )}
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => deleteEvent(event.id)}
                      >
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default LocalEventsManager;
