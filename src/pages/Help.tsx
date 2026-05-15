import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar';
import { AppSidebar } from '@/components/app-sidebar';
import Header from '@/components/Header';
import { 
  HelpCircle, 
  Search, 
  MessageSquare, 
  Phone, 
  Mail,
  BookOpen,
  CreditCard,
  Home,
  Car,
  Users,
  Shield,
  Clock
} from 'lucide-react';

const faqCategories = [
  {
    id: 'booking',
    title: 'Réservations',
    icon: Home,
    faqs: [
      {
        question: "Comment réserver un logement sur WEZON?",
        answer: "Parcourez les annonces, sélectionnez votre service préféré et soumettez une demande de réservation. L'hôte a jusqu'à 72 heures pour accepter ; sinon, la demande est automatiquement annulée et remboursée."
      },
      {
        question: "Puis-je annuler ma réservation?",
        answer: "Oui, les voyageurs peuvent annuler leurs réservations à tout moment, sous réserve des conditions d'annulation de l'hôte. Les frais de service sont non remboursables."
      },
      {
        question: "Comment fonctionne la vérification des propriétés?",
        answer: "WEZON effectue des inspections physiques des propriétés et véhicules pour garantir le respect des normes de qualité."
      }
    ]
  },
  {
    id: 'payment',
    title: 'Paiements',
    icon: CreditCard,
    faqs: [
      {
        question: "Quels moyens de paiement sont acceptés?",
        answer: "WEZON accepte les paiements via T-Money (Mixx by YAS), FLOOZ, Stripe (cartes bancaires), et espèces via notre réseau d'agents partenaires."
      },
      {
        question: "Quand mon paiement sera-t-il débité?",
        answer: "Les fonds ne sont débités qu'une fois que l'hôte accepte la réservation. Si l'hôte ne répond pas sous 72h, vous êtes automatiquement remboursé."
      },
      {
        question: "Comment fonctionnent les paiements en espèces?",
        answer: "Vous pouvez effectuer un dépôt en espèces auprès de nos agents partenaires. Une fois le paiement confirmé, votre réservation sera validée."
      }
    ]
  },
  {
    id: 'host',
    title: 'Devenir Hôte',
    icon: Users,
    faqs: [
      {
        question: "Comment puis-je lister mon service sur WEZON?",
        answer: "Contactez WEZON à info@wezon.co. Après avoir fourni les détails et passé le processus de vérification, vous pourrez créer un compte et télécharger vos informations."
      },
      {
        question: "Quand recevrai-je mon paiement?",
        answer: "Les hôtes reçoivent leurs paiements environ sept jours après la fin du service."
      },
      {
        question: "Y a-t-il des frais de service?",
        answer: "WEZON offre 3 mois d'utilisation gratuite. Après cette période, des frais de service s'appliquent aux hôtes et aux voyageurs."
      }
    ]
  },
  {
    id: 'car',
    title: 'Location de Voitures',
    icon: Car,
    faqs: [
      {
        question: "Quels documents sont nécessaires pour louer une voiture?",
        answer: "Vous aurez besoin d'un permis de conduire valide, d'une pièce d'identité et parfois d'un permis international selon le véhicule."
      },
      {
        question: "L'assurance est-elle incluse?",
        answer: "Oui, une assurance de base est incluse dans la plupart des locations. Des options de couverture supplémentaire sont disponibles."
      }
    ]
  },
  {
    id: 'security',
    title: 'Sécurité',
    icon: Shield,
    faqs: [
      {
        question: "Comment ma sécurité est-elle assurée?",
        answer: "WEZON vérifie tous les hôtes et propriétés. Toutes les communications passent par notre système de messagerie interne pour garantir la confidentialité."
      },
      {
        question: "Que faire en cas d'urgence?",
        answer: "Utilisez le bouton SOS dans l'application pour contacter les services d'urgence et vos contacts de confiance instantanément."
      }
    ]
  }
];

import { SEOHead, generateFAQStructuredData } from '@/components/optimization/SEOHead';

