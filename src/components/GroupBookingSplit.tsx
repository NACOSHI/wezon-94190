import React, { useState } from 'react';
import { Users, Plus, Minus, CreditCard, Share2, Calculator, UserCheck } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";

interface GroupMember {
  id: string;
  name: string;
  email: string;
  phone: string;
  share: number;
  paymentMethod: 'mobile_money' | 'card' | 'cash';
  status: 'pending' | 'confirmed' | 'paid';
}

interface BookingDetails {
  propertyName: string;
  location: string;
  checkIn: string;
  checkOut: string;
  totalAmount: number;
  nights: number;
  fees: {
    cleaning: number;
    service: number;
    taxes: number;
  };
}

const GroupBookingSplit = () => {
  const [groupMembers, setGroupMembers] = useState<GroupMember[]>([
    {
      id: '1',
      name: 'Organisateur Principal',
      email: 'organizer@example.com',
      phone: '+228 XX XX XX XX',
      share: 40,
      paymentMethod: 'mobile_money',
      status: 'confirmed'
    }
  ]);
  
  const [newMember, setNewMember] = useState({
    name: '',
    email: '',
    phone: '',
    share: 0
  });

  const [splitMethod, setSplitMethod] = useState<'equal' | 'custom' | 'percentage'>('equal');
  const { toast } = useToast();

  const bookingDetails: BookingDetails = {
    propertyName: 'Villa Business Cotonou',
    location: 'Cotonou Centre, Bénin',
    checkIn: '2024-02-15',
    checkOut: '2024-02-18',
    totalAmount: 195000,
    nights: 3,
    fees: {
      cleaning: 15000,
      service: 12000,
      taxes: 8000
    }
  };

  const addMember = () => {
    if (newMember.name && newMember.email) {
      const member: GroupMember = {
        id: Date.now().toString(),
        name: newMember.name,
        email: newMember.email,
        phone: newMember.phone,
        share: newMember.share || 0,
        paymentMethod: 'mobile_money',
        status: 'pending'
      };
      
      setGroupMembers([...groupMembers, member]);
      setNewMember({ name: '', email: '', phone: '', share: 0 });
      
      toast({
        title: "Membre ajouté",
        description: `${member.name} a été ajouté au groupe`,
      });
    }
  };

  const removeMember = (id: string) => {
    setGroupMembers(groupMembers.filter(member => member.id !== id));
  };

  const updateMemberShare = (id: string, share: number) => {
    setGroupMembers(groupMembers.map(member => 
      member.id === id ? { ...member, share } : member
    ));
  };

  const calculateSplit = () => {
    const baseAmount = bookingDetails.totalAmount - Object.values(bookingDetails.fees).reduce((a, b) => a + b, 0);
    const totalFees = Object.values(bookingDetails.fees).reduce((a, b) => a + b, 0);
    
    if (splitMethod === 'equal') {
      const sharePerPerson = Math.floor(baseAmount / groupMembers.length);
      const feesPerPerson = Math.floor(totalFees / groupMembers.length);
      return groupMembers.map(member => ({
        ...member,
        amount: sharePerPerson + feesPerPerson,
        breakdown: {
          accommodation: sharePerPerson,
          fees: feesPerPerson
        }
      }));
    } else {
      const totalShares = groupMembers.reduce((sum, member) => sum + member.share, 0);
      return groupMembers.map(member => ({
        ...member,
        amount: Math.floor((baseAmount * member.share / totalShares) + (totalFees * member.share / totalShares)),
        breakdown: {
          accommodation: Math.floor(baseAmount * member.share / totalShares),
          fees: Math.floor(totalFees * member.share / totalShares)
        }
      }));
    }
  };

  const splitDetails = calculateSplit();
  const totalSplit = splitDetails.reduce((sum, member) => sum + member.amount, 0);

  const equalSplit = () => {
    setSplitMethod('equal');
    const equalShare = Math.floor(100 / groupMembers.length);
    setGroupMembers(groupMembers.map(member => ({ ...member, share: equalShare })));
  };

  const sendInvitations = () => {
    const pendingMembers = groupMembers.filter(member => member.status === 'pending');
    toast({
      title: "Invitations envoyées",
      description: `${pendingMembers.length} invitations ont été envoyées par SMS et email`,
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'confirmed': return 'bg-blue-100 text-blue-800';
      case 'paid': return 'bg-green-100 text-green-800';
      default: return 'bg-yellow-100 text-yellow-800';
    }
  };

  const getPaymentMethodIcon = (method: string) => {
    switch (method) {
      case 'mobile_money': return '📱';
      case 'card': return '💳';
      case 'cash': return '💵';
      default: return '❓';
    }
  };

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold mb-4 flex items-center justify-center gap-2">
          <Users className="h-6 w-6 text-blue-600" />
          Réservation Groupe & Partage des Coûts
        </h2>
        <p className="text-muted-foreground">
          Organisez facilement vos voyages de groupe avec paiement partagé
        </p>
      </div>

      {/* Booking Summary */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CreditCard className="h-5 w-5" />
            Détails de la Réservation
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <h4 className="font-medium">{bookingDetails.propertyName}</h4>
              <p className="text-sm text-muted-foreground">{bookingDetails.location}</p>
              <p className="text-sm">
                {bookingDetails.checkIn} au {bookingDetails.checkOut} ({bookingDetails.nights} nuits)
              </p>
            </div>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span>Hébergement ({bookingDetails.nights} nuits)</span>
                <span>{(bookingDetails.totalAmount - Object.values(bookingDetails.fees).reduce((a, b) => a + b, 0)).toLocaleString()} FCFA</span>
              </div>
              <div className="flex justify-between text-sm text-muted-foreground">
                <span>Frais de nettoyage</span>
                <span>{bookingDetails.fees.cleaning.toLocaleString()} FCFA</span>
              </div>
              <div className="flex justify-between text-sm text-muted-foreground">
                <span>Frais de service</span>
                <span>{bookingDetails.fees.service.toLocaleString()} FCFA</span>
              </div>
              <div className="flex justify-between text-sm text-muted-foreground">
                <span>Taxes</span>
                <span>{bookingDetails.fees.taxes.toLocaleString()} FCFA</span>
              </div>
              <Separator />
              <div className="flex justify-between font-bold text-lg">
                <span>Total</span>
                <span>{bookingDetails.totalAmount.toLocaleString()} FCFA</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Group Management */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Add Members */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <UserCheck className="h-5 w-5" />
              Ajouter des Membres
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              <Input
                placeholder="Nom complet"
                value={newMember.name}
                onChange={(e) => setNewMember({...newMember, name: e.target.value})}
              />
              <Input
                type="email"
                placeholder="Email"
                value={newMember.email}
                onChange={(e) => setNewMember({...newMember, email: e.target.value})}
              />
              <Input
                type="tel"
                placeholder="Téléphone (+228...)"
                value={newMember.phone}
                onChange={(e) => setNewMember({...newMember, phone: e.target.value})}
              />
              {splitMethod === 'custom' && (
                <Input
                  type="number"
                  placeholder="Part (%)"
                  value={newMember.share || ''}
                  onChange={(e) => setNewMember({...newMember, share: Number(e.target.value)})}
                />
              )}
            </div>
            <Button onClick={addMember} className="w-full">
              <Plus className="h-4 w-4 mr-2" />
              Ajouter au Groupe
            </Button>
          </CardContent>
        </Card>

        {/* Split Methods */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calculator className="h-5 w-5" />
              Méthode de Partage
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              <Button
                variant={splitMethod === 'equal' ? 'default' : 'outline'}
                onClick={() => equalSplit()}
                className="w-full justify-start"
              >
                Partage Égal ({Math.floor(100/groupMembers.length)}% chacun)
              </Button>
              <Button
                variant={splitMethod === 'custom' ? 'default' : 'outline'}
                onClick={() => setSplitMethod('custom')}
                className="w-full justify-start"
              >
                Montants Personnalisés
              </Button>
              <Button
                variant={splitMethod === 'percentage' ? 'default' : 'outline'}
                onClick={() => setSplitMethod('percentage')}
                className="w-full justify-start"
              >
                Pourcentages Personnalisés
              </Button>
            </div>
            
            <div className="p-4 bg-blue-50 rounded-lg">
              <div className="flex justify-between items-center">
                <span className="font-medium">Total à partager</span>
                <span className="font-bold text-blue-600">
                  {bookingDetails.totalAmount.toLocaleString()} FCFA
                </span>
              </div>
              <div className="flex justify-between items-center text-sm text-muted-foreground">
                <span>Réparti sur {groupMembers.length} personnes</span>
                <span>Différence: {(bookingDetails.totalAmount - totalSplit).toLocaleString()} FCFA</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Group Members & Split */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Membres du Groupe ({groupMembers.length})</CardTitle>
          <Button onClick={sendInvitations} size="sm">
            <Share2 className="h-4 w-4 mr-2" />
            Envoyer Invitations
          </Button>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {splitDetails.map((member, index) => (
              <div key={member.id} className="p-4 border rounded-lg">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <h4 className="font-medium">{member.name}</h4>
                      <Badge className={getStatusColor(member.status)}>
                        {member.status === 'pending' ? 'En attente' : 
                         member.status === 'confirmed' ? 'Confirmé' : 'Payé'}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">{member.email}</p>
                    {member.phone && (
                      <p className="text-sm text-muted-foreground">{member.phone}</p>
                    )}
                  </div>
                  
                  <div className="text-right">
                    <div className="font-bold text-lg">
                      {member.amount.toLocaleString()} FCFA
                    </div>
                    <div className="text-sm text-muted-foreground">
                      {splitMethod !== 'equal' && `${member.share}%`}
                    </div>
                  </div>
                </div>

                {splitMethod !== 'equal' && (
                  <div className="flex items-center gap-2 mb-3">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => updateMemberShare(member.id, Math.max(0, member.share - 5))}
                    >
                      <Minus className="h-3 w-3" />
                    </Button>
                    <span className="w-16 text-center font-medium">{member.share}%</span>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => updateMemberShare(member.id, member.share + 5)}
                    >
                      <Plus className="h-3 w-3" />
                    </Button>
                  </div>
                )}

                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span>Hébergement:</span>
                    <span>{member.breakdown.accommodation.toLocaleString()} FCFA</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Frais & taxes:</span>
                    <span>{member.breakdown.fees.toLocaleString()} FCFA</span>
                  </div>
                  <div className="flex justify-between text-muted-foreground">
                    <span>Mode de paiement:</span>
                    <span>
                      {getPaymentMethodIcon(member.paymentMethod)} {
                        member.paymentMethod === 'mobile_money' ? 'Mobile Money' :
                        member.paymentMethod === 'card' ? 'Carte bancaire' : 'Espèces'
                      }
                    </span>
                  </div>
                </div>

                {index > 0 && (
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => removeMember(member.id)}
                    className="mt-2 text-red-600 hover:text-red-700"
                  >
                    Retirer du groupe
                  </Button>
                )}
              </div>
            ))}
          </div>

          <Separator className="my-6" />

          <div className="flex justify-between items-center">
            <div>
              <h4 className="font-bold">Total de la répartition</h4>
              <p className="text-sm text-muted-foreground">
                {groupMembers.filter(m => m.status === 'paid').length} / {groupMembers.length} ont payé
              </p>
            </div>
            <div className="text-right">
              <div className="font-bold text-xl">
                {totalSplit.toLocaleString()} FCFA
              </div>
              {totalSplit !== bookingDetails.totalAmount && (
                <p className="text-sm text-red-600">
                  Ajustement nécessaire: {(bookingDetails.totalAmount - totalSplit).toLocaleString()} FCFA
                </p>
              )}
            </div>
          </div>

          <Button className="w-full mt-6" size="lg">
            Confirmer la Réservation Groupe
          </Button>
        </CardContent>
      </Card>
    </div>
  );
};

export default GroupBookingSplit;