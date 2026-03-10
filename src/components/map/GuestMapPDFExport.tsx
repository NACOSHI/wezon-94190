import React, { useState } from 'react';
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Download, Loader2, Globe, MapPin, Users, Building, Car, UtensilsCrossed, Plane, Sparkles } from 'lucide-react';
import { GuestActivitySummary, GuestActivity } from '@/hooks/useGuestActivityMap';
import { PublicAgentLocation } from '@/hooks/useAgentLocations';

const SERVICE_LABELS: Record<string, string> = {
  accommodation: 'Logements',
  car_rental: 'Location Voitures',
  restaurant: 'Restaurants',
  experience: 'Expériences',
  airport_transfer: 'Transferts Aéroport',
  cleaning: 'Nettoyage',
  donation: 'Dons',
};

interface Props {
  destinationSummary: GuestActivitySummary[];
  originSummary: GuestActivitySummary[];
  agents: any[];
  activities: GuestActivity[];
  allServices: string[];
  onClose: () => void;
}

export const GuestMapPDFExport: React.FC<Props> = ({
  destinationSummary,
  originSummary,
  agents,
  activities,
  allServices,
  onClose,
}) => {
  const [generating, setGenerating] = useState(false);
  const reportRef = React.useRef<HTMLDivElement>(null);

  const totalGuests = originSummary.reduce((t, s) => t + s.count, 0);
  const totalBookings = destinationSummary.reduce((t, s) => t + s.count, 0);
  const countries = [...new Set(destinationSummary.map(s => s.country))];
  const cities = destinationSummary.map(s => s.city);
  const now = new Date();

  const generatePDF = async () => {
    if (!reportRef.current) return;
    setGenerating(true);

    try {
      const canvas = await html2canvas(reportRef.current, {
        scale: 2,
        useCORS: true,
        backgroundColor: '#ffffff',
        logging: false,
      });

      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;

      // Multi-page support
      let position = 0;
      const pageHeight = pdf.internal.pageSize.getHeight();

      while (position < pdfHeight) {
        if (position > 0) pdf.addPage();
        pdf.addImage(imgData, 'PNG', 0, -position, pdfWidth, pdfHeight);
        position += pageHeight;
      }

      pdf.save(`wezon-guest-activity-map-${now.toISOString().split('T')[0]}.pdf`);
    } catch (err) {
      console.error('PDF generation failed:', err);
    } finally {
      setGenerating(false);
    }
  };

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Download className="h-5 w-5" />
            Exporter la Carte en PDF
          </DialogTitle>
        </DialogHeader>

        {/* PDF Content */}
        <div ref={reportRef} className="bg-white text-black p-8 space-y-6" style={{ fontFamily: 'Arial, sans-serif' }}>
          {/* Header */}
          <div className="text-center border-b-2 border-amber-500 pb-4">
            <h1 className="text-2xl font-bold text-gray-900">🌍 WEZON — Carte d'Activité des Voyageurs</h1>
            <p className="text-sm text-gray-500 mt-1">
              Rapport généré le {now.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}
            </p>
          </div>

          {/* KPIs */}
          <div className="grid grid-cols-4 gap-3">
            {[
              { label: 'Voyageurs', value: totalGuests, color: '#3b82f6' },
              { label: 'Réservations', value: totalBookings, color: '#f59e0b' },
              { label: 'Pays', value: countries.length, color: '#10b981' },
              { label: 'Villes', value: cities.length, color: '#8b5cf6' },
            ].map(kpi => (
              <div key={kpi.label} className="text-center p-3 rounded-lg" style={{ background: `${kpi.color}15`, border: `1px solid ${kpi.color}40` }}>
                <p className="text-2xl font-bold" style={{ color: kpi.color }}>{kpi.value}</p>
                <p className="text-xs text-gray-600">{kpi.label}</p>
              </div>
            ))}
          </div>

          {/* Services Overview */}
          <div>
            <h2 className="text-lg font-bold text-gray-800 mb-2 flex items-center gap-2">
              <span>📊</span> Services Disponibles
            </h2>
            <div className="grid grid-cols-2 gap-2">
              {allServices.map(svc => (
                <div key={svc} className="flex items-center gap-2 p-2 bg-gray-50 rounded text-sm">
                  <span className="w-3 h-3 rounded-full" style={{ background: svc === 'accommodation' ? '#f59e0b' : svc === 'car_rental' ? '#3b82f6' : svc === 'restaurant' ? '#ef4444' : '#8b5cf6' }} />
                  <span className="font-medium">{SERVICE_LABELS[svc] || svc}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Top Destinations */}
          <div>
            <h2 className="text-lg font-bold text-gray-800 mb-2">🎯 Top Destinations de Réservation</h2>
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="bg-amber-50">
                  <th className="text-left p-2 border border-amber-200">#</th>
                  <th className="text-left p-2 border border-amber-200">Ville</th>
                  <th className="text-left p-2 border border-amber-200">Pays</th>
                  <th className="text-center p-2 border border-amber-200">Réservations</th>
                  <th className="text-left p-2 border border-amber-200">Services</th>
                </tr>
              </thead>
              <tbody>
                {destinationSummary.slice(0, 15).map((d, i) => (
                  <tr key={`${d.country}-${d.city}`} className={i % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                    <td className="p-2 border border-gray-200 font-bold text-amber-600">{i + 1}</td>
                    <td className="p-2 border border-gray-200 font-medium">{d.city}</td>
                    <td className="p-2 border border-gray-200">{d.country}</td>
                    <td className="p-2 border border-gray-200 text-center font-bold">{d.count}</td>
                    <td className="p-2 border border-gray-200 text-xs">{d.services.map(s => SERVICE_LABELS[s] || s).join(', ')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Guest Origins */}
          <div>
            <h2 className="text-lg font-bold text-gray-800 mb-2">👤 Origines des Voyageurs</h2>
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="bg-blue-50">
                  <th className="text-left p-2 border border-blue-200">#</th>
                  <th className="text-left p-2 border border-blue-200">Ville</th>
                  <th className="text-left p-2 border border-blue-200">Pays</th>
                  <th className="text-center p-2 border border-blue-200">Voyageurs</th>
                  <th className="text-left p-2 border border-blue-200">Services Recherchés</th>
                </tr>
              </thead>
              <tbody>
                {originSummary.slice(0, 15).map((o, i) => (
                  <tr key={`${o.country}-${o.city}`} className={i % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                    <td className="p-2 border border-gray-200 font-bold text-blue-600">{i + 1}</td>
                    <td className="p-2 border border-gray-200 font-medium">{o.city}</td>
                    <td className="p-2 border border-gray-200">{o.country}</td>
                    <td className="p-2 border border-gray-200 text-center font-bold">{o.count}</td>
                    <td className="p-2 border border-gray-200 text-xs">{o.services.map(s => SERVICE_LABELS[s] || s).join(', ')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Agent Network */}
          <div>
            <h2 className="text-lg font-bold text-gray-800 mb-2">🏢 Réseau d'Agents Terrain ({agents.length})</h2>
            <div className="grid grid-cols-3 gap-2">
              {agents.slice(0, 12).map(a => (
                <div key={a.id} className="p-2 bg-amber-50 rounded text-xs border border-amber-200">
                  <p className="font-bold">{a.location_name}</p>
                  <p className="text-gray-600">{a.city}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Footer */}
          <div className="border-t pt-3 text-center text-xs text-gray-400">
            <p>© {now.getFullYear()} Wezon — Plateforme d'Hospitalité Ouest-Africaine</p>
            <p>wezon.co | info@wezon.co</p>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Fermer</Button>
          <Button onClick={generatePDF} disabled={generating} className="gap-2">
            {generating ? (
              <><Loader2 className="h-4 w-4 animate-spin" /> Génération...</>
            ) : (
              <><Download className="h-4 w-4" /> Télécharger PDF</>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
