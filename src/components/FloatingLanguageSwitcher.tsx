import React from "react";
import { Globe } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import MultiLanguageSupport, { useLanguage } from "@/components/MultiLanguageSupport";

const LANG_LABEL: Record<string, string> = {
  fr: "FR", en: "EN", es: "ES", pt: "PT", de: "DE", it: "IT", nl: "NL", pl: "PL",
  tr: "TR", ja: "JP", ko: "KR", hi: "HI", zh: "中", zht: "繁", ru: "RU", ar: "ع",
  ewe: "EWE", kabye: "KAB", hausa: "HA", twi: "TWI", dioula: "DIO", moore: "MOS",
  fon: "FON", wolof: "WOL",
};

export const FloatingLanguageSwitcher = () => {
  const { currentLanguage } = useLanguage();
  const label = LANG_LABEL[currentLanguage] ?? currentLanguage.toUpperCase();

  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button
          size="sm"
          variant="default"
          aria-label="Changer la langue"
          data-no-translate
          className="fixed bottom-20 left-4 z-50 h-12 w-12 rounded-full shadow-lg p-0 flex items-center justify-center bg-gradient-to-br from-primary to-accent hover:scale-105 transition-transform"
        >
          <div className="flex flex-col items-center leading-none">
            <Globe className="h-4 w-4" />
            <span className="text-[9px] font-bold mt-0.5" data-no-translate>{label}</span>
          </div>
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="w-full sm:max-w-md overflow-y-auto">
        <SheetHeader>
          <SheetTitle>Langue / Language</SheetTitle>
          <SheetDescription>
            Toute l'application sera traduite automatiquement dans la langue choisie.
          </SheetDescription>
        </SheetHeader>
        <div className="mt-4">
          <MultiLanguageSupport />
        </div>
      </SheetContent>
    </Sheet>
  );
};

export default FloatingLanguageSwitcher;
