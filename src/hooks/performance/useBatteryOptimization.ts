import { useEffect, useState, useCallback } from 'react';

export const useBatteryOptimization = () => {
  const [batteryInfo, setBatteryInfo] = useState<any>(null);
  const [isLowBattery, setIsLowBattery] = useState(false);

  useEffect(() => {
    if ('getBattery' in navigator) {
      (navigator as any).getBattery().then((battery: any) => {
        setBatteryInfo(battery);
        setIsLowBattery(battery.level < 0.2 && !battery.charging);

        const updateBatteryInfo = () => {
          setBatteryInfo({ ...battery });
          setIsLowBattery(battery.level < 0.2 && !battery.charging);
        };

        battery.addEventListener('levelchange', updateBatteryInfo);
        battery.addEventListener('chargingchange', updateBatteryInfo);

        return () => {
          battery.removeEventListener('levelchange', updateBatteryInfo);
          battery.removeEventListener('chargingchange', updateBatteryInfo);
        };
      });
    }
  }, []);

  const getOptimizationLevel = useCallback(() => {
    if (isLowBattery) return 'aggressive';
    if (batteryInfo?.level < 0.5) return 'moderate';
    return 'none';
  }, [isLowBattery, batteryInfo]);

  return { batteryInfo, isLowBattery, getOptimizationLevel };
};