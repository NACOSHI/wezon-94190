import { useState } from 'react';
import { Search, MapPin, Calendar, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar as CalendarComponent } from '@/components/ui/calendar';
import { useSearch } from '@/contexts/SearchContext';
import { useNavigate } from 'react-router-dom';

export const GlobalSearchBar = () => {
  const { filters, updateFilters } = useSearch();
  const navigate = useNavigate();
  const [tempLocation, setTempLocation] = useState(filters.location);
  const [tempGuests, setTempGuests] = useState(filters.guests);

  const handleSearch = () => {
    updateFilters({ 
      location: tempLocation,
      guests: tempGuests 
    });
    navigate('/properties');
  };

  return (
    <div className="w-full max-w-4xl mx-auto">
      <div className="flex flex-col md:flex-row gap-2 p-2 bg-background border border-border rounded-full shadow-lg">
        {/* Location */}
        <div className="flex-1 flex items-center gap-2 px-4 py-2 rounded-full hover:bg-muted/50 transition-colors">
          <MapPin className="h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Where to?"
            value={tempLocation}
            onChange={(e) => setTempLocation(e.target.value)}
            className="border-0 bg-transparent p-0 h-auto focus-visible:ring-0 focus-visible:ring-offset-0"
          />
        </div>

        {/* Check-in Date */}
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="ghost" className="flex-1 justify-start gap-2 rounded-full hover:bg-muted/50">
              <Calendar className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm">
                {filters.checkIn ? filters.checkIn.toLocaleDateString() : 'Check in'}
              </span>
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="start">
            <CalendarComponent
              mode="single"
              selected={filters.checkIn || undefined}
              onSelect={(date) => updateFilters({ checkIn: date || null })}
              disabled={(date) => date < new Date()}
            />
          </PopoverContent>
        </Popover>

        {/* Check-out Date */}
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="ghost" className="flex-1 justify-start gap-2 rounded-full hover:bg-muted/50">
              <Calendar className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm">
                {filters.checkOut ? filters.checkOut.toLocaleDateString() : 'Check out'}
              </span>
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="start">
            <CalendarComponent
              mode="single"
              selected={filters.checkOut || undefined}
              onSelect={(date) => updateFilters({ checkOut: date || null })}
              disabled={(date) => date < (filters.checkIn || new Date())}
            />
          </PopoverContent>
        </Popover>

        {/* Guests */}
        <div className="flex-1 flex items-center gap-2 px-4 py-2 rounded-full hover:bg-muted/50 transition-colors">
          <Users className="h-4 w-4 text-muted-foreground" />
          <Input
            type="number"
            min="1"
            max="20"
            placeholder="Guests"
            value={tempGuests}
            onChange={(e) => setTempGuests(parseInt(e.target.value) || 1)}
            className="border-0 bg-transparent p-0 h-auto w-16 focus-visible:ring-0 focus-visible:ring-offset-0"
          />
        </div>

        {/* Search Button */}
        <Button 
          onClick={handleSearch}
          className="rounded-full px-6 md:px-8"
          size="lg"
        >
          <Search className="h-5 w-5 md:mr-2" />
          <span className="hidden md:inline">Search</span>
        </Button>
      </div>
    </div>
  );
};
