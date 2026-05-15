import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Slider } from "@/components/ui/slider";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useLanguage } from '@/components/MultiLanguageSupport';
import { SEOHead } from '@/components/optimization/SEOHead';
import Header from '@/components/Header';
import { 
  Car,
  MapPin,
  Calendar,
  Users,
  Fuel,
  Star,
  Search,
  Filter,
  Heart,
  Share2,
  Award,
  Truck,
  Zap,
  Bike,
  ChevronDown,
  X,
  CheckCircle,
  Clock,
  Settings
} from 'lucide-react';
import { SafetyInspectedBadge } from '@/components/VerificationBadge';
import { CurrencyDisplay } from '@/components/CurrencyDisplay';

interface Vehicle {
  id: string;
  owner_id: string;
  make: string;
  model: string;
  year: number;
  vehicle_type: string;
  transmission: string;
  fuel_type: string;
  seats: number;
  doors: number;
  images: string[];
  features: string[];
  city: string;
  country: string;
  address: string;
  price_per_day: number;
  price_per_week: number | null;
  currency: string;
  deposit: number;
  is_available: boolean;
  insurance_included: boolean;
  insurance_coverage: string[];
  insurance_deductible: number;
  min_age: number;
  rating: number;
  review_count: number;
  is_verified: boolean;
}

