import * as React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Heart, Video, MessageSquare, Mic } from 'lucide-react';
import { useDiasporaReferral } from '@/hooks/useDiasporaReferral';
import { Button } from '@/components/ui/button';

export const ThankYouWall: React.FC = () => {
  const { messages, referrals, incrementShare } = useDiasporaReferral();

  const shareReferral = (token: string, refId: string) => {
    const url = `${window.location.origin}/thank-you/${token}`;
    const text = `J'ai offert un séjour Wezon à ma famille en Afrique. Découvrez 🎁 ${url}`;
    if (navigator.share) {
      navigator.share({ title: 'Wezon Diaspora', text, url }).catch(() => {});
    } else {
      navigator.clipboard.writeText(url);
    }
    incrementShare(refId);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Heart className="w-5 h-5 text-rose-500" />
          Mur des remerciements
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {messages.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-4">
            Aucun message pour l'instant. Vos proches pourront vous envoyer un message dès qu'ils auront profité d'un cadeau.
          </p>
        ) : (
          <div className="space-y-3">
            {messages.map(m => (
              <div key={m.id} className="p-3 rounded-lg border bg-muted/30">
                <div className="flex items-center gap-2 mb-2">
                  {m.media_type === 'video' && <Video className="w-4 h-4 text-blue-500" />}
                  {m.media_type === 'text' && <MessageSquare className="w-4 h-4 text-green-500" />}
                  {m.media_type === 'voice' && <Mic className="w-4 h-4 text-orange-500" />}
                  <span className="font-medium text-sm">{m.sender_name || 'Un proche'}</span>
                  <span className="text-xs text-muted-foreground ml-auto">
                    {new Date(m.created_at).toLocaleDateString('fr-FR')}
                  </span>
                </div>
                {m.message_text && <p className="text-sm">{m.message_text}</p>}
                {m.media_url && m.media_type === 'video' && (
                  <video src={m.media_url} controls className="w-full rounded mt-2 max-h-64" />
                )}
                {m.media_url && m.media_type === 'photo' && (
                  <img src={m.media_url} alt="" className="w-full rounded mt-2 max-h-64 object-cover" />
                )}
                {m.media_url && m.media_type === 'voice' && (
                  <audio src={m.media_url} controls className="w-full mt-2" />
                )}
              </div>
            ))}
          </div>
        )}

        {referrals.length > 0 && (
          <div className="pt-3 border-t">
            <p className="text-xs text-muted-foreground mb-2">Partager dans votre réseau diaspora :</p>
            <div className="flex gap-2 flex-wrap">
              {referrals.slice(0, 3).map(r => (
                <Button key={r.id} variant="outline" size="sm" onClick={() => shareReferral(r.share_token, r.id)}>
                  Partager ({r.shares_count})
                </Button>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
