import { useState } from 'react';
import { SlidersHorizontal, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Checkbox } from '@/components/ui/checkbox';
import { useSearch } from '@/contexts/SearchContext';

const PROPERTY_TYPES = [
  { id: 'apartment', label: 'Apartment' },
  { id: 'house', label: 'House' },
  { id: 'villa', label: 'Villa' },
  { id: 'hotel', label: 'Hotel' },
];

const AMENITIES = [
  { id: 'wifi', label: 'WiFi' },
  { id: 'parking', label: 'Parking' },
  { id: 'pool', label: 'Pool' },
  { id: 'kitchen', label: 'Kitchen' },
  { id: 'ac', label: 'Air Conditioning' },
  { id: 'gym', label: 'Gym' },
];

export const FiltersDrawer = () => {
  const { filters, updateFilters, resetFilters } = useSearch();
  const [open, setOpen] = useState(false);

  const handlePropertyTypeToggle = (typeId: string) => {
    const current = filters.propertyTypes;
    const updated = current.includes(typeId)
      ? current.filter(t => t !== typeId)
      : [...current, typeId];
    updateFilters({ propertyTypes: updated });
  };

  const handleAmenityToggle = (amenityId: string) => {
    const current = filters.amenities;
    const updated = current.includes(amenityId)
      ? current.filter(a => a !== amenityId)
      : [...current, amenityId];
    updateFilters({ amenities: updated });
  };

  const activeFiltersCount = 
    (filters.minPrice > 0 ? 1 : 0) +
    (filters.maxPrice < 1000000 ? 1 : 0) +
    (filters.minRating > 0 ? 1 : 0) +
    filters.propertyTypes.length +
    filters.amenities.length;

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="outline" size="lg" className="gap-2">
          <SlidersHorizontal className="h-4 w-4" />
          <span>Filters</span>
          {activeFiltersCount > 0 && (
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-primary text-primary-foreground text-xs">
              {activeFiltersCount}
            </span>
          )}
        </Button>
      </SheetTrigger>
      <SheetContent className="w-full sm:max-w-md overflow-y-auto">
        <SheetHeader>
          <SheetTitle>Filters</SheetTitle>
        </SheetHeader>

        <div className="space-y-6 py-6">
          {/* Price Range */}
          <div className="space-y-4">
            <Label className="text-base font-semibold">Price Range (FCFA)</Label>
            <div className="space-y-2">
              <div className="flex justify-between text-sm text-muted-foreground">
                <span>{filters.minPrice.toLocaleString()}</span>
                <span>{filters.maxPrice.toLocaleString()}</span>
              </div>
              <Slider
                min={0}
                max={1000000}
                step={5000}
                value={[filters.minPrice, filters.maxPrice]}
                onValueChange={([min, max]) => updateFilters({ minPrice: min, maxPrice: max })}
                className="w-full"
              />
            </div>
          </div>

          {/* Rating */}
          <div className="space-y-4">
            <Label className="text-base font-semibold">Minimum Rating</Label>
            <div className="space-y-2">
              <div className="flex justify-between text-sm text-muted-foreground">
                <span>{filters.minRating} stars</span>
              </div>
              <Slider
                min={0}
                max={5}
                step={0.5}
                value={[filters.minRating]}
                onValueChange={([value]) => updateFilters({ minRating: value })}
                className="w-full"
              />
            </div>
          </div>

          {/* Property Types */}
          <div className="space-y-4">
            <Label className="text-base font-semibold">Property Type</Label>
            <div className="space-y-2">
              {PROPERTY_TYPES.map((type) => (
                <div key={type.id} className="flex items-center space-x-2">
                  <Checkbox
                    id={type.id}
                    checked={filters.propertyTypes.includes(type.id)}
                    onCheckedChange={() => handlePropertyTypeToggle(type.id)}
                  />
                  <Label htmlFor={type.id} className="font-normal cursor-pointer">
                    {type.label}
                  </Label>
                </div>
              ))}
            </div>
          </div>

          {/* Amenities */}
          <div className="space-y-4">
            <Label className="text-base font-semibold">Amenities</Label>
            <div className="space-y-2">
              {AMENITIES.map((amenity) => (
                <div key={amenity.id} className="flex items-center space-x-2">
                  <Checkbox
                    id={amenity.id}
                    checked={filters.amenities.includes(amenity.id)}
                    onCheckedChange={() => handleAmenityToggle(amenity.id)}
                  />
                  <Label htmlFor={amenity.id} className="font-normal cursor-pointer">
                    {amenity.label}
                  </Label>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-2 pt-4 border-t">
          <Button variant="outline" onClick={resetFilters} className="flex-1">
            <X className="h-4 w-4 mr-2" />
            Clear All
          </Button>
          <Button onClick={() => setOpen(false)} className="flex-1">
            Show Results
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
};
