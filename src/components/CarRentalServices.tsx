import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { useLanguage } from './MultiLanguageSupport';
import { 
  Car,
  MapPin,
  Calendar,
  Clock,
  Users,
  Fuel,
  Shield,
  Star,
  DollarSign,
  Navigation,
  Key,
  CheckCircle,
  AlertCircle,
  Phone,
  MessageSquare,
  Camera,
  FileText,
  CreditCard,
  Smartphone,
  Globe,
  Truck,
  Bike,
  Zap,
  Award,
  TrendingUp,
  Search,
  Filter,
  Heart,
  Share2,
  Settings,
  Info
} from 'lucide-react';

interface Vehicle {
  id: string;
  make: string;
  model: string;
  year: number;
  type: 'economy' | 'compact' | 'midsize' | 'luxury' | 'suv' | 'van' | 'truck' | 'motorcycle' | 'electric';
  transmission: 'manual' | 'automatic';
  fuelType: 'gasoline' | 'diesel' | 'electric' | 'hybrid';
  seats: number;
  doors: number;
  image: string;
  features: string[];
  location: {
    city: string;
    country: string;
    address: string;
    coordinates: { lat: number; lng: number };
  };
  pricing: {
    perDay: number;
    perWeek: number;
    currency: string;
    deposit: number;
  };
  availability: {
    available: boolean;
    nextAvailable: Date;
    unavailableDates: Date[];
  };
  owner: {
    id: string;
    name: string;
    rating: number;
    reviewCount: number;
    verified: boolean;
    responseTime: string;
  };
  insurance: {
    included: boolean;
    coverage: string[];
    deductible: number;
  };
  ratings: {
    overall: number;
    cleanliness: number;
    performance: number;
    value: number;
    communication: number;
    reviewCount: number;
  };
  requirements: {
    minAge: number;
    licenseRequired: boolean;
    creditCardRequired: boolean;
    internationalLicense: boolean;
  };
}

interface RentalBooking {
  id: string;
  vehicleId: string;
  userId: string;
  pickupDate: Date;
  returnDate: Date;
  pickupLocation: string;
  returnLocation: string;
  totalCost: number;
  status: 'pending' | 'confirmed' | 'active' | 'completed' | 'cancelled';
  extras: {
    gps: boolean;
    childSeat: boolean;
    additionalDriver: boolean;
    insurance: boolean;
  };
  payment: {
    method: string;
    status: 'pending' | 'paid' | 'refunded';
    depositPaid: boolean;
  };
}

