
import React, { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Slider } from "@/components/ui/slider";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Filter, X } from 'lucide-react';

const SearchFilters = () => {
  const [priceRange, setPriceRange] = useState([0, 100000]);
  const [propertyType, setPropertyType] = useState('');
  const [amenities, setAmenities] = useState<string[]>([]);

  const availableAmenities = [
    'WiFi', 'Climatisation', 'Parking', 'Cuisine', 'Piscine', 
    'Lave-linge', 'TV', 'Petit-déjeuner', 'Salle de sport'
  ];

  const toggleAmenity = (amenity: string) => {
    setAmenities(prev => 
      prev.includes(amenity) 
        ? prev.filter(a => a !== amenity)
        : [...prev, amenity]
    );
  };

  const clearFilters = () => {
    setPriceRange([0, 100000]);
    setPropertyType('');
    setAmenities([]);
  };

  const activeFiltersCount = 
    (priceRange[0] > 0 || priceRange[1] < 100000 ? 1 : 0) +
    (propertyType ? 1 : 0) +
    amenities.length;

  return (
    <div className="flex items-center gap-2">
      <Popover>
        <PopoverTrigger asChild>
          <Button variant="outline" className="relative">
            <Filter className="h-4 w-4 mr-2" />
            Filtres
            {activeFiltersCount > 0 && (
              <Badge className="absolute -top-2 -right-2 h-5 w-5 rounded-full p-0 text-xs">
                {activeFiltersCount}
              </Badge>
            )}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-80" align="end">
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold">Filtres</h3>
              {activeFiltersCount > 0 && (
                <Button variant="ghost" size="sm" onClick={clearFilters}>
                  <X className="h-4 w-4 mr-1" />
                  Effacer
                </Button>
              )}
            </div>

            {/* Price Range */}
            <div className="space-y-3">
              <label className="font-medium text-sm">Prix par nuit (FCFA)</label>
              <Slider
                value={priceRange}
                onValueChange={setPriceRange}
                max={100000}
                min={0}
                step={5000}
                className="w-full"
              />
              <div className="flex justify-between text-sm text-gray-500">
                <span>{priceRange[0].toLocaleString()}</span>
                <span>{priceRange[1].toLocaleString()}</span>
              </div>
            </div>

            {/* Property Type */}
            <div className="space-y-3">
              <label className="font-medium text-sm">Type de logement</label>
              <Select value={propertyType} onValueChange={setPropertyType}>
                <SelectTrigger>
                  <SelectValue placeholder="Sélectionner un type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">Tous les types</SelectItem>
                  <SelectItem value="maison">Maison entière</SelectItem>
                  <SelectItem value="chambre">Chambre privée</SelectItem>
                  <SelectItem value="villa">Villa</SelectItem>
                  <SelectItem value="appartement">Appartement</SelectItem>
                  <SelectItem value="guest-house">Maison d'hôtes</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Amenities */}
            <div className="space-y-3">
              <label className="font-medium text-sm">Équipements</label>
              <div className="grid grid-cols-2 gap-2">
                {availableAmenities.map((amenity) => (
                  <Button
                    key={amenity}
                    variant={amenities.includes(amenity) ? "default" : "outline"}
                    size="sm"
                    onClick={() => toggleAmenity(amenity)}
                    className="justify-start text-xs h-8"
                  >
                    {amenity}
                  </Button>
                ))}
              </div>
            </div>

            {/* Apply Button */}
            <Button className="w-full bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600">
              Appliquer les filtres
            </Button>
          </div>
        </PopoverContent>
      </Popover>

      {/* Active Filters Display */}
      {activeFiltersCount > 0 && (
        <div className="flex items-center gap-2 flex-wrap">
          {(priceRange[0] > 0 || priceRange[1] < 100000) && (
            <Badge variant="secondary">
              {priceRange[0].toLocaleString()} - {priceRange[1].toLocaleString()} FCFA
            </Badge>
          )}
          {propertyType && (
            <Badge variant="secondary">
              {propertyType}
            </Badge>
          )}
          {amenities.map((amenity) => (
            <Badge key={amenity} variant="secondary">
              {amenity}
            </Badge>
          ))}
        </div>
      )}
    </div>
  );
};

export default SearchFilters;
