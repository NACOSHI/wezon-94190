import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface DiasporaNotificationRequest {
  diaspora_booking_id: string;
  family_contact_id: string;
  notification_type: 'booking_confirmation' | 'check_in_reminder' | 'arrival_instructions' | 'gift_reveal';
  property_title?: string;
  property_address?: string;
  check_in_date?: string;
  check_out_date?: string;
  host_phone?: string;
  gift_message?: string;
  booker_name?: string;
}

// SMS templates in multiple languages
const smsTemplates = {
  booking_confirmation: {
    fr: (data: any) => `🏠 WEZON - Réservation confirmée!\n\n${data.bookerName} vous a réservé:\n📍 ${data.propertyTitle}\n📅 ${data.checkIn} - ${data.checkOut}\n\nAdresse: ${data.propertyAddress}\n\nContact hôte: ${data.hostPhone}`,
    en: (data: any) => `🏠 WEZON - Booking Confirmed!\n\n${data.bookerName} booked for you:\n📍 ${data.propertyTitle}\n📅 ${data.checkIn} - ${data.checkOut}\n\nAddress: ${data.propertyAddress}\n\nHost contact: ${data.hostPhone}`,
    ewe: (data: any) => `🏠 WEZON - Booking Confirmation!\n\n${data.bookerName} ƒe booking:\n📍 ${data.propertyTitle}\n📅 ${data.checkIn} - ${data.checkOut}\n\nAfisiɖeɖe: ${data.propertyAddress}`,
    kabye: (data: any) => `🏠 WEZON - Booking Confirmation!\n\n${data.bookerName} la booking:\n📍 ${data.propertyTitle}\n📅 ${data.checkIn} - ${data.checkOut}\n\nAdresse: ${data.propertyAddress}`,
  },
  check_in_reminder: {
    fr: (data: any) => `⏰ WEZON Rappel!\n\nVotre séjour à ${data.propertyTitle} commence demain!\n\n📍 ${data.propertyAddress}\n📞 Hôte: ${data.hostPhone}\n\nBon séjour! 🌟`,
    en: (data: any) => `⏰ WEZON Reminder!\n\nYour stay at ${data.propertyTitle} starts tomorrow!\n\n📍 ${data.propertyAddress}\n📞 Host: ${data.hostPhone}\n\nEnjoy your stay! 🌟`,
    ewe: (data: any) => `⏰ WEZON Reminder!\n\n${data.propertyTitle} check-in etsɔ!\n\n📍 ${data.propertyAddress}`,
    kabye: (data: any) => `⏰ WEZON Reminder!\n\n${data.propertyTitle} check-in demain!\n\n📍 ${data.propertyAddress}`,
  },
  gift_reveal: {
    fr: (data: any) => `🎁 SURPRISE de ${data.bookerName}!\n\n"${data.giftMessage || 'Un séjour spécial pour vous!'}"\n\n📍 ${data.propertyTitle}\n📅 ${data.checkIn} - ${data.checkOut}\n\nProfitez bien! 💕`,
    en: (data: any) => `🎁 SURPRISE from ${data.bookerName}!\n\n"${data.giftMessage || 'A special stay just for you!'}"\n\n📍 ${data.propertyTitle}\n📅 ${data.checkIn} - ${data.checkOut}\n\nEnjoy! 💕`,
    ewe: (data: any) => `🎁 SURPRISE tso ${data.bookerName}!\n\n"${data.giftMessage || 'Ŋusẽ naneke!'}"\n\n📍 ${data.propertyTitle}\n📅 ${data.checkIn} - ${data.checkOut}`,
    kabye: (data: any) => `🎁 SURPRISE tsu ${data.bookerName}!\n\n"${data.giftMessage || 'Séjour spécial!'}"\n\n📍 ${data.propertyTitle}\n📅 ${data.checkIn} - ${data.checkOut}`,
  },
  arrival_instructions: {
    fr: (data: any) => `📍 WEZON - Instructions d'arrivée\n\n${data.propertyTitle}\n\n${data.propertyAddress}\n\n📞 Appelez l'hôte: ${data.hostPhone}\n\nL'agent Wezon peut vous accompagner si besoin.`,
    en: (data: any) => `📍 WEZON - Arrival Instructions\n\n${data.propertyTitle}\n\n${data.propertyAddress}\n\n📞 Call host: ${data.hostPhone}\n\nWezon agent can escort you if needed.`,
    ewe: (data: any) => `📍 WEZON - Arrival\n\n${data.propertyTitle}\n\n${data.propertyAddress}\n\n📞 Host: ${data.hostPhone}`,
    kabye: (data: any) => `📍 WEZON - Arrival\n\n${data.propertyTitle}\n\n${data.propertyAddress}\n\n📞 Host: ${data.hostPhone}`,
  }
};

serve(async (req) => {
  // Handle CORS preflight
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    const body: DiasporaNotificationRequest = await req.json();
    const {
      diaspora_booking_id,
      family_contact_id,
      notification_type,
      property_title,
      property_address,
      check_in_date,
      check_out_date,
      host_phone,
      gift_message,
      booker_name
    } = body;

    // Get family contact details
    const { data: contact, error: contactError } = await supabase
      .from('family_contacts')
      .select('*')
      .eq('id', family_contact_id)
      .single();

    if (contactError || !contact) {
      throw new Error('Family contact not found');
    }

    // Get the SMS template based on language and notification type
    const language = contact.preferred_language || 'fr';
    const templates = smsTemplates[notification_type];
    const template = templates[language as keyof typeof templates] || templates.fr;

    // Build the message
    const messageData = {
      bookerName: booker_name || 'Votre proche',
      propertyTitle: property_title || 'Hébergement Wezon',
      propertyAddress: property_address || 'Adresse à confirmer',
      checkIn: check_in_date || '',
      checkOut: check_out_date || '',
      hostPhone: host_phone || '',
      giftMessage: gift_message || ''
    };

    const messageContent = template(messageData);

    // Store the notification record
    const { data: notification, error: notificationError } = await supabase
      .from('diaspora_notifications')
      .insert({
        diaspora_booking_id,
        family_contact_id,
        notification_type,
        message_content: messageContent,
        language,
        status: 'pending'
      })
      .select()
      .single();

    if (notificationError) {
      throw notificationError;
    }

    // In production, integrate with SMS provider (Twilio, Africa's Talking, etc.)
    // For now, we'll simulate sending and update the status
    console.log(`📱 Sending SMS to ${contact.phone_number}:`);
    console.log(messageContent);

    // Update notification status to sent
    await supabase
      .from('diaspora_notifications')
      .update({
        status: 'sent',
        sent_at: new Date().toISOString()
      })
      .eq('id', notification.id);

    // Log security event
    await supabase.rpc('log_security_event', {
      p_event_type: 'diaspora_sms_sent',
      p_event_category: 'notification',
      p_action: 'send_sms',
      p_status: 'success',
      p_risk_level: 'low',
      p_resource_type: 'diaspora_notification',
      p_resource_id: notification.id,
      p_details: {
        notification_type,
        recipient_phone: contact.phone_number.substring(0, 6) + '****', // Masked
        language
      }
    });

    return new Response(
      JSON.stringify({
        success: true,
        message: 'SMS notification queued',
        notification_id: notification.id,
        recipient: contact.name,
        language
      }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200
      }
    );

  } catch (error) {
    console.error('Error sending diaspora notification:', error);
    
    return new Response(
      JSON.stringify({
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 500
      }
    );
  }
});
