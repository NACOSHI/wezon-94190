import { useState } from 'react';
import { format } from 'date-fns';
import { Calendar } from '@/components/ui/calendar';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { usePaymentGateway } from '@/hooks/usePaymentGateway';
import { supabase } from '@/integrations/supabase/client';
import { cn } from '@/lib/utils';
import { 
  CalendarIcon, 
  Crown, 
  Plane, 
  Car, 
  UtensilsCrossed, 
  Anchor,
  Sparkles,
  Users,
  CreditCard,
  CheckCircle2,
  Clock,
  MapPin
} from 'lucide-react';

interface VIPService {
  id: string;
  name: string;
  description: string;
  basePrice: number;
  icon: React.ReactNode;
  category: string;
}

const VIP_SERVICES: VIPService[] = [
  {
    id: 'private-jet',
    name: 'Private Jet Charter',
    description: 'Luxury air travel across West Africa',
    basePrice: 5000000,
    icon: <Plane className="h-5 w-5" />,
    category: 'Aviation'
  },
  {
    id: 'helicopter',
    name: 'Helicopter Transfer',
    description: 'VIP aerial transfers and city tours',
    basePrice: 2500000,
    icon: <Plane className="h-5 w-5" />,
    category: 'Aviation'
  },
  {
    id: 'luxury-chauffeur',
    name: 'Luxury Chauffeur',
    description: 'Premium vehicles with professional drivers',
    basePrice: 150000,
    icon: <Car className="h-5 w-5" />,
    category: 'Ground Transport'
  },
  {
    id: 'private-chef',
    name: 'Private Chef Experience',
    description: 'Personal chef for exclusive dining',
    basePrice: 500000,
    icon: <UtensilsCrossed className="h-5 w-5" />,
    category: 'Dining'
  },
  {
    id: 'yacht-cruise',
    name: 'Yacht Cruise',
    description: 'Luxury coastal experiences',
    basePrice: 3000000,
    icon: <Anchor className="h-5 w-5" />,
    category: 'Maritime'
  },
  {
    id: 'concierge',
    name: 'Personal Concierge',
    description: '24/7 dedicated concierge service',
    basePrice: 250000,
    icon: <Sparkles className="h-5 w-5" />,
    category: 'Service'
  }
];

