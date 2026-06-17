import React from 'react';
import SmartWeatherCurrency from "@/components/SmartWeatherCurrency";
import VoiceAssistant from "@/components/VoiceAssistant";
import OfflineSupport from "@/components/OfflineSupport";
import SmartNotifications from "@/components/SmartNotifications";
import { useConnectionQuality } from "@/hooks/performance/useConnectionQuality";
import { Zap, WifiOff } from "lucide-react";

export const SmartFeaturesBar = () => {
  const { quality } = useConnectionQuality();
  const showLite = quality === 'poor';
  const showOffline = quality === 'offline';

  return (
    <div className="glass-effect border-b border-border/30 w-full">
      {(showLite || showOffline) && (
        <div
          className={`text-center text-xs px-4 py-1.5 flex items-center justify-center gap-2 ${
            showOffline ? 'bg-destructive/15 text-destructive' : 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
          }`}
          role="status"
        >
          {showOffline ? <WifiOff className="h-3.5 w-3.5" /> : <Zap className="h-3.5 w-3.5" />}
          <span>
            {showOffline
              ? 'Hors ligne — vos actions seront synchronisées dès le retour du réseau.'
              : 'Connexion lente détectée — Mode allégé activé (images optimisées).'}
          </span>
        </div>
      )}
      <div className="max-w-7xl mx-auto px-4 py-2 flex flex-col sm:flex-row gap-2 sm:gap-3 items-center justify-between">
        <div className="w-full sm:w-auto overflow-hidden">
          <SmartWeatherCurrency />
        </div>
        <div className="flex gap-2 shrink-0">
          <VoiceAssistant />
          <OfflineSupport />
          <SmartNotifications />
        </div>
      </div>
    </div>
  );
};
