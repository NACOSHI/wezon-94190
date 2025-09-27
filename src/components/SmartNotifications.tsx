import React, { useState, useEffect } from 'react';
import { Bell, Clock, MapPin, CreditCard, AlertTriangle, Info, Check, X, Settings } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";

interface Notification {
  id: string;
  type: 'booking' | 'payment' | 'travel' | 'weather' | 'promotion' | 'reminder';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  title: string;
  message: string;
  timestamp: Date;
  isRead: boolean;
  actionRequired: boolean;
  actions?: {
    label: string;
    type: 'primary' | 'secondary';
    action: () => void;
  }[];
  location?: string;
  relatedBooking?: string;
}

interface NotificationSettings {
  booking: boolean;
  payment: boolean;
  travel: boolean;
  weather: boolean;
  promotions: boolean;
  reminders: boolean;
  sms: boolean;
  email: boolean;
  push: boolean;
}

const SmartNotifications = () => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [showSettings, setShowSettings] = useState(false);
  const [settings, setSettings] = useState<NotificationSettings>({
    booking: true,
    payment: true,
    travel: true,
    weather: true,
    promotions: false,
    reminders: true,
    sms: true,
    email: true,
    push: true
  });
  const { toast } = useToast();

  useEffect(() => {
    // Mock smart notifications
    const mockNotifications: Notification[] = [
      {
        id: '1',
        type: 'travel',
        priority: 'high',
        title: 'Rappel de voyage imminent',
        message: 'Votre vol pour Cotonou décolle dans 2 heures. N\'oubliez pas vos documents de voyage.',
        timestamp: new Date(Date.now() - 30 * 60 * 1000), // 30 min ago
        isRead: false,
        actionRequired: true,
        actions: [
          { label: 'Voir détails', type: 'primary', action: () => toast({ title: "Détails du vol" }) },
          { label: 'Check-in mobile', type: 'secondary', action: () => toast({ title: "Check-in effectué" }) }
        ],
        location: 'Aéroport de Lomé'
      },
      {
        id: '2',
        type: 'weather',
        priority: 'medium',
        title: 'Alerte météo - Cotonou',
        message: 'Risque de fortes pluies cet après-midi. Reportez vos déplacements non urgents.',
        timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2h ago
        isRead: false,
        actionRequired: false,
        location: 'Cotonou, Bénin'
      },
      {
        id: '3',
        type: 'payment',
        priority: 'urgent',
        title: 'Paiement en attente',
        message: 'Le paiement pour votre réservation Villa Lomé expire dans 4 heures.',
        timestamp: new Date(Date.now() - 5 * 60 * 60 * 1000),
        isRead: false,
        actionRequired: true,
        actions: [
          { label: 'Payer maintenant', type: 'primary', action: () => toast({ title: "Redirection vers paiement" }) },
          { label: 'Prolonger', type: 'secondary', action: () => toast({ title: "Délai prolongé" }) }
        ],
        relatedBooking: 'BK-2024-001'
      },
      {
        id: '4',
        type: 'booking',
        priority: 'medium',
        title: 'Confirmation de réservation',
        message: 'Votre réservation à l\'Hôtel Business Ouagadougou est confirmée pour demain.',
        timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000),
        isRead: true,
        actionRequired: false,
        relatedBooking: 'BK-2024-002'
      },
      {
        id: '5',
        type: 'promotion',
        priority: 'low',
        title: 'Offre spéciale weekend',
        message: 'Économisez 20% sur vos prochaines réservations ce weekend avec le code WEEKEND20.',
        timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000),
        isRead: false,
        actionRequired: false,
        actions: [
          { label: 'Voir offres', type: 'primary', action: () => toast({ title: "Offres spéciales" }) }
        ]
      }
    ];

    setNotifications(mockNotifications);

    // Request notification permission
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }
  }, []);

  const markAsRead = (id: string) => {
    setNotifications(notifications.map(notif => 
      notif.id === id ? { ...notif, isRead: true } : notif
    ));
  };

  const dismissNotification = (id: string) => {
    setNotifications(notifications.filter(notif => notif.id !== id));
  };

  const markAllAsRead = () => {
    setNotifications(notifications.map(notif => ({ ...notif, isRead: true })));
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent': return 'bg-red-100 text-red-800 border-red-200';
      case 'high': return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'medium': return 'bg-blue-100 text-blue-800 border-blue-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'booking': return <MapPin className="h-4 w-4" />;
      case 'payment': return <CreditCard className="h-4 w-4" />;
      case 'travel': return <Clock className="h-4 w-4" />;
      case 'weather': return <AlertTriangle className="h-4 w-4" />;
      case 'promotion': return <Info className="h-4 w-4" />;
      default: return <Bell className="h-4 w-4" />;
    }
  };

  const formatTimestamp = (timestamp: Date) => {
    const now = new Date();
    const diffInMinutes = Math.floor((now.getTime() - timestamp.getTime()) / (1000 * 60));
    
    if (diffInMinutes < 60) {
      return `Il y a ${diffInMinutes} min`;
    } else if (diffInMinutes < 1440) {
      return `Il y a ${Math.floor(diffInMinutes / 60)}h`;
    } else {
      return timestamp.toLocaleDateString();
    }
  };

  const unreadCount = notifications.filter(n => !n.isRead).length;
  const urgentCount = notifications.filter(n => n.priority === 'urgent' && !n.isRead).length;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <Bell className="h-6 w-6" />
            Notifications Intelligentes
            {unreadCount > 0 && (
              <Badge className="bg-red-500">{unreadCount}</Badge>
            )}
          </h2>
          <p className="text-muted-foreground">
            Notifications personnalisées pour votre voyage
          </p>
        </div>
        
        <div className="flex gap-2">
          {unreadCount > 0 && (
            <Button variant="outline" size="sm" onClick={markAllAsRead}>
              <Check className="h-4 w-4 mr-2" />
              Tout marquer lu
            </Button>
          )}
          <Button variant="outline" size="sm" onClick={() => setShowSettings(!showSettings)}>
            <Settings className="h-4 w-4 mr-2" />
            Paramètres
          </Button>
        </div>
      </div>

      {/* Urgent Alerts */}
      {urgentCount > 0 && (
        <Card className="border-red-200 bg-red-50">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-red-800">
              <AlertTriangle className="h-5 w-5" />
              <span className="font-medium">
                {urgentCount} notification(s) urgente(s) nécessitent votre attention
              </span>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Notification Settings */}
      {showSettings && (
        <Card>
          <CardHeader>
            <CardTitle>Paramètres de Notification</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <h4 className="font-medium mb-3">Types de notifications</h4>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {Object.entries(settings).slice(0, 6).map(([key, value]) => (
                  <div key={key} className="flex items-center justify-between">
                    <label className="text-sm capitalize">
                      {key === 'booking' ? 'Réservations' :
                       key === 'payment' ? 'Paiements' :
                       key === 'travel' ? 'Voyage' :
                       key === 'weather' ? 'Météo' :
                       key === 'promotions' ? 'Promotions' :
                       'Rappels'}
                    </label>
                    <Switch
                      checked={value}
                      onCheckedChange={(checked) => 
                        setSettings(prev => ({ ...prev, [key]: checked }))
                      }
                    />
                  </div>
                ))}
              </div>
            </div>
            
            <div>
              <h4 className="font-medium mb-3">Canaux de notification</h4>
              <div className="grid grid-cols-3 gap-4">
                {Object.entries(settings).slice(6).map(([key, value]) => (
                  <div key={key} className="flex items-center justify-between">
                    <label className="text-sm">
                      {key === 'sms' ? 'SMS' :
                       key === 'email' ? 'Email' :
                       'Push'}
                    </label>
                    <Switch
                      checked={value}
                      onCheckedChange={(checked) => 
                        setSettings(prev => ({ ...prev, [key]: checked }))
                      }
                    />
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Notifications List */}
      <div className="space-y-4">
        {notifications.length === 0 ? (
          <Card>
            <CardContent className="p-8 text-center">
              <Bell className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="font-medium mb-2">Aucune notification</h3>
              <p className="text-sm text-muted-foreground">
                Vous êtes à jour ! Nous vous préviendrons dès qu'il y a du nouveau.
              </p>
            </CardContent>
          </Card>
        ) : (
          notifications.map((notification) => (
            <Card 
              key={notification.id} 
              className={`${!notification.isRead ? 'border-l-4 border-l-blue-500' : ''} ${
                notification.priority === 'urgent' ? 'border-red-200 bg-red-50' : ''
              }`}
            >
              <CardContent className="p-4">
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-3 flex-1">
                    <div className={`p-2 rounded-full ${getPriorityColor(notification.priority)}`}>
                      {getTypeIcon(notification.type)}
                    </div>
                    
                    <div className="flex-1">
                      <div className="flex items-start justify-between mb-2">
                        <h4 className={`font-medium ${!notification.isRead ? 'font-bold' : ''}`}>
                          {notification.title}
                        </h4>
                        <div className="flex items-center gap-2">
                          <Badge className={getPriorityColor(notification.priority)}>
                            {notification.priority === 'urgent' ? 'Urgent' :
                             notification.priority === 'high' ? 'Important' :
                             notification.priority === 'medium' ? 'Moyen' : 'Info'}
                          </Badge>
                          <span className="text-xs text-muted-foreground">
                            {formatTimestamp(notification.timestamp)}
                          </span>
                        </div>
                      </div>
                      
                      <p className="text-sm text-muted-foreground mb-3">
                        {notification.message}
                      </p>
                      
                      {(notification.location || notification.relatedBooking) && (
                        <div className="flex items-center gap-4 text-xs text-muted-foreground mb-3">
                          {notification.location && (
                            <div className="flex items-center gap-1">
                              <MapPin className="h-3 w-3" />
                              {notification.location}
                            </div>
                          )}
                          {notification.relatedBooking && (
                            <div className="flex items-center gap-1">
                              <span>Réservation: {notification.relatedBooking}</span>
                            </div>
                          )}
                        </div>
                      )}
                      
                      {/* Actions */}
                      <div className="flex items-center gap-2">
                        {notification.actions?.map((action, index) => (
                          <Button
                            key={index}
                            size="sm"
                            variant={action.type === 'primary' ? 'default' : 'outline'}
                            onClick={() => {
                              action.action();
                              markAsRead(notification.id);
                            }}
                          >
                            {action.label}
                          </Button>
                        ))}
                        
                        {!notification.isRead && (
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => markAsRead(notification.id)}
                          >
                            Marquer lu
                          </Button>
                        )}
                        
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => dismissNotification(notification.id)}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {/* Smart Insights */}
      <Card className="bg-gradient-to-r from-purple-50 to-blue-50 border-purple-200">
        <CardContent className="p-6">
          <h3 className="font-bold text-purple-800 mb-4">Insights Intelligents</h3>
          <div className="grid md:grid-cols-2 gap-4 text-sm">
            <div className="space-y-2">
              <p className="text-purple-700">
                🎯 <strong>Tendance:</strong> Vous recevez le plus de notifications le matin
              </p>
              <p className="text-purple-700">
                📍 <strong>Localisation:</strong> Notifications météo activées pour vos destinations fréquentes
              </p>
            </div>
            <div className="space-y-2">
              <p className="text-purple-700">
                ⚡ <strong>Performance:</strong> 95% de vos paiements effectués suite à nos rappels
              </p>
              <p className="text-purple-700">
                📱 <strong>Préférence:</strong> Vous répondez plus rapidement aux notifications SMS
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default SmartNotifications;