
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { MessageCircle, Phone, Mail, Clock, User, AlertCircle, CheckCircle, Globe, Headphones } from 'lucide-react';
import { useToast } from "@/hooks/use-toast";

const CustomerSupport = ({ country = 'togo' }: { country?: string }) => {
  const [selectedIssue, setSelectedIssue] = useState('');
  const [message, setMessage] = useState('');
  const [priority, setPriority] = useState('normal');
  const [contactMethod, setContactMethod] = useState('chat');
  const { toast } = useToast();

  const supportChannels = {
    togo: {
      whatsapp: '+228 XX XX XX XX',
      phone: '+228 XX XX XX XX',
      email: 'support-tg@wezon.co',
      hours: '24h/7j'
    },
    benin: {
      whatsapp: '+229 XX XX XX XX', 
      phone: '+229 XX XX XX XX',
      email: 'support-bj@wezon.co',
      hours: '24h/7j'
    },
    burkinafaso: {
      whatsapp: '+226 XX XX XX XX',
      phone: '+226 XX XX XX XX', 
      email: 'support-bf@wezon.co',
      hours: '24h/7j'
    }
  };

  const issueTypes = [
    { id: 'booking', name: 'Problème de réservation', urgency: 'high' },
    { id: 'payment', name: 'Problème de paiement', urgency: 'high' },
    { id: 'property', name: 'Problème avec le logement', urgency: 'medium' },
    { id: 'host', name: 'Communication avec l\'hôte', urgency: 'medium' },
    { id: 'account', name: 'Compte utilisateur', urgency: 'low' },
    { id: 'technical', name: 'Problème technique', urgency: 'medium' },
    { id: 'billing', name: 'Facturation', urgency: 'high' },
    { id: 'safety', name: 'Sécurité/Urgence', urgency: 'critical' }
  ];

  const supportFeatures = [
    {
      icon: MessageCircle,
      title: "Chat en direct",
      description: "Support instantané dans votre langue",
      available: true,
      responseTime: "< 2 minutes"
    },
    {
      icon: Phone,
      title: "Support téléphonique",
      description: "Assistance vocale 24h/24",
      available: true,
      responseTime: "Immédiat"
    },
    {
      icon: Mail,
      title: "Email",
      description: "Support par email détaillé", 
      available: true,
      responseTime: "< 1 heure"
    },
    {
      icon: Globe,
      title: "Multi-langues",
      description: "Français, English, Ewe, Kabye",
      available: true,
      responseTime: "Toujours"
    }
  ];

  const faqItems = [
    {
      question: "Comment modifier ma réservation ?",
      answer: "Vous pouvez modifier votre réservation jusqu'à 24h avant l'arrivée via votre espace personnel ou en contactant l'hôte directement."
    },
    {
      question: "Quels modes de paiement acceptez-vous ?",
      answer: "Nous acceptons tous les portefeuilles mobiles locaux (T-Money, Orange Money, MTN Money, etc.), cartes bancaires et paiement en espèces."
    },
    {
      question: "Que faire en cas de problème avec le logement ?",
      answer: "Contactez immédiatement notre support 24h/24. Nous interviendrons dans l'heure pour résoudre le problème ou vous reloger."
    },
    {
      question: "Comment devenir hôte sur WEZON ?",
      answer: "Contactez-nous à info@wezon.co avec les détails de votre propriété. Nous organiserons une inspection gratuite."
    }
  ];

  const currentSupport = supportChannels[country] || supportChannels.togo;
  const selectedIssueData = issueTypes.find(issue => issue.id === selectedIssue);

  const handleSubmitTicket = () => {
    if (!selectedIssue || !message) {
      toast({
        title: "Erreur",
        description: "Veuillez sélectionner un type de problème et décrire votre demande",
        variant: "destructive"
      });
      return;
    }

    toast({
      title: "Demande envoyée",
      description: "Notre équipe vous contactera sous peu. Ticket #WZ" + Date.now()
    });

    setSelectedIssue('');
    setMessage('');
  };

  const openWhatsApp = () => {
    const whatsappUrl = `https://wa.me/${currentSupport.whatsapp.replace(/\s/g, '').replace('+', '')}?text=Bonjour, j'ai besoin d'aide avec WEZON`;
    window.open(whatsappUrl, '_blank');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card className="bg-gradient-to-r from-green-500 to-blue-500 text-white">
        <CardContent className="p-6">
          <div className="flex items-center gap-3 mb-4">
            <Headphones className="h-8 w-8" />
            <h1 className="text-2xl font-bold">Support WEZON</h1>
          </div>
          <p className="text-lg opacity-90">
            Assistance 24h/24 dans votre langue locale
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Badge className="bg-white/20 text-white">Support multilingue</Badge>
            <Badge className="bg-white/20 text-white">Réponse rapide</Badge>
            <Badge className="bg-white/20 text-white">24h/7j</Badge>
          </div>
        </CardContent>
      </Card>

      {/* Quick Contact */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Button 
          onClick={openWhatsApp}
          className="h-auto p-4 bg-green-500 hover:bg-green-600 flex-col gap-2"
        >
          <MessageCircle className="h-6 w-6" />
          <div className="text-center">
            <div className="font-medium">WhatsApp</div>
            <div className="text-xs opacity-90">{currentSupport.whatsapp}</div>
          </div>
        </Button>

        <Button 
          onClick={() => window.open(`tel:${currentSupport.phone}`)}
          className="h-auto p-4 bg-blue-500 hover:bg-blue-600 flex-col gap-2"
        >
          <Phone className="h-6 w-6" />
          <div className="text-center">
            <div className="font-medium">Téléphone</div>
            <div className="text-xs opacity-90">{currentSupport.phone}</div>
          </div>
        </Button>

        <Button 
          onClick={() => window.open(`mailto:${currentSupport.email}`)}
          className="h-auto p-4 bg-purple-500 hover:bg-purple-600 flex-col gap-2"
        >
          <Mail className="h-6 w-6" />
          <div className="text-center">
            <div className="font-medium">Email</div>
            <div className="text-xs opacity-90">{currentSupport.email}</div>
          </div>
        </Button>
      </div>

      {/* Support Features */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {supportFeatures.map((feature, index) => {
          const IconComponent = feature.icon;
          return (
            <Card key={index} className="text-center">
              <CardContent className="p-4">
                <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-3">
                  <IconComponent className="h-6 w-6 text-orange-600" />
                </div>
                <h3 className="font-medium mb-1">{feature.title}</h3>
                <p className="text-sm text-gray-600 mb-2">{feature.description}</p>
                <Badge variant="outline" className="text-xs">
                  {feature.responseTime}
                </Badge>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Ticket Form */}
      <Card>
        <CardHeader>
          <CardTitle>Créer un ticket de support</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Type de problème</label>
              <Select value={selectedIssue} onValueChange={setSelectedIssue}>
                <SelectTrigger>
                  <SelectValue placeholder="Sélectionner le problème" />
                </SelectTrigger>
                <SelectContent>
                  {issueTypes.map((issue) => (
                    <SelectItem key={issue.id} value={issue.id}>
                      <div className="flex items-center gap-2">
                        {issue.name}
                        {issue.urgency === 'critical' && (
                          <AlertCircle className="h-3 w-3 text-red-500" />
                        )}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Priorité</label>
              <Select value={priority} onValueChange={setPriority}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="low">Basse</SelectItem>
                  <SelectItem value="normal">Normale</SelectItem>
                  <SelectItem value="high">Haute</SelectItem>
                  <SelectItem value="urgent">Urgente</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {selectedIssueData && (
            <div className={`p-3 rounded-lg ${
              selectedIssueData.urgency === 'critical' ? 'bg-red-50 text-red-700' :
              selectedIssueData.urgency === 'high' ? 'bg-orange-50 text-orange-700' :
              'bg-blue-50 text-blue-700'
            }`}>
              <div className="flex items-center gap-2">
                {selectedIssueData.urgency === 'critical' && <AlertCircle className="h-4 w-4" />}
                <span className="text-sm font-medium">
                  {selectedIssueData.urgency === 'critical' ? 'Urgence critique - Réponse immédiate' :
                   selectedIssueData.urgency === 'high' ? 'Priorité haute - Réponse en 15 minutes' :
                   'Réponse dans l\'heure'}
                </span>
              </div>
            </div>
          )}

          <div className="space-y-2">
            <label className="text-sm font-medium">Description du problème</label>
            <Textarea
              placeholder="Décrivez votre problème en détail..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={4}
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Méthode de contact préférée</label>
            <Select value={contactMethod} onValueChange={setContactMethod}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="chat">Chat en direct</SelectItem>
                <SelectItem value="whatsapp">WhatsApp</SelectItem>
                <SelectItem value="phone">Téléphone</SelectItem>
                <SelectItem value="email">Email</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Button onClick={handleSubmitTicket} className="w-full bg-gradient-to-r from-green-500 to-blue-500">
            Envoyer la demande
          </Button>
        </CardContent>
      </Card>

      {/* FAQ */}
      <Card>
        <CardHeader>
          <CardTitle>Questions fréquentes</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {faqItems.map((item, index) => (
            <div key={index} className="border-b pb-4 last:border-b-0">
              <h4 className="font-medium mb-2">{item.question}</h4>
              <p className="text-sm text-gray-600">{item.answer}</p>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Status Indicator */}
      <Card className="bg-green-50">
        <CardContent className="p-4">
          <div className="flex items-center gap-3">
            <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
            <div>
              <div className="font-medium text-green-800">Équipe support disponible</div>
              <div className="text-sm text-green-600">
                {currentSupport.hours} - Temps de réponse moyen: 3 minutes
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default CustomerSupport;
