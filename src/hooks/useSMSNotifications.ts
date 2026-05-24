import { useState, useCallback, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export interface SMSNotification {
  id: string;
  user_id: string | null;
  phone_number: string;
  message_type: string;
  message_content: string;
  status: string;
  provider: string | null;
  external_id: string | null;
  error_message: string | null;
  sent_at: string | null;
  delivered_at: string | null;
  created_at: string;
}

export interface NotificationPreferences {
  sms_enabled: boolean;
  sms_booking_confirmations: boolean;
  sms_payment_alerts: boolean;
  sms_check_in_reminders: boolean;
  sms_promotions: boolean;
  preferred_sms_language: string;
  email_enabled: boolean;
  push_enabled: boolean;
}

type MessageType = 'booking_confirmation' | 'payment_alert' | 'check_in_reminder' | 'check_out_reminder' | 'host_response' | 'emergency' | 'promotion' | 'verification';

// Message templates by language
const messageTemplates: Record<string, Record<MessageType, (data: Record<string, string>) => string>> = {
  fr: {
    booking_confirmation: (d) => `Wezon: Réservation confirmée! ${d.property} du ${d.checkIn} au ${d.checkOut}. Réf: ${d.ref}`,
    payment_alert: (d) => `Wezon: Paiement de ${d.amount} reçu pour ${d.property}. Merci!`,
    check_in_reminder: (d) => `Wezon: Rappel! Check-in demain à ${d.property}. Adresse: ${d.address}. Contact: ${d.phone}`,
    check_out_reminder: (d) => `Wezon: Rappel! Check-out aujourd'hui à ${d.time}. Laissez les clés ${d.instructions}.`,
    host_response: (d) => `Wezon: ${d.hostName} a répondu à votre demande pour ${d.property}. Ouvrez l'app pour voir.`,
    emergency: (d) => `🚨 Wezon Urgence: ${d.message}. Appelez ${d.emergencyNumber} si besoin.`,
    promotion: (d) => `Wezon: ${d.title}! ${d.discount}% de réduction avec le code ${d.code}. Valide jusqu'au ${d.expiry}.`,
    verification: (d) => `Wezon: Votre code de vérification est ${d.code}. Valide 10 min.`,
  },
  en: {
    booking_confirmation: (d) => `Wezon: Booking confirmed! ${d.property} from ${d.checkIn} to ${d.checkOut}. Ref: ${d.ref}`,
    payment_alert: (d) => `Wezon: Payment of ${d.amount} received for ${d.property}. Thank you!`,
    check_in_reminder: (d) => `Wezon: Reminder! Check-in tomorrow at ${d.property}. Address: ${d.address}. Contact: ${d.phone}`,
    check_out_reminder: (d) => `Wezon: Reminder! Check-out today at ${d.time}. Leave keys ${d.instructions}.`,
    host_response: (d) => `Wezon: ${d.hostName} responded to your request for ${d.property}. Open app to view.`,
    emergency: (d) => `🚨 Wezon Emergency: ${d.message}. Call ${d.emergencyNumber} if needed.`,
    promotion: (d) => `Wezon: ${d.title}! ${d.discount}% off with code ${d.code}. Valid until ${d.expiry}.`,
    verification: (d) => `Wezon: Your verification code is ${d.code}. Valid for 10 min.`,
  },
  ewe: {
    booking_confirmation: (d) => `Wezon: Wodo ŋu ${d.property} tso ${d.checkIn} va se ${d.checkOut}. Ref: ${d.ref}`,
    payment_alert: (d) => `Wezon: ${d.amount} axe le ${d.property} ta. Akpe!`,
    check_in_reminder: (d) => `Wezon: Ŋdi! Etsɔ la nàge ɖe ${d.property}. Adrɛs: ${d.address}. Fon: ${d.phone}`,
    check_out_reminder: (d) => `Wezon: Ŋdi! Egbe nàtsi ${d.time}. Ŋutinya: ${d.instructions}.`,
    host_response: (d) => `Wezon: ${d.hostName} do ŋu wo le ${d.property}. Ʋu app la kpɔ.`,
    emergency: (d) => `🚨 Wezon: ${d.message}. Yɔ ${d.emergencyNumber} ne ehiã.`,
    promotion: (d) => `Wezon: ${d.title}! ${d.discount}% kple ${d.code}. Sese va ${d.expiry}.`,
    verification: (d) => `Wezon: Wò kɔpi: ${d.code}. Asɛyiyi minuti 10.`,
  },
  kabye: {
    booking_confirmation: (d) => `Wezon: Ɖɩcɔ ${d.property} kpaɣʊ ${d.checkIn} pɩkɔɔ ${d.checkOut}. Ref: ${d.ref}`,
    payment_alert: (d) => `Wezon: Ɖɩmʊ ${d.amount} se ${d.property} yɔɔ. Sɩ sɔɔlɩ!`,
    check_in_reminder: (d) => `Wezon: Tɔzɩ! Cee ɖeke ŋwolo ${d.property}. Ɖɩwɛ: ${d.address}. Yɔɔdɩ: ${d.phone}`,
    check_out_reminder: (d) => `Wezon: Tɔzɩ! Sɩnda ŋlɩɩ ${d.time}. ${d.instructions}.`,
    host_response: (d) => `Wezon: ${d.hostName} ticosi ñɛ se ${d.property}. Kuli app la na kpɛ.`,
    emergency: (d) => `🚨 Wezon: ${d.message}. Yaa ${d.emergencyNumber} ye pɔzɩ.`,
    promotion: (d) => `Wezon: ${d.title}! ${d.discount}% nɛ ${d.code}. Pɩsɩɣ ${d.expiry}.`,
    verification: (d) => `Wezon: Ña kɔɔdɩ: ${d.code}. Miniti 10 taa.`,
  },
};

export const useSMSNotifications = (userId: string | null) => {
  const [preferences, setPreferences] = useState<NotificationPreferences | null>(null);
  const [smsHistory, setSMSHistory] = useState<SMSNotification[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  // Fetch user preferences
  const fetchPreferences = useCallback(async () => {
    if (!userId) return;
    
    const { data, error } = await supabase
      .from('user_notification_preferences')
      .select('*')
      .eq('user_id', userId)
      .single();

    if (error && error.code !== 'PGRST116') {
      console.error('Error fetching preferences:', error);
      return;
    }

    if (data) {
      setPreferences({
        sms_enabled: data.sms_enabled ?? true,
        sms_booking_confirmations: data.sms_booking_confirmations ?? true,
        sms_payment_alerts: data.sms_payment_alerts ?? true,
        sms_check_in_reminders: data.sms_check_in_reminders ?? true,
        sms_promotions: data.sms_promotions ?? false,
        preferred_sms_language: data.preferred_sms_language ?? 'fr',
        email_enabled: data.email_enabled ?? true,
        push_enabled: data.push_enabled ?? true,
      });
    } else {
      // Create default preferences
      const defaultPrefs: NotificationPreferences = {
        sms_enabled: true,
        sms_booking_confirmations: true,
        sms_payment_alerts: true,
        sms_check_in_reminders: true,
        sms_promotions: false,
        preferred_sms_language: 'fr',
        email_enabled: true,
        push_enabled: true,
      };
      setPreferences(defaultPrefs);
    }
  }, [userId]);

  // Update preferences
  const updatePreferences = useCallback(async (updates: Partial<NotificationPreferences>) => {
    if (!userId) return false;

    setIsLoading(true);
    try {
      const { error } = await supabase
        .from('user_notification_preferences')
        .upsert({
          user_id: userId,
          ...preferences,
          ...updates,
        });

      if (error) throw error;

      setPreferences(prev => prev ? { ...prev, ...updates } : null);
      toast({
        title: 'Préférences mises à jour',
        description: 'Vos préférences SMS ont été enregistrées.',
      });
      return true;
    } catch (error) {
      console.error('Error updating preferences:', error);
      toast({
        title: 'Erreur',
        description: 'Impossible de mettre à jour les préférences.',
        variant: 'destructive',
      });
      return false;
    } finally {
      setIsLoading(false);
    }
  }, [userId, preferences, toast]);

  // Send SMS notification
  const sendSMS = useCallback(async (
    phoneNumber: string,
    messageType: MessageType,
    data: Record<string, string>,
    language?: string
  ): Promise<boolean> => {
    if (!userId) return false;

    const lang = language || preferences?.preferred_sms_language || 'fr';
    const templates = messageTemplates[lang] || messageTemplates.fr;
    const messageContent = templates[messageType](data);

    setIsLoading(true);
    try {
      // Store SMS record in database
      const { error: insertError } = await supabase
        .from('sms_notifications')
        .insert({
          user_id: userId,
          phone_number: phoneNumber,
          message_type: messageType,
          message_content: messageContent,
          status: 'pending',
        });

      if (insertError) throw insertError;

      // Call edge function to actually send SMS
      const { error: sendError } = await supabase.functions.invoke('send-sms-notification', {
        body: {
          phoneNumber,
          message: messageContent,
          messageType,
        },
      });

      if (sendError) {
        console.error('SMS send error:', sendError);
        // Still return true as the record was stored
      }

      return true;
    } catch (error) {
      console.error('Error sending SMS:', error);
      toast({
        title: 'Erreur SMS',
        description: 'Impossible d\'envoyer le SMS. Réessayez plus tard.',
        variant: 'destructive',
      });
      return false;
    } finally {
      setIsLoading(false);
    }
  }, [userId, preferences, toast]);

  // Fetch SMS history
  const fetchSMSHistory = useCallback(async () => {
    if (!userId) return;

    const { data, error } = await supabase
      .from('sms_notifications')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(50);

    if (error) {
      console.error('Error fetching SMS history:', error);
      return;
    }

    setSMSHistory(data || []);
  }, [userId]);

  // Get message template for preview
  const getMessagePreview = useCallback((
    messageType: MessageType,
    data: Record<string, string>,
    language?: string
  ): string => {
    const lang = language || preferences?.preferred_sms_language || 'fr';
    const templates = messageTemplates[lang] || messageTemplates.fr;
    return templates[messageType](data);
  }, [preferences]);

  useEffect(() => {
    fetchPreferences();
    fetchSMSHistory();
  }, [fetchPreferences, fetchSMSHistory]);

  return {
    preferences,
    smsHistory,
    isLoading,
    updatePreferences,
    sendSMS,
    fetchSMSHistory,
    getMessagePreview,
  };
};
