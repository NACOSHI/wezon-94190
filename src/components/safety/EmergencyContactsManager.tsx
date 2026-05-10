import * as React from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Trash2, UserPlus, Star } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface Contact {
  id: string;
  name: string;
  phone_number: string;
  relationship: string | null;
  is_primary: boolean;
}

export const EmergencyContactsManager = () => {
  const [contacts, setContacts] = React.useState<Contact[]>([]);
  const [name, setName] = React.useState('');
  const [phone, setPhone] = React.useState('');
  const [relationship, setRelationship] = React.useState('');
  const [loading, setLoading] = React.useState(false);
  const { toast } = useToast();

  const load = React.useCallback(async () => {
    const { data } = await supabase.from('emergency_contacts').select('id,name,phone_number,relationship,is_primary').order('is_primary', { ascending: false });
    setContacts((data ?? []) as Contact[]);
  }, []);

  React.useEffect(() => { load(); }, [load]);

  const add = async () => {
    if (!name.trim() || !phone.trim()) return;
    setLoading(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { setLoading(false); return; }
    const { error } = await supabase.from('emergency_contacts').insert({
      user_id: user.id, name: name.trim(), phone_number: phone.trim(), relationship: relationship.trim() || null,
      is_primary: contacts.length === 0,
    });
    setLoading(false);
    if (error) toast({ title: 'Erreur', description: error.message, variant: 'destructive' });
    else { setName(''); setPhone(''); setRelationship(''); load(); toast({ title: 'Contact ajouté' }); }
  };

  const remove = async (id: string) => {
    await supabase.from('emergency_contacts').delete().eq('id', id);
    load();
  };

  const togglePrimary = async (id: string) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    await supabase.from('emergency_contacts').update({ is_primary: false }).eq('user_id', user.id);
    await supabase.from('emergency_contacts').update({ is_primary: true }).eq('id', id);
    load();
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Contacts d'urgence de confiance</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
          <div><Label>Nom</Label><Input value={name} onChange={e=>setName(e.target.value)} placeholder="Marie Doe" maxLength={80} /></div>
          <div><Label>Téléphone</Label><Input value={phone} onChange={e=>setPhone(e.target.value)} placeholder="+228 ..." maxLength={20} /></div>
          <div><Label>Relation</Label><Input value={relationship} onChange={e=>setRelationship(e.target.value)} placeholder="Sœur, ami…" maxLength={40} /></div>
        </div>
        <Button onClick={add} disabled={loading || !name || !phone}><UserPlus className="w-4 h-4 mr-2" />Ajouter</Button>
        <div className="space-y-2">
          {contacts.map(c => (
            <div key={c.id} className="flex items-center justify-between border rounded-lg p-3">
              <div>
                <div className="font-medium flex items-center gap-2">
                  {c.name}
                  {c.is_primary && <Star className="w-4 h-4 text-primary fill-primary" />}
                </div>
                <div className="text-xs text-muted-foreground">{c.phone_number} · {c.relationship ?? '—'}</div>
              </div>
              <div className="flex gap-2">
                {!c.is_primary && <Button variant="ghost" size="sm" onClick={() => togglePrimary(c.id)}>Principal</Button>}
                <Button variant="ghost" size="icon" onClick={() => remove(c.id)}><Trash2 className="w-4 h-4" /></Button>
              </div>
            </div>
          ))}
          {contacts.length === 0 && <p className="text-sm text-muted-foreground">Aucun contact. Ajoutez-en pour activer le SOS.</p>}
        </div>
      </CardContent>
    </Card>
  );
};
