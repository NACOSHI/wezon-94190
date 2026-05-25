import * as React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Heart, Video, MessageSquare, Check } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

type Step = 1 | 2 | 3;
type Mode = 'text' | 'video' | 'photo';

const ThankYouCapture: React.FC = () => {
  const { token } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [step, setStep] = React.useState<Step>(1);
  const [mode, setMode] = React.useState<Mode>('text');
  const [referral, setReferral] = React.useState<any>(null);
  const [name, setName] = React.useState('');
  const [text, setText] = React.useState('');
  const [file, setFile] = React.useState<File | null>(null);
  const [submitting, setSubmitting] = React.useState(false);

  React.useEffect(() => {
    if (!token) return;
    (async () => {
      const { data } = await supabase
        .from('diaspora_referrals')
        .select('id, beneficiary_name, referrer_user_id')
        .eq('share_token', token)
        .gt('expires_at', new Date().toISOString())
        .maybeSingle();
      if (data) {
        setReferral(data);
        if (data.beneficiary_name) setName(data.beneficiary_name);
      } else {
        toast({ title: 'Lien expiré', description: 'Ce lien n\'est plus valide.', variant: 'destructive' });
      }
    })();
  }, [token, toast]);

  const submit = async () => {
    if (!referral) return;
    if (!text && !file) {
      toast({ title: 'Ajoutez un message ou un média', variant: 'destructive' });
      return;
    }
    setSubmitting(true);
    try {
      let media_url: string | null = null;
      let media_type: 'video' | 'text' | 'photo' = mode === 'text' ? 'text' : mode;
      if (file) {
        const ext = file.name.split('.').pop() || 'bin';
        const path = `${referral.id}/${Date.now()}.${ext}`;
        const { error: upErr } = await supabase.storage
          .from('thank-you-media')
          .upload(path, file, { upsert: false });
        if (upErr) throw upErr;
        const { data: pub } = supabase.storage.from('thank-you-media').getPublicUrl(path);
        media_url = pub.publicUrl;
      }
      const { error } = await supabase.from('diaspora_thank_you_messages').insert({
        referral_id: referral.id,
        media_type,
        media_url,
        message_text: text || null,
        sender_name: name || null,
      });
      if (error) throw error;
      setStep(3);
    } catch (e: any) {
      toast({ title: 'Erreur', description: e.message, variant: 'destructive' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-rose-50 to-amber-50 dark:from-rose-950/30 dark:to-amber-950/30">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <Heart className="w-10 h-10 mx-auto text-rose-500" />
          <CardTitle>Dire merci 🙏</CardTitle>
          <p className="text-sm text-muted-foreground">
            Un proche vous a offert un séjour Wezon. Envoyez-lui un message.
          </p>
          <div className="flex justify-center gap-1 pt-2">
            {[1, 2, 3].map(s => (
              <span key={s} className={`h-1 w-8 rounded ${s <= step ? 'bg-primary' : 'bg-muted'}`} />
            ))}
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {step === 1 && (
            <>
              <p className="text-sm font-medium">Choisissez un format :</p>
              <div className="grid grid-cols-3 gap-2">
                <button onClick={() => { setMode('text'); setStep(2); }} className="p-4 border rounded-lg hover:border-primary text-center">
                  <MessageSquare className="w-6 h-6 mx-auto mb-1" />
                  <span className="text-xs">Texte</span>
                </button>
                <button onClick={() => { setMode('video'); setStep(2); }} className="p-4 border rounded-lg hover:border-primary text-center">
                  <Video className="w-6 h-6 mx-auto mb-1" />
                  <span className="text-xs">Vidéo</span>
                </button>
                <button onClick={() => { setMode('photo'); setStep(2); }} className="p-4 border rounded-lg hover:border-primary text-center">
                  <Heart className="w-6 h-6 mx-auto mb-1" />
                  <span className="text-xs">Photo</span>
                </button>
              </div>
              <p className="text-[10px] text-center text-muted-foreground">Optimisé faible débit · 100% gratuit</p>
            </>
          )}

          {step === 2 && (
            <>
              <Input placeholder="Votre prénom" value={name} onChange={e => setName(e.target.value)} />
              <Textarea
                placeholder="Écrivez votre message de remerciement..."
                value={text}
                onChange={e => setText(e.target.value)}
                rows={4}
              />
              {(mode === 'video' || mode === 'photo') && (
                <Input
                  type="file"
                  accept={mode === 'video' ? 'video/*' : 'image/*'}
                  capture={mode === 'video' ? 'user' : undefined}
                  onChange={e => setFile(e.target.files?.[0] || null)}
                />
              )}
              <div className="flex gap-2">
                <Button variant="outline" onClick={() => setStep(1)} className="flex-1">Retour</Button>
                <Button onClick={submit} disabled={submitting} className="flex-1">
                  {submitting ? 'Envoi...' : 'Envoyer'}
                </Button>
              </div>
            </>
          )}

          {step === 3 && (
            <div className="text-center space-y-4 py-4">
              <Check className="w-16 h-16 mx-auto text-green-500" />
              <p className="font-medium">Message envoyé ! 💕</p>
              <p className="text-sm text-muted-foreground">Votre proche sera prévenu immédiatement.</p>
              <Button onClick={() => navigate('/')} className="w-full">Découvrir Wezon</Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default ThankYouCapture;
