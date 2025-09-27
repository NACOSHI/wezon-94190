import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Slider } from '@/components/ui/slider';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { CalendarIcon, Filter, X, MapPin, Star, Wifi, Car, Users } from 'lucide-react';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';

interface FilterValues {
  location: string;
  priceRange: [number, number];
  propertyType: string[];
  amenities: string[];
  rating: number;
  checkIn?: Date;
  checkOut?: Date;
  guests: number;
  features: string[];
  sortBy: string;
  availability: string;
}

interface AdvancedSearchFiltersProps {
  onFiltersChange: (filters: FilterValues) => void;
  entityType: 'properties' | 'restaurants' | 'experiences';
  className?: string;
}

const propertyTypes = [
  'hotel', 'apartment', 'villa', 'guesthouse', 'hostel', 'resort'
];

const restaurantTypes = [
  'local', 'international', 'fast-food', 'fine-dining', 'street-food', 'cafe'
];

const experienceTypes = [
  'cultural', 'adventure', 'culinary', 'historical', 'nature', 'entertainment'
];

const amenities = [
  'WiFi', 'Parking', 'Pool', 'Gym', 'Spa', 'Restaurant', 'Bar', 'Airport Shuttle',
  'Pet Friendly', 'Business Center', 'Laundry', 'Room Service', 'Concierge'
];

const features = [
  'Verified Host', 'Instant Book', 'Free Cancellation', 'Local Guide', 
  'Group Discount', 'Mobile Payment', 'Eco Friendly', 'Family Friendly'
];

