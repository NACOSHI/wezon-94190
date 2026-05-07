import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Gift, CheckCircle2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { claimByCode } from '@/services/diaspora/handshake';
import { SEOHead } from '@/components/optimization/SEOHead';

const ClaimGift = () => {
  const { toast } = useToast();
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [claimed, setClaimed] = useState<any>(null);

  const handleClaim = async () => {
    if (!code) return;
    setLoading(true);
    try {
      const data = await claimByCode(code.trim().toUpperCase());
      setClaimed(data);
      toast({ title: 'Gift claimed!', description: 'Show this confirmation at check-in.' });
    } catch (e: any) {
      toast({ title: 'Invalid or expired code', description: e.message, variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <SEOHead title="Claim Your Wezon Gift" description="Redeem a Wezon stay gifted by a loved one." />
      <div className="container mx-auto p-6 max-w-md space-y-6">
        <div className="text-center space-y-2">
          <Gift className="h-12 w-12 text-primary mx-auto" />
          <h1 className="text-2xl font-bold">Claim Your Gift</h1>
          <p className="text-sm text-muted-foreground">Enter the WZN code from your SMS.</p>
        </div>

        {!claimed ? (
          <Card>
            <CardContent className="pt-6 space-y-4">
              <div>
                <Label htmlFor="code">Claim Code</Label>
                <Input
                  id="code"
                  value={code}
                  onChange={e => setCode(e.target.value)}
                  placeholder="WZN-XXXX-XXXX"
                  className="text-center font-mono text-lg tracking-widest"
                />
              </div>
              <Button onClick={handleClaim} disabled={loading || !code} className="w-full">
                {loading ? 'Claiming…' : 'Claim Gift'}
              </Button>
            </CardContent>
          </Card>
        ) : (
          <Card className="border-primary/40">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-primary">
                <CheckCircle2 className="h-5 w-5" /> Gift Confirmed
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <p><strong>Code:</strong> {claimed.claim_code}</p>
              <p><strong>For:</strong> {claimed.beneficiary_name || 'You'}</p>
              <p className="text-muted-foreground">Show this screen at check-in.</p>
            </CardContent>
          </Card>
        )}
      </div>
    </>
  );
};

export default ClaimGift;