const CarRentals = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { t } = useLanguage();
  
  // State
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [filteredVehicles, setFilteredVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);
  
  // Search & Filter State
  const [searchLocation, setSearchLocation] = useState('');
  const [pickupDate, setPickupDate] = useState('');
  const [returnDate, setReturnDate] = useState('');
  const [vehicleType, setVehicleType] = useState('all');
  const [priceRange, setPriceRange] = useState([0, 500000]);
  const [showFilters, setShowFilters] = useState(false);
  const [transmission, setTransmission] = useState('all');
  const [fuelType, setFuelType] = useState('all');
  const [minSeats, setMinSeats] = useState(0);
  
  // Booking State
  const [selectedVehicle, setSelectedVehicle] = useState<Vehicle | null>(null);
  const [bookingDialog, setBookingDialog] = useState(false);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [extras, setExtras] = useState({
    gps: false,
    childSeat: false,
    additionalDriver: false,
    fullInsurance: false
  });
  
  // Drop-off location state
  const [dropOffType, setDropOffType] = useState<'same' | 'in-person' | 'airport' | 'port' | 'custom'>('same');
  const [customDropOffLocation, setCustomDropOffLocation] = useState('');
  
  // Favorites
  const [favorites, setFavorites] = useState<string[]>([]);

  // Mock data for initial display
  const mockVehicles: Vehicle[] = [
    {
      id: 'v1',
      owner_id: 'owner1',
      make: 'Toyota',
      model: 'Corolla',
      year: 2023,
      vehicle_type: 'compact',
      transmission: 'automatic',
      fuel_type: 'gasoline',
      seats: 5,
      doors: 4,
      images: ['https://images.unsplash.com/photo-1590362891991-f776e747a588?w=400'],
      features: ['Climatisation', 'Bluetooth', 'USB', 'Caméra de recul'],
      city: 'Lomé',
      country: 'Togo',
      address: 'Centre-ville Lomé',
      price_per_day: 35000,
      price_per_week: 210000,
      currency: 'XOF',
      deposit: 100000,
      is_available: true,
      insurance_included: true,
      insurance_coverage: ['Collision', 'Vol', 'Tiers'],
      insurance_deductible: 50000,
      min_age: 21,
      rating: 4.8,
      review_count: 127,
      is_verified: true
    },
    {
      id: 'v2',
      owner_id: 'owner2',
      make: 'Mercedes-Benz',
      model: 'Classe C',
      year: 2024,
      vehicle_type: 'luxury',
      transmission: 'automatic',
      fuel_type: 'gasoline',
      seats: 5,
      doors: 4,
      images: ['https://images.unsplash.com/photo-1617531653332-bd46c24f2068?w=400'],
      features: ['Cuir', 'Toit ouvrant', 'Navigation GPS', 'Sièges chauffants'],
      city: 'Accra',
      country: 'Ghana',
      address: 'Airport City',
      price_per_day: 95000,
      price_per_week: 570000,
      currency: 'XOF',
      deposit: 300000,
      is_available: true,
      insurance_included: true,
      insurance_coverage: ['Tous risques'],
      insurance_deductible: 100000,
      min_age: 25,
      rating: 4.9,
      review_count: 89,
      is_verified: true
    },
    {
      id: 'v3',
      owner_id: 'owner3',
      make: 'Nissan',
      model: 'Pathfinder',
      year: 2023,
      vehicle_type: 'suv',
      transmission: 'automatic',
      fuel_type: 'diesel',
      seats: 7,
      doors: 4,
      images: ['https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?w=400'],
      features: ['4x4', 'Galerie de toit', '3ème rangée', 'Attelage'],
      city: 'Abidjan',
      country: 'Côte d\'Ivoire',
      address: 'Plateau',
      price_per_day: 65000,
      price_per_week: 390000,
      currency: 'XOF',
      deposit: 200000,
      is_available: true,
      insurance_included: true,
      insurance_coverage: ['Collision', 'Vol'],
      insurance_deductible: 75000,
      min_age: 23,
      rating: 4.6,
      review_count: 54,
      is_verified: true
    },
    {
      id: 'v4',
      owner_id: 'owner4',
      make: 'Tesla',
      model: 'Model 3',
      year: 2024,
      vehicle_type: 'electric',
      transmission: 'automatic',
      fuel_type: 'electric',
      seats: 5,
      doors: 4,
      images: ['https://images.unsplash.com/photo-1560958089-b8a1929cea89?w=400'],
      features: ['Autopilot', 'Supercharger', 'Écran tactile', 'Premium Audio'],
      city: 'Lagos',
      country: 'Nigeria',
      address: 'Victoria Island',
      price_per_day: 85000,
      price_per_week: 510000,
      currency: 'XOF',
      deposit: 250000,
      is_available: true,
      insurance_included: true,
      insurance_coverage: ['Tous risques'],
      insurance_deductible: 80000,
      min_age: 21,
      rating: 4.7,
      review_count: 42,
      is_verified: true
    },
    {
      id: 'v5',
      owner_id: 'owner5',
      make: 'Toyota',
      model: 'Hilux',
      year: 2022,
      vehicle_type: 'truck',
      transmission: 'manual',
      fuel_type: 'diesel',
      seats: 5,
      doors: 4,
      images: ['https://images.unsplash.com/photo-1559416523-140ddc3d238c?w=400'],
      features: ['4x4', 'Benne', 'Climatisation', 'Radio'],
      city: 'Lomé',
      country: 'Togo',
      address: 'Zone Portuaire',
      price_per_day: 55000,
      price_per_week: 330000,
      currency: 'XOF',
      deposit: 150000,
      is_available: true,
      insurance_included: true,
      insurance_coverage: ['Collision', 'Vol', 'Tiers'],
      insurance_deductible: 60000,
      min_age: 23,
      rating: 4.5,
      review_count: 38,
      is_verified: false
    },
    {
      id: 'v6',
      owner_id: 'owner6',
      make: 'Honda',
      model: 'Africa Twin',
      year: 2023,
      vehicle_type: 'motorcycle',
      transmission: 'manual',
      fuel_type: 'gasoline',
      seats: 2,
      doors: 0,
      images: ['https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400'],
      features: ['ABS', 'GPS', 'Valises', 'Protection'],
      city: 'Accra',
      country: 'Ghana',
      address: 'Osu',
      price_per_day: 25000,
      price_per_week: 150000,
      currency: 'XOF',
      deposit: 75000,
      is_available: true,
      insurance_included: true,
      insurance_coverage: ['Collision', 'Vol'],
      insurance_deductible: 40000,
      min_age: 21,
      rating: 4.9,
      review_count: 67,
      is_verified: true
    }
  ];

  useEffect(() => {
    checkUser();
    fetchVehicles();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [vehicles, searchLocation, vehicleType, priceRange, transmission, fuelType, minSeats]);

  const checkUser = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    setUser(user);
  };

  const fetchVehicles = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('vehicles')
        .select('*')
        .eq('is_active', true)
        .eq('is_available', true);

      if (error) throw error;
      
      // Use real data if available, otherwise use mock data
      if (data && data.length > 0) {
        setVehicles(data);
      } else {
        setVehicles(mockVehicles);
      }
    } catch (error) {
      console.error('Error fetching vehicles:', error);
      setVehicles(mockVehicles);
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = [...vehicles];

    if (searchLocation) {
      const search = searchLocation.toLowerCase();
      filtered = filtered.filter(v => 
        v.city.toLowerCase().includes(search) || 
        v.country.toLowerCase().includes(search)
      );
    }

    if (vehicleType && vehicleType !== 'all') {
      filtered = filtered.filter(v => v.vehicle_type === vehicleType);
    }

    if (transmission && transmission !== 'all') {
      filtered = filtered.filter(v => v.transmission === transmission);
    }

    if (fuelType && fuelType !== 'all') {
      filtered = filtered.filter(v => v.fuel_type === fuelType);
    }

    if (minSeats > 0) {
      filtered = filtered.filter(v => v.seats >= minSeats);
    }

    filtered = filtered.filter(v => 
      v.price_per_day >= priceRange[0] && v.price_per_day <= priceRange[1]
    );

    setFilteredVehicles(filtered);
  };

  const toggleFavorite = (vehicleId: string) => {
    setFavorites(prev => 
      prev.includes(vehicleId) 
        ? prev.filter(id => id !== vehicleId)
        : [...prev, vehicleId]
    );
  };

  // Calculate minimum pickup date (5 days in advance)
  const getMinPickupDate = () => {
    const minDate = new Date();
    minDate.setDate(minDate.getDate() + 5);
    return minDate.toISOString().split('T')[0];
  };

  // Get drop-off location based on type
  const getDropOffLocation = () => {
    switch (dropOffType) {
      case 'same':
        return selectedVehicle?.address || `${selectedVehicle?.city}, ${selectedVehicle?.country}`;
      case 'in-person':
        return 'Remise en personne';
      case 'airport':
        return 'Aéroport';
      case 'port':
        return 'Parking du port';
      case 'custom':
        return customDropOffLocation;
      default:
        return selectedVehicle?.address || '';
    }
  };

  const handleBooking = async () => {
    if (!user) {
      toast({
        title: "Connexion requise",
        description: "Veuillez vous connecter pour effectuer une réservation",
        variant: "destructive"
      });
      navigate('/auth');
      return;
    }

    if (!pickupDate || !returnDate) {
      toast({
        title: "Dates manquantes",
        description: "Veuillez sélectionner les dates de prise en charge et de retour",
        variant: "destructive"
      });
      return;
    }

    // Validate 5-day advance booking
    const minDate = new Date();
    minDate.setDate(minDate.getDate() + 5);
    if (new Date(pickupDate) < minDate) {
      toast({
        title: "Réservation trop proche",
        description: "Les véhicules doivent être réservés au moins 5 jours à l'avance",
        variant: "destructive"
      });
      return;
    }

    // Validate drop-off location for custom type
    if (dropOffType === 'custom' && !customDropOffLocation.trim()) {
      toast({
        title: "Lieu de retour requis",
        description: "Veuillez indiquer le lieu de retour souhaité",
        variant: "destructive"
      });
      return;
    }

    if (!selectedVehicle) return;

    setBookingLoading(true);

    try {
      const pickup = new Date(pickupDate);
      const returnD = new Date(returnDate);
      const days = Math.ceil((returnD.getTime() - pickup.getTime()) / (1000 * 60 * 60 * 24));
      
      if (days <= 0) {
        toast({
          title: "Dates invalides",
          description: "La date de retour doit être après la date de prise en charge",
          variant: "destructive"
        });
        setBookingLoading(false);
        return;
      }

      const totalPrice = days * selectedVehicle.price_per_day;
      const dropOffLocation = getDropOffLocation();

      const { data, error } = await supabase
        .from('vehicle_bookings')
        .insert({
          vehicle_id: selectedVehicle.id,
          renter_id: user.id,
          owner_id: selectedVehicle.owner_id,
          pickup_date: pickupDate,
          return_date: returnDate,
          pickup_location: selectedVehicle.address || `${selectedVehicle.city}, ${selectedVehicle.country}`,
          return_location: dropOffLocation,
          total_days: days,
          daily_rate: selectedVehicle.price_per_day,
          total_price: totalPrice,
          deposit_amount: selectedVehicle.deposit,
          currency: selectedVehicle.currency,
          extras: { ...extras, dropOffType, customDropOffLocation }
        })
        .select()
        .single();

      if (error) throw error;

      toast({
        title: "Réservation envoyée! 🎉",
        description: `Votre demande pour ${selectedVehicle.make} ${selectedVehicle.model} a été envoyée. Le propriétaire a 72h pour confirmer.`,
      });

      setBookingDialog(false);
      setSelectedVehicle(null);
      setExtras({ gps: false, childSeat: false, additionalDriver: false, fullInsurance: false });
      setDropOffType('same');
      setCustomDropOffLocation('');
    } catch (error) {
      console.error('Booking error:', error);
      toast({
        title: "Erreur de réservation",
        description: "Une erreur est survenue. Veuillez réessayer.",
        variant: "destructive"
      });
    } finally {
      setBookingLoading(false);
    }
  };

  const getVehicleTypeIcon = (type: string) => {
    switch (type) {
      case 'luxury': return <Award className="h-4 w-4" />;
      case 'suv': return <Truck className="h-4 w-4" />;
      case 'electric': return <Zap className="h-4 w-4" />;
      case 'motorcycle': return <Bike className="h-4 w-4" />;
      case 'truck': return <Truck className="h-4 w-4" />;
      default: return <Car className="h-4 w-4" />;
    }
  };

  const getVehicleTypeBadge = (type: string) => {
    const styles: Record<string, string> = {
      economy: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
      compact: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
      midsize: 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400',
      luxury: 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400',
      suv: 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400',
      electric: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400',
      truck: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400',
      motorcycle: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/30 dark:text-indigo-400'
    };
    return styles[type] || 'bg-muted text-muted-foreground';
  };

  const formatPrice = (price: number, currency: string = 'XOF') => {
    return new Intl.NumberFormat('fr-FR', { 
      style: 'decimal',
      maximumFractionDigits: 0
    }).format(price) + ' ' + currency;
  };

  const calculateTotalPrice = () => {
    if (!selectedVehicle || !pickupDate || !returnDate) return 0;
    const days = Math.ceil(
      (new Date(returnDate).getTime() - new Date(pickupDate).getTime()) / (1000 * 60 * 60 * 24)
    );
    let total = days * selectedVehicle.price_per_day;
    if (extras.gps) total += days * 2500;
    if (extras.childSeat) total += days * 3000;
    if (extras.additionalDriver) total += days * 5000;
    if (extras.fullInsurance) total += days * 10000;
    return total;
  };

  return (
    <div className="min-h-screen bg-background">
      <SEOHead
        title="Location de Voitures en Afrique de l'Ouest | Wezon"
        description="Louez voitures, SUV et motos entre particuliers au Togo, Bénin, Ghana et Côte d'Ivoire. Assurance incluse, prise en charge à l'aéroport."
        keywords="location voiture Lomé, location voiture Cotonou, car rental West Africa, Turo Afrique"
      />
      <Header />
      
      {/* Hero Search Section */}
      <div className="bg-gradient-to-br from-primary/90 to-primary text-primary-foreground py-8 md:py-12">
        <div className="container mx-auto px-4">
          <div className="text-center mb-6">
            <h1 className="text-2xl md:text-4xl font-bold mb-2">🚗 Location de Voitures</h1>
            <p className="text-primary-foreground/80 text-sm md:text-base">
              Louez des véhicules entre particuliers à travers l'Afrique de l'Ouest
            </p>
          </div>
          
          {/* Search Bar */}
          <Card className="max-w-4xl mx-auto">
            <CardContent className="p-4">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                <div className="relative">
                  <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Ville ou pays"
                    value={searchLocation}
                    onChange={(e) => setSearchLocation(e.target.value)}
                    className="pl-10"
                  />
                </div>
                <div className="relative">
                  <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    type="date"
                    placeholder="Date de prise"
                    value={pickupDate}
                    onChange={(e) => setPickupDate(e.target.value)}
                    className="pl-10"
                    min={getMinPickupDate()}
                  />
                  <p className="text-xs text-muted-foreground mt-1 ml-1">Min. 5 jours à l'avance</p>
                </div>
                <div className="relative">
                  <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    type="date"
                    placeholder="Date de retour"
                    value={returnDate}
                    onChange={(e) => setReturnDate(e.target.value)}
                    className="pl-10"
                    min={pickupDate || new Date().toISOString().split('T')[0]}
                  />
                </div>
                <Button 
                  onClick={() => setShowFilters(!showFilters)}
                  variant="outline"
                  className="flex items-center gap-2"
                >
                  <Filter className="h-4 w-4" />
                  Filtres
                  <ChevronDown className={`h-4 w-4 transition-transform ${showFilters ? 'rotate-180' : ''}`} />
                </Button>
              </div>
              
              {/* Expanded Filters */}
              {showFilters && (
                <div className="mt-4 pt-4 border-t grid grid-cols-2 md:grid-cols-5 gap-3">
                  <Select value={vehicleType} onValueChange={setVehicleType}>
                    <SelectTrigger>
                      <SelectValue placeholder="Type de véhicule" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Tous types</SelectItem>
                      <SelectItem value="economy">Économique</SelectItem>
                      <SelectItem value="compact">Compacte</SelectItem>
                      <SelectItem value="midsize">Berline</SelectItem>
                      <SelectItem value="suv">SUV</SelectItem>
                      <SelectItem value="luxury">Luxe</SelectItem>
                      <SelectItem value="electric">Électrique</SelectItem>
                      <SelectItem value="truck">Pick-up</SelectItem>
                      <SelectItem value="motorcycle">Moto</SelectItem>
                    </SelectContent>
                  </Select>
                  
                  <Select value={transmission} onValueChange={setTransmission}>
                    <SelectTrigger>
                      <SelectValue placeholder="Transmission" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Toutes</SelectItem>
                      <SelectItem value="automatic">Automatique</SelectItem>
                      <SelectItem value="manual">Manuelle</SelectItem>
                    </SelectContent>
                  </Select>
                  
                  <Select value={fuelType} onValueChange={setFuelType}>
                    <SelectTrigger>
                      <SelectValue placeholder="Carburant" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Tous</SelectItem>
                      <SelectItem value="gasoline">Essence</SelectItem>
                      <SelectItem value="diesel">Diesel</SelectItem>
                      <SelectItem value="electric">Électrique</SelectItem>
                      <SelectItem value="hybrid">Hybride</SelectItem>
                    </SelectContent>
                  </Select>
                  
                  <div className="col-span-2">
                    <Label className="text-xs text-muted-foreground mb-1 block">
                      Prix/jour: {formatPrice(priceRange[0])} - {formatPrice(priceRange[1])}
                    </Label>
                    <Slider
                      value={priceRange}
                      onValueChange={setPriceRange}
                      min={0}
                      max={500000}
                      step={5000}
                      className="mt-2"
                    />
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
      
      {/* Results Section */}
      <div className="container mx-auto px-4 py-6">
        <div className="flex items-center justify-between mb-4">
          <p className="text-muted-foreground text-sm">
            {filteredVehicles.length} véhicule{filteredVehicles.length !== 1 ? 's' : ''} disponible{filteredVehicles.length !== 1 ? 's' : ''}
          </p>
          <Select defaultValue="recommended">
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Trier par" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="recommended">Recommandés</SelectItem>
              <SelectItem value="price-low">Prix croissant</SelectItem>
              <SelectItem value="price-high">Prix décroissant</SelectItem>
              <SelectItem value="rating">Meilleures notes</SelectItem>
            </SelectContent>
          </Select>
        </div>
        
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <Card key={i} className="overflow-hidden animate-pulse">
                <div className="h-48 bg-muted" />
                <CardContent className="p-4 space-y-3">
                  <div className="h-5 bg-muted rounded w-2/3" />
                  <div className="h-4 bg-muted rounded w-1/2" />
                  <div className="h-4 bg-muted rounded w-1/3" />
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredVehicles.map((vehicle) => (
              <Card 
                key={vehicle.id} 
                className="overflow-hidden group hover:shadow-lg transition-all duration-300 cursor-pointer"
                onClick={() => {
                  setSelectedVehicle(vehicle);
                  setBookingDialog(true);
                }}
              >
                {/* Image */}
                <div className="relative h-48 overflow-hidden">
                  <img 
                    src={vehicle.images[0] || 'https://images.unsplash.com/photo-1494976388531-d1058494cdd8?w=400'} 
                    alt={`${vehicle.make} ${vehicle.model}`}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  
                  {/* Badges */}
                  <div className="absolute top-2 left-2 flex gap-1.5">
                    <Badge className={getVehicleTypeBadge(vehicle.vehicle_type)}>
                      {getVehicleTypeIcon(vehicle.vehicle_type)}
                      <span className="ml-1 capitalize">{vehicle.vehicle_type}</span>
                    </Badge>
                    {vehicle.is_verified && (
                      <SafetyInspectedBadge 
                        isInspected={true} 
                        rating={vehicle.rating >= 4.5 ? 5 : 4}
                        size="sm" 
                      />
                    )}
                  </div>
                  
                  {/* Favorite & Share */}
                  <div className="absolute top-2 right-2 flex gap-1.5">
                    <Button
                      size="icon"
                      variant="secondary"
                      className="h-8 w-8 rounded-full bg-background/80 backdrop-blur-sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleFavorite(vehicle.id);
                      }}
                    >
                      <Heart 
                        className={`h-4 w-4 ${favorites.includes(vehicle.id) ? 'fill-red-500 text-red-500' : ''}`} 
                      />
                    </Button>
                    <Button
                      size="icon"
                      variant="secondary"
                      className="h-8 w-8 rounded-full bg-background/80 backdrop-blur-sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        navigator.share?.({
                          title: `${vehicle.make} ${vehicle.model}`,
                          url: window.location.href
                        });
                      }}
                    >
                      <Share2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
                
                {/* Content */}
                <CardContent className="p-4">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <h3 className="font-semibold text-lg">
                        {vehicle.make} {vehicle.model}
                      </h3>
                      <p className="text-muted-foreground text-sm flex items-center gap-1">
                        <MapPin className="h-3 w-3" />
                        {vehicle.city}, {vehicle.country}
                      </p>
                    </div>
                    <div className="flex items-center gap-1 text-amber-500">
                      <Star className="h-4 w-4 fill-current" />
                      <span className="font-medium">{vehicle.rating}</span>
                      <span className="text-muted-foreground text-xs">({vehicle.review_count})</span>
                    </div>
                  </div>
                  
                  {/* Features */}
                  <div className="flex flex-wrap gap-2 mb-3 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <Users className="h-3 w-3" />
                      {vehicle.seats} places
                    </span>
                    <span className="flex items-center gap-1">
                      <Settings className="h-3 w-3" />
                      {vehicle.transmission === 'automatic' ? 'Auto' : 'Manuel'}
                    </span>
                    <span className="flex items-center gap-1">
                      <Fuel className="h-3 w-3" />
                      {vehicle.fuel_type === 'gasoline' ? 'Essence' : 
                       vehicle.fuel_type === 'diesel' ? 'Diesel' : 
                       vehicle.fuel_type === 'electric' ? 'Électrique' : 'Hybride'}
                    </span>
                    {vehicle.insurance_included && (
                      <span className="flex items-center gap-1 text-green-600">
                        <CheckCircle className="h-3 w-3" />
                        Assuré
                      </span>
                    )}
                  </div>
                  
                  {/* Price */}
                  <div className="flex items-center justify-between pt-3 border-t">
                    <div>
                      <CurrencyDisplay
                        amount={vehicle.price_per_day}
                        showPerNight={false}
                        priceClassName="text-xl font-bold text-primary"
                        unitClassName="text-muted-foreground text-sm"
                      />
                      <span className="text-muted-foreground text-sm">/jour</span>
                    </div>
                    <Button size="sm">
                      Réserver
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
        
        {!loading && filteredVehicles.length === 0 && (
          <div className="text-center py-12">
            <Car className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium mb-2">Aucun véhicule trouvé</h3>
            <p className="text-muted-foreground mb-4">
              Essayez de modifier vos critères de recherche
            </p>
            <Button variant="outline" onClick={() => {
              setSearchLocation('');
              setVehicleType('all');
              setTransmission('all');
              setFuelType('all');
              setPriceRange([0, 500000]);
            }}>
              Réinitialiser les filtres
            </Button>
          </div>
        )}
      </div>
      
      {/* Booking Dialog */}
      <Dialog open={bookingDialog} onOpenChange={setBookingDialog}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Car className="h-5 w-5" />
              Réserver ce véhicule
            </DialogTitle>
          </DialogHeader>
          
          {selectedVehicle && (
            <div className="space-y-4">
              {/* Vehicle Summary */}
              <div className="flex gap-4 p-3 bg-muted/50 rounded-lg">
                <img 
                  src={selectedVehicle.images[0] || 'https://images.unsplash.com/photo-1494976388531-d1058494cdd8?w=100'} 
                  alt={selectedVehicle.make}
                  className="w-24 h-16 object-cover rounded"
                />
                <div>
                  <h4 className="font-semibold">{selectedVehicle.make} {selectedVehicle.model}</h4>
                  <p className="text-sm text-muted-foreground">{selectedVehicle.city}, {selectedVehicle.country}</p>
                  <div className="flex items-center gap-1 text-amber-500 text-sm">
                    <Star className="h-3 w-3 fill-current" />
                    {selectedVehicle.rating} ({selectedVehicle.review_count} avis)
                  </div>
                </div>
              </div>
              
              {/* Dates */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label>Date de prise en charge</Label>
                  <Input
                    type="date"
                    value={pickupDate}
                    onChange={(e) => setPickupDate(e.target.value)}
                    min={getMinPickupDate()}
                  />
                  <p className="text-xs text-muted-foreground mt-1">Min. 5 jours à l'avance</p>
                </div>
                <div>
                  <Label>Date de retour</Label>
                  <Input
                    type="date"
                    value={returnDate}
                    onChange={(e) => setReturnDate(e.target.value)}
                    min={pickupDate || getMinPickupDate()}
                  />
                </div>
              </div>
              
              {/* Drop-off Location - Required */}
              <div className="space-y-2">
                <Label className="flex items-center gap-1">
                  Lieu de retour du véhicule <span className="text-destructive">*</span>
                </Label>
                <Select value={dropOffType} onValueChange={(value: typeof dropOffType) => setDropOffType(value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Sélectionnez le lieu de retour" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="same">Même lieu que la prise en charge</SelectItem>
                    <SelectItem value="in-person">Remise en personne</SelectItem>
                    <SelectItem value="airport">Dépôt à l'aéroport</SelectItem>
                    <SelectItem value="port">Parking du port</SelectItem>
                    <SelectItem value="custom">Autre lieu (à préciser)</SelectItem>
                  </SelectContent>
                </Select>
                
                {dropOffType === 'custom' && (
                  <Input
                    placeholder="Indiquez l'adresse de retour souhaitée..."
                    value={customDropOffLocation}
                    onChange={(e) => setCustomDropOffLocation(e.target.value)}
                    className="mt-2"
                  />
                )}
                
                {dropOffType !== 'same' && (
                  <p className="text-xs text-amber-600 dark:text-amber-400">
                    ⚠️ Des frais supplémentaires peuvent s'appliquer pour un retour dans un lieu différent
                  </p>
                )}
              </div>
              
              {/* Extras */}
              <div>
                <Label className="mb-2 block">Options supplémentaires</Label>
                <div className="space-y-2">
                  <div className="flex items-center justify-between p-2 border rounded">
                    <div className="flex items-center gap-2">
                      <Checkbox 
                        checked={extras.gps}
                        onCheckedChange={(checked) => setExtras({...extras, gps: !!checked})}
                      />
                      <span className="text-sm">GPS Navigation</span>
                    </div>
                    <span className="text-sm text-muted-foreground">+2 500 XOF/jour</span>
                  </div>
                  <div className="flex items-center justify-between p-2 border rounded">
                    <div className="flex items-center gap-2">
                      <Checkbox 
                        checked={extras.childSeat}
                        onCheckedChange={(checked) => setExtras({...extras, childSeat: !!checked})}
                      />
                      <span className="text-sm">Siège enfant</span>
                    </div>
                    <span className="text-sm text-muted-foreground">+3 000 XOF/jour</span>
                  </div>
                  <div className="flex items-center justify-between p-2 border rounded">
                    <div className="flex items-center gap-2">
                      <Checkbox 
                        checked={extras.additionalDriver}
                        onCheckedChange={(checked) => setExtras({...extras, additionalDriver: !!checked})}
                      />
                      <span className="text-sm">Conducteur supplémentaire</span>
                    </div>
                    <span className="text-sm text-muted-foreground">+5 000 XOF/jour</span>
                  </div>
                  <div className="flex items-center justify-between p-2 border rounded">
                    <div className="flex items-center gap-2">
                      <Checkbox 
                        checked={extras.fullInsurance}
                        onCheckedChange={(checked) => setExtras({...extras, fullInsurance: !!checked})}
                      />
                      <span className="text-sm">Assurance tous risques</span>
                    </div>
                    <span className="text-sm text-muted-foreground">+10 000 XOF/jour</span>
                  </div>
                </div>
              </div>
              
              {/* Requirements */}
              <div className="p-3 bg-amber-50 dark:bg-amber-950/20 rounded-lg text-sm">
                <h5 className="font-medium text-amber-800 dark:text-amber-400 mb-2">Conditions requises</h5>
                <ul className="space-y-1 text-amber-700 dark:text-amber-300">
                  <li>• Âge minimum: {selectedVehicle.min_age} ans</li>
                  <li>• Permis de conduire valide requis</li>
                  <li>• Caution: {formatPrice(selectedVehicle.deposit)}</li>
                </ul>
              </div>
              
              {/* Price Summary */}
              <div className="p-4 bg-muted rounded-lg">
                <div className="flex justify-between items-center mb-2">
                  <span>Prix par jour</span>
                  <span>{formatPrice(selectedVehicle.price_per_day)}</span>
                </div>
                {pickupDate && returnDate && (
                  <>
                    <div className="flex justify-between items-center mb-2 text-sm text-muted-foreground">
                      <span>Durée</span>
                      <span>{Math.ceil((new Date(returnDate).getTime() - new Date(pickupDate).getTime()) / (1000 * 60 * 60 * 24))} jours</span>
                    </div>
                    <div className="border-t pt-2 mt-2 flex justify-between items-center font-bold text-lg">
                      <span>Total estimé</span>
                      <span className="text-primary">{formatPrice(calculateTotalPrice())}</span>
                    </div>
                  </>
                )}
              </div>
            </div>
          )}
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setBookingDialog(false)}>
              Annuler
            </Button>
            <Button onClick={handleBooking} disabled={bookingLoading || !pickupDate || !returnDate}>
              {bookingLoading ? (
                <>
                  <Clock className="h-4 w-4 mr-2 animate-spin" />
                  Envoi...
                </>
              ) : (
                'Confirmer la réservation'
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default CarRentals;
