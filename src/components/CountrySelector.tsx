import React from 'react';
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Globe, Check } from 'lucide-react';
import { useCountry, countries } from '@/contexts/CountryContext';

const CountrySelector = () => {
  const { country, setCountry, isDetecting } = useCountry();

  const currentCountry = countries.find(c => c.code === country) || countries[0];

  if (isDetecting) {
    return (
      <Button variant="ghost" size="sm" className="flex items-center gap-2" disabled>
        <Globe className="h-4 w-4 animate-pulse" />
        <span className="hidden sm:inline text-xs">Détection...</span>
      </Button>
    );
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="sm" className="flex items-center gap-2">
          <Globe className="h-4 w-4" />
          <span className="hidden sm:inline text-xs">
            {currentCountry.flag} {currentCountry.name}
          </span>
          <span className="sm:hidden text-base">
            {currentCountry.flag}
          </span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48 z-50 bg-background border-border">
        {countries.map((c) => (
          <DropdownMenuItem
            key={c.code}
            onClick={() => setCountry(c.code)}
            className="flex items-center justify-between cursor-pointer"
          >
            <div className="flex items-center gap-2">
              <span className="text-lg">{c.flag}</span>
              <div className="flex flex-col">
                <span className="text-sm">{c.name}</span>
                <span className="text-xs text-muted-foreground">{c.currency}</span>
              </div>
            </div>
            {country === c.code && (
              <Check className="h-4 w-4 text-orange-500" />
            )}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default CountrySelector;
