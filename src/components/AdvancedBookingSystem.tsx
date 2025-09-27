import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { 
  Calendar,
  Users,
  CreditCard,
  Zap,
  Shield,
  Clock,
  Star,
  MapPin,
  Wifi,
  Car,
  Coffee,
  Split,
  Group,
  Brain,
  TrendingDown,
  TrendingUp,
  Award,
  CheckCircle,
  AlertTriangle,
  Gift,
  Percent
} from 'lucide-react';
import { useToast } from "@/hooks/use-toast";
import { useLanguage } from './MultiLanguageSupport';

interface BookingState {
  propertyId: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  basePrice: number;
  dynamicPrice: number;
  fees: {
    cleaning: number;
    service: number;
    tax: number;
  };
  discounts: {
    earlyBird: number;
    weeklyStay: number;
    newUser: number;
    loyalty: number;
  };
  insurance: boolean;
  instantBook: boolean;
  splitPayment: boolean;
  groupBooking: boolean;
}

interface PricingOptimization {
  currentPrice: number;
  optimizedPrice: number;
  savings: number;
  demand: 'low' | 'medium' | 'high';
  priceHistory: number[];
  recommendation: string;
  bestTimeToBook: string;
  marketTrend: 'rising' | 'falling' | 'stable';
}

const AdvancedBookingSystem = () => {
  const { toast } = useToast();
  const { t, currentLanguage } = useLanguage();
  
  const [bookingState, setBookingState] = useState<BookingState>({
    propertyId: 'prop_001',
    checkIn: '',
    checkOut: '',
    guests: 1,
    basePrice: 120,
    dynamicPrice: 120,
    fees: {
      cleaning: 25,
      service: 18.50,
      tax: 14.40
    },
    discounts: {
      earlyBird: 0,
      weeklyStay: 0,
      newUser: 15,
      loyalty: 0
    },
    insurance: false,
    instantBook: true,
    splitPayment: false,
    groupBooking: false
  });

  const [pricingOptimization, setPricingOptimization] = useState<PricingOptimization>({
    currentPrice: 120,
    optimizedPrice: 102,
    savings: 18,
    demand: 'medium',
    priceHistory: [110, 115, 120, 118, 125, 120, 102],
    recommendation: 'Book now to lock in this price',
    bestTimeToBook: '2-4 PM Tuesday',
    marketTrend: 'falling'
  });

  const [isBooking, setIsBooking] = useState(false);
  const [bookingStep, setBookingStep] = useState(1);
  const [groupMembers, setGroupMembers] = useState<Array<{id: string, name: string, share: number}>>([]);

  // Smart pricing calculation
  const calculateSmartPrice = () => {
    let price = bookingState.basePrice;
    
    // Dynamic pricing based on demand
    if (pricingOptimization.demand === 'high') {
      price *= 1.15;
    } else if (pricingOptimization.demand === 'low') {
      price *= 0.85;
    }
    
    // Apply discounts
    const totalDiscounts = Object.values(bookingState.discounts).reduce((sum, discount) => sum + discount, 0);
    price -= totalDiscounts;
    
    return Math.max(price, bookingState.basePrice * 0.7); // Minimum 70% of base price
  };

  // Calculate total with fees
  const calculateTotal = () => {
    const nights = 3; // Mock calculation
    const subtotal = calculateSmartPrice() * nights;
    const totalFees = Object.values(bookingState.fees).reduce((sum, fee) => sum + fee, 0);
    const insurance = bookingState.insurance ? 12.50 : 0;
    
    return subtotal + totalFees + insurance;
  };

  // Instant booking handler
  const handleInstantBook = async () => {
    setIsBooking(true);
    try {
      // Simulate booking process
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      toast({
        title: "Booking Confirmed! 🎉",
        description: "Your reservation has been instantly confirmed. Check your email for details.",
      });
      
      setBookingStep(4); // Confirmation step
    } catch (error) {
      toast({
        title: "Booking Failed",
        description: "Please try again or contact support.",
        variant: "destructive"
      });
    } finally {
      setIsBooking(false);
    }
  };

  // Group booking setup
  const addGroupMember = () => {
    const newMember = {
      id: `member_${Date.now()}`,
      name: '',
      share: Math.round(calculateTotal() / (groupMembers.length + 2))
    };
    setGroupMembers([...groupMembers, newMember]);
  };

  // Split payment calculation
  const calculateSplitPayments = () => {
    if (!bookingState.splitPayment) return [];
    
    const total = calculateTotal();
    return [
      { date: 'Today', amount: total * 0.5, status: 'due' },
      { date: 'Check-in', amount: total * 0.5, status: 'scheduled' }
    ];
  };

  const propertyData = {
    name: "Luxury Villa with Ocean View",
    location: "Lomé, Togo",
    rating: 4.9,
    reviews: 234,
    host: "Marie Doe",
    hostRating: 5.0,
    amenities: ["wifi", "pool", "parking", "kitchen"],
    images: ["/api/placeholder/400/300"]
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Property Summary */}
      <Card>
        <CardContent className="p-4">
          <div className="flex gap-4">
            <img 
              src={propertyData.images[0]} 
              alt={propertyData.name}
              className="w-24 h-24 rounded-lg object-cover"
            />
            <div className="flex-1">
              <h3 className="font-semibold text-lg">{propertyData.name}</h3>
              <div className="flex items-center gap-2 text-sm text-gray-600 mt-1">
                <MapPin className="h-3 w-3" />
                <span>{propertyData.location}</span>
                <div className="flex items-center gap-1 ml-2">
                  <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                  <span>{propertyData.rating}</span>
                  <span>({propertyData.reviews} reviews)</span>
                </div>
              </div>
              <div className="flex gap-2 mt-2">
                <Badge className="bg-green-500 text-white text-xs">
                  <Zap className="h-3 w-3 mr-1" />
                  Instant Book
                </Badge>
                <Badge variant="outline" className="text-xs">
                  <Award className="h-3 w-3 mr-1" />
                  Superhost
                </Badge>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Smart Pricing Insights */}
      <Card className="bg-gradient-to-r from-blue-50 to-purple-50">
        <CardHeader className="pb-3">
          <div className="flex items-center gap-2">
            <Brain className="h-5 w-5 text-purple-600" />
            <CardTitle className="text-lg">AI Price Optimization</CardTitle>
            <Badge className="bg-purple-500 text-white text-xs">Live</Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center p-3 bg-white rounded-lg">
              <div className="flex items-center justify-center gap-2 mb-2">
                <TrendingDown className="h-4 w-4 text-green-500" />
                <span className="text-sm font-medium">Price Trend</span>
              </div>
              <div className="text-2xl font-bold text-green-600">-15%</div>
              <div className="text-xs text-gray-500">vs last week</div>
            </div>
            
            <div className="text-center p-3 bg-white rounded-lg">
              <div className="flex items-center justify-center gap-2 mb-2">
                <Clock className="h-4 w-4 text-orange-500" />
                <span className="text-sm font-medium">Best Time</span>
              </div>
              <div className="text-sm font-bold">{pricingOptimization.bestTimeToBook}</div>
              <div className="text-xs text-gray-500">for booking</div>
            </div>
            
            <div className="text-center p-3 bg-white rounded-lg">
              <div className="flex items-center justify-center gap-2 mb-2">
                <Gift className="h-4 w-4 text-red-500" />
                <span className="text-sm font-medium">Your Savings</span>
              </div>
              <div className="text-2xl font-bold text-red-600">${pricingOptimization.savings}</div>
              <div className="text-xs text-gray-500">with current offers</div>
            </div>
          </div>
          
          <div className="bg-white p-3 rounded-lg">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium">Market Demand</span>
              <Badge variant={pricingOptimization.demand === 'high' ? 'destructive' : 
                           pricingOptimization.demand === 'medium' ? 'default' : 'secondary'}>
                {pricingOptimization.demand.toUpperCase()}
              </Badge>
            </div>
            <Progress 
              value={pricingOptimization.demand === 'high' ? 80 : 
                    pricingOptimization.demand === 'medium' ? 50 : 25} 
              className="h-2"
            />
          </div>
        </CardContent>
      </Card>

      {/* Booking Configuration */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Booking Details */}
        <div className="lg:col-span-2 space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Booking Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium">Check-in</label>
                  <Input 
                    type="date" 
                    value={bookingState.checkIn}
                    onChange={(e) => setBookingState(prev => ({...prev, checkIn: e.target.value}))}
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">Check-out</label>
                  <Input 
                    type="date"
                    value={bookingState.checkOut}
                    onChange={(e) => setBookingState(prev => ({...prev, checkOut: e.target.value}))}
                  />
                </div>
              </div>
              
              <div>
                <label className="text-sm font-medium">Guests</label>
                <div className="flex items-center gap-3 mt-1">
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => setBookingState(prev => ({...prev, guests: Math.max(1, prev.guests - 1)}))}
                  >
                    -
                  </Button>
                  <span className="w-8 text-center">{bookingState.guests}</span>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => setBookingState(prev => ({...prev, guests: prev.guests + 1}))}
                  >
                    +
                  </Button>
                  <Users className="h-4 w-4 text-gray-400 ml-2" />
                </div>
              </div>

              {/* Advanced Options */}
              <div className="space-y-3 pt-4 border-t">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Shield className="h-4 w-4 text-blue-500" />
                    <span className="text-sm">Travel Insurance</span>
                    <Badge className="bg-blue-100 text-blue-700 text-xs">Recommended</Badge>
                  </div>
                  <Button
                    variant={bookingState.insurance ? "default" : "outline"}
                    size="sm"
                    onClick={() => setBookingState(prev => ({...prev, insurance: !prev.insurance}))}
                  >
                    {bookingState.insurance ? 'Added' : 'Add $12.50'}
                  </Button>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Split className="h-4 w-4 text-green-500" />
                    <span className="text-sm">Split Payment</span>
                    <Badge className="bg-green-100 text-green-700 text-xs">50% now, 50% later</Badge>
                  </div>
                  <Button
                    variant={bookingState.splitPayment ? "default" : "outline"}
                    size="sm"
                    onClick={() => setBookingState(prev => ({...prev, splitPayment: !prev.splitPayment}))}
                  >
                    {bookingState.splitPayment ? 'Enabled' : 'Enable'}
                  </Button>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Group className="h-4 w-4 text-purple-500" />
                    <span className="text-sm">Group Booking</span>
                    <Badge className="bg-purple-100 text-purple-700 text-xs">Split costs</Badge>
                  </div>
                  <Button
                    variant={bookingState.groupBooking ? "default" : "outline"}
                    size="sm"
                    onClick={() => setBookingState(prev => ({...prev, groupBooking: !prev.groupBooking}))}
                  >
                    {bookingState.groupBooking ? 'Active' : 'Setup'}
                  </Button>
                </div>
              </div>

              {/* Group Members */}
              {bookingState.groupBooking && (
                <div className="space-y-3 pt-4 border-t">
                  <div className="flex items-center justify-between">
                    <h4 className="font-medium">Group Members</h4>
                    <Button variant="outline" size="sm" onClick={addGroupMember}>
                      Add Member
                    </Button>
                  </div>
                  {groupMembers.map((member, index) => (
                    <div key={member.id} className="flex items-center gap-3 p-2 bg-gray-50 rounded">
                      <Input 
                        placeholder="Member name"
                        value={member.name}
                        onChange={(e) => {
                          const updated = [...groupMembers];
                          updated[index].name = e.target.value;
                          setGroupMembers(updated);
                        }}
                        className="flex-1"
                      />
                      <div className="text-sm font-medium">${member.share}</div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Price Summary */}
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Price Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-between">
                <span>${bookingState.basePrice} × 3 nights</span>
                <span>${bookingState.basePrice * 3}</span>
              </div>
              
              {/* Discounts */}
              {Object.entries(bookingState.discounts).map(([key, value]) => value > 0 && (
                <div key={key} className="flex justify-between text-green-600">
                  <span>{key.charAt(0).toUpperCase() + key.slice(1)} discount</span>
                  <span>-${value}</span>
                </div>
              ))}
              
              {/* Fees */}
              {Object.entries(bookingState.fees).map(([key, value]) => (
                <div key={key} className="flex justify-between text-sm text-gray-600">
                  <span>{key.charAt(0).toUpperCase() + key.slice(1)} fee</span>
                  <span>${value}</span>
                </div>
              ))}
              
              {bookingState.insurance && (
                <div className="flex justify-between text-sm text-gray-600">
                  <span>Travel insurance</span>
                  <span>$12.50</span>
                </div>
              )}
              
              <Separator />
              
              <div className="flex justify-between font-semibold text-lg">
                <span>Total</span>
                <span>${calculateTotal().toFixed(2)}</span>
              </div>

              {/* Split Payments */}
              {bookingState.splitPayment && (
                <div className="space-y-2 pt-2 border-t">
                  <div className="text-sm font-medium">Payment Schedule</div>
                  {calculateSplitPayments().map((payment, index) => (
                    <div key={index} className="flex justify-between text-sm">
                      <span>{payment.date}</span>
                      <span className={payment.status === 'due' ? 'text-orange-600 font-medium' : ''}>
                        ${payment.amount.toFixed(2)}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              {/* Instant Book Button */}
              <Button 
                className="w-full bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white"
                onClick={handleInstantBook}
                disabled={isBooking || !bookingState.checkIn || !bookingState.checkOut}
              >
                {isBooking ? (
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Processing...
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <Zap className="h-4 w-4" />
                    Instant Book - Reserve Now
                  </div>
                )}
              </Button>

              <div className="text-xs text-center text-gray-500 mt-2">
                <CheckCircle className="h-3 w-3 inline mr-1" />
                Free cancellation for 48 hours
              </div>
            </CardContent>
          </Card>

          {/* Trust & Safety */}
          <Card className="bg-green-50">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-3">
                <Shield className="h-5 w-5 text-green-600" />
                <span className="font-medium text-green-800">Verified & Secure</span>
              </div>
              <div className="space-y-2 text-xs text-green-700">
                <div className="flex items-center gap-2">
                  <CheckCircle className="h-3 w-3" />
                  <span>Identity verified host</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="h-3 w-3" />
                  <span>Secure payment processing</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="h-3 w-3" />
                  <span>24/7 customer support</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default AdvancedBookingSystem;