import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Shield, FileText, LogOut } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useTosAcceptance } from "@/hooks/useTosAcceptance";
import { TOS_VERSION } from "@/lib/tos";
import type { User } from "@supabase/supabase-js";

const AcceptTerms: React.FC = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [user, setUser] = useState<User | null>(null);
  const [checked, setChecked] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const { accepted, accept } = useTosAcceptance(user?.id);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!session) {
        navigate("/auth");
        return;
      }
      setUser(session.user);
    });
  }, [navigate]);

  useEffect(() => {
    if (accepted) navigate("/", { replace: true });
  }, [accepted, navigate]);

  const handleAccept = async () => {
    if (!checked) return;
    setSubmitting(true);
    const res = await accept();
    setSubmitting(false);
    if (!res.ok) {
      toast({ title: "Erreur", description: res.error, variant: "destructive" });
      return;
    }
    toast({ title: "Conditions acceptées", description: `Version ${TOS_VERSION} signée.` });
    navigate("/", { replace: true });
  };

  const handleDecline = async () => {
    await supabase.auth.signOut();
    navigate("/auth", { replace: true });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-accent/5 to-primary/10 flex items-center justify-center p-4">
      <Card className="w-full max-w-2xl">
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
              <Shield className="h-5 w-5 text-primary" />
            </div>
            <div>
              <CardTitle>Conditions Générales d'Utilisation</CardTitle>
              <CardDescription>
                Version <span className="font-mono">{TOS_VERSION}</span> — signature requise
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <ScrollArea className="h-64 rounded-md border p-4 text-sm leading-relaxed">
            <p className="font-semibold mb-2">WEZON Super-App — Terms of Service & Integrated Policy Framework</p>
            <p className="mb-2">
              En cochant la case ci-dessous, vous acceptez intégralement les Conditions Générales d'Utilisation,
              la politique de confidentialité, la répartition explicite des responsabilités entre WEZON (plateforme
              technologique) et les assureurs tiers (AXA Mansard, Sanlam) pour toute couverture matérielle, médicale
              ou accident.
            </p>
            <p className="mb-2">
              Vous reconnaissez : (1) WEZON agit uniquement comme facilitateur et agent de paiement, (2) tout sinistre
              physique relève exclusivement de l'assureur partenaire, (3) la responsabilité totale de WEZON est plafonnée
              au plus bas entre les frais collectés sur 12 mois ou 100 €, (4) tout litige est soumis à l'arbitrage CCJA
              OHADA, (5) vous renoncez à toute action collective.
            </p>
            <p className="mb-2">
              Diaspora Sponsors : vous acceptez la responsabilité conjointe et solidaire pour vos bénéficiaires en
              Afrique de l'Ouest. Les frais d'abonnement Premium Concierge (15–30 €/mois) sont susceptibles d'être
              modifiés à tout moment avec préavis de 30 jours.
            </p>
            <p className="mb-2">
              Ce document est <strong>vivant</strong> : chaque nouveau service ajouté à l'application déclenche une
              nouvelle version, et votre utilisation continue 30 jours après publication vaut acceptation.
            </p>
            <p>
              Document complet (PDF/Word) :{" "}
              <a
                href="/WEZON_Terms_of_Service_v2.docx"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-primary underline"
              >
                <FileText className="h-3 w-3" /> Télécharger le texte intégral
              </a>
            </p>
          </ScrollArea>

          <label className="flex items-start gap-3 p-3 rounded-md border bg-muted/30 cursor-pointer">
            <Checkbox checked={checked} onCheckedChange={(v) => setChecked(!!v)} className="mt-0.5" />
            <span className="text-sm">
              J'ai lu et j'accepte intégralement les Conditions Générales d'Utilisation
              version <span className="font-mono">{TOS_VERSION}</span>, la politique d'assurance tiers, et la limitation
              de responsabilité de WEZON. Cette action constitue ma signature électronique au sens du règlement eIDAS
              et de l'Acte Uniforme OHADA sur le commerce électronique.
            </span>
          </label>

          <div className="flex flex-col-reverse sm:flex-row gap-2 sm:justify-between pt-2">
            <Button variant="outline" onClick={handleDecline} className="gap-2">
              <LogOut className="h-4 w-4" /> Refuser et se déconnecter
            </Button>
            <Button onClick={handleAccept} disabled={!checked || submitting} className="gap-2">
              <Shield className="h-4 w-4" />
              {submitting ? "Signature..." : "Accepter & Signer"}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default AcceptTerms;
