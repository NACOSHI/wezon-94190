import React from 'react';
import SmartWeatherCurrency from "@/components/SmartWeatherCurrency";
import VoiceAssistant from "@/components/VoiceAssistant";
import OfflineSupport from "@/components/OfflineSupport";
import SmartNotifications from "@/components/SmartNotifications";

export const SmartFeaturesBar = () => {
  return (
    <div className="glass-effect border-b border-border/30 compact-spacing">
      <div className="max-w-7xl mx-auto flex flex-wrap gap-3 items-center justify-between">
        <SmartWeatherCurrency />
        <div className="flex gap-2">
          <VoiceAssistant />
          <OfflineSupport />
          <SmartNotifications />
        </div>
      </div>
    </div>
  );
};