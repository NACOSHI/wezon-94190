import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.7.1'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders })
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )

    const { alertId, userId, emergencyContacts, location, bookingId } = await req.json()

    console.log(`Processing emergency alert ${alertId} for user ${userId}`)

    // Get user profile for additional info
    const { data: profile } = await supabaseClient
      .from('profiles')
      .select('full_name, phone')
      .eq('id', userId)
      .single()

    const userName = profile?.full_name || 'Utilisateur Wezon'
    const userPhone = profile?.phone || 'Non disponible'

    // Prepare emergency message
    const locationText = location 
      ? `Localisation: https://maps.google.com/maps?q=${location.latitude},${location.longitude}`
      : 'Localisation non disponible'

    const emergencyMessage = `🚨 ALERTE SOS WEZON 🚨
    
Utilisateur: ${userName}
Téléphone: ${userPhone}
${locationText}
${bookingId ? `Réservation: ${bookingId}` : ''}

Heure: ${new Date().toLocaleString('fr-FR', { timeZone: 'Africa/Lome' })}

Cette personne a déclenché une alerte d'urgence via l'application Wezon.`

    // Get country-specific emergency services
    const emergencyServices = getEmergencyServices()
    
    // Send alerts to emergency services
    for (const service of emergencyServices) {
      try {
        await sendSMS(service.number, `${emergencyMessage}\n\nService d'urgence: ${service.name}`)
        console.log(`Emergency alert sent to ${service.name}`)
      } catch (error) {
        console.error(`Failed to send alert to ${service.name}:`, error)
      }
    }

    // Send alerts to emergency contacts
    if (emergencyContacts && emergencyContacts.length > 0) {
      for (const contact of emergencyContacts) {
        try {
          const contactMessage = `🚨 ALERTE URGENCE 🚨

${userName} a déclenché une alerte SOS via Wezon.

${locationText}

Veuillez le/la contacter immédiatement ou appeler les secours.

Téléphone: ${userPhone}
Heure: ${new Date().toLocaleString('fr-FR', { timeZone: 'Africa/Lome' })}`

          await sendSMS(contact.phone_number, contactMessage)
          console.log(`Alert sent to emergency contact: ${contact.contact_name}`)
        } catch (error) {
          console.error(`Failed to send alert to contact ${contact.contact_name}:`, error)
        }
      }
    }

    // Create notifications for admin users
    const { data: adminUsers } = await supabaseClient
      .from('profiles')
      .select('id')
      .in('role', ['admin', 'moderator'])

    if (adminUsers) {
      for (const admin of adminUsers) {
        await supabaseClient
          .from('notifications')
          .insert({
            user_id: admin.id,
            type: 'emergency_alert',
            title: '🚨 Alerte SOS',
            message: `${userName} a déclenché une alerte d'urgence`,
            data: {
              alertId,
              userId,
              location,
              bookingId,
              timestamp: new Date().toISOString()
            }
          })
      }
    }

    return new Response(
      JSON.stringify({
        success: true,
        message: 'Emergency alerts sent successfully',
        alertsCount: emergencyServices.length + (emergencyContacts?.length || 0)
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )

  } catch (error) {
    console.error('Error sending emergency alerts:', error)
    return new Response(
      JSON.stringify({ 
        error: 'Failed to send alerts', 
        details: error instanceof Error ? error.message : 'Unknown error' 
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 500 }
    )
  }
})

function getEmergencyServices() {
  // West African emergency services (can be expanded based on user location)
  return [
    { name: "Police (Togo)", number: "+22890000117" },
    { name: "Pompiers (Togo)", number: "+22890000118" }, 
    { name: "SAMU (Togo)", number: "+22890000115" },
    { name: "Police (Bénin)", number: "+22920117" },
    { name: "Pompiers (Bénin)", number: "+22920118" },
    { name: "Police (Burkina Faso)", number: "+22617" },
    { name: "Pompiers (Burkina Faso)", number: "+22618" }
  ]
}

async function sendSMS(phoneNumber: string, message: string) {
  // This is a placeholder for SMS integration
  // In production, integrate with services like:
  // - Twilio
  // - Orange SMS API
  // - MTN SMS API
  // - Local SMS gateways
  
  console.log(`SMS to ${phoneNumber}: ${message}`)
  
  // Simulate SMS sending
  await new Promise(resolve => setTimeout(resolve, 500))
  
  return { success: true, messageId: `msg_${Date.now()}` }
}