import React, { useState } from 'react';
import { LiteLayout } from './LiteLayout';
import { toast } from 'sonner';

const LiteCleaning = () => {
  const [address, setAddress] = useState('');
  const [date, setDate] = useState('');
  const [size, setSize] = useState('studio');

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!address || !date) {
      toast.error('Adresse et date requises');
      return;
    }
    toast.success('Demande de ménage envoyée. Vous serez recontacté(e).');
    setAddress('');
    setDate('');
  };

  return (
    <LiteLayout title="Ménage">
      <p className="text-sm text-muted-foreground mb-4">
        Réservez un service de ménage en moins d'une minute.
      </p>
      <form onSubmit={submit} className="space-y-3">
        <div>
          <label className="text-xs font-medium">Adresse</label>
          <input
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            className="w-full mt-1 rounded-lg border border-border bg-card px-3 py-2 text-sm"
            placeholder="Quartier, ville"
          />
        </div>
        <div>
          <label className="text-xs font-medium">Date souhaitée</label>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="w-full mt-1 rounded-lg border border-border bg-card px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="text-xs font-medium">Taille du logement</label>
          <select
            value={size}
            onChange={(e) => setSize(e.target.value)}
            className="w-full mt-1 rounded-lg border border-border bg-card px-3 py-2 text-sm"
          >
            <option value="studio">Studio</option>
            <option value="t2">2 pièces</option>
            <option value="t3">3 pièces</option>
            <option value="villa">Villa</option>
          </select>
        </div>
        <button
          type="submit"
          className="w-full py-3 rounded-xl bg-primary text-primary-foreground font-semibold text-sm"
        >
          Demander un ménage
        </button>
      </form>
    </LiteLayout>
  );
};

export default LiteCleaning;
