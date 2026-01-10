import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { 
  Users, 
  Plus, 
  Share2, 
  Copy, 
  Mail, 
  MessageCircle,
  Calendar,
  MapPin,
  Check,
  X,
  UserPlus,
  Crown,
  Wallet
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface GroupMember {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  avatar?: string;
  status: 'pending' | 'accepted' | 'declined';
  isOrganizer: boolean;
  hasPaid: boolean;
  amountDue: number;
}

interface GroupTrip {
  id: string;
  name: string;
  destination: string;
  startDate: string;
  endDate: string;
  members: GroupMember[];
  totalBudget: number;
  inviteCode: string;
  bookings: any[];
}

export const GroupTravelCoordination: React.FC = () => {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState<'create' | 'join' | 'manage'>('create');
  const [inviteCode, setInviteCode] = useState('');
  const [newTripName, setNewTripName] = useState('');
  const [memberEmail, setMemberEmail] = useState('');
  
  const [currentTrip, setCurrentTrip] = useState<GroupTrip | null>({
    id: '1',
    name: 'Voyage Famille Kokou 2024',
    destination: 'Lomé, Togo',
    startDate: '2024-12-20',
    endDate: '2024-12-27',
    inviteCode: 'WZN-FAM-2024',
    totalBudget: 750000,
    bookings: [],
    members: [
      { id: '1', name: 'Papa Kokou', isOrganizer: true, status: 'accepted', hasPaid: true, amountDue: 150000 },
      { id: '2', name: 'Maman Akossiwa', isOrganizer: false, status: 'accepted', hasPaid: true, amountDue: 150000 },
      { id: '3', name: 'Koffi', isOrganizer: false, status: 'accepted', hasPaid: false, amountDue: 150000 },
      { id: '4', name: 'Ama', isOrganizer: false, status: 'pending', hasPaid: false, amountDue: 150000 },
      { id: '5', name: 'Yao', isOrganizer: false, status: 'pending', hasPaid: false, amountDue: 150000 },
    ]
  });

  const createTrip = () => {
    if (!newTripName) {
      toast({
        title: "Nom requis",
        description: "Veuillez donner un nom à votre voyage de groupe",
        variant: "destructive"
      });
      return;
    }

    const newInviteCode = 'WZN-' + Math.random().toString(36).substring(2, 6).toUpperCase();
    toast({
      title: "Voyage créé!",
      description: `Code d'invitation: ${newInviteCode}`
    });
  };

  const joinTrip = () => {
    if (!inviteCode) {
      toast({
        title: "Code requis",
        description: "Veuillez entrer le code d'invitation",
        variant: "destructive"
      });
      return;
    }

    toast({
      title: "Demande envoyée!",
      description: "L'organisateur du voyage a été notifié"
    });
  };

  const inviteMember = () => {
    if (!memberEmail) {
      toast({
        title: "Email ou téléphone requis",
        variant: "destructive"
      });
      return;
    }

    toast({
      title: "Invitation envoyée!",
      description: `Une invitation a été envoyée à ${memberEmail}`
    });
    setMemberEmail('');
  };

  const copyInviteCode = () => {
    if (currentTrip) {
      navigator.clipboard.writeText(currentTrip.inviteCode);
      toast({
        title: "Code copié!",
        description: "Partagez ce code avec vos invités"
      });
    }
  };

  const shareViaWhatsApp = () => {
    if (currentTrip) {
      const message = `🌍 Rejoignez notre voyage de groupe sur WEZON!\n\n📍 ${currentTrip.destination}\n📅 ${currentTrip.startDate} - ${currentTrip.endDate}\n\n🔑 Code d'invitation: ${currentTrip.inviteCode}\n\nTéléchargez WEZON et utilisez ce code pour nous rejoindre!`;
      window.open(`https://wa.me/?text=${encodeURIComponent(message)}`, '_blank');
    }
  };

  const getMemberStatusColor = (status: string) => {
    switch (status) {
      case 'accepted': return 'bg-green-100 text-green-700';
      case 'declined': return 'bg-red-100 text-red-700';
      default: return 'bg-yellow-100 text-yellow-700';
    }
  };

  const getMemberStatusLabel = (status: string) => {
    switch (status) {
      case 'accepted': return 'Confirmé';
      case 'declined': return 'Décliné';
      default: return 'En attente';
    }
  };

  const paidAmount = currentTrip?.members.filter(m => m.hasPaid).reduce((sum, m) => sum + m.amountDue, 0) || 0;
  const pendingAmount = (currentTrip?.totalBudget || 0) - paidAmount;

  return (
    <div className="space-y-6">
      {/* Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-2">
        {[
          { id: 'create', label: 'Créer un voyage', icon: Plus },
          { id: 'join', label: 'Rejoindre', icon: UserPlus },
          { id: 'manage', label: 'Gérer', icon: Users },
        ].map(tab => (
          <Button
            key={tab.id}
            variant={activeTab === tab.id ? 'default' : 'outline'}
            onClick={() => setActiveTab(tab.id as any)}
            className="whitespace-nowrap"
          >
            <tab.icon className="h-4 w-4 mr-2" />
            {tab.label}
          </Button>
        ))}
      </div>

      {activeTab === 'create' && (
        <Card className="luxury-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5 text-primary" />
              Créer un Voyage de Groupe
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Nom du voyage</Label>
              <Input
                placeholder="Ex: Vacances Famille 2024"
                value={newTripName}
                onChange={(e) => setNewTripName(e.target.value)}
              />
            </div>
            <Button onClick={createTrip} className="w-full">
              <Plus className="h-4 w-4 mr-2" />
              Créer le voyage
            </Button>
          </CardContent>
        </Card>
      )}

      {activeTab === 'join' && (
        <Card className="luxury-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <UserPlus className="h-5 w-5 text-primary" />
              Rejoindre un Voyage
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Code d'invitation</Label>
              <Input
                placeholder="Ex: WZN-FAM-2024"
                value={inviteCode}
                onChange={(e) => setInviteCode(e.target.value.toUpperCase())}
              />
            </div>
            <Button onClick={joinTrip} className="w-full">
              <UserPlus className="h-4 w-4 mr-2" />
              Rejoindre
            </Button>
          </CardContent>
        </Card>
      )}

      {activeTab === 'manage' && currentTrip && (
        <div className="space-y-4">
          {/* Trip Header */}
          <Card className="luxury-card bg-gradient-to-r from-primary/10 to-accent/10">
            <CardContent className="p-6">
              <div className="flex items-start justify-between">
                <div>
                  <h2 className="text-xl font-bold">{currentTrip.name}</h2>
                  <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <MapPin className="h-4 w-4" />
                      {currentTrip.destination}
                    </span>
                    <span className="flex items-center gap-1">
                      <Calendar className="h-4 w-4" />
                      {new Date(currentTrip.startDate).toLocaleDateString('fr-FR')} - {new Date(currentTrip.endDate).toLocaleDateString('fr-FR')}
                    </span>
                  </div>
                </div>
                <Badge variant="secondary" className="text-lg">
                  {currentTrip.members.length} personnes
                </Badge>
              </div>

              {/* Invite Code Section */}
              <div className="mt-4 p-4 bg-background/80 rounded-lg">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Code d'invitation</p>
                    <p className="text-xl font-bold tracking-wider">{currentTrip.inviteCode}</p>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" onClick={copyInviteCode}>
                      <Copy className="h-4 w-4" />
                    </Button>
                    <Button variant="outline" size="sm" onClick={shareViaWhatsApp}>
                      <MessageCircle className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Budget Progress */}
          <Card className="luxury-card">
            <CardHeader className="pb-2">
              <CardTitle className="text-base flex items-center gap-2">
                <Wallet className="h-5 w-5" />
                Budget du Groupe
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Payé: {paidAmount.toLocaleString()} FCFA</span>
                  <span>En attente: {pendingAmount.toLocaleString()} FCFA</span>
                </div>
                <div className="h-3 bg-muted rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-green-500 transition-all"
                    style={{ width: `${(paidAmount / currentTrip.totalBudget) * 100}%` }}
                  />
                </div>
                <p className="text-sm text-muted-foreground text-center">
                  {currentTrip.totalBudget.toLocaleString()} FCFA total
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Members List */}
          <Card className="luxury-card">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base">Membres du Groupe</CardTitle>
                <Button size="sm" variant="outline">
                  <UserPlus className="h-4 w-4 mr-1" />
                  Inviter
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {currentTrip.members.map((member) => (
                  <div key={member.id} className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                    <Avatar>
                      <AvatarImage src={member.avatar} />
                      <AvatarFallback>{member.name.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="font-medium truncate">{member.name}</p>
                        {member.isOrganizer && (
                          <Crown className="h-4 w-4 text-amber-500" />
                        )}
                      </div>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Badge variant="secondary" className={getMemberStatusColor(member.status)}>
                          {getMemberStatusLabel(member.status)}
                        </Badge>
                        {member.hasPaid ? (
                          <Badge variant="secondary" className="bg-green-100 text-green-700">
                            <Check className="h-3 w-3 mr-1" />
                            Payé
                          </Badge>
                        ) : (
                          <span className="text-amber-600">
                            {member.amountDue.toLocaleString()} FCFA
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Invite Member */}
              <div className="mt-4 pt-4 border-t">
                <div className="flex gap-2">
                  <Input
                    placeholder="Email ou téléphone"
                    value={memberEmail}
                    onChange={(e) => setMemberEmail(e.target.value)}
                    className="flex-1"
                  />
                  <Button onClick={inviteMember}>
                    <Mail className="h-4 w-4 mr-1" />
                    Inviter
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
};

export default GroupTravelCoordination;