const CarRentalServices = () => {
  const { toast } = useToast();
  const { t, currentLanguage } = useLanguage();

  // Search and filter states
  const [searchLocation, setSearchLocation] = useState('');
  const [pickupDate, setPickupDate] = useState('');
  const [returnDate, setReturnDate] = useState('');
  const [vehicleType, setVehicleType] = useState('');
  const [priceRange, setPriceRange] = useState({ min: 0, max: 1000 });
  const [selectedVehicle, setSelectedVehicle] = useState<Vehicle | null>(null);
  const [bookingDialog, setBookingDialog] = useState(false);

  // Mock data for vehicles
  const [vehicles, setVehicles] = useState<Vehicle[]>([
    {
      id: 'car_001',
      make: 'Toyota',
      model: 'Corolla',
      year: 2023,
      type: 'compact',
      transmission: 'automatic',
      fuelType: 'gasoline',
      seats: 5,
      doors: 4,
      image: '/api/placeholder/400/250',
      features: ['Air Conditioning', 'Bluetooth', 'USB Charging', 'Backup Camera'],
      location: {
        city: 'Lomé',
        country: 'Togo',
        address: 'Downtown Lomé, Near Hotel 2 Février',
        coordinates: { lat: 6.1319, lng: 1.2228 }
      },
      pricing: {
        perDay: 45,
        perWeek: 280,
        currency: 'USD',
        deposit: 200
      },
      availability: {
        available: true,
        nextAvailable: new Date(),
        unavailableDates: []
      },
      owner: {
        id: 'host_001',
        name: 'Koffi Mensah',
        rating: 4.8,
        reviewCount: 127,
        verified: true,
        responseTime: '< 1 hour'
      },
      insurance: {
        included: true,
        coverage: ['Collision', 'Theft', 'Third Party'],
        deductible: 500
      },
      ratings: {
        overall: 4.7,
        cleanliness: 4.8,
        performance: 4.6,
        value: 4.9,
        communication: 4.8,
        reviewCount: 89
      },
      requirements: {
        minAge: 21,
        licenseRequired: true,
        creditCardRequired: true,
        internationalLicense: false
      }
    },
    {
      id: 'car_002',
      make: 'Mercedes-Benz',
      model: 'C-Class',
      year: 2024,
      type: 'luxury',
      transmission: 'automatic',
      fuelType: 'gasoline',
      seats: 5,
      doors: 4,
      image: '/api/placeholder/400/250',
      features: ['Premium Sound', 'Navigation', 'Leather Seats', 'Sunroof', 'Wi-Fi Hotspot'],
      location: {
        city: 'Accra',
        country: 'Ghana',
        address: 'Airport Area, Near Kotoka International',
        coordinates: { lat: 5.6037, lng: -0.1870 }
      },
      pricing: {
        perDay: 120,
        perWeek: 750,
        currency: 'USD',
        deposit: 800
      },
      availability: {
        available: true,
        nextAvailable: new Date(),
        unavailableDates: []
      },
      owner: {
        id: 'host_002',
        name: 'Akosua Dankwa',
        rating: 4.9,
        reviewCount: 203,
        verified: true,
        responseTime: '< 30 min'
      },
      insurance: {
        included: true,
        coverage: ['Comprehensive', 'Collision', 'Theft', 'Third Party'],
        deductible: 300
      },
      ratings: {
        overall: 4.9,
        cleanliness: 5.0,
        performance: 4.8,
        value: 4.7,
        communication: 4.9,
        reviewCount: 156
      },
      requirements: {
        minAge: 25,
        licenseRequired: true,
        creditCardRequired: true,
        internationalLicense: true
      }
    },
    {
      id: 'car_003',
      make: 'Nissan',
      model: 'Pathfinder',
      year: 2023,
      type: 'suv',
      transmission: 'automatic',
      fuelType: 'gasoline',
      seats: 7,
      doors: 4,
      image: '/api/placeholder/400/250',
      features: ['4WD', 'Roof Rack', 'Towing Package', '3rd Row Seating'],
      location: {
        city: 'Abidjan',
        country: 'Côte d\'Ivoire',
        address: 'Plateau District, Business Center',
        coordinates: { lat: 5.3600, lng: -4.0083 }
      },
      pricing: {
        perDay: 85,
        perWeek: 520,
        currency: 'USD',
        deposit: 400
      },
      availability: {
        available: false,
        nextAvailable: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
        unavailableDates: []
      },
      owner: {
        id: 'host_003',
        name: 'Ibrahim Koné',
        rating: 4.6,
        reviewCount: 94,
        verified: true,
        responseTime: '< 2 hours'
      },
      insurance: {
        included: true,
        coverage: ['Collision', 'Theft', 'Third Party'],
        deductible: 600
      },
      ratings: {
        overall: 4.6,
        cleanliness: 4.5,
        performance: 4.8,
        value: 4.6,
        communication: 4.5,
        reviewCount: 67
      },
      requirements: {
        minAge: 23,
        licenseRequired: true,
        creditCardRequired: true,
        internationalLicense: false
      }
    },
    {
      id: 'car_004',
      make: 'Tesla',
      model: 'Model 3',
      year: 2024,
      type: 'electric',
      transmission: 'automatic',
      fuelType: 'electric',
      seats: 5,
      doors: 4,
      image: '/api/placeholder/400/250',
      features: ['Autopilot', 'Supercharging', 'Premium Interior', 'Mobile Connectivity'],
      location: {
        city: 'Lagos',
        country: 'Nigeria',
        address: 'Victoria Island, Financial District',
        coordinates: { lat: 6.4281, lng: 3.4219 }
      },
      pricing: {
        perDay: 95,
        perWeek: 595,
        currency: 'USD',
        deposit: 500
      },
      availability: {
        available: true,
        nextAvailable: new Date(),
        unavailableDates: []
      },
      owner: {
        id: 'host_004',
        name: 'Adebayo Ogunleye',
        rating: 4.8,
        reviewCount: 178,
        verified: true,
        responseTime: '< 15 min'
      },
      insurance: {
        included: true,
        coverage: ['Comprehensive', 'Collision', 'Theft', 'Third Party'],
        deductible: 400
      },
      ratings: {
        overall: 4.8,
        cleanliness: 4.9,
        performance: 4.9,
        value: 4.6,
        communication: 4.8,
        reviewCount: 142
      },
      requirements: {
        minAge: 21,
        licenseRequired: true,
        creditCardRequired: true,
        internationalLicense: true
      }
    }
  ]);

  const [bookings, setBookings] = useState<RentalBooking[]>([]);
  const [filteredVehicles, setFilteredVehicles] = useState<Vehicle[]>(vehicles);

  // Filter vehicles based on search criteria
  useEffect(() => {
    let filtered = vehicles;

    if (searchLocation) {
      filtered = filtered.filter(vehicle => 
        vehicle.location.city.toLowerCase().includes(searchLocation.toLowerCase()) ||
        vehicle.location.country.toLowerCase().includes(searchLocation.toLowerCase())
      );
    }

    if (vehicleType) {
      filtered = filtered.filter(vehicle => vehicle.type === vehicleType);
    }

    filtered = filtered.filter(vehicle => 
      vehicle.pricing.perDay >= priceRange.min && 
      vehicle.pricing.perDay <= priceRange.max
    );

    setFilteredVehicles(filtered);
  }, [searchLocation, vehicleType, priceRange, vehicles]);

  const handleBookVehicle = async (vehicle: Vehicle) => {
    if (!pickupDate || !returnDate) {
      toast({
        title: "Missing Information",
        description: "Please select pickup and return dates",
        variant: "destructive"
      });
      return;
    }

    const days = Math.ceil((new Date(returnDate).getTime() - new Date(pickupDate).getTime()) / (1000 * 60 * 60 * 24));
    const totalCost = days * vehicle.pricing.perDay;

    const newBooking: RentalBooking = {
      id: `booking_${Date.now()}`,
      vehicleId: vehicle.id,
      userId: 'current_user',
      pickupDate: new Date(pickupDate),
      returnDate: new Date(returnDate),
      pickupLocation: vehicle.location.address,
      returnLocation: vehicle.location.address,
      totalCost,
      status: 'pending',
      extras: {
        gps: false,
        childSeat: false,
        additionalDriver: false,
        insurance: false
      },
      payment: {
        method: 'credit_card',
        status: 'pending',
        depositPaid: false
      }
    };

    setBookings(prev => [...prev, newBooking]);
    setBookingDialog(false);

    toast({
      title: "Booking Submitted!",
      description: `Your rental request for ${vehicle.make} ${vehicle.model} has been submitted. You'll receive confirmation shortly.`,
    });
  };

  const getVehicleTypeIcon = (type: string) => {
    switch (type) {
      case 'luxury': return <Award className="h-5 w-5" />;
      case 'suv': return <Truck className="h-5 w-5" />;
      case 'electric': return <Zap className="h-5 w-5" />;
      case 'motorcycle': return <Bike className="h-5 w-5" />;
      default: return <Car className="h-5 w-5" />;
    }
  };

  const getVehicleTypeBadge = (type: string) => {
    const colors = {
      economy: 'bg-green-100 text-green-800',
      compact: 'bg-blue-100 text-blue-800',
      midsize: 'bg-purple-100 text-purple-800',
      luxury: 'bg-yellow-100 text-yellow-800',
      suv: 'bg-orange-100 text-orange-800',
      electric: 'bg-green-100 text-green-800',
      van: 'bg-gray-100 text-gray-800',
      truck: 'bg-red-100 text-red-800'
    };
    return colors[type as keyof typeof colors] || 'bg-gray-100 text-gray-800';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white p-6 rounded-lg">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold mb-2">🚗 WEZON Car Rental Services</h1>
            <p className="text-blue-100">Rent vehicles across West Africa with confidence</p>
          </div>
          <div className="text-right">
            <div className="text-2xl font-bold">{filteredVehicles.length}</div>
            <div className="text-sm text-blue-100">Available Vehicles</div>
          </div>
        </div>
      </div>

      {/* Search and Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Search className="h-5 w-5" />
            Search & Filter Vehicles
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <Label htmlFor="location">Pickup Location</Label>
              <div className="relative">
                <MapPin className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <Input
                  id="location"
                  placeholder="City or Country"
                  value={searchLocation}
                  onChange={(e) => setSearchLocation(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            <div>
              <Label htmlFor="pickup">Pickup Date</Label>
              <div className="relative">
                <Calendar className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <Input
                  id="pickup"
                  type="date"
                  value={pickupDate}
                  onChange={(e) => setPickupDate(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            <div>
              <Label htmlFor="return">Return Date</Label>
              <div className="relative">
                <Calendar className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <Input
                  id="return"
                  type="date"
                  value={returnDate}
                  onChange={(e) => setReturnDate(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            <div>
              <Label htmlFor="type">Vehicle Type</Label>
              <Select value={vehicleType} onValueChange={setVehicleType}>
                <SelectTrigger>
                  <SelectValue placeholder="Any Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">Any Type</SelectItem>
                  <SelectItem value="economy">Economy</SelectItem>
                  <SelectItem value="compact">Compact</SelectItem>
                  <SelectItem value="midsize">Midsize</SelectItem>
                  <SelectItem value="luxury">Luxury</SelectItem>
                  <SelectItem value="suv">SUV</SelectItem>
                  <SelectItem value="electric">Electric</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Vehicle Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredVehicles.map((vehicle) => (
          <Card key={vehicle.id} className="group hover:shadow-xl transition-all duration-300 overflow-hidden">
            <div className="relative">
              <img 
                src={vehicle.image} 
                alt={`${vehicle.make} ${vehicle.model}`}
                className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
              />
              <div className="absolute top-3 left-3">
                <Badge className={getVehicleTypeBadge(vehicle.type)}>
                  {getVehicleTypeIcon(vehicle.type)}
                  <span className="ml-1 capitalize">{vehicle.type}</span>
                </Badge>
              </div>
              <div className="absolute top-3 right-3">
                {!vehicle.availability.available && (
                  <Badge className="bg-red-500 text-white">Unavailable</Badge>
                )}
              </div>
            </div>
            
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center justify-between">
                <span>{vehicle.make} {vehicle.model}</span>
                <span className="text-lg font-bold text-blue-600">
                  ${vehicle.pricing.perDay}/day
                </span>
              </CardTitle>
              <div className="flex items-center gap-4 text-sm text-gray-600">
                <div className="flex items-center gap-1">
                  <Users className="h-4 w-4" />
                  {vehicle.seats} seats
                </div>
                <div className="flex items-center gap-1">
                  <Fuel className="h-4 w-4" />
                  {vehicle.fuelType}
                </div>
                <div className="flex items-center gap-1">
                  <Settings className="h-4 w-4" />
                  {vehicle.transmission}
                </div>
              </div>
            </CardHeader>

            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-1">
                    <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                    <span className="font-medium">{vehicle.ratings.overall}</span>
                  </div>
                  <span className="text-sm text-gray-600">
                    ({vehicle.ratings.reviewCount} reviews)
                  </span>
                </div>
                {vehicle.owner.verified && (
                  <Badge className="bg-green-100 text-green-800 text-xs">
                    <CheckCircle className="h-3 w-3 mr-1" />
                    Verified
                  </Badge>
                )}
              </div>

              <div className="text-sm text-gray-600">
                <div className="flex items-center gap-2 mb-1">
                  <MapPin className="h-4 w-4" />
                  {vehicle.location.city}, {vehicle.location.country}
                </div>
                <div className="flex items-center gap-2">
                  <Shield className="h-4 w-4" />
                  Insurance included • ${vehicle.pricing.deposit} deposit
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Button 
                  className="flex-1"
                  onClick={() => {
                    setSelectedVehicle(vehicle);
                    setBookingDialog(true);
                  }}
                  disabled={!vehicle.availability.available}
                >
                  {vehicle.availability.available ? 'Book Now' : 'Unavailable'}
                </Button>
                <Button variant="outline" size="sm">
                  <Heart className="h-4 w-4" />
                </Button>
                <Button variant="outline" size="sm">
                  <Share2 className="h-4 w-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Booking Dialog */}
      <Dialog open={bookingDialog} onOpenChange={setBookingDialog}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Car className="h-5 w-5" />
              Book {selectedVehicle?.make} {selectedVehicle?.model}
            </DialogTitle>
          </DialogHeader>
          
          {selectedVehicle && (
            <div className="space-y-6">
              <div className="flex items-center gap-4">
                <img 
                  src={selectedVehicle.image} 
                  alt={`${selectedVehicle.make} ${selectedVehicle.model}`}
                  className="w-20 h-16 object-cover rounded"
                />
                <div>
                  <h3 className="font-semibold">{selectedVehicle.make} {selectedVehicle.model}</h3>
                  <p className="text-sm text-gray-600">{selectedVehicle.location.city}, {selectedVehicle.location.country}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Pickup Date & Time</Label>
                  <Input type="datetime-local" value={pickupDate} onChange={(e) => setPickupDate(e.target.value)} />
                </div>
                <div>
                  <Label>Return Date & Time</Label>
                  <Input type="datetime-local" value={returnDate} onChange={(e) => setReturnDate(e.target.value)} />
                </div>
              </div>

              <div className="bg-gray-50 p-4 rounded-lg">
                <h4 className="font-semibold mb-3">Rental Summary</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span>Daily Rate</span>
                    <span>${selectedVehicle.pricing.perDay}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Deposit (Refundable)</span>
                    <span>${selectedVehicle.pricing.deposit}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Insurance</span>
                    <span className="text-green-600">Included</span>
                  </div>
                  <hr />
                  <div className="flex justify-between font-semibold">
                    <span>Total per day</span>
                    <span>${selectedVehicle.pricing.perDay}</span>
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <h4 className="font-semibold">Requirements</h4>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    Min age: {selectedVehicle.requirements.minAge}
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    Valid driving license
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    Credit card required
                  </div>
                  {selectedVehicle.requirements.internationalLicense && (
                    <div className="flex items-center gap-2">
                      <AlertCircle className="h-4 w-4 text-orange-500" />
                      International license
                    </div>
                  )}
                </div>
              </div>

              <div className="flex gap-3">
                <Button 
                  className="flex-1 bg-blue-600 hover:bg-blue-700"
                  onClick={() => handleBookVehicle(selectedVehicle)}
                >
                  Confirm Booking
                </Button>
                <Button variant="outline" onClick={() => setBookingDialog(false)}>
                  Cancel
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* My Bookings */}
      {bookings.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              My Car Rental Bookings
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {bookings.map((booking) => {
                const vehicle = vehicles.find(v => v.id === booking.vehicleId);
                return (
                  <Card key={booking.id} className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className="w-16 h-12 bg-gray-200 rounded flex items-center justify-center">
                          <Car className="h-6 w-6 text-gray-500" />
                        </div>
                        <div>
                          <h4 className="font-semibold">{vehicle?.make} {vehicle?.model}</h4>
                          <p className="text-sm text-gray-600">
                            {booking.pickupDate.toLocaleDateString()} - {booking.returnDate.toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <Badge className={`${
                          booking.status === 'confirmed' ? 'bg-green-500 text-white' :
                          booking.status === 'pending' ? 'bg-orange-500 text-white' :
                          'bg-gray-500 text-white'
                        }`}>
                          {booking.status.toUpperCase()}
                        </Badge>
                        <div className="text-lg font-bold mt-1">${booking.totalCost}</div>
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default CarRentalServices;