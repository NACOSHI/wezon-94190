import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Plane,
  Car,
  MapPin,
  Clock,
  User,
  Phone,
  Luggage,
  Users,
  CheckCircle2,
  XCircle,
  Navigation,
  Calendar,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import { useAirportTransfers, AirportTransfer, CreateTransferData } from '@/hooks/useAirportTransfers';
import { supabase } from '@/integrations/supabase/client';
import { format, isToday, isTomorrow, isPast, parseISO } from 'date-fns';

interface AirportPickupCoordinationProps {
  bookingId?: string;
  hostId?: string;
  role?: 'guest' | 'host';
}

export const AirportPickupCoordination: React.FC<AirportPickupCoordinationProps> = ({
  bookingId,
  hostId,
  role = 'guest',
}) => {
  const [userId, setUserId] = useState<string | null>(null);
  const [isBookingOpen, setIsBookingOpen] = useState(false);
  const [isDriverDialogOpen, setIsDriverDialogOpen] = useState(false);
  const [selectedTransfer, setSelectedTransfer] = useState<AirportTransfer | null>(null);
  const [formData, setFormData] = useState<CreateTransferData>({
    flight_number: '',
    airline: '',
    arrival_date: '',
    arrival_time: '',
    terminal: '',
    airport_code: 'LFW',
    pickup_address: '',
    dropoff_address: '',
    passengers: 1,
    luggage_count: 1,
    special_requests: '',
    booking_id: bookingId,
    host_id: hostId,
  });
  const [driverInfo, setDriverInfo] = useState({
    driver_name: '',
    driver_phone: '',
    vehicle_type: '',
    vehicle_plate: '',
  });

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      setUserId(user?.id || null);
    });
  }, []);

  const { transfers, loading, airports, createTransfer, updateTransferStatus, cancelTransfer } =
    useAirportTransfers(userId, role);

  const getStatusConfig = (status: AirportTransfer['status']) => {
    const configs = {
      pending: { color: 'bg-yellow-500/10 text-yellow-600', icon: AlertCircle, label: 'Pending' },
      confirmed: { color: 'bg-blue-500/10 text-blue-600', icon: CheckCircle2, label: 'Confirmed' },
      driver_assigned: { color: 'bg-purple-500/10 text-purple-600', icon: User, label: 'Driver Assigned' },
      en_route: { color: 'bg-orange-500/10 text-orange-600', icon: Navigation, label: 'Driver En Route' },
      arrived: { color: 'bg-green-500/10 text-green-600', icon: MapPin, label: 'Driver Arrived' },
      completed: { color: 'bg-green-500/10 text-green-600', icon: CheckCircle2, label: 'Completed' },
      cancelled: { color: 'bg-red-500/10 text-red-600', icon: XCircle, label: 'Cancelled' },
    };
    return configs[status];
  };

  const getDateLabel = (dateStr: string) => {
    const date = parseISO(dateStr);
    if (isToday(date)) return 'Today';
    if (isTomorrow(date)) return 'Tomorrow';
    return format(date, 'MMM dd');
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'XOF',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const handleSubmit = async () => {
    if (!formData.flight_number || !formData.arrival_date || !formData.arrival_time) {
      return;
    }

    const success = await createTransfer(formData);
    if (success) {
      setIsBookingOpen(false);
      setFormData({
        flight_number: '',
        airline: '',
        arrival_date: '',
        arrival_time: '',
        terminal: '',
        airport_code: 'LFW',
        pickup_address: '',
        dropoff_address: '',
        passengers: 1,
        luggage_count: 1,
        special_requests: '',
        booking_id: bookingId,
        host_id: hostId,
      });
    }
  };

  const handleAssignDriver = async () => {
    if (!selectedTransfer) return;

    const success = await updateTransferStatus(selectedTransfer.id, 'driver_assigned', driverInfo);
    if (success) {
      setIsDriverDialogOpen(false);
      setSelectedTransfer(null);
      setDriverInfo({ driver_name: '', driver_phone: '', vehicle_type: '', vehicle_plate: '' });
    }
  };

  const upcomingTransfers = transfers.filter(
    t => !isPast(parseISO(t.arrival_date)) && t.status !== 'completed' && t.status !== 'cancelled'
  );
  const pastTransfers = transfers.filter(
    t => isPast(parseISO(t.arrival_date)) || t.status === 'completed' || t.status === 'cancelled'
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[300px]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <Plane className="h-6 w-6" />
            Airport Pickup
          </h2>
          <p className="text-muted-foreground">
            {role === 'guest' ? 'Schedule and track your airport transfers' : 'Manage guest airport pickups'}
          </p>
        </div>
        {role === 'guest' && (
          <Button onClick={() => setIsBookingOpen(true)}>
            <Car className="h-4 w-4 mr-2" />
            Book Transfer
          </Button>
        )}
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-blue-500/20 flex items-center justify-center">
                <Calendar className="h-5 w-5 text-blue-500" />
              </div>
              <div>
                <p className="text-2xl font-bold">{upcomingTransfers.length}</p>
                <p className="text-sm text-muted-foreground">Upcoming</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-orange-500/20 flex items-center justify-center">
                <Navigation className="h-5 w-5 text-orange-500" />
              </div>
              <div>
                <p className="text-2xl font-bold">
                  {transfers.filter(t => t.status === 'en_route').length}
                </p>
                <p className="text-sm text-muted-foreground">En Route</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-green-500/20 flex items-center justify-center">
                <CheckCircle2 className="h-5 w-5 text-green-500" />
              </div>
              <div>
                <p className="text-2xl font-bold">
                  {transfers.filter(t => t.status === 'completed').length}
                </p>
                <p className="text-sm text-muted-foreground">Completed</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-yellow-500/20 flex items-center justify-center">
                <AlertCircle className="h-5 w-5 text-yellow-500" />
              </div>
              <div>
                <p className="text-2xl font-bold">
                  {transfers.filter(t => t.status === 'pending').length}
                </p>
                <p className="text-sm text-muted-foreground">Pending</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Transfers List */}
      <Tabs defaultValue="upcoming">
        <TabsList>
          <TabsTrigger value="upcoming">Upcoming ({upcomingTransfers.length})</TabsTrigger>
          <TabsTrigger value="past">Past ({pastTransfers.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="upcoming" className="space-y-4">
          {upcomingTransfers.length === 0 ? (
            <Card>
              <CardContent className="p-8 text-center">
                <Plane className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-2">No Upcoming Transfers</h3>
                <p className="text-muted-foreground mb-4">
                  {role === 'guest' ? 'Book an airport pickup for your next trip' : 'No guest pickups scheduled'}
                </p>
                {role === 'guest' && (
                  <Button onClick={() => setIsBookingOpen(true)}>
                    <Car className="h-4 w-4 mr-2" />
                    Book Transfer
                  </Button>
                )}
              </CardContent>
            </Card>
          ) : (
            upcomingTransfers.map((transfer) => (
              <TransferCard
                key={transfer.id}
                transfer={transfer}
                role={role}
                getStatusConfig={getStatusConfig}
                getDateLabel={getDateLabel}
                formatCurrency={formatCurrency}
                onUpdateStatus={updateTransferStatus}
                onCancel={cancelTransfer}
                onAssignDriver={() => {
                  setSelectedTransfer(transfer);
                  setIsDriverDialogOpen(true);
                }}
              />
            ))
          )}
        </TabsContent>

        <TabsContent value="past" className="space-y-4">
          {pastTransfers.map((transfer) => (
            <TransferCard
              key={transfer.id}
              transfer={transfer}
              role={role}
              getStatusConfig={getStatusConfig}
              getDateLabel={getDateLabel}
              formatCurrency={formatCurrency}
              onUpdateStatus={updateTransferStatus}
              onCancel={cancelTransfer}
              onAssignDriver={() => {}}
              isPast
            />
          ))}
        </TabsContent>
      </Tabs>

      {/* Booking Dialog */}
      <Dialog open={isBookingOpen} onOpenChange={setIsBookingOpen}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Car className="h-5 w-5" />
              Book Airport Transfer
            </DialogTitle>
            <DialogDescription>
              Schedule a pickup from the airport to your destination
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Airport</Label>
                <Select
                  value={formData.airport_code}
                  onValueChange={(value) => setFormData({ ...formData, airport_code: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {airports.map((airport) => (
                      <SelectItem key={airport.code} value={airport.code}>
                        {airport.code} - {airport.city}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Terminal</Label>
                <Input
                  value={formData.terminal || ''}
                  onChange={(e) => setFormData({ ...formData, terminal: e.target.value })}
                  placeholder="e.g., Terminal 1"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Flight Number *</Label>
                <Input
                  value={formData.flight_number}
                  onChange={(e) => setFormData({ ...formData, flight_number: e.target.value.toUpperCase() })}
                  placeholder="e.g., AF123"
                />
              </div>
              <div className="space-y-2">
                <Label>Airline</Label>
                <Input
                  value={formData.airline || ''}
                  onChange={(e) => setFormData({ ...formData, airline: e.target.value })}
                  placeholder="e.g., Air France"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Arrival Date *</Label>
                <Input
                  type="date"
                  value={formData.arrival_date}
                  onChange={(e) => setFormData({ ...formData, arrival_date: e.target.value })}
                  min={new Date().toISOString().split('T')[0]}
                />
              </div>
              <div className="space-y-2">
                <Label>Arrival Time *</Label>
                <Input
                  type="time"
                  value={formData.arrival_time}
                  onChange={(e) => setFormData({ ...formData, arrival_time: e.target.value })}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Pickup Address (at airport)</Label>
              <Input
                value={formData.pickup_address}
                onChange={(e) => setFormData({ ...formData, pickup_address: e.target.value })}
                placeholder="e.g., Arrivals Hall Exit B"
              />
            </div>

            <div className="space-y-2">
              <Label>Drop-off Address *</Label>
              <Input
                value={formData.dropoff_address}
                onChange={(e) => setFormData({ ...formData, dropoff_address: e.target.value })}
                placeholder="Your hotel or destination address"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Passengers</Label>
                <Select
                  value={formData.passengers.toString()}
                  onValueChange={(value) => setFormData({ ...formData, passengers: parseInt(value) })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {[1, 2, 3, 4, 5, 6].map((n) => (
                      <SelectItem key={n} value={n.toString()}>
                        {n} {n === 1 ? 'passenger' : 'passengers'}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Luggage</Label>
                <Select
                  value={formData.luggage_count.toString()}
                  onValueChange={(value) => setFormData({ ...formData, luggage_count: parseInt(value) })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {[0, 1, 2, 3, 4, 5].map((n) => (
                      <SelectItem key={n} value={n.toString()}>
                        {n} {n === 1 ? 'bag' : 'bags'}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label>Special Requests</Label>
              <Textarea
                value={formData.special_requests || ''}
                onChange={(e) => setFormData({ ...formData, special_requests: e.target.value })}
                placeholder="Child seat, wheelchair assistance, etc."
                rows={2}
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsBookingOpen(false)}>
              Cancel
            </Button>
            <Button 
              onClick={handleSubmit}
              disabled={!formData.flight_number || !formData.arrival_date || !formData.arrival_time || !formData.dropoff_address}
            >
              Book Transfer
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Assign Driver Dialog */}
      <Dialog open={isDriverDialogOpen} onOpenChange={setIsDriverDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Assign Driver</DialogTitle>
            <DialogDescription>
              Enter driver details for flight {selectedTransfer?.flight_number}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Driver Name</Label>
              <Input
                value={driverInfo.driver_name}
                onChange={(e) => setDriverInfo({ ...driverInfo, driver_name: e.target.value })}
                placeholder="Full name"
              />
            </div>
            <div className="space-y-2">
              <Label>Phone Number</Label>
              <Input
                value={driverInfo.driver_phone}
                onChange={(e) => setDriverInfo({ ...driverInfo, driver_phone: e.target.value })}
                placeholder="+228 XX XX XX XX"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Vehicle Type</Label>
                <Input
                  value={driverInfo.vehicle_type}
                  onChange={(e) => setDriverInfo({ ...driverInfo, vehicle_type: e.target.value })}
                  placeholder="e.g., Toyota Camry"
                />
              </div>
              <div className="space-y-2">
                <Label>License Plate</Label>
                <Input
                  value={driverInfo.vehicle_plate}
                  onChange={(e) => setDriverInfo({ ...driverInfo, vehicle_plate: e.target.value.toUpperCase() })}
                  placeholder="e.g., TG 1234 AB"
                />
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDriverDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleAssignDriver} disabled={!driverInfo.driver_name || !driverInfo.driver_phone}>
              Assign Driver
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

interface TransferCardProps {
  transfer: AirportTransfer;
  role: 'guest' | 'host';
  getStatusConfig: (status: AirportTransfer['status']) => { color: string; icon: any; label: string };
  getDateLabel: (dateStr: string) => string;
  formatCurrency: (amount: number) => string;
  onUpdateStatus: (id: string, status: AirportTransfer['status']) => Promise<boolean>;
  onCancel: (id: string) => Promise<boolean>;
  onAssignDriver: () => void;
  isPast?: boolean;
}

const TransferCard: React.FC<TransferCardProps> = ({
  transfer,
  role,
  getStatusConfig,
  getDateLabel,
  formatCurrency,
  onUpdateStatus,
  onCancel,
  onAssignDriver,
  isPast = false,
}) => {
  const statusConfig = getStatusConfig(transfer.status);
  const StatusIcon = statusConfig.icon;

  return (
    <Card className={`transition-all hover:shadow-md ${isPast ? 'opacity-75' : ''}`}>
      <CardContent className="p-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className={`h-12 w-12 rounded-full flex items-center justify-center ${statusConfig.color}`}>
              <StatusIcon className="h-6 w-6" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h4 className="font-semibold">{transfer.flight_number}</h4>
                {transfer.airline && (
                  <span className="text-sm text-muted-foreground">• {transfer.airline}</span>
                )}
                <Badge variant="outline" className={statusConfig.color}>
                  {statusConfig.label}
                </Badge>
              </div>
              <div className="flex items-center gap-4 text-sm text-muted-foreground mt-1 flex-wrap">
                <span className="flex items-center gap-1">
                  <Calendar className="h-3 w-3" />
                  {getDateLabel(transfer.arrival_date)}
                </span>
                <span className="flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  {transfer.arrival_time?.slice(0, 5)}
                </span>
                <span className="flex items-center gap-1">
                  <MapPin className="h-3 w-3" />
                  {transfer.airport_code}
                </span>
                <span className="flex items-center gap-1">
                  <Users className="h-3 w-3" />
                  {transfer.passengers}
                </span>
                <span className="flex items-center gap-1">
                  <Luggage className="h-3 w-3" />
                  {transfer.luggage_count}
                </span>
              </div>
              <p className="text-sm mt-1">{transfer.dropoff_address}</p>

              {transfer.driver_name && (
                <div className="mt-2 p-2 bg-muted rounded-md">
                  <p className="text-sm font-medium flex items-center gap-2">
                    <User className="h-4 w-4" />
                    {transfer.driver_name}
                  </p>
                  <div className="flex items-center gap-4 text-sm text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <Phone className="h-3 w-3" />
                      {transfer.driver_phone}
                    </span>
                    <span className="flex items-center gap-1">
                      <Car className="h-3 w-3" />
                      {transfer.vehicle_type} • {transfer.vehicle_plate}
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-col items-end gap-2">
            {transfer.price && (
              <p className="text-lg font-bold">{formatCurrency(transfer.price)}</p>
            )}

            {!isPast && (
              <div className="flex gap-2">
                {role === 'host' && transfer.status === 'pending' && (
                  <>
                    <Button size="sm" onClick={() => onUpdateStatus(transfer.id, 'confirmed')}>
                      Confirm
                    </Button>
                    <Button size="sm" variant="outline" onClick={onAssignDriver}>
                      Assign Driver
                    </Button>
                  </>
                )}
                {role === 'host' && transfer.status === 'driver_assigned' && (
                  <Button size="sm" onClick={() => onUpdateStatus(transfer.id, 'en_route')}>
                    <Navigation className="h-4 w-4 mr-1" />
                    Start Trip
                  </Button>
                )}
                {role === 'host' && transfer.status === 'en_route' && (
                  <Button size="sm" onClick={() => onUpdateStatus(transfer.id, 'arrived')}>
                    <MapPin className="h-4 w-4 mr-1" />
                    Arrived
                  </Button>
                )}
                {role === 'host' && transfer.status === 'arrived' && (
                  <Button size="sm" onClick={() => onUpdateStatus(transfer.id, 'completed')}>
                    <CheckCircle2 className="h-4 w-4 mr-1" />
                    Complete
                  </Button>
                )}
                {transfer.status !== 'completed' && transfer.status !== 'cancelled' && (
                  <Button size="sm" variant="destructive" onClick={() => onCancel(transfer.id)}>
                    <XCircle className="h-4 w-4 mr-1" />
                    Cancel
                  </Button>
                )}
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default AirportPickupCoordination;
