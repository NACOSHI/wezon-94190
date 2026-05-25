import * as React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Shield, Check } from 'lucide-react';
import { INSURANCE_PRODUCTS, useDiasporaInsurance } from '@/hooks/useDiasporaInsurance';

interface Props {
  diasporaBookingId?: string;
  transferId?: string;
  beneficiaryName?: string;
  beneficiaryPhone?: string;
  onAdded?: (addonId: string) => void;
}

export const InsuranceAddon: React.FC<Props> = ({
  diasporaBookingId,
  transferId,
  beneficiaryName,
  beneficiaryPhone,
  onAdded,
}) => {
  const { addInsurance, loading } = useDiasporaInsurance();
  const [added, setAdded] = React.useState<string | null>(null);

  const handle = async (code: 'health_evac' | 'roadside' | 'combo') => {
    const res = await addInsurance(code, {
      diasporaBookingId,
      transferId,
      beneficiaryName,
      beneficiaryPhone,
    });
    if (res) {
      setAdded(code);
      onAdded?.(res.id);
    }
  };

  return (
    <Card className="border-blue-200 bg-gradient-to-br from-blue-50 to-cyan-50 dark:from-blue-950/30 dark:to-cyan-950/30">
      <CardContent className="pt-6 space-y-4">
        <div className="flex items-center gap-2">
          <Shield className="w-5 h-5 text-blue-600" />
          <h3 className="font-semibold">Peace of Mind — Assurance intégrée</h3>
          <Badge variant="outline" className="ml-auto">Optionnel</Badge>
        </div>
        <p className="text-sm text-muted-foreground">
          Protégez vos proches en Afrique de l'Ouest avec une micro-assurance partenariat AXA Mansard / Sanlam.
        </p>
        <div className="grid gap-3">
          {INSURANCE_PRODUCTS.map(p => (
            <button
              key={p.code}
              type="button"
              disabled={loading || added === p.code}
              onClick={() => handle(p.code)}
              className={`text-left p-3 rounded-lg border bg-background hover:border-primary transition ${added === p.code ? 'border-green-500 bg-green-50 dark:bg-green-950/30' : ''}`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xl">{p.icon}</span>
                    <span className="font-medium text-sm">{p.name}</span>
                    {added === p.code && <Check className="w-4 h-4 text-green-600" />}
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">{p.description}</p>
                  <p className="text-[10px] text-muted-foreground mt-1">par {p.partner}</p>
                </div>
                <div className="text-right">
                  <div className="font-bold text-blue-600">${p.price_usd}</div>
                  <div className="text-[10px] text-muted-foreground">~{(p.price_usd * 610).toLocaleString()} FCFA</div>
                </div>
              </div>
            </button>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};
