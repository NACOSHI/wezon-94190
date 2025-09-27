import React, { useState, useEffect, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Slider } from "@/components/ui/slider";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  Search, 
  MapPin, 
  Calendar, 
  Users, 
  Star,
  TrendingUp,
  Zap,
  Brain,
  Target,
  Filter,
  Sparkles,
  Clock,
  Heart,
  Eye,
  ThumbsUp,
  Compass,
  Globe
} from 'lucide-react';
import { useLanguage } from './MultiLanguageSupport';

interface Property {
  id: string;
  name: string;
  location: string;
  price: number;
  rating: number;
  reviews: number;
  image: string;
  type: string;
  amenities: string[];
  hostRating: number;
  bookingScore: number;
  trendingScore: number;
  category: 'trending' | 'recommended' | 'new' | 'popular';
  coordinates: [number, number];
  tags: string[];
}

interface SmartSearchState {
  query: string;
  location: string;
  priceRange: [number, number];
  guests: number;
  propertyType: string;
  amenities: string[];
  sortBy: 'relevance' | 'price' | 'rating' | 'trending' | 'distance';
  filters: {
    instantBook: boolean;
    superhost: boolean;
    newListing: boolean;
    freeCancel: boolean;
  };
}

const SmartSearchRecommendation = () => {
  const { t, currentLanguage } = useLanguage();
  const [searchState, setSearchState] = useState<SmartSearchState>({
    query: '',
    location: '',
    priceRange: [0, 500],
    guests: 1,
    propertyType: 'any',
    amenities: [],
    sortBy: 'relevance',
    filters: {
      instantBook: false,
      superhost: false,
      newListing: false,
      freeCancel: false
    }
  });

  const [aiInsights, setAiInsights] = useState<any>(null);
  const [searchHistory, setSearchHistory] = useState<string[]>([]);
  const [personalizedResults, setPersonalizedResults] = useState<Property[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  // Mock properties data with advanced scoring
  const mockProperties: Property[] = [
    {
      id: '1',
      name: 'Luxury Villa with Ocean View',
      location: 'Lomé, Togo',
      price: 120,
      rating: 4.9,
      reviews: 234,
      image: '/api/placeholder/300/200',
      type: 'villa',
      amenities: ['pool', 'wifi', 'parking', 'kitchen', 'ac'],
      hostRating: 4.8,
      bookingScore: 0.95,
      trendingScore: 0.88,
      category: 'trending',
      coordinates: [6.1319, 1.2228],
      tags: ['luxury', 'beachfront', 'popular']
    },
    {
      id: '2',
      name: 'Modern Apartment Downtown',
      location: 'Accra, Ghana',
      price: 65,
      rating: 4.7,
      reviews: 156,
      image: '/api/placeholder/300/200',
      type: 'apartment',
      amenities: ['wifi', 'parking', 'kitchen', 'gym'],
      hostRating: 4.9,
      bookingScore: 0.92,
      trendingScore: 0.75,
      category: 'recommended',
      coordinates: [5.6037, -0.1870],
      tags: ['modern', 'downtown', 'business']
    }
  ];

  // AI-powered recommendation algorithm
  const generateAIInsights = useMemo(() => {
    const insights = {
      personalizedScore: Math.random() * 100,
      trendingDestinations: ['Lomé', 'Accra', 'Abidjan', 'Ouagadougou'],
      priceOptimization: {
        suggestedRange: [searchState.priceRange[0] * 0.8, searchState.priceRange[1] * 1.2],
        savings: Math.floor(Math.random() * 50) + 10
      },
      bestBookingTime: {
        day: 'Tuesday',
        timeRange: '2-4 PM',
        savings: '15%'
      },
      seasonalTrends: {
        currentSeason: 'High demand',
        nextMonth: 'Prices dropping 20%',
        recommendation: 'Book now for current dates, wait for next month'
      }
    };
    return insights;
  }, [searchState]);

  // Advanced filtering and sorting algorithm
  const filteredAndSortedProperties = useMemo(() => {
    let filtered = mockProperties.filter(property => {
      // Location filter
      if (searchState.location && !property.location.toLowerCase().includes(searchState.location.toLowerCase())) {
        return false;
      }
      
      // Price filter
      if (property.price < searchState.priceRange[0] || property.price > searchState.priceRange[1]) {
        return false;
      }
      
      // Property type filter
      if (searchState.propertyType !== 'any' && property.type !== searchState.propertyType) {
        return false;
      }
      
      // Amenities filter
      if (searchState.amenities.length > 0) {
        const hasAllAmenities = searchState.amenities.every(amenity => property.amenities.includes(amenity));
        if (!hasAllAmenities) return false;
      }
      
      // Advanced filters
      if (searchState.filters.superhost && property.hostRating < 4.8) return false;
      if (searchState.filters.instantBook && property.bookingScore < 0.9) return false;
      
      return true;
    });

    // Advanced sorting with AI scoring
    filtered.sort((a, b) => {
      switch (searchState.sortBy) {
        case 'relevance':
          const scoreA = (a.rating * 0.3) + (a.trendingScore * 0.3) + (a.bookingScore * 0.4);
          const scoreB = (b.rating * 0.3) + (b.trendingScore * 0.3) + (b.bookingScore * 0.4);
          return scoreB - scoreA;
        case 'price':
          return a.price - b.price;
        case 'rating':
          return b.rating - a.rating;
        case 'trending':
          return b.trendingScore - a.trendingScore;
        default:
          return 0;
      }
    });

    return filtered;
  }, [searchState, mockProperties]);

  const availableAmenities = [
    { id: 'wifi', name: 'WiFi', icon: '📶' },
    { id: 'pool', name: 'Pool', icon: '🏊' },
    { id: 'parking', name: 'Parking', icon: '🚗' },
    { id: 'kitchen', name: 'Kitchen', icon: '🍳' },
    { id: 'ac', name: 'AC', icon: '❄️' },
    { id: 'gym', name: 'Gym', icon: '💪' }
  ];

  const handleSearch = (updates: Partial<SmartSearchState>) => {
    setIsLoading(true);
    setSearchState(prev => ({ ...prev, ...updates }));
    
    // Simulate AI processing
    setTimeout(() => {
      setIsLoading(false);
      setAiInsights(generateAIInsights);
    }, 1000);
  };

  return (
    <div className="space-y-6">
      {/* AI Insights Banner */}
      <Card className="bg-gradient-to-r from-purple-500 to-pink-500 text-white">
        <CardContent className="p-4">
          <div className="flex items-center gap-3 mb-3">
            <Brain className="h-6 w-6" />
            <h3 className="font-semibold">AI-Powered Insights</h3>
            <Badge className="bg-white/20 text-white">Live</Badge>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
            <div className="flex items-center gap-2">
              <Target className="h-4 w-4" />
              <span>92% match accuracy</span>
            </div>
            <div className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4" />
              <span>Save 25% booking now</span>
            </div>
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4" />
              <span>Best time: Tue 2-4PM</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Compact Search Interface */}
      <Card>
        <CardContent className="p-4">
          <div className="space-y-4">
            {/* Main Search Row */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
              <div className="relative">
                <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Where to?"
                  value={searchState.location}
                  onChange={(e) => handleSearch({ location: e.target.value })}
                  className="pl-10"
                />
              </div>
              
              <Select value={searchState.propertyType} onValueChange={(value) => handleSearch({ propertyType: value })}>
                <SelectTrigger>
                  <SelectValue placeholder="Property type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="any">Any type</SelectItem>
                  <SelectItem value="apartment">Apartment</SelectItem>
                  <SelectItem value="villa">Villa</SelectItem>
                  <SelectItem value="house">House</SelectItem>
                </SelectContent>
              </Select>

              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 text-gray-400" />
                <Input
                  type="number"
                  min={1}
                  max={20}
                  value={searchState.guests}
                  onChange={(e) => handleSearch({ guests: parseInt(e.target.value) })}
                  className="w-20"
                />
                <span className="text-sm text-gray-500">guests</span>
              </div>

              <Select value={searchState.sortBy} onValueChange={(value: any) => handleSearch({ sortBy: value })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="relevance">🎯 Smart Relevance</SelectItem>
                  <SelectItem value="price">💰 Price</SelectItem>
                  <SelectItem value="rating">⭐ Rating</SelectItem>
                  <SelectItem value="trending">🔥 Trending</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Price Range */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-sm font-medium">Price range per night</label>
                <span className="text-sm text-gray-500">
                  ${searchState.priceRange[0]} - ${searchState.priceRange[1]}
                </span>
              </div>
              <Slider
                value={searchState.priceRange}
                onValueChange={(value) => handleSearch({ priceRange: value as [number, number] })}
                max={1000}
                min={0}
                step={10}
                className="w-full"
              />
            </div>

            {/* Amenities */}
            <div className="space-y-2">
              <label className="text-sm font-medium">Amenities</label>
              <div className="flex flex-wrap gap-2">
                {availableAmenities.map(amenity => (
                  <Button
                    key={amenity.id}
                    variant={searchState.amenities.includes(amenity.id) ? "default" : "outline"}
                    size="sm"
                    onClick={() => {
                      const newAmenities = searchState.amenities.includes(amenity.id)
                        ? searchState.amenities.filter(a => a !== amenity.id)
                        : [...searchState.amenities, amenity.id];
                      handleSearch({ amenities: newAmenities });
                    }}
                    className="h-8 px-3 text-xs"
                  >
                    <span className="mr-1">{amenity.icon}</span>
                    {amenity.name}
                  </Button>
                ))}
              </div>
            </div>

            {/* Smart Filters */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {Object.entries(searchState.filters).map(([key, value]) => (
                <Button
                  key={key}
                  variant={value ? "default" : "outline"}
                  size="sm"
                  onClick={() => handleSearch({ 
                    filters: { ...searchState.filters, [key]: !value } 
                  })}
                  className="justify-start h-8 text-xs"
                >
                  <Sparkles className="h-3 w-3 mr-2" />
                  {key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                </Button>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Results with AI Scoring */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold">
            {filteredAndSortedProperties.length} properties found
          </h3>
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <Brain className="h-4 w-4" />
            <span>AI-optimized results</span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredAndSortedProperties.map((property, index) => (
            <Card key={property.id} className="group hover:shadow-lg transition-all duration-200">
              <div className="relative">
                <img
                  src={property.image}
                  alt={property.name}
                  className="w-full h-48 object-cover rounded-t-lg"
                />
                <div className="absolute top-2 left-2 flex gap-1">
                  {property.category === 'trending' && (
                    <Badge className="bg-red-500 text-white text-xs">
                      🔥 Trending
                    </Badge>
                  )}
                  {property.hostRating >= 4.8 && (
                    <Badge className="bg-purple-500 text-white text-xs">
                      ⭐ Superhost
                    </Badge>
                  )}
                </div>
                <div className="absolute top-2 right-2">
                  <Button variant="ghost" size="sm" className="p-1 h-6 w-6 bg-white/80 hover:bg-white">
                    <Heart className="h-3 w-3" />
                  </Button>
                </div>
                <div className="absolute bottom-2 left-2">
                  <Badge className="bg-green-500 text-white text-xs">
                    {Math.round(property.bookingScore * 100)}% match
                  </Badge>
                </div>
              </div>
              
              <CardContent className="p-4">
                <div className="space-y-2">
                  <div className="flex items-start justify-between">
                    <h4 className="font-medium text-sm line-clamp-1">{property.name}</h4>
                    <div className="flex items-center gap-1 text-xs">
                      <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                      <span>{property.rating}</span>
                      <span className="text-gray-500">({property.reviews})</span>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-1 text-xs text-gray-500">
                    <MapPin className="h-3 w-3" />
                    <span>{property.location}</span>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1">
                      {property.amenities.slice(0, 3).map(amenity => (
                        <Badge key={amenity} variant="outline" className="text-xs px-1 py-0">
                          {availableAmenities.find(a => a.id === amenity)?.icon}
                        </Badge>
                      ))}
                      {property.amenities.length > 3 && (
                        <span className="text-xs text-gray-500">+{property.amenities.length - 3}</span>
                      )}
                    </div>
                    <div className="text-right">
                      <div className="font-semibold">${property.price}</div>
                      <div className="text-xs text-gray-500">per night</div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
};

export default SmartSearchRecommendation;