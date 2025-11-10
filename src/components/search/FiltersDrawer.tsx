import { useState } from 'react';
import { SlidersHorizontal, X, Users, Star } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { useSearch } from '@/contexts/SearchContext';

const PROPERTY_TYPES = [
  { id: 'apartment', label: 'Appartement', icon: '🏢' },
  { id: 'house', label: 'Maison', icon: '🏠' },
  { id: 'villa', label: 'Villa', icon: '🏰' },
  { id: 'hotel', label: 'Hôtel', icon: '🏨' },
  { id: 'studio', label: 'Studio', icon: '🏙️' },
  { id: 'guest-house', label: "Maison d'hôtes", icon: '🏡' },
];

const AMENITIES = [
  { id: 'wifi', label: 'WiFi', icon: '📶' },
  { id: 'parking', label: 'Parking', icon: '🅿️' },
  { id: 'pool', label: 'Piscine', icon: '🏊' },
  { id: 'kitchen', label: 'Cuisine', icon: '🍳' },
  { id: 'ac', label: 'Climatisation', icon: '❄️' },
  { id: 'gym', label: 'Salle de sport', icon: '🏋️' },
  { id: 'tv', label: 'TV', icon: '📺' },
  { id: 'washing-machine', label: 'Lave-linge', icon: '🧺' },
  { id: 'balcony', label: 'Balcon', icon: '🌿' },
  { id: 'workspace', label: 'Espace de travail', icon: '💼' },
  { id: 'security', label: 'Sécurité 24/7', icon: '🔒' },
  { id: 'garden', label: 'Jardin', icon: '🌳' },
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
        <Button variant="outline" size="lg" className="gap-2 relative">
          <SlidersHorizontal className="h-4 w-4" />
          <span className="hidden sm:inline">Filtres</span>
          {activeFiltersCount > 0 && (
            <Badge className="absolute -top-2 -right-2 h-5 w-5 p-0 flex items-center justify-center rounded-full">
              {activeFiltersCount}
            </Badge>
          )}
        </Button>
      </SheetTrigger>
      <SheetContent className="w-full sm:max-w-lg overflow-y-auto bg-background/95 backdrop-blur-lg">
        <SheetHeader className="pb-4">
          <div className="flex items-center justify-between">
            <SheetTitle className="text-2xl font-bold text-gradient">Filtres avancés</SheetTitle>
            {activeFiltersCount > 0 && (
              <Badge variant="secondary" className="text-xs">
                {activeFiltersCount} actifs
              </Badge>
            )}
          </div>
        </SheetHeader>

        <div className="space-y-8 py-6">
          {/* Price Range */}
          <div className="space-y-4">
            <Label className="text-base font-semibold flex items-center gap-2">
              💰 Fourchette de prix (FCFA)
            </Label>
            <div className="luxury-card p-4 space-y-3">
              <div className="flex justify-between items-center">
                <Badge variant="outline" className="text-sm font-mono">
                  {filters.minPrice.toLocaleString()}
                </Badge>
                <span className="text-xs text-muted-foreground">à</span>
                <Badge variant="outline" className="text-sm font-mono">
                  {filters.maxPrice.toLocaleString()}
                </Badge>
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

          <Separator />

          {/* Guests */}
          <div className="space-y-4">
            <Label className="text-base font-semibold flex items-center gap-2">
              <Users className="h-4 w-4" /> Nombre de voyageurs
            </Label>
            <div className="luxury-card p-4">
              <div className="flex items-center justify-between gap-4">
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => updateFilters({ guests: Math.max(1, filters.guests - 1) })}
                  disabled={filters.guests <= 1}
                >
                  -
                </Button>
                <div className="text-center">
                  <div className="text-2xl font-bold">{filters.guests}</div>
                  <div className="text-xs text-muted-foreground">
                    {filters.guests === 1 ? 'voyageur' : 'voyageurs'}
                  </div>
                </div>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => updateFilters({ guests: filters.guests + 1 })}
                >
                  +
                </Button>
              </div>
            </div>
          </div>

          <Separator />

          {/* Rating */}
          <div className="space-y-4">
            <Label className="text-base font-semibold flex items-center gap-2">
              <Star className="h-4 w-4 fill-current text-accent" /> Note minimale
            </Label>
            <div className="luxury-card p-4 space-y-3">
              <div className="flex items-center gap-1 justify-center">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    className={`h-5 w-5 ${
                      i < Math.floor(filters.minRating)
                        ? 'fill-accent text-accent'
                        : 'text-muted-foreground'
                    }`}
                  />
                ))}
                <span className="ml-2 text-sm font-semibold">{filters.minRating.toFixed(1)}</span>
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

          <Separator />

          {/* Property Types */}
          <div className="space-y-4">
            <Label className="text-base font-semibold">Type de logement</Label>
            <div className="grid grid-cols-2 gap-2">
              {PROPERTY_TYPES.map((type) => (
                <div
                  key={type.id}
                  onClick={() => handlePropertyTypeToggle(type.id)}
                  className={`cursor-pointer p-3 rounded-xl border-2 transition-all ${
                    filters.propertyTypes.includes(type.id)
                      ? 'border-primary bg-primary/5 shadow-soft'
                      : 'border-border hover:border-primary/50 bg-card'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <Checkbox
                      id={type.id}
                      checked={filters.propertyTypes.includes(type.id)}
                      onCheckedChange={() => handlePropertyTypeToggle(type.id)}
                      className="pointer-events-none"
                    />
                    <span className="text-xl">{type.icon}</span>
                    <Label htmlFor={type.id} className="font-normal cursor-pointer text-sm">
                      {type.label}
                    </Label>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <Separator />

          {/* Amenities */}
          <div className="space-y-4">
            <Label className="text-base font-semibold">Équipements</Label>
            <div className="grid grid-cols-2 gap-2">
              {AMENITIES.map((amenity) => (
                <div
                  key={amenity.id}
                  onClick={() => handleAmenityToggle(amenity.id)}
                  className={`cursor-pointer p-3 rounded-xl border-2 transition-all ${
                    filters.amenities.includes(amenity.id)
                      ? 'border-primary bg-primary/5 shadow-soft'
                      : 'border-border hover:border-primary/50 bg-card'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <Checkbox
                      id={amenity.id}
                      checked={filters.amenities.includes(amenity.id)}
                      onCheckedChange={() => handleAmenityToggle(amenity.id)}
                      className="pointer-events-none"
                    />
                    <span className="text-base">{amenity.icon}</span>
                    <Label htmlFor={amenity.id} className="font-normal cursor-pointer text-sm leading-tight">
                      {amenity.label}
                    </Label>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="sticky bottom-0 bg-background/95 backdrop-blur-lg border-t pt-4 pb-2 space-y-2">
          <div className="flex gap-2">
            <Button 
              variant="outline" 
              onClick={resetFilters} 
              className="flex-1"
              disabled={activeFiltersCount === 0}
            >
              <X className="h-4 w-4 mr-2" />
              Réinitialiser
            </Button>
            <Button 
              onClick={() => setOpen(false)} 
              className="flex-1 bg-gradient-to-r from-primary to-accent hover:shadow-glow transition-all"
            >
              Voir les résultats
            </Button>
          </div>
          {activeFiltersCount > 0 && (
            <p className="text-xs text-center text-muted-foreground">
              {activeFiltersCount} filtre{activeFiltersCount > 1 ? 's' : ''} appliqué{activeFiltersCount > 1 ? 's' : ''}
            </p>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
};