const Help = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('booking');

  const filteredFaqs = faqCategories.map(category => ({
    ...category,
    faqs: category.faqs.filter(
      faq =>
        faq.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
        faq.answer.toLowerCase().includes(searchQuery.toLowerCase())
    )
  })).filter(category => category.faqs.length > 0);

  const allFaqs = faqCategories.flatMap((c) => c.faqs);

  return (
    <>
      <SEOHead
        title="Centre d'Aide Wezon — FAQ réservations & paiements"
        description="Questions fréquentes sur les réservations, paiements (Mixx, FLOOZ, Stripe), hébergement, location de voitures et sécurité sur Wezon."
        keywords="aide Wezon, FAQ, support, réservation, paiement, hôte"
        structuredData={generateFAQStructuredData(allFaqs)}
      />
    <SidebarProvider>
      <div className="min-h-screen flex w-full bg-background">
        <AppSidebar />
        <main className="flex-1 flex flex-col">
          <header className="h-16 border-b border-border/50 flex items-center justify-between px-4 lg:px-6 bg-background/95 backdrop-blur sticky top-0 z-40">
            <div className="flex items-center gap-4">
              <SidebarTrigger />
              <h1 className="text-xl font-semibold">Centre d'Aide</h1>
            </div>
            <Header />
          </header>

          <div className="flex-1 p-4 lg:p-6 overflow-auto">
            <div className="max-w-3xl mx-auto space-y-6">
              {/* Search */}
              <Card>
                <CardContent className="p-6">
                  <div className="text-center mb-6">
                    <HelpCircle className="h-12 w-12 mx-auto text-primary mb-4" />
                    <h2 className="text-2xl font-bold mb-2">Comment pouvons-nous vous aider?</h2>
                    <p className="text-muted-foreground">
                      Trouvez des réponses à vos questions ou contactez notre équipe
                    </p>
                  </div>
                  <div className="relative max-w-md mx-auto">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Rechercher une question..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </CardContent>
              </Card>

              {/* Quick Contact */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Card className="hover:border-primary/50 transition-colors cursor-pointer">
                  <CardContent className="p-4 text-center">
                    <MessageSquare className="h-8 w-8 mx-auto text-green-500 mb-2" />
                    <h3 className="font-semibold">WhatsApp</h3>
                    <p className="text-sm text-muted-foreground">Réponse rapide</p>
                    <Badge variant="secondary" className="mt-2">+228 XX XX XX XX</Badge>
                  </CardContent>
                </Card>

                <Card className="hover:border-primary/50 transition-colors cursor-pointer">
                  <CardContent className="p-4 text-center">
                    <Mail className="h-8 w-8 mx-auto text-blue-500 mb-2" />
                    <h3 className="font-semibold">Email</h3>
                    <p className="text-sm text-muted-foreground">Support détaillé</p>
                    <Badge variant="secondary" className="mt-2">info@wezon.co</Badge>
                  </CardContent>
                </Card>

                <Card className="hover:border-primary/50 transition-colors cursor-pointer">
                  <CardContent className="p-4 text-center">
                    <Phone className="h-8 w-8 mx-auto text-amber-500 mb-2" />
                    <h3 className="font-semibold">Téléphone</h3>
                    <p className="text-sm text-muted-foreground">Urgences</p>
                    <Badge variant="secondary" className="mt-2">Appeler</Badge>
                  </CardContent>
                </Card>
              </div>

              {/* FAQ Categories */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <BookOpen className="h-5 w-5" />
                    Questions Fréquentes
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {/* Category Tabs */}
                  <div className="flex flex-wrap gap-2 mb-6">
                    {faqCategories.map((category) => (
                      <Button
                        key={category.id}
                        variant={activeCategory === category.id ? "default" : "outline"}
                        size="sm"
                        onClick={() => setActiveCategory(category.id)}
                        className="flex items-center gap-2"
                      >
                        <category.icon className="h-4 w-4" />
                        {category.title}
                      </Button>
                    ))}
                  </div>

                  {/* FAQ Accordion */}
                  {(searchQuery ? filteredFaqs : faqCategories.filter(c => c.id === activeCategory)).map((category) => (
                    <div key={category.id} className="mb-4">
                      {searchQuery && (
                        <div className="flex items-center gap-2 mb-3">
                          <category.icon className="h-4 w-4 text-muted-foreground" />
                          <span className="font-medium text-sm text-muted-foreground">
                            {category.title}
                          </span>
                        </div>
                      )}
                      <Accordion type="single" collapsible className="w-full">
                        {category.faqs.map((faq, index) => (
                          <AccordionItem key={index} value={`${category.id}-${index}`}>
                            <AccordionTrigger className="text-left">
                              {faq.question}
                            </AccordionTrigger>
                            <AccordionContent className="text-muted-foreground">
                              {faq.answer}
                            </AccordionContent>
                          </AccordionItem>
                        ))}
                      </Accordion>
                    </div>
                  ))}
                </CardContent>
              </Card>

              {/* Response Time */}
              <Card className="bg-primary/5 border-primary/20">
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <Clock className="h-6 w-6 text-primary" />
                    <div>
                      <p className="font-medium">Temps de réponse moyen</p>
                      <p className="text-sm text-muted-foreground">
                        WhatsApp: ~15 min | Email: ~2h | Téléphone: immédiat
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </main>
      </div>
    </SidebarProvider>
    </>
  );
};

export default Help;
