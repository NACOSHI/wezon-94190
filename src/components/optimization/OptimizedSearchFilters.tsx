import React, { useState, useMemo, useEffect } from 'react';
import { useDebounce } from '@/hooks/useDebounce';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { X, Search, Filter } from 'lucide-react';

interface FilterOption {
  label: string;
  value: string;
  category: string;
}

interface OptimizedSearchFiltersProps {
  onFiltersChange: (filters: Record<string, any>) => void;
  filterOptions: FilterOption[];
  searchPlaceholder?: string;
  className?: string;
}

export const OptimizedSearchFilters = ({
  onFiltersChange,
  filterOptions,
  searchPlaceholder = "Search...",
  className = ""
}: OptimizedSearchFiltersProps) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [activeFilters, setActiveFilters] = useState<Record<string, string>>({});
  const [showAdvanced, setShowAdvanced] = useState(false);

  // Debounce search to prevent excessive API calls
  const debouncedSearch = useDebounce(searchTerm, 300);

  // Group filter options by category
  const filterCategories = useMemo(() => {
    return filterOptions.reduce((acc, option) => {
      if (!acc[option.category]) {
        acc[option.category] = [];
      }
      acc[option.category].push(option);
      return acc;
    }, {} as Record<string, FilterOption[]>);
  }, [filterOptions]);

  // Apply filters when search or filters change
  const filters = useMemo(() => {
    const newFilters: Record<string, any> = {};
    
    if (debouncedSearch) {
      newFilters.search = `%${debouncedSearch}%`;
    }
    
    Object.entries(activeFilters).forEach(([key, value]) => {
      if (value) {
        newFilters[key] = value;
      }
    });

    return newFilters;
  }, [debouncedSearch, activeFilters]);

  // Call onFiltersChange in useEffect to avoid render phase updates
  useEffect(() => {
    onFiltersChange(filters);
  }, [filters, onFiltersChange]);

  const handleFilterChange = (category: string, value: string) => {
    setActiveFilters(prev => ({
      ...prev,
      [category]: value === prev[category] ? '' : value
    }));
  };

  const clearFilter = (category: string) => {
    setActiveFilters(prev => {
      const newFilters = { ...prev };
      delete newFilters[category];
      return newFilters;
    });
  };

  const clearAllFilters = () => {
    setSearchTerm('');
    setActiveFilters({});
  };

  const activeFilterCount = Object.values(activeFilters).filter(Boolean).length;

  return (
    <div className={`space-y-4 ${className}`}>
      {/* Search Bar */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
        <Input
          placeholder={searchPlaceholder}
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="pl-10"
        />
      </div>

      {/* Filter Toggle */}
      <div className="flex items-center gap-2">
        <Button
          variant="outline"
          size="sm"
          onClick={() => setShowAdvanced(!showAdvanced)}
          className="gap-2"
        >
          <Filter className="h-4 w-4" />
          Filters
          {activeFilterCount > 0 && (
            <Badge variant="secondary" className="ml-1">
              {activeFilterCount}
            </Badge>
          )}
        </Button>

        {activeFilterCount > 0 && (
          <Button
            variant="ghost"
            size="sm"
            onClick={clearAllFilters}
            className="text-muted-foreground"
          >
            Clear all
          </Button>
        )}
      </div>

      {/* Active Filters */}
      {activeFilterCount > 0 && (
        <div className="flex flex-wrap gap-2">
          {Object.entries(activeFilters).map(([category, value]) => {
            if (!value) return null;
            const option = filterOptions.find(opt => opt.category === category && opt.value === value);
            return (
              <Badge key={category} variant="secondary" className="gap-1">
                {option?.label || value}
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-auto p-0 text-muted-foreground hover:text-foreground"
                  onClick={() => clearFilter(category)}
                >
                  <X className="h-3 w-3" />
                </Button>
              </Badge>
            );
          })}
        </div>
      )}

      {/* Advanced Filters */}
      {showAdvanced && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 p-4 border rounded-lg bg-muted/50">
          {Object.entries(filterCategories).map(([category, options]) => (
            <div key={category} className="space-y-2">
              <label className="text-sm font-medium capitalize">
                {category.replace('_', ' ')}
              </label>
              <Select
                value={activeFilters[category] || ''}
                onValueChange={(value) => handleFilterChange(category, value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder={`Select ${category.replace('_', ' ')}`} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">All {category.replace('_', ' ')}</SelectItem>
                  {options.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};