import type { PaymentStrategy } from './PaymentStrategy';
import { StripeStrategy } from './StripeStrategy';
import { MobileMoneyStrategy } from './MobileMoneyStrategy';
import { CashStrategy } from './CashStrategy';
import { JimStrategy } from './JimStrategy';

export type StrategyKey = 'stripe' | 'mobile_money' | 'cash' | 'jim';

const registry: Record<StrategyKey, PaymentStrategy> = {
  stripe: new StripeStrategy(),
  mobile_money: new MobileMoneyStrategy(),
  cash: new CashStrategy(),
  jim: new JimStrategy(),
};

export const getPaymentStrategy = (key: StrategyKey): PaymentStrategy => {
  const s = registry[key];
  if (!s) throw new Error(`Unknown payment strategy: ${key}`);
  return s;
};

export * from './PaymentStrategy';
