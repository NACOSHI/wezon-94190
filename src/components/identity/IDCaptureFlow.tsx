import * as React from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Loader2, Camera, ShieldCheck, AlertTriangle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { motion } from 'framer-motion';

type Step = 'doc_type' | 'front' | 'back' | 'selfie' | 'review' | 'done';

export const IDCaptureFlow = () => {
  const [step, setStep] = React.useState<Step>('doc_type');
  const [docType, setDocType] = React.useState('passport');
  const [frontFile, setFrontFile] = React.useState<File | null>(null);
  const [backFile, setBackFile] = React.useState<File | null>(null);
  const [selfieFile, setSelfieFile] = React.useState<File | null>(null);
  const [submitting, setSubmitting] = React.useState(false);
  const [result, setResult] = React.useState<{ ocr?: any; face?: any; decision?: string } | null>(null);
  const { toast } = useToast();

  const upload = async (file: File, kind: 'front' | 'back' | 'selfie') => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('not authenticated');
    const path = `${user.id}/${Date.now()}-${kind}-${file.name.replace(/[^a-z0-9.\-_]/gi, '_')}`;
    const { error } = await supabase.storage.from('identity-documents').upload(path, file, { upsert: false });
    if (error) throw error;
    const { data: signed } = await supabase.storage.from('identity-documents').createSignedUrl(path, 3600);
    return { path, url: signed?.signedUrl ?? '' };
  };

  const submit = async () => {
    if (!frontFile || !selfieFile) return;
    setSubmitting(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('not authenticated');

      const front = await upload(frontFile, 'front');
      const selfie = await upload(selfieFile, 'selfie');
      const back = backFile ? await upload(backFile, 'back') : null;

      // OCR
      const { data: ocr } = await supabase.functions.invoke('id-ocr', {
        body: { image_url: front.url, document_type: docType },
      });

      // Face compare
      const { data: face } = await supabase.functions.invoke('face-compare', {
        body: { id_image_url: front.url, selfie_url: selfie.url },
      });

      const ocrConf = Number(ocr?.confidence ?? ocr?.extracted?.confidence ?? 0);
      const faceSim = Number(face?.similarity ?? 0);
      const liveness = Number(face?.liveness ?? 0);
      const samePerson = Boolean(face?.same_person);

      let autoDecision: 'verified' | 'review' | 'rejected' = 'review';
      if (samePerson && faceSim > 0.8 && liveness > 0.7 && ocrConf > 0.7) autoDecision = 'verified';
      else if (!samePerson || faceSim < 0.4 || liveness < 0.3) autoDecision = 'rejected';

      const { data: verif } = await supabase.from('id_verifications').insert({
        user_id: user.id,
        document_type: docType,
        document_url: front.url,
        document_path: front.path,
        document_back_path: back?.path ?? null,
        selfie_path: selfie.path,
        extracted_data: ocr?.extracted ?? null,
        mrz_data: ocr?.extracted?.mrz_line_1 ? { line1: ocr.extracted.mrz_line_1, line2: ocr.extracted.mrz_line_2 } : null,
        ocr_confidence: ocrConf,
        face_match_score: faceSim,
        liveness_score: liveness,
        verification_status: autoDecision === 'verified' ? 'verified' : 'pending',
        auto_decision: autoDecision,
        verified_at: autoDecision === 'verified' ? new Date().toISOString() : null,
      }).select('id').single();

      if (autoDecision === 'review' && verif?.id) {
        await supabase.from('kyc_review_queue').insert({
          verification_id: verif.id, user_id: user.id,
          reason: `auto_decision=review face=${faceSim.toFixed(2)} ocr=${ocrConf.toFixed(2)}`,
        });
      }

      setResult({ ocr: ocr?.extracted, face, decision: autoDecision });
      setStep('done');
      toast({ title: 'Vérification envoyée', description: autoDecision === 'verified' ? 'Identité confirmée' : 'En cours de revue' });
    } catch (e) {
      toast({ title: 'Erreur', description: e instanceof Error ? e.message : 'failed', variant: 'destructive' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2"><ShieldCheck className="w-4 h-4" />Vérification d'identité</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {step === 'doc_type' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-3">
            <Label>Type de document</Label>
            <Select value={docType} onValueChange={setDocType}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="passport">Passeport</SelectItem>
                <SelectItem value="national_id">CNI</SelectItem>
                <SelectItem value="drivers_license">Permis de conduire</SelectItem>
              </SelectContent>
            </Select>
            <Button onClick={() => setStep('front')}>Continuer</Button>
          </motion.div>
        )}

        {step === 'front' && (
          <div className="space-y-3">
            <Label>Recto du document</Label>
            <Input type="file" accept="image/*" capture="environment" onChange={e => setFrontFile(e.target.files?.[0] ?? null)} />
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setStep('doc_type')}>Retour</Button>
              <Button onClick={() => setStep(docType === 'passport' ? 'selfie' : 'back')} disabled={!frontFile}>Suivant</Button>
            </div>
          </div>
        )}

        {step === 'back' && (
          <div className="space-y-3">
            <Label>Verso (CNI/permis)</Label>
            <Input type="file" accept="image/*" capture="environment" onChange={e => setBackFile(e.target.files?.[0] ?? null)} />
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setStep('front')}>Retour</Button>
              <Button onClick={() => setStep('selfie')} disabled={!backFile}>Suivant</Button>
            </div>
          </div>
        )}

        {step === 'selfie' && (
          <div className="space-y-3">
            <Label className="flex items-center gap-2"><Camera className="w-4 h-4" />Selfie en direct (clignez des yeux)</Label>
            <Input type="file" accept="image/*" capture="user" onChange={e => setSelfieFile(e.target.files?.[0] ?? null)} />
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setStep(docType === 'passport' ? 'front' : 'back')}>Retour</Button>
              <Button onClick={() => setStep('review')} disabled={!selfieFile}>Vérifier</Button>
            </div>
          </div>
        )}

        {step === 'review' && (
          <div className="space-y-3">
            <p className="text-sm">Tout est prêt. Lancer la vérification automatique (OCR + comparaison faciale).</p>
            <Button onClick={submit} disabled={submitting}>
              {submitting && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              Lancer la vérification
            </Button>
          </div>
        )}

        {step === 'done' && result && (
          <div className="space-y-3">
            <div className={`p-3 rounded-lg ${result.decision === 'verified' ? 'bg-green-500/10' : result.decision === 'rejected' ? 'bg-red-500/10' : 'bg-yellow-500/10'}`}>
              <div className="font-medium flex items-center gap-2">
                {result.decision === 'verified' ? <ShieldCheck className="w-4 h-4" /> : <AlertTriangle className="w-4 h-4" />}
                {result.decision === 'verified' ? 'Identité confirmée' : result.decision === 'rejected' ? 'Vérification refusée' : 'En revue manuelle'}
              </div>
              <div className="text-xs text-muted-foreground mt-1">
                Similarité faciale : {((result.face?.similarity ?? 0) * 100).toFixed(0)}% · Vivacité : {((result.face?.liveness ?? 0) * 100).toFixed(0)}%
              </div>
            </div>
            <Button variant="outline" onClick={() => { setStep('doc_type'); setResult(null); setFrontFile(null); setBackFile(null); setSelfieFile(null); }}>Recommencer</Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default IDCaptureFlow;
