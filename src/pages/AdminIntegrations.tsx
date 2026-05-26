import React, { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { CheckCircle2, XCircle, ExternalLink, AlertTriangle, KeyRound, RefreshCw, Loader2 } from "lucide-react";

interface KeyStatus { name: string; set: boolean }
interface Item {
  id: string;
  category: string;
  name: string;
  keys: string[];
  required: boolean;
  docs: string;
  configured: boolean;
  keyStatus: KeyStatus[];
}
interface Summary { total: number; configured: number; requiredMissing: number }

const AdminIntegrations: React.FC = () => {
  const [items, setItems] = useState<Item[]>([]);
  const [summary, setSummary] = useState<Summary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    const { data, error } = await supabase.functions.invoke("check-integrations-status");
    if (error) setError(error.message);
    else { setItems(data.items); setSummary(data.summary); }
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const grouped = items.reduce<Record<string, Item[]>>((acc, it) => {
    (acc[it.category] ||= []).push(it);
    return acc;
  }, {});

  const pct = summary ? Math.round((summary.configured / summary.total) * 100) : 0;

  return (
    <div className="container mx-auto p-6 max-w-5xl space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
            <KeyRound className="h-7 w-7" /> Configuration des intégrations
          </h1>
          <p className="text-muted-foreground mt-1">
            Vue d'ensemble des clés API et services tiers requis pour WEZON.
          </p>
        </div>
        <Button variant="outline" onClick={load} disabled={loading}>
          {loading ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <RefreshCw className="h-4 w-4 mr-2" />}
          Rafraîchir
        </Button>
      </div>

      {error && (
        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertTitle>Erreur</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {summary && (
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-3">
              <div>
                <div className="text-3xl font-bold">{summary.configured}/{summary.total}</div>
                <div className="text-sm text-muted-foreground">Intégrations configurées</div>
              </div>
              {summary.requiredMissing > 0 ? (
                <Badge variant="destructive" className="text-base px-3 py-1">
                  {summary.requiredMissing} requise(s) manquante(s)
                </Badge>
              ) : (
                <Badge className="bg-green-600 hover:bg-green-700 text-base px-3 py-1">
                  Toutes les requises sont OK
                </Badge>
              )}
            </div>
            <div className="w-full h-2 bg-muted rounded-full overflow-hidden">
              <div className="h-full bg-primary transition-all" style={{ width: `${pct}%` }} />
            </div>
          </CardContent>
        </Card>
      )}

      {Object.entries(grouped).map(([category, list]) => (
        <Card key={category}>
          <CardHeader>
            <CardTitle>{category}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {list.map((it) => (
              <div key={it.id} className="border rounded-lg p-4">
                <div className="flex items-start justify-between gap-3 flex-wrap">
                  <div className="flex items-start gap-3">
                    {it.configured
                      ? <CheckCircle2 className="h-5 w-5 text-green-600 mt-0.5" />
                      : <XCircle className={`h-5 w-5 mt-0.5 ${it.required ? "text-destructive" : "text-muted-foreground"}`} />}
                    <div>
                      <div className="font-medium flex items-center gap-2">
                        {it.name}
                        {it.required && <Badge variant="outline" className="text-xs">Requis</Badge>}
                      </div>
                      <div className="text-xs text-muted-foreground mt-1 flex flex-wrap gap-1">
                        {it.keyStatus.map((k) => (
                          <code
                            key={k.name}
                            className={`px-1.5 py-0.5 rounded text-[11px] ${k.set ? "bg-green-500/10 text-green-700 dark:text-green-400" : "bg-destructive/10 text-destructive"}`}
                          >
                            {k.name} {k.set ? "✓" : "✗"}
                          </code>
                        ))}
                      </div>
                    </div>
                  </div>
                  {it.docs?.startsWith("http") && (
                    <a href={it.docs} target="_blank" rel="noopener noreferrer">
                      <Button variant="ghost" size="sm">
                        <ExternalLink className="h-4 w-4 mr-1" /> Docs
                      </Button>
                    </a>
                  )}
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      ))}

      <Alert>
        <KeyRound className="h-4 w-4" />
        <AlertTitle>Comment ajouter une clé manquante</AlertTitle>
        <AlertDescription className="text-sm space-y-1 mt-2">
          <p>1. Récupérez la clé depuis le dashboard du fournisseur (lien "Docs").</p>
          <p>2. Demandez-la à votre développeur Lovable — elle sera ajoutée via le gestionnaire de secrets sécurisé.</p>
          <p>3. Rafraîchissez cette page pour valider.</p>
        </AlertDescription>
      </Alert>
    </div>
  );
};

export default AdminIntegrations;