export const VIPBookingSystem = () => {
  const [selectedService, setSelectedService] = useState<VIPService | null>(null);
  const [selectedDate, setSelectedDate] = useState<Date>();
  const [guests, setGuests] = useState('1');
  const [location, setLocation] = useState('');
  const [specialRequests, setSpecialRequests] = useState('');
  const [duration, setDuration] = useState('1');
  const [bookingStep, setBookingStep] = useState<'select' | 'details' | 'payment' | 'confirmation'>('select');
  const [isProcessing, setIsProcessing] = useState(false);
  const [bookingId, setBookingId] = useState<string | null>(null);
  
  const { toast } = useToast();
  const { processPayment, loading: paymentLoading } = usePaymentGateway();

  const calculateTotal = () => {
    if (!selectedService) return 0;
    const durationMultiplier = parseInt(duration) || 1;
    const guestMultiplier = parseInt(guests) > 4 ? 1.5 : 1;
    return selectedService.basePrice * durationMultiplier * guestMultiplier;
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'XOF',
      minimumFractionDigits: 0
    }).format(price);
  };

  const handleServiceSelect = (service: VIPService) => {
    setSelectedService(service);
    setBookingStep('details');
  };

  const handleDetailsSubmit = () => {
    if (!selectedDate || !location) {
      toast({
        title: "Missing Information",
        description: "Please select a date and enter a location.",
        variant: "destructive"
      });
      return;
    }
    setBookingStep('payment');
  };

  const handlePayment = async () => {
    if (!selectedService || !selectedDate) return;
    
    setIsProcessing(true);
    
    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        toast({
          title: "Authentication Required",
          description: "Please sign in to book VIP services.",
          variant: "destructive"
        });
        setIsProcessing(false);
        return;
      }

      const totalAmount = calculateTotal();
      
      const result = await processPayment({
        amount: totalAmount,
        currency: 'XOF',
        paymentMethod: 'stripe',
        bookingId: crypto.randomUUID()
      });

      if (result.success) {
        setBookingId(result.transactionId || crypto.randomUUID());
        setBookingStep('confirmation');
        toast({
          title: "Booking Confirmed!",
          description: "Your VIP service has been booked successfully.",
        });
      } else {
        toast({
          title: "Payment Failed",
          description: result.error || "Unable to process payment. Please try again.",
          variant: "destructive"
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "An unexpected error occurred. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const resetBooking = () => {
    setSelectedService(null);
    setSelectedDate(undefined);
    setGuests('1');
    setLocation('');
    setSpecialRequests('');
    setDuration('1');
    setBookingStep('select');
    setBookingId(null);
  };

  return (
    <section className="py-16 bg-gradient-to-b from-background to-muted/30">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <Badge variant="secondary" className="mb-4 bg-amber-500/10 text-amber-600 border-amber-500/20">
            <Crown className="h-3 w-3 mr-1" />
            VIP Booking
          </Badge>
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
            Book Your Exclusive Experience
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Reserve premium services with our seamless booking system
          </p>
        </div>

        {/* Progress Steps */}
        <div className="flex justify-center mb-8">
          <div className="flex items-center gap-2">
            {['select', 'details', 'payment', 'confirmation'].map((step, index) => (
              <div key={step} className="flex items-center">
                <div className={cn(
                  "w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium transition-colors",
                  bookingStep === step 
                    ? "bg-primary text-primary-foreground" 
                    : index < ['select', 'details', 'payment', 'confirmation'].indexOf(bookingStep)
                    ? "bg-green-500 text-white"
                    : "bg-muted text-muted-foreground"
                )}>
                  {index < ['select', 'details', 'payment', 'confirmation'].indexOf(bookingStep) 
                    ? <CheckCircle2 className="h-4 w-4" /> 
                    : index + 1}
                </div>
                {index < 3 && (
                  <div className={cn(
                    "w-12 h-0.5 mx-1",
                    index < ['select', 'details', 'payment', 'confirmation'].indexOf(bookingStep)
                      ? "bg-green-500"
                      : "bg-muted"
                  )} />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Step 1: Service Selection */}
        {bookingStep === 'select' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
            {VIP_SERVICES.map((service) => (
              <Card 
                key={service.id}
                className="cursor-pointer hover:border-primary/50 hover:shadow-lg transition-all duration-300 group"
                onClick={() => handleServiceSelect(service)}
              >
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="p-3 rounded-xl bg-amber-500/10 text-amber-600 group-hover:bg-amber-500/20 transition-colors">
                      {service.icon}
                    </div>
                    <Badge variant="outline">{service.category}</Badge>
                  </div>
                  <CardTitle className="mt-4">{service.name}</CardTitle>
                  <CardDescription>{service.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">Starting from</p>
                      <p className="text-xl font-bold text-foreground">{formatPrice(service.basePrice)}</p>
                    </div>
                    <Button variant="secondary" size="sm">
                      Select
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Step 2: Booking Details */}
        {bookingStep === 'details' && selectedService && (
          <Card className="max-w-2xl mx-auto">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-xl bg-amber-500/10 text-amber-600">
                  {selectedService.icon}
                </div>
                <div>
                  <CardTitle>{selectedService.name}</CardTitle>
                  <CardDescription>{selectedService.description}</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Date Selection */}
              <div className="space-y-2">
                <Label>Select Date</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn(
                        "w-full justify-start text-left font-normal",
                        !selectedDate && "text-muted-foreground"
                      )}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {selectedDate ? format(selectedDate, "PPP") : "Pick a date"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={selectedDate}
                      onSelect={setSelectedDate}
                      disabled={(date) => date < new Date()}
                      initialFocus
                      className="p-3 pointer-events-auto"
                    />
                  </PopoverContent>
                </Popover>
              </div>

              {/* Duration */}
              <div className="space-y-2">
                <Label htmlFor="duration">Duration (days/hours)</Label>
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-muted-foreground" />
                  <Select value={duration} onValueChange={setDuration}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select duration" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="1">1 day/session</SelectItem>
                      <SelectItem value="2">2 days/sessions</SelectItem>
                      <SelectItem value="3">3 days/sessions</SelectItem>
                      <SelectItem value="5">5 days/sessions</SelectItem>
                      <SelectItem value="7">1 week</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Number of Guests */}
              <div className="space-y-2">
                <Label htmlFor="guests">Number of Guests</Label>
                <div className="flex items-center gap-2">
                  <Users className="h-4 w-4 text-muted-foreground" />
                  <Select value={guests} onValueChange={setGuests}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select guests" />
                    </SelectTrigger>
                    <SelectContent>
                      {[1, 2, 3, 4, 5, 6, 8, 10, 12].map((num) => (
                        <SelectItem key={num} value={num.toString()}>
                          {num} {num === 1 ? 'guest' : 'guests'}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Location */}
              <div className="space-y-2">
                <Label htmlFor="location">Location / Pickup Point</Label>
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-muted-foreground" />
                  <Input
                    id="location"
                    placeholder="Enter address or location"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                  />
                </div>
              </div>

              {/* Special Requests */}
              <div className="space-y-2">
                <Label htmlFor="requests">Special Requests (Optional)</Label>
                <Textarea
                  id="requests"
                  placeholder="Any special requirements or preferences..."
                  value={specialRequests}
                  onChange={(e) => setSpecialRequests(e.target.value)}
                  rows={3}
                />
              </div>

              {/* Price Summary */}
              <div className="bg-muted/50 rounded-lg p-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Base Price</span>
                  <span>{formatPrice(selectedService.basePrice)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Duration ({duration} {parseInt(duration) === 1 ? 'day' : 'days'})</span>
                  <span>×{duration}</span>
                </div>
                {parseInt(guests) > 4 && (
                  <div className="flex justify-between text-sm">
                    <span>Large Group Surcharge</span>
                    <span>+50%</span>
                  </div>
                )}
                <div className="border-t pt-2 flex justify-between font-bold">
                  <span>Total</span>
                  <span className="text-primary">{formatPrice(calculateTotal())}</span>
                </div>
              </div>

              <div className="flex gap-3">
                <Button variant="outline" onClick={() => setBookingStep('select')} className="flex-1">
                  Back
                </Button>
                <Button onClick={handleDetailsSubmit} className="flex-1">
                  Continue to Payment
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Step 3: Payment */}
        {bookingStep === 'payment' && selectedService && (
          <Card className="max-w-md mx-auto">
            <CardHeader className="text-center">
              <div className="mx-auto p-3 rounded-full bg-amber-500/10 text-amber-600 w-fit mb-4">
                <CreditCard className="h-8 w-8" />
              </div>
              <CardTitle>Complete Payment</CardTitle>
              <CardDescription>
                Secure payment for your VIP experience
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="bg-muted/50 rounded-lg p-4">
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-2 rounded-lg bg-amber-500/10 text-amber-600">
                    {selectedService.icon}
                  </div>
                  <div>
                    <p className="font-medium">{selectedService.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {selectedDate && format(selectedDate, "PPP")} • {guests} guests
                    </p>
                  </div>
                </div>
                <div className="border-t pt-3">
                  <div className="flex justify-between text-lg font-bold">
                    <span>Total Amount</span>
                    <span className="text-primary">{formatPrice(calculateTotal())}</span>
                  </div>
                </div>
              </div>

              <div className="flex gap-3">
                <Button 
                  variant="outline" 
                  onClick={() => setBookingStep('details')} 
                  className="flex-1"
                  disabled={isProcessing || paymentLoading}
                >
                  Back
                </Button>
                <Button 
                  onClick={handlePayment} 
                  className="flex-1 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700"
                  disabled={isProcessing || paymentLoading}
                >
                  {isProcessing || paymentLoading ? 'Processing...' : 'Pay Now'}
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Step 4: Confirmation */}
        {bookingStep === 'confirmation' && selectedService && (
          <Card className="max-w-md mx-auto text-center">
            <CardHeader>
              <div className="mx-auto p-4 rounded-full bg-green-500/10 text-green-600 w-fit mb-4">
                <CheckCircle2 className="h-12 w-12" />
              </div>
              <CardTitle className="text-2xl">Booking Confirmed!</CardTitle>
              <CardDescription>
                Your VIP experience has been successfully booked
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="bg-muted/50 rounded-lg p-4 text-left space-y-3">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Booking ID</span>
                  <span className="font-mono text-sm">{bookingId?.slice(0, 8).toUpperCase()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Service</span>
                  <span>{selectedService.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Date</span>
                  <span>{selectedDate && format(selectedDate, "PPP")}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Guests</span>
                  <span>{guests}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Location</span>
                  <span>{location}</span>
                </div>
                <div className="border-t pt-3 flex justify-between font-bold">
                  <span>Total Paid</span>
                  <span className="text-primary">{formatPrice(calculateTotal())}</span>
                </div>
              </div>

              <p className="text-sm text-muted-foreground">
                A confirmation email has been sent to your registered email address. 
                Our VIP concierge team will contact you within 24 hours.
              </p>

              <Button onClick={resetBooking} className="w-full">
                Book Another Service
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </section>
  );
};
