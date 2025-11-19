
import React, { useState } from 'react';
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Globe, Check } from 'lucide-react';

const LanguageSelector = () => {
  const [currentLanguage, setCurrentLanguage] = useState('fr');

  const languages = [
    { code: 'fr', name: 'Français', flag: '🇫🇷' },
    { code: 'en', name: 'English', flag: '🇬🇧' },
    { code: 'ewe', name: 'Eʋegbe', flag: '🇹🇬' },
    { code: 'kabye', name: 'Kabɩyɛ', flag: '🇹🇬' },
    { code: 'hausa', name: 'Hausa', flag: '🇳🇬' },
    { code: 'twi', name: 'Twi', flag: '🇬🇭' },
    { code: 'dioula', name: 'Dioula', flag: '🇨🇮' },
    { code: 'moore', name: 'Mooré', flag: '🇧🇫' },
    { code: 'fon', name: 'Fon', flag: '🇧🇯' },
    { code: 'wolof', name: 'Wolof', flag: '🇸🇳' },
  ];

  const getCurrentLanguage = () => {
    return languages.find(lang => lang.code === currentLanguage) || languages[0];
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="sm" className="flex items-center gap-2">
          <Globe className="h-4 w-4" />
          <span className="hidden sm:inline">
            {getCurrentLanguage().flag} {getCurrentLanguage().name}
          </span>
          <span className="sm:hidden">
            {getCurrentLanguage().flag}
          </span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-40">
        {languages.map((language) => (
          <DropdownMenuItem
            key={language.code}
            onClick={() => setCurrentLanguage(language.code)}
            className="flex items-center justify-between cursor-pointer"
          >
            <div className="flex items-center gap-2">
              <span>{language.flag}</span>
              <span>{language.name}</span>
            </div>
            {currentLanguage === language.code && (
              <Check className="h-4 w-4 text-orange-500" />
            )}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default LanguageSelector;
