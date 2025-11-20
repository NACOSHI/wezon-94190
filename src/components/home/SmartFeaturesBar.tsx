import React from 'react';
import SmartWeatherCurrency from "@/components/SmartWeatherCurrency";
import VoiceAssistant from "@/components/VoiceAssistant";
import OfflineSupport from "@/components/OfflineSupport";
import SmartNotifications from "@/components/SmartNotifications";

export const SmartFeaturesBar = () => {
  return (
    <div className="glass-effect border-b border-border/30 w-full">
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