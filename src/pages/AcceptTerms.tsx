import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Shield, FileText, LogOut, Download, Check, Sparkles } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useTosAcceptance } from "@/hooks/useTosAcceptance";
import { TOS_VERSION, TOS_PDF_URL } from "@/lib/tos";
import type { User } from "@supabase/supabase-js";

const HIGHLIGHTS = [
  { icon: Shield, text: "WEZON est une plateforme technologique — les assurances physiques sont couvertes par AXA / Sanlam." },
  { icon: Check, text: "Responsabilité de WEZON plafonnée à 100 € ou frais des 12 derniers mois." },
  { icon: Sparkles, text: "Document vivant : mis à jour à chaque nouveau service, préavis 30 jours." },
  { icon: FileText, text: "Litiges : arbitrage CCJA-OHADA. Pas d'action collective." },
];

const AcceptTerms: React.FC = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [user, setUser] = useState<User | null>(null);
  const [checked, setChecked] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const { accepted, accept } = useTosAcceptance(user?.id);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!session) { navigate("/auth"); return; }
      setUser(session.user);
    });
  }, [navigate]);

  useEffect(() => { if (accepted) navigate("/", { replace: true }); }, [accepted, navigate]);

  const handleAccept = async () => {
    if (!checked) {
      toast({ title: "Cochez la case", description: "Vous devez confirmer la lecture pour continuer.", variant: "destructive" });
      return;
    }
    setSubmitting(true);
    const res = await accept();
    setSubmitting(false);
    if (!res.ok) {
      toast({ title: "Erreur", description: res.error, variant: "destructive" });
      return;
    }
    toast({ title: "✓ Conditions acceptées", description: `Version ${TOS_VERSION} signée.` });
    navigate("/", { replace: true });
  };

  const handleDecline = async () => {
    await supabase.auth.signOut();
    navigate("/auth", { replace: true });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-accent/5 flex items-center justify-center p-3 sm:p-6">
      <Card className="w-full max-w-xl shadow-xl">
        <CardHeader className="text-center pb-3">
          <div className="mx-auto w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center mb-2">
            <Shield className="h-7 w-7 text-primary" />
          </div>
          <CardTitle className="text-xl sm:text-2xl">Conditions d'Utilisation</CardTitle>
          <CardDescription>
            Version <span className="font-mono">{TOS_VERSION}</span> · Une seule étape pour commencer
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          {/* Résumé visuel */}
          <div className="space-y-2">
            {HIGHLIGHTS.map(({ icon: Icon, text }, i) => (
              <div key={i} className="flex items-start gap-3 p-3 rounded-lg bg-muted/40 border">
                <div className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                  <Icon className="h-4 w-4 text-primary" />
                </div>
                <p className="text-sm leading-snug">{text}</p>
              </div>
            ))}
          </div>

          {/* Téléchargement */}
          <a
            href={TOS_PDF_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-between p-3 rounded-lg border-2 border-dashed border-primary/30 hover:border-primary hover:bg-primary/5 transition"
          >
            <span className="flex items-center gap-2 text-sm font-medium">
              <Download className="h-4 w-4 text-primary" />
              Télécharger le texte intégral (PDF)
            </span>
            <span className="text-xs text-muted-foreground">PDF · {TOS_VERSION}</span>
          </a>

          {/* Case unique */}
          <button
            type="button"
            onClick={() => setChecked(!checked)}
            className={`w-full flex items-start gap-3 p-4 rounded-xl border-2 transition text-left ${
              checked ? "border-primary bg-primary/5" : "border-border hover:border-primary/40"
            }`}
          >
            <Checkbox checked={checked} onCheckedChange={(v) => setChecked(!!v)} className="mt-0.5 pointer-events-none" />
            <span className="text-sm">
              J'ai lu et j'accepte les Conditions <span className="font-mono">{TOS_VERSION}</span>,
              la politique d'assurance tiers et la limitation de responsabilité. Signature électronique
              valide (eIDAS / OHADA).
            </span>
          </button>

          {/* Actions */}
          <div className="flex flex-col gap-2 pt-1">
            <Button
              onClick={handleAccept}
              disabled={!checked || submitting}
              size="lg"
              className="w-full gap-2 text-base h-12"
            >
              <Shield className="h-5 w-5" />
              {submitting ? "Signature en cours…" : "Accepter & Continuer"}
            </Button>
            <Button variant="ghost" onClick={handleDecline} className="gap-2 text-muted-foreground">
              <LogOut className="h-4 w-4" /> Refuser et se déconnecter
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default AcceptTerms;
