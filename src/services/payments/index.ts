import type { PaymentStrategy } from './PaymentStrategy';
import { StripeStrategy } from './StripeStrategy';
import { MobileMoneyStrategy } from './MobileMoneyStrategy';
import { CashStrategy } from './CashStrategy';

export type StrategyKey = 'stripe' | 'mobile_money' | 'cash';

const registry: Record<StrategyKey, PaymentStrategy> = {
  stripe: new StripeStrategy(),
  mobile_money: new MobileMoneyStrategy(),
  cash: new CashStrategy(),
};

export const getPaymentStrategy = (key: StrategyKey): PaymentStrategy => {
  const s = registry[key];
  if (!s) throw new Error(`Unknown payment strategy: ${key}`);
  return s;
};

export * from './PaymentStrategy';