export const AdvancedSearchFilters: React.FC<AdvancedSearchFiltersProps> = ({
  onFiltersChange,
  entityType,
  className
}) => {
  const [filters, setFilters] = useState<FilterValues>({
    location: '',
    priceRange: [0, 500000],
    propertyType: [],
    amenities: [],
    rating: 0,
    guests: 1,
    features: [],
    sortBy: 'relevance',
    availability: 'any'
  });

  const [isExpanded, setIsExpanded] = useState(false);
  const [activeFilters, setActiveFilters] = useState<string[]>([]);

  useEffect(() => {
    onFiltersChange(filters);
    updateActiveFilters();
  }, [filters, onFiltersChange]);

  const updateActiveFilters = () => {
    const active: string[] = [];
    if (filters.location) active.push(`Location: ${filters.location}`);
    if (filters.priceRange[0] > 0 || filters.priceRange[1] < 500000) {
      active.push(`Price: ${filters.priceRange[0]} - ${filters.priceRange[1]} FCFA`);
    }
    if (filters.propertyType.length > 0) active.push(`Type: ${filters.propertyType.join(', ')}`);
    if (filters.amenities.length > 0) active.push(`Amenities: ${filters.amenities.length} selected`);
    if (filters.rating > 0) active.push(`Rating: ${filters.rating}+ stars`);
    if (filters.guests > 1) active.push(`Guests: ${filters.guests}`);
    if (filters.features.length > 0) active.push(`Features: ${filters.features.length} selected`);
    if (filters.checkIn) active.push(`Check-in: ${format(filters.checkIn, 'MMM dd')}`);
    if (filters.checkOut) active.push(`Check-out: ${format(filters.checkOut, 'MMM dd')}`);
    
    setActiveFilters(active);
  };

  const updateFilter = (key: keyof FilterValues, value: any) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const toggleArrayFilter = (key: 'propertyType' | 'amenities' | 'features', value: string) => {
    setFilters(prev => ({
      ...prev,
      [key]: prev[key].includes(value)
        ? prev[key].filter(item => item !== value)
        : [...prev[key], value]
    }));
  };

  const clearAllFilters = () => {
    setFilters({
      location: '',
      priceRange: [0, 500000],
      propertyType: [],
      amenities: [],
      rating: 0,
      guests: 1,
      features: [],
      sortBy: 'relevance',
      availability: 'any'
    });
  };

  const removeFilter = (filterText: string) => {
    if (filterText.startsWith('Location:')) {
      updateFilter('location', '');
    } else if (filterText.startsWith('Price:')) {
      updateFilter('priceRange', [0, 500000]);
    } else if (filterText.startsWith('Type:')) {
      updateFilter('propertyType', []);
    } else if (filterText.startsWith('Amenities:')) {
      updateFilter('amenities', []);
    } else if (filterText.startsWith('Rating:')) {
      updateFilter('rating', 0);
    } else if (filterText.startsWith('Guests:')) {
      updateFilter('guests', 1);
    } else if (filterText.startsWith('Features:')) {
      updateFilter('features', []);
    } else if (filterText.startsWith('Check-in:')) {
      updateFilter('checkIn', undefined);
    } else if (filterText.startsWith('Check-out:')) {
      updateFilter('checkOut', undefined);
    }
  };

  const getTypeOptions = () => {
    switch (entityType) {
      case 'restaurants': return restaurantTypes;
      case 'experiences': return experienceTypes;
      default: return propertyTypes;
    }
  };

  const getTypeLabel = () => {
    switch (entityType) {
      case 'restaurants': return 'Cuisine Type';
      case 'experiences': return 'Experience Type';
      default: return 'Property Type';
    }
  };

  return (
    <div className={cn("space-y-4", className)}>
      {/* Quick Filters Bar */}
      <div className="flex flex-wrap items-center gap-2 p-4 bg-muted/50 rounded-lg">
        <div className="flex items-center gap-2 flex-1 min-w-0">
          <MapPin className="h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search location..."
            value={filters.location}
            onChange={(e) => updateFilter('location', e.target.value)}
            className="max-w-xs"
          />
        </div>
        
        <Select value={filters.sortBy} onValueChange={(value) => updateFilter('sortBy', value)}>
          <SelectTrigger className="w-40">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="relevance">Most Relevant</SelectItem>
            <SelectItem value="price-low">Price: Low to High</SelectItem>
            <SelectItem value="price-high">Price: High to Low</SelectItem>
            <SelectItem value="rating">Highest Rated</SelectItem>
            <SelectItem value="newest">Newest First</SelectItem>
            <SelectItem value="distance">Closest First</SelectItem>
          </SelectContent>
        </Select>

        <Button
          variant="outline"
          onClick={() => setIsExpanded(!isExpanded)}
          className="shrink-0"
        >
          <Filter className="h-4 w-4 mr-2" />
          Filters
          {activeFilters.length > 0 && (
            <Badge variant="destructive" className="ml-2">
              {activeFilters.length}
            </Badge>
          )}
        </Button>
      </div>

      {/* Active Filters */}
      {activeFilters.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {activeFilters.map((filter, index) => (
            <Badge
              key={index}
              variant="secondary"
              className="cursor-pointer hover:bg-destructive hover:text-destructive-foreground"
              onClick={() => removeFilter(filter)}
            >
              {filter}
              <X className="h-3 w-3 ml-1" />
            </Badge>
          ))}
          <Button
            variant="ghost"
            size="sm"
            onClick={clearAllFilters}
            className="h-6 text-xs"
          >
            Clear all
          </Button>
        </div>
      )}

      {/* Expanded Filters */}
      {isExpanded && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Advanced Filters</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Date Range */}
            {entityType === 'properties' && (
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Check-in Date</Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button variant="outline" className="w-full justify-start">
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {filters.checkIn ? format(filters.checkIn, 'PPP') : 'Select date'}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0">
                      <Calendar
                        mode="single"
                        selected={filters.checkIn}
                        onSelect={(date) => updateFilter('checkIn', date)}
                        disabled={(date) => date < new Date()}
                      />
                    </PopoverContent>
                  </Popover>
                </div>
                
                <div>
                  <Label>Check-out Date</Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button variant="outline" className="w-full justify-start">
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {filters.checkOut ? format(filters.checkOut, 'PPP') : 'Select date'}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0">
                      <Calendar
                        mode="single"
                        selected={filters.checkOut}
                        onSelect={(date) => updateFilter('checkOut', date)}
                        disabled={(date) => date < (filters.checkIn || new Date())}
                      />
                    </PopoverContent>
                  </Popover>
                </div>
              </div>
            )}

            {/* Price Range */}
            <div>
              <Label className="mb-4 block">
                Price Range: {filters.priceRange[0]} - {filters.priceRange[1]} FCFA
              </Label>
              <Slider
                value={filters.priceRange}
                onValueChange={(value) => updateFilter('priceRange', value)}
                max={500000}
                min={0}
                step={5000}
                className="w-full"
              />
            </div>

            {/* Guests */}
            <div>
              <Label className="mb-2 block">Number of Guests</Label>
              <Select 
                value={filters.guests.toString()} 
                onValueChange={(value) => updateFilter('guests', parseInt(value))}
              >
                <SelectTrigger className="w-40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {[1, 2, 3, 4, 5, 6, 7, 8].map(num => (
                    <SelectItem key={num} value={num.toString()}>
                      {num} {num === 1 ? 'Guest' : 'Guests'}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Rating */}
            <div>
              <Label className="mb-2 block">Minimum Rating</Label>
              <div className="flex gap-2">
                {[0, 1, 2, 3, 4, 5].map(rating => (
                  <Button
                    key={rating}
                    variant={filters.rating === rating ? "default" : "outline"}
                    size="sm"
                    onClick={() => updateFilter('rating', rating)}
                  >
                    {rating === 0 ? 'Any' : (
                      <div className="flex items-center">
                        {rating}
                        <Star className="h-3 w-3 ml-1 fill-current" />
                      </div>
                    )}
                  </Button>
                ))}
              </div>
            </div>

            <Separator />

            {/* Type Selection */}
            <div>
              <Label className="mb-3 block">{getTypeLabel()}</Label>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                {getTypeOptions().map(type => (
                  <div key={type} className="flex items-center space-x-2">
                    <Checkbox
                      id={type}
                      checked={filters.propertyType.includes(type)}
                      onCheckedChange={() => toggleArrayFilter('propertyType', type)}
                    />
                    <Label htmlFor={type} className="capitalize cursor-pointer">
                      {type.replace('-', ' ')}
                    </Label>
                  </div>
                ))}
              </div>
            </div>

            <Separator />

            {/* Amenities */}
            <div>
              <Label className="mb-3 block">Amenities</Label>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                {amenities.map(amenity => (
                  <div key={amenity} className="flex items-center space-x-2">
                    <Checkbox
                      id={amenity}
                      checked={filters.amenities.includes(amenity)}
                      onCheckedChange={() => toggleArrayFilter('amenities', amenity)}
                    />
                    <Label htmlFor={amenity} className="cursor-pointer">
                      {amenity}
                    </Label>
                  </div>
                ))}
              </div>
            </div>

            <Separator />

            {/* Features */}
            <div>
              <Label className="mb-3 block">Special Features</Label>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                {features.map(feature => (
                  <div key={feature} className="flex items-center space-x-2">
                    <Checkbox
                      id={feature}
                      checked={filters.features.includes(feature)}
                      onCheckedChange={() => toggleArrayFilter('features', feature)}
                    />
                    <Label htmlFor={feature} className="cursor-pointer">
                      {feature}
                    </Label>
                  </div>
                ))}
              </div>
            </div>

            {/* Availability */}
            <div>
              <Label className="mb-2 block">Availability</Label>
              <Select 
                value={filters.availability} 
                onValueChange={(value) => updateFilter('availability', value)}
              >
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="any">Any availability</SelectItem>
                  <SelectItem value="instant">Instant booking</SelectItem>
                  <SelectItem value="today">Available today</SelectItem>
                  <SelectItem value="week">Available this week</SelectItem>
                  <SelectItem value="month">Available this month</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3 pt-4">
              <Button onClick={clearAllFilters} variant="outline" className="flex-1">
                Clear All Filters
              </Button>
              <Button onClick={() => setIsExpanded(false)} className="flex-1">
                Apply Filters
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};