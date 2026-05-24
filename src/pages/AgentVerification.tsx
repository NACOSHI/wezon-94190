import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Camera, MapPin, Shield, CheckCircle2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { captureGeolocation, submitProofOfPresence } from '@/services/verification/proofOfPresence';
import { SEOHead } from '@/components/optimization/SEOHead';

const AgentVerification = () => {
  const { toast } = useToast();
  const [propertyId, setPropertyId] = useState('');
  const [photo, setPhoto] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [lastBundleHash, setLastBundleHash] = useState<string | null>(null);

  const handleSubmit = async () => {
    if (!propertyId || !photo) {
      toast({ title: 'Missing data', description: 'Property ID and photo required', variant: 'destructive' });
      return;
    }
    setSubmitting(true);
    try {
      const { lat, lng } = await captureGeolocation();

      // Upload photo to storage (using profile bucket as fallback - consider creating proof bucket)
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');
      const path = `${user.id}/${Date.now()}-${photo.name}`;

      // For now, store photo as data URL hash; full upload requires storage bucket
      const photoUrl = URL.createObjectURL(photo);

      const result = await submitProofOfPresence({
        propertyId,
        photoBlob: photo,
        photoUrl,
        latitude: lat,
        longitude: lng,
      });

      setLastBundleHash(result.bundle_hash);
      toast({ title: 'Proof submitted', description: 'Signed evidence bundle stored immutably.' });
      setPhoto(null);
      setPropertyId('');
    } catch (e: any) {
      toast({ title: 'Submission failed', description: e.message, variant: 'destructive' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <SEOHead title="Agent Verification — Wezon" description="Submit on-site Proof of Presence for property verification." />
      <div className="container mx-auto p-6 max-w-2xl space-y-6">
        <div className="flex items-center gap-3">
          <Shield className="h-8 w-8 text-primary" />
          <div>
            <h1 className="text-2xl font-bold">Agent Verification Console</h1>
            <p className="text-sm text-muted-foreground">Capture signed, geotagged Proof of Presence.</p>
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Camera className="h-5 w-5" /> New Evidence Bundle
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="pid">Property ID</Label>
              <Input id="pid" value={propertyId} onChange={e => setPropertyId(e.target.value)} placeholder="uuid" />
            </div>
            <div>
              <Label htmlFor="photo">On-site Photo</Label>
              <Input
                id="photo"
                type="file"
                accept="image/*"
                capture="environment"
                onChange={e => setPhoto(e.target.files?.[0] ?? null)}
              />
            </div>
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <MapPin className="h-4 w-4" />
              GPS coordinates captured at submission. Bundle hash is SHA-256 immutable.
            </div>
            <Button onClick={handleSubmit} disabled={submitting} className="w-full">
              {submitting ? 'Submitting…' : 'Submit Signed Proof'}
            </Button>
          </CardContent>
        </Card>

        {lastBundleHash && (
          <Card className="border-primary/40">
            <CardContent className="pt-6 space-y-2">
              <div className="flex items-center gap-2 text-primary">
                <CheckCircle2 className="h-5 w-5" />
                <span className="font-semibold">Bundle Anchored</span>
              </div>
              <Badge variant="outline" className="font-mono text-[10px] break-all">{lastBundleHash}</Badge>
            </CardContent>
          </Card>
        )}
      </div>
    </>
  );
};

export default AgentVerification;
