export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "13.0.5"
  }
  public: {
    Tables: {
      active_sessions: {
        Row: {
          created_at: string
          device_fingerprint: string | null
          expires_at: string
          id: string
          ip_address: string | null
          is_revoked: boolean | null
          last_activity_at: string
          session_token: string
          user_agent: string | null
          user_id: string
        }
        Insert: {
          created_at?: string
          device_fingerprint?: string | null
          expires_at: string
          id?: string
          ip_address?: string | null
          is_revoked?: boolean | null
          last_activity_at?: string
          session_token: string
          user_agent?: string | null
          user_id: string
        }
        Update: {
          created_at?: string
          device_fingerprint?: string | null
          expires_at?: string
          id?: string
          ip_address?: string | null
          is_revoked?: boolean | null
          last_activity_at?: string
          session_token?: string
          user_agent?: string | null
          user_id?: string
        }
        Relationships: []
      }
      admin_auth_attempts: {
        Row: {
          attempted_at: string
          id: string
          ip_address: string
          is_successful: boolean
          user_agent: string | null
        }
        Insert: {
          attempted_at?: string
          id?: string
          ip_address: string
          is_successful?: boolean
          user_agent?: string | null
        }
        Update: {
          attempted_at?: string
          id?: string
          ip_address?: string
          is_successful?: boolean
          user_agent?: string | null
        }
        Relationships: []
      }
      agent_locations: {
        Row: {
          address: string
          agent_id: string
          city: string
          created_at: string
          email: string | null
          id: string
          is_active: boolean | null
          latitude: number | null
          location_name: string
          longitude: number | null
          phone_number: string
          updated_at: string
        }
        Insert: {
          address: string
          agent_id: string
          city: string
          created_at?: string
          email?: string | null
          id?: string
          is_active?: boolean | null
          latitude?: number | null
          location_name: string
          longitude?: number | null
          phone_number: string
          updated_at?: string
        }
        Update: {
          address?: string
          agent_id?: string
          city?: string
          created_at?: string
          email?: string | null
          id?: string
          is_active?: boolean | null
          latitude?: number | null
          location_name?: string
          longitude?: number | null
          phone_number?: string
          updated_at?: string
        }
        Relationships: []
      }
      ai_usage_counters: {
        Row: {
          id: string
          request_count: number
          tokens_used: number
          updated_at: string
          usage_date: string
          user_id: string
        }
        Insert: {
          id?: string
          request_count?: number
          tokens_used?: number
          updated_at?: string
          usage_date?: string
          user_id: string
        }
        Update: {
          id?: string
          request_count?: number
          tokens_used?: number
          updated_at?: string
          usage_date?: string
          user_id?: string
        }
        Relationships: []
      }
      ai_usage_global: {
        Row: {
          request_count: number
          tokens_used: number
          updated_at: string
          usage_date: string
        }
        Insert: {
          request_count?: number
          tokens_used?: number
          updated_at?: string
          usage_date?: string
        }
        Update: {
          request_count?: number
          tokens_used?: number
          updated_at?: string
          usage_date?: string
        }
        Relationships: []
      }
      airport_surge: {
        Row: {
          active_until: string
          airport_code: string
          arrivals_7d: number
          baseline: number
          computed_at: string
          id: string
          surge_multiplier: number
        }
        Insert: {
          active_until: string
          airport_code: string
          arrivals_7d?: number
          baseline?: number
          computed_at?: string
          id?: string
          surge_multiplier?: number
        }
        Update: {
          active_until?: string
          airport_code?: string
          arrivals_7d?: number
          baseline?: number
          computed_at?: string
          id?: string
          surge_multiplier?: number
        }
        Relationships: []
      }
      airport_transfers: {
        Row: {
          airline: string | null
          airport_code: string
          arrival_date: string
          arrival_time: string
          booking_id: string | null
          created_at: string
          currency: string | null
          driver_latitude: number | null
          driver_longitude: number | null
          driver_name: string | null
          driver_phone: string | null
          dropoff_address: string
          estimated_arrival_minutes: number | null
          flight_number: string
          guest_id: string
          host_id: string | null
          id: string
          is_paid: boolean | null
          luggage_count: number | null
          passengers: number | null
          pickup_address: string
          price: number | null
          special_requests: string | null
          status: string
          terminal: string | null
          updated_at: string
          vehicle_plate: string | null
          vehicle_type: string | null
        }
        Insert: {
          airline?: string | null
          airport_code?: string
          arrival_date: string
          arrival_time: string
          booking_id?: string | null
          created_at?: string
          currency?: string | null
          driver_latitude?: number | null
          driver_longitude?: number | null
          driver_name?: string | null
          driver_phone?: string | null
          dropoff_address: string
          estimated_arrival_minutes?: number | null
          flight_number: string
          guest_id: string
          host_id?: string | null
          id?: string
          is_paid?: boolean | null
          luggage_count?: number | null
          passengers?: number | null
          pickup_address: string
          price?: number | null
          special_requests?: string | null
          status?: string
          terminal?: string | null
          updated_at?: string
          vehicle_plate?: string | null
          vehicle_type?: string | null
        }
        Update: {
          airline?: string | null
          airport_code?: string
          arrival_date?: string
          arrival_time?: string
          booking_id?: string | null
          created_at?: string
          currency?: string | null
          driver_latitude?: number | null
          driver_longitude?: number | null
          driver_name?: string | null
          driver_phone?: string | null
          dropoff_address?: string
          estimated_arrival_minutes?: number | null
          flight_number?: string
          guest_id?: string
          host_id?: string | null
          id?: string
          is_paid?: boolean | null
          luggage_count?: number | null
          passengers?: number | null
          pickup_address?: string
          price?: number | null
          special_requests?: string | null
          status?: string
          terminal?: string | null
          updated_at?: string
          vehicle_plate?: string | null
          vehicle_type?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "airport_transfers_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
        ]
      }
      analytics_events: {
        Row: {
          created_at: string
          event_data: Json | null
          event_name: string
          id: string
          session_id: string | null
          user_id: string | null
        }
        Insert: {
          created_at?: string
          event_data?: Json | null
          event_name: string
          id?: string
          session_id?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string
          event_data?: Json | null
          event_name?: string
          id?: string
          session_id?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      blocked_ips: {
        Row: {
          blocked_by: string | null
          blocked_until: string | null
          created_at: string
          id: string
          ip_address: string
          is_permanent: boolean | null
          reason: string
        }
        Insert: {
          blocked_by?: string | null
          blocked_until?: string | null
          created_at?: string
          id?: string
          ip_address: string
          is_permanent?: boolean | null
          reason: string
        }
        Update: {
          blocked_by?: string | null
          blocked_until?: string | null
          created_at?: string
          id?: string
          ip_address?: string
          is_permanent?: boolean | null
          reason?: string
        }
        Relationships: []
      }
      bookings: {
        Row: {
          check_in: string
          check_out: string
          created_at: string | null
          guest_id: string
          guests: number | null
          host_id: string
          id: string
          property_id: string
          status: Database["public"]["Enums"]["booking_status"] | null
          total_price: number
          updated_at: string | null
        }
        Insert: {
          check_in: string
          check_out: string
          created_at?: string | null
          guest_id: string
          guests?: number | null
          host_id: string
          id?: string
          property_id: string
          status?: Database["public"]["Enums"]["booking_status"] | null
          total_price: number
          updated_at?: string | null
        }
        Update: {
          check_in?: string
          check_out?: string
          created_at?: string | null
          guest_id?: string
          guests?: number | null
          host_id?: string
          id?: string
          property_id?: string
          status?: Database["public"]["Enums"]["booking_status"] | null
          total_price?: number
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "bookings_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "host_property_analytics"
            referencedColumns: ["property_id"]
          },
          {
            foreignKeyName: "bookings_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
        ]
      }
      chef_livestreams: {
        Row: {
          chef_id: string | null
          created_at: string
          ended_at: string | null
          id: string
          is_live: boolean
          platform: string
          restaurant_id: string | null
          scheduled_at: string | null
          stream_url: string
          thumbnail_url: string | null
          title: string
        }
        Insert: {
          chef_id?: string | null
          created_at?: string
          ended_at?: string | null
          id?: string
          is_live?: boolean
          platform: string
          restaurant_id?: string | null
          scheduled_at?: string | null
          stream_url: string
          thumbnail_url?: string | null
          title: string
        }
        Update: {
          chef_id?: string | null
          created_at?: string
          ended_at?: string | null
          id?: string
          is_live?: boolean
          platform?: string
          restaurant_id?: string | null
          scheduled_at?: string | null
          stream_url?: string
          thumbnail_url?: string | null
          title?: string
        }
        Relationships: []
      }
      cleaner_profiles: {
        Row: {
          city: string | null
          created_at: string
          currency: string
          full_name: string
          hourly_rate: number | null
          id: string
          is_available: boolean
          latitude: number | null
          longitude: number | null
          phone: string | null
          rating: number
          total_jobs: number
          updated_at: string
          user_id: string
        }
        Insert: {
          city?: string | null
          created_at?: string
          currency?: string
          full_name: string
          hourly_rate?: number | null
          id?: string
          is_available?: boolean
          latitude?: number | null
          longitude?: number | null
          phone?: string | null
          rating?: number
          total_jobs?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          city?: string | null
          created_at?: string
          currency?: string
          full_name?: string
          hourly_rate?: number | null
          id?: string
          is_available?: boolean
          latitude?: number | null
          longitude?: number | null
          phone?: string | null
          rating?: number
          total_jobs?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      cleaning_inspections: {
        Row: {
          after_photo_urls: string[]
          ai_notes: string | null
          before_photo_urls: string[]
          cleaning_schedule_id: string
          cleanliness_score: number | null
          created_at: string
          flags: Json
          id: string
        }
        Insert: {
          after_photo_urls?: string[]
          ai_notes?: string | null
          before_photo_urls?: string[]
          cleaning_schedule_id: string
          cleanliness_score?: number | null
          created_at?: string
          flags?: Json
          id?: string
        }
        Update: {
          after_photo_urls?: string[]
          ai_notes?: string | null
          before_photo_urls?: string[]
          cleaning_schedule_id?: string
          cleanliness_score?: number | null
          created_at?: string
          flags?: Json
          id?: string
        }
        Relationships: []
      }
      cleaning_routes: {
        Row: {
          cleaner_id: string
          computed_at: string
          estimated_duration_min: number | null
          id: string
          ordered_schedule_ids: string[]
          route_date: string
          total_distance_km: number | null
        }
        Insert: {
          cleaner_id: string
          computed_at?: string
          estimated_duration_min?: number | null
          id?: string
          ordered_schedule_ids?: string[]
          route_date: string
          total_distance_km?: number | null
        }
        Update: {
          cleaner_id?: string
          computed_at?: string
          estimated_duration_min?: number | null
          id?: string
          ordered_schedule_ids?: string[]
          route_date?: string
          total_distance_km?: number | null
        }
        Relationships: []
      }
      cleaning_schedules: {
        Row: {
          actual_duration: number | null
          booking_id: string | null
          cleaner_id: string | null
          cleaner_notes: string | null
          cost: number | null
          created_at: string
          estimated_duration: number | null
          host_id: string
          id: string
          property_id: string
          scheduled_date: string
          scheduled_time: string | null
          status: string
          updated_at: string
        }
        Insert: {
          actual_duration?: number | null
          booking_id?: string | null
          cleaner_id?: string | null
          cleaner_notes?: string | null
          cost?: number | null
          created_at?: string
          estimated_duration?: number | null
          host_id: string
          id?: string
          property_id: string
          scheduled_date: string
          scheduled_time?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          actual_duration?: number | null
          booking_id?: string | null
          cleaner_id?: string | null
          cleaner_notes?: string | null
          cost?: number | null
          created_at?: string
          estimated_duration?: number | null
          host_id?: string
          id?: string
          property_id?: string
          scheduled_date?: string
          scheduled_time?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "cleaning_schedules_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cleaning_schedules_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "host_property_analytics"
            referencedColumns: ["property_id"]
          },
          {
            foreignKeyName: "cleaning_schedules_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
        ]
      }
      community_reviews: {
        Row: {
          comment: string | null
          created_at: string
          entity_id: string
          entity_type: string
          helpful_votes: number | null
          id: string
          is_verified_booking: boolean | null
          rating: number
          reviewer_id: string
          updated_at: string
        }
        Insert: {
          comment?: string | null
          created_at?: string
          entity_id: string
          entity_type: string
          helpful_votes?: number | null
          id?: string
          is_verified_booking?: boolean | null
          rating: number
          reviewer_id: string
          updated_at?: string
        }
        Update: {
          comment?: string | null
          created_at?: string
          entity_id?: string
          entity_type?: string
          helpful_votes?: number | null
          id?: string
          is_verified_booking?: boolean | null
          rating?: number
          reviewer_id?: string
          updated_at?: string
        }
        Relationships: []
      }
      conversations: {
        Row: {
          created_at: string
          id: string
          last_message_at: string | null
          participant_one_id: string
          participant_two_id: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          id?: string
          last_message_at?: string | null
          participant_one_id: string
          participant_two_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          last_message_at?: string | null
          participant_one_id?: string
          participant_two_id?: string
          updated_at?: string
        }
        Relationships: []
      }
      csrf_tokens: {
        Row: {
          created_at: string
          expires_at: string
          id: string
          token: string
          used: boolean
          user_id: string
        }
        Insert: {
          created_at?: string
          expires_at: string
          id?: string
          token: string
          used?: boolean
          user_id: string
        }
        Update: {
          created_at?: string
          expires_at?: string
          id?: string
          token?: string
          used?: boolean
          user_id?: string
        }
        Relationships: []
      }
      demand_curves: {
        Row: {
          city: string
          computed_at: string
          demand_index: number
          id: string
          month: number
          sample_size: number
        }
        Insert: {
          city: string
          computed_at?: string
          demand_index?: number
          id?: string
          month: number
          sample_size?: number
        }
        Update: {
          city?: string
          computed_at?: string
          demand_index?: number
          id?: string
          month?: number
          sample_size?: number
        }
        Relationships: []
      }
      diaspora_bookings: {
        Row: {
          agent_escort_confirmed: boolean | null
          agent_escort_requested: boolean | null
          agent_id: string | null
          amount_local: number
          amount_paid_international: number
          booker_country: string
          booker_currency: string
          booker_id: string
          booking_id: string | null
          created_at: string
          exchange_rate: number
          gift_message: string | null
          gift_occasion: string | null
          id: string
          is_gift_booking: boolean | null
          local_currency: string
          meal_gift: boolean | null
          meal_redemption_code: string | null
          updated_at: string
        }
        Insert: {
          agent_escort_confirmed?: boolean | null
          agent_escort_requested?: boolean | null
          agent_id?: string | null
          amount_local: number
          amount_paid_international: number
          booker_country: string
          booker_currency?: string
          booker_id: string
          booking_id?: string | null
          created_at?: string
          exchange_rate: number
          gift_message?: string | null
          gift_occasion?: string | null
          id?: string
          is_gift_booking?: boolean | null
          local_currency?: string
          meal_gift?: boolean | null
          meal_redemption_code?: string | null
          updated_at?: string
        }
        Update: {
          agent_escort_confirmed?: boolean | null
          agent_escort_requested?: boolean | null
          agent_id?: string | null
          amount_local?: number
          amount_paid_international?: number
          booker_country?: string
          booker_currency?: string
          booker_id?: string
          booking_id?: string | null
          created_at?: string
          exchange_rate?: number
          gift_message?: string | null
          gift_occasion?: string | null
          id?: string
          is_gift_booking?: boolean | null
          local_currency?: string
          meal_gift?: boolean | null
          meal_redemption_code?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "diaspora_bookings_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
        ]
      }
      diaspora_claim_codes: {
        Row: {
          beneficiary_name: string | null
          beneficiary_phone: string
          booker_id: string
          checked_in_at: string | null
          claim_code: string
          claimed_at: string | null
          created_at: string
          diaspora_booking_id: string | null
          expires_at: string
          id: string
          metadata: Json | null
          payout_released_at: string | null
          status: string
          updated_at: string
        }
        Insert: {
          beneficiary_name?: string | null
          beneficiary_phone: string
          booker_id: string
          checked_in_at?: string | null
          claim_code: string
          claimed_at?: string | null
          created_at?: string
          diaspora_booking_id?: string | null
          expires_at?: string
          id?: string
          metadata?: Json | null
          payout_released_at?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          beneficiary_name?: string | null
          beneficiary_phone?: string
          booker_id?: string
          checked_in_at?: string | null
          claim_code?: string
          claimed_at?: string | null
          created_at?: string
          diaspora_booking_id?: string | null
          expires_at?: string
          id?: string
          metadata?: Json | null
          payout_released_at?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "diaspora_claim_codes_diaspora_booking_id_fkey"
            columns: ["diaspora_booking_id"]
            isOneToOne: false
            referencedRelation: "diaspora_bookings"
            referencedColumns: ["id"]
          },
        ]
      }
      diaspora_concierge_requests: {
        Row: {
          assigned_agent_id: string | null
          created_at: string
          id: string
          metadata: Json
          notes: string | null
          preferred_date: string | null
          property_address: string | null
          request_type: string
          status: string
          subscription_id: string | null
          title: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          assigned_agent_id?: string | null
          created_at?: string
          id?: string
          metadata?: Json
          notes?: string | null
          preferred_date?: string | null
          property_address?: string | null
          request_type: string
          status?: string
          subscription_id?: string | null
          title?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          assigned_agent_id?: string | null
          created_at?: string
          id?: string
          metadata?: Json
          notes?: string | null
          preferred_date?: string | null
          property_address?: string | null
          request_type?: string
          status?: string
          subscription_id?: string | null
          title?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "diaspora_concierge_requests_subscription_id_fkey"
            columns: ["subscription_id"]
            isOneToOne: false
            referencedRelation: "diaspora_subscriptions"
            referencedColumns: ["id"]
          },
        ]
      }
      diaspora_insurance_addons: {
        Row: {
          beneficiary_name: string | null
          beneficiary_phone: string | null
          coverage_end: string | null
          coverage_start: string | null
          created_at: string
          currency: string
          diaspora_booking_id: string | null
          id: string
          metadata: Json
          partner_name: string
          partner_ref: string | null
          price_local: number | null
          price_usd: number
          product_code: string
          product_name: string
          status: string
          transfer_id: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          beneficiary_name?: string | null
          beneficiary_phone?: string | null
          coverage_end?: string | null
          coverage_start?: string | null
          created_at?: string
          currency?: string
          diaspora_booking_id?: string | null
          id?: string
          metadata?: Json
          partner_name?: string
          partner_ref?: string | null
          price_local?: number | null
          price_usd?: number
          product_code: string
          product_name: string
          status?: string
          transfer_id?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          beneficiary_name?: string | null
          beneficiary_phone?: string | null
          coverage_end?: string | null
          coverage_start?: string | null
          created_at?: string
          currency?: string
          diaspora_booking_id?: string | null
          id?: string
          metadata?: Json
          partner_name?: string
          partner_ref?: string | null
          price_local?: number | null
          price_usd?: number
          product_code?: string
          product_name?: string
          status?: string
          transfer_id?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      diaspora_notifications: {
        Row: {
          created_at: string
          delivered_at: string | null
          diaspora_booking_id: string | null
          family_contact_id: string | null
          id: string
          language: string | null
          message_content: string
          notification_type: string
          sent_at: string | null
          status: string | null
        }
        Insert: {
          created_at?: string
          delivered_at?: string | null
          diaspora_booking_id?: string | null
          family_contact_id?: string | null
          id?: string
          language?: string | null
          message_content: string
          notification_type: string
          sent_at?: string | null
          status?: string | null
        }
        Update: {
          created_at?: string
          delivered_at?: string | null
          diaspora_booking_id?: string | null
          family_contact_id?: string | null
          id?: string
          language?: string | null
          message_content?: string
          notification_type?: string
          sent_at?: string | null
          status?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "diaspora_notifications_diaspora_booking_id_fkey"
            columns: ["diaspora_booking_id"]
            isOneToOne: false
            referencedRelation: "diaspora_bookings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "diaspora_notifications_family_contact_id_fkey"
            columns: ["family_contact_id"]
            isOneToOne: false
            referencedRelation: "family_contacts"
            referencedColumns: ["id"]
          },
        ]
      }
      diaspora_referrals: {
        Row: {
          beneficiary_name: string | null
          beneficiary_phone: string | null
          created_at: string
          expires_at: string
          first_shared_at: string | null
          gift_claim_id: string | null
          id: string
          invite_sent_at: string | null
          referrer_user_id: string
          share_token: string
          shares_count: number
          signups_attributed: number
        }
        Insert: {
          beneficiary_name?: string | null
          beneficiary_phone?: string | null
          created_at?: string
          expires_at?: string
          first_shared_at?: string | null
          gift_claim_id?: string | null
          id?: string
          invite_sent_at?: string | null
          referrer_user_id: string
          share_token: string
          shares_count?: number
          signups_attributed?: number
        }
        Update: {
          beneficiary_name?: string | null
          beneficiary_phone?: string | null
          created_at?: string
          expires_at?: string
          first_shared_at?: string | null
          gift_claim_id?: string | null
          id?: string
          invite_sent_at?: string | null
          referrer_user_id?: string
          share_token?: string
          shares_count?: number
          signups_attributed?: number
        }
        Relationships: []
      }
      diaspora_subscription_plans: {
        Row: {
          code: string
          created_at: string
          description: string | null
          features: Json
          id: string
          inspections_per_year: number
          is_active: boolean
          name: string
          price_eur: number
          price_xof: number
        }
        Insert: {
          code: string
          created_at?: string
          description?: string | null
          features?: Json
          id?: string
          inspections_per_year?: number
          is_active?: boolean
          name: string
          price_eur?: number
          price_xof?: number
        }
        Update: {
          code?: string
          created_at?: string
          description?: string | null
          features?: Json
          id?: string
          inspections_per_year?: number
          is_active?: boolean
          name?: string
          price_eur?: number
          price_xof?: number
        }
        Relationships: []
      }
      diaspora_subscriptions: {
        Row: {
          cancel_at_period_end: boolean
          created_at: string
          current_period_end: string | null
          current_period_start: string
          id: string
          inspections_used_this_year: number
          inspections_year: number
          plan_code: string
          status: string
          stripe_customer_id: string | null
          stripe_subscription_id: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          cancel_at_period_end?: boolean
          created_at?: string
          current_period_end?: string | null
          current_period_start?: string
          id?: string
          inspections_used_this_year?: number
          inspections_year?: number
          plan_code: string
          status?: string
          stripe_customer_id?: string | null
          stripe_subscription_id?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          cancel_at_period_end?: boolean
          created_at?: string
          current_period_end?: string | null
          current_period_start?: string
          id?: string
          inspections_used_this_year?: number
          inspections_year?: number
          plan_code?: string
          status?: string
          stripe_customer_id?: string | null
          stripe_subscription_id?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "diaspora_subscriptions_plan_code_fkey"
            columns: ["plan_code"]
            isOneToOne: false
            referencedRelation: "diaspora_subscription_plans"
            referencedColumns: ["code"]
          },
        ]
      }
      diaspora_thank_you_messages: {
        Row: {
          created_at: string
          id: string
          media_type: string
          media_url: string | null
          message_text: string | null
          referral_id: string
          sender_name: string | null
        }
        Insert: {
          created_at?: string
          id?: string
          media_type: string
          media_url?: string | null
          message_text?: string | null
          referral_id: string
          sender_name?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          media_type?: string
          media_url?: string | null
          message_text?: string | null
          referral_id?: string
          sender_name?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "diaspora_thank_you_messages_referral_id_fkey"
            columns: ["referral_id"]
            isOneToOne: false
            referencedRelation: "diaspora_referrals"
            referencedColumns: ["id"]
          },
        ]
      }
      donation_campaigns: {
        Row: {
          beneficiary_location: string | null
          beneficiary_name: string | null
          beneficiary_phone: string | null
          category: string
          cover_image: string | null
          created_at: string
          creator_id: string
          currency: string
          current_amount: number
          description: string | null
          donor_count: number
          end_date: string | null
          id: string
          is_active: boolean
          is_verified: boolean
          start_date: string
          target_amount: number
          title: string
          updated_at: string
        }
        Insert: {
          beneficiary_location?: string | null
          beneficiary_name?: string | null
          beneficiary_phone?: string | null
          category?: string
          cover_image?: string | null
          created_at?: string
          creator_id: string
          currency?: string
          current_amount?: number
          description?: string | null
          donor_count?: number
          end_date?: string | null
          id?: string
          is_active?: boolean
          is_verified?: boolean
          start_date?: string
          target_amount?: number
          title: string
          updated_at?: string
        }
        Update: {
          beneficiary_location?: string | null
          beneficiary_name?: string | null
          beneficiary_phone?: string | null
          category?: string
          cover_image?: string | null
          created_at?: string
          creator_id?: string
          currency?: string
          current_amount?: number
          description?: string | null
          donor_count?: number
          end_date?: string | null
          id?: string
          is_active?: boolean
          is_verified?: boolean
          start_date?: string
          target_amount?: number
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      donations: {
        Row: {
          amount: number
          campaign_id: string
          created_at: string
          currency: string
          donor_email: string | null
          donor_id: string | null
          donor_name: string | null
          donor_phone: string | null
          id: string
          is_anonymous: boolean
          is_recurring: boolean
          message: string | null
          payment_method: string
          payment_status: string
          recurring_frequency: string | null
          transaction_id: string | null
          updated_at: string
        }
        Insert: {
          amount: number
          campaign_id: string
          created_at?: string
          currency?: string
          donor_email?: string | null
          donor_id?: string | null
          donor_name?: string | null
          donor_phone?: string | null
          id?: string
          is_anonymous?: boolean
          is_recurring?: boolean
          message?: string | null
          payment_method: string
          payment_status?: string
          recurring_frequency?: string | null
          transaction_id?: string | null
          updated_at?: string
        }
        Update: {
          amount?: number
          campaign_id?: string
          created_at?: string
          currency?: string
          donor_email?: string | null
          donor_id?: string | null
          donor_name?: string | null
          donor_phone?: string | null
          id?: string
          is_anonymous?: boolean
          is_recurring?: boolean
          message?: string | null
          payment_method?: string
          payment_status?: string
          recurring_frequency?: string | null
          transaction_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "donations_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "donation_campaigns"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "donations_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "public_donation_campaigns"
            referencedColumns: ["id"]
          },
        ]
      }
      driver_profiles: {
        Row: {
          accepts_women_only: boolean | null
          created_at: string
          declared_gender: string | null
          id: string
          is_verified: boolean | null
          languages: string[] | null
          rating: number | null
          total_rides: number | null
          updated_at: string
          user_id: string
          vehicle_info: Json | null
        }
        Insert: {
          accepts_women_only?: boolean | null
          created_at?: string
          declared_gender?: string | null
          id?: string
          is_verified?: boolean | null
          languages?: string[] | null
          rating?: number | null
          total_rides?: number | null
          updated_at?: string
          user_id: string
          vehicle_info?: Json | null
        }
        Update: {
          accepts_women_only?: boolean | null
          created_at?: string
          declared_gender?: string | null
          id?: string
          is_verified?: boolean | null
          languages?: string[] | null
          rating?: number | null
          total_rides?: number | null
          updated_at?: string
          user_id?: string
          vehicle_info?: Json | null
        }
        Relationships: []
      }
      embassy_directory: {
        Row: {
          address: string | null
          city: string
          created_at: string
          email: string | null
          embassy_name: string
          emergency_phone: string | null
          host_country: string
          hours: string | null
          id: string
          latitude: number | null
          longitude: number | null
          phone_number: string
          source_country: string
          website: string | null
        }
        Insert: {
          address?: string | null
          city: string
          created_at?: string
          email?: string | null
          embassy_name: string
          emergency_phone?: string | null
          host_country: string
          hours?: string | null
          id?: string
          latitude?: number | null
          longitude?: number | null
          phone_number: string
          source_country: string
          website?: string | null
        }
        Update: {
          address?: string | null
          city?: string
          created_at?: string
          email?: string | null
          embassy_name?: string
          emergency_phone?: string | null
          host_country?: string
          hours?: string | null
          id?: string
          latitude?: number | null
          longitude?: number | null
          phone_number?: string
          source_country?: string
          website?: string | null
        }
        Relationships: []
      }
      emergency_alerts: {
        Row: {
          alert_type: string
          booking_id: string | null
          created_at: string
          id: string
          location_data: Json | null
          resolved_at: string | null
          status: string
          updated_at: string
          user_id: string
        }
        Insert: {
          alert_type: string
          booking_id?: string | null
          created_at?: string
          id?: string
          location_data?: Json | null
          resolved_at?: string | null
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          alert_type?: string
          booking_id?: string | null
          created_at?: string
          id?: string
          location_data?: Json | null
          resolved_at?: string | null
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "emergency_alerts_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
        ]
      }
      emergency_contact_access_logs: {
        Row: {
          access_reason: string | null
          access_type: string
          accessed_by: string | null
          created_at: string
          emergency_contact_id: string
          id: string
          ip_address: string | null
        }
        Insert: {
          access_reason?: string | null
          access_type: string
          accessed_by?: string | null
          created_at?: string
          emergency_contact_id: string
          id?: string
          ip_address?: string | null
        }
        Update: {
          access_reason?: string | null
          access_type?: string
          accessed_by?: string | null
          created_at?: string
          emergency_contact_id?: string
          id?: string
          ip_address?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "emergency_contact_access_logs_emergency_contact_id_fkey"
            columns: ["emergency_contact_id"]
            isOneToOne: false
            referencedRelation: "emergency_contacts"
            referencedColumns: ["id"]
          },
        ]
      }
      emergency_contacts: {
        Row: {
          access_count: number | null
          created_at: string
          encryption_key_id: string | null
          id: string
          is_primary: boolean | null
          last_accessed_at: string | null
          name: string
          phone_number: string
          phone_number_encrypted: string | null
          relationship: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          access_count?: number | null
          created_at?: string
          encryption_key_id?: string | null
          id?: string
          is_primary?: boolean | null
          last_accessed_at?: string | null
          name: string
          phone_number: string
          phone_number_encrypted?: string | null
          relationship?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          access_count?: number | null
          created_at?: string
          encryption_key_id?: string | null
          id?: string
          is_primary?: boolean | null
          last_accessed_at?: string | null
          name?: string
          phone_number?: string
          phone_number_encrypted?: string | null
          relationship?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      failed_login_attempts: {
        Row: {
          attempt_count: number | null
          created_at: string
          email: string
          id: string
          ip_address: string | null
          last_attempt_at: string
          locked_until: string | null
          user_agent: string | null
        }
        Insert: {
          attempt_count?: number | null
          created_at?: string
          email: string
          id?: string
          ip_address?: string | null
          last_attempt_at?: string
          locked_until?: string | null
          user_agent?: string | null
        }
        Update: {
          attempt_count?: number | null
          created_at?: string
          email?: string
          id?: string
          ip_address?: string | null
          last_attempt_at?: string
          locked_until?: string | null
          user_agent?: string | null
        }
        Relationships: []
      }
      family_contacts: {
        Row: {
          can_receive_sms: boolean | null
          country: string | null
          created_at: string
          id: string
          is_primary: boolean | null
          name: string
          phone_number: string
          preferred_language: string | null
          relationship: string
          user_id: string
        }
        Insert: {
          can_receive_sms?: boolean | null
          country?: string | null
          created_at?: string
          id?: string
          is_primary?: boolean | null
          name: string
          phone_number: string
          preferred_language?: string | null
          relationship: string
          user_id: string
        }
        Update: {
          can_receive_sms?: boolean | null
          country?: string | null
          created_at?: string
          id?: string
          is_primary?: boolean | null
          name?: string
          phone_number?: string
          preferred_language?: string | null
          relationship?: string
          user_id?: string
        }
        Relationships: []
      }
      food_influencers: {
        Row: {
          affiliate_code: string | null
          affiliate_rate: number | null
          created_at: string
          display_name: string
          follower_count: number | null
          handle: string | null
          id: string
          is_verified: boolean | null
          platforms: Json
          user_id: string
        }
        Insert: {
          affiliate_code?: string | null
          affiliate_rate?: number | null
          created_at?: string
          display_name: string
          follower_count?: number | null
          handle?: string | null
          id?: string
          is_verified?: boolean | null
          platforms?: Json
          user_id: string
        }
        Update: {
          affiliate_code?: string | null
          affiliate_rate?: number | null
          created_at?: string
          display_name?: string
          follower_count?: number | null
          handle?: string | null
          id?: string
          is_verified?: boolean | null
          platforms?: Json
          user_id?: string
        }
        Relationships: []
      }
      food_recommendations_log: {
        Row: {
          context: Json | null
          created_at: string
          id: string
          query: string | null
          recommendations: Json | null
          user_id: string | null
        }
        Insert: {
          context?: Json | null
          created_at?: string
          id?: string
          query?: string | null
          recommendations?: Json | null
          user_id?: string | null
        }
        Update: {
          context?: Json | null
          created_at?: string
          id?: string
          query?: string | null
          recommendations?: Json | null
          user_id?: string | null
        }
        Relationships: []
      }
      fraud_rules: {
        Row: {
          action: string
          category: string
          created_at: string
          description: string | null
          id: string
          is_active: boolean
          name: string
          threshold: number
          updated_at: string
        }
        Insert: {
          action?: string
          category: string
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          name: string
          threshold?: number
          updated_at?: string
        }
        Update: {
          action?: string
          category?: string
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          name?: string
          threshold?: number
          updated_at?: string
        }
        Relationships: []
      }
      guest_activity_map: {
        Row: {
          booking_intent: string | null
          created_at: string
          guest_city: string | null
          guest_country: string | null
          guest_id: string | null
          guest_latitude: number | null
          guest_longitude: number | null
          id: string
          service_type: string
          session_id: string | null
          target_city: string
          target_country: string
          target_latitude: number | null
          target_longitude: number | null
        }
        Insert: {
          booking_intent?: string | null
          created_at?: string
          guest_city?: string | null
          guest_country?: string | null
          guest_id?: string | null
          guest_latitude?: number | null
          guest_longitude?: number | null
          id?: string
          service_type?: string
          session_id?: string | null
          target_city: string
          target_country: string
          target_latitude?: number | null
          target_longitude?: number | null
        }
        Update: {
          booking_intent?: string | null
          created_at?: string
          guest_city?: string | null
          guest_country?: string | null
          guest_id?: string | null
          guest_latitude?: number | null
          guest_longitude?: number | null
          id?: string
          service_type?: string
          session_id?: string | null
          target_city?: string
          target_country?: string
          target_latitude?: number | null
          target_longitude?: number | null
        }
        Relationships: []
      }
      id_verifications: {
        Row: {
          auto_decision: string | null
          created_at: string
          document_back_path: string | null
          document_path: string | null
          document_type: string
          document_url: string
          extracted_data: Json | null
          face_match_score: number | null
          id: string
          liveness_score: number | null
          mrz_data: Json | null
          ocr_confidence: number | null
          selfie_path: string | null
          updated_at: string
          url_expires_at: string | null
          user_id: string
          verification_status: string
          verified_at: string | null
        }
        Insert: {
          auto_decision?: string | null
          created_at?: string
          document_back_path?: string | null
          document_path?: string | null
          document_type: string
          document_url: string
          extracted_data?: Json | null
          face_match_score?: number | null
          id?: string
          liveness_score?: number | null
          mrz_data?: Json | null
          ocr_confidence?: number | null
          selfie_path?: string | null
          updated_at?: string
          url_expires_at?: string | null
          user_id: string
          verification_status?: string
          verified_at?: string | null
        }
        Update: {
          auto_decision?: string | null
          created_at?: string
          document_back_path?: string | null
          document_path?: string | null
          document_type?: string
          document_url?: string
          extracted_data?: Json | null
          face_match_score?: number | null
          id?: string
          liveness_score?: number | null
          mrz_data?: Json | null
          ocr_confidence?: number | null
          selfie_path?: string | null
          updated_at?: string
          url_expires_at?: string | null
          user_id?: string
          verification_status?: string
          verified_at?: string | null
        }
        Relationships: []
      }
      image_hashes: {
        Row: {
          bytes: number | null
          created_at: string
          height: number | null
          id: string
          image_url: string
          phash: string
          property_id: string | null
          uploader_id: string | null
          width: number | null
        }
        Insert: {
          bytes?: number | null
          created_at?: string
          height?: number | null
          id?: string
          image_url: string
          phash: string
          property_id?: string | null
          uploader_id?: string | null
          width?: number | null
        }
        Update: {
          bytes?: number | null
          created_at?: string
          height?: number | null
          id?: string
          image_url?: string
          phash?: string
          property_id?: string | null
          uploader_id?: string | null
          width?: number | null
        }
        Relationships: []
      }
      known_devices: {
        Row: {
          asn: string | null
          audio_hash: string | null
          browser: string | null
          canvas_hash: string | null
          country: string | null
          created_at: string
          device_fingerprint: string
          device_name: string | null
          entropy_score: number | null
          first_seen_at: string
          id: string
          ip_address: string | null
          is_trusted: boolean | null
          last_seen_at: string
          login_count: number | null
          os: string | null
          suspected_emulator: boolean | null
          suspected_vpn: boolean | null
          user_id: string
          webgl_vendor: string | null
        }
        Insert: {
          asn?: string | null
          audio_hash?: string | null
          browser?: string | null
          canvas_hash?: string | null
          country?: string | null
          created_at?: string
          device_fingerprint: string
          device_name?: string | null
          entropy_score?: number | null
          first_seen_at?: string
          id?: string
          ip_address?: string | null
          is_trusted?: boolean | null
          last_seen_at?: string
          login_count?: number | null
          os?: string | null
          suspected_emulator?: boolean | null
          suspected_vpn?: boolean | null
          user_id: string
          webgl_vendor?: string | null
        }
        Update: {
          asn?: string | null
          audio_hash?: string | null
          browser?: string | null
          canvas_hash?: string | null
          country?: string | null
          created_at?: string
          device_fingerprint?: string
          device_name?: string | null
          entropy_score?: number | null
          first_seen_at?: string
          id?: string
          ip_address?: string | null
          is_trusted?: boolean | null
          last_seen_at?: string
          login_count?: number | null
          os?: string | null
          suspected_emulator?: boolean | null
          suspected_vpn?: boolean | null
          user_id?: string
          webgl_vendor?: string | null
        }
        Relationships: []
      }
      kyc_review_queue: {
        Row: {
          created_at: string
          decided_at: string | null
          id: string
          priority: number
          reason: string
          reviewer_id: string | null
          reviewer_notes: string | null
          status: string
          user_id: string
          verification_id: string
        }
        Insert: {
          created_at?: string
          decided_at?: string | null
          id?: string
          priority?: number
          reason: string
          reviewer_id?: string | null
          reviewer_notes?: string | null
          status?: string
          user_id: string
          verification_id: string
        }
        Update: {
          created_at?: string
          decided_at?: string | null
          id?: string
          priority?: number
          reason?: string
          reviewer_id?: string | null
          reviewer_notes?: string | null
          status?: string
          user_id?: string
          verification_id?: string
        }
        Relationships: []
      }
      local_dishes: {
        Row: {
          country: string
          created_at: string
          description: string | null
          id: string
          image_url: string | null
          ingredients: string[] | null
          is_spicy: boolean | null
          is_vegetarian: boolean | null
          name: string
          popularity_score: number | null
          region: string
        }
        Insert: {
          country: string
          created_at?: string
          description?: string | null
          id?: string
          image_url?: string | null
          ingredients?: string[] | null
          is_spicy?: boolean | null
          is_vegetarian?: boolean | null
          name: string
          popularity_score?: number | null
          region: string
        }
        Update: {
          country?: string
          created_at?: string
          description?: string | null
          id?: string
          image_url?: string | null
          ingredients?: string[] | null
          is_spicy?: boolean | null
          is_vegetarian?: boolean | null
          name?: string
          popularity_score?: number | null
          region?: string
        }
        Relationships: []
      }
      local_events: {
        Row: {
          created_at: string
          created_by: string | null
          description: string | null
          end_date: string
          event_type: string
          id: string
          impact_radius_km: number | null
          is_verified: boolean | null
          location: string
          name: string
          price_multiplier: number
          start_date: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          description?: string | null
          end_date: string
          event_type: string
          id?: string
          impact_radius_km?: number | null
          is_verified?: boolean | null
          location: string
          name: string
          price_multiplier?: number
          start_date: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          description?: string | null
          end_date?: string
          event_type?: string
          id?: string
          impact_radius_km?: number | null
          is_verified?: boolean | null
          location?: string
          name?: string
          price_multiplier?: number
          start_date?: string
          updated_at?: string
        }
        Relationships: []
      }
      messages: {
        Row: {
          content: string
          conversation_id: string
          created_at: string
          id: string
          is_read: boolean | null
          sender_id: string
        }
        Insert: {
          content: string
          conversation_id: string
          created_at?: string
          id?: string
          is_read?: boolean | null
          sender_id: string
        }
        Update: {
          content?: string
          conversation_id?: string
          created_at?: string
          id?: string
          is_read?: boolean | null
          sender_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "messages_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
        ]
      }
      mfa_tokens: {
        Row: {
          created_at: string
          expires_at: string
          id: string
          is_used: boolean | null
          phone_number: string | null
          token_hash: string
          token_type: string
          user_id: string
        }
        Insert: {
          created_at?: string
          expires_at: string
          id?: string
          is_used?: boolean | null
          phone_number?: string | null
          token_hash: string
          token_type?: string
          user_id: string
        }
        Update: {
          created_at?: string
          expires_at?: string
          id?: string
          is_used?: boolean | null
          phone_number?: string | null
          token_hash?: string
          token_type?: string
          user_id?: string
        }
        Relationships: []
      }
      notifications: {
        Row: {
          action_url: string | null
          created_at: string
          id: string
          is_read: boolean | null
          message: string
          title: string
          type: string
          user_id: string
        }
        Insert: {
          action_url?: string | null
          created_at?: string
          id?: string
          is_read?: boolean | null
          message: string
          title: string
          type: string
          user_id: string
        }
        Update: {
          action_url?: string | null
          created_at?: string
          id?: string
          is_read?: boolean | null
          message?: string
          title?: string
          type?: string
          user_id?: string
        }
        Relationships: []
      }
      payment_transactions: {
        Row: {
          amount: number
          booking_id: string | null
          created_at: string
          currency: string
          id: string
          metadata: Json | null
          payment_method: string
          payment_provider: string | null
          payment_status: string
          transaction_id: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          amount: number
          booking_id?: string | null
          created_at?: string
          currency?: string
          id?: string
          metadata?: Json | null
          payment_method: string
          payment_provider?: string | null
          payment_status?: string
          transaction_id?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          amount?: number
          booking_id?: string | null
          created_at?: string
          currency?: string
          id?: string
          metadata?: Json | null
          payment_method?: string
          payment_provider?: string | null
          payment_status?: string
          transaction_id?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "payment_transactions_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
        ]
      }
      payout_reviews: {
        Row: {
          amount: number
          created_at: string
          currency: string
          decided_at: string | null
          host_id: string
          id: string
          reasons: Json
          reviewer_id: string | null
          reviewer_notes: string | null
          risk_score: number
          status: string
        }
        Insert: {
          amount: number
          created_at?: string
          currency?: string
          decided_at?: string | null
          host_id: string
          id?: string
          reasons?: Json
          reviewer_id?: string | null
          reviewer_notes?: string | null
          risk_score: number
          status?: string
        }
        Update: {
          amount?: number
          created_at?: string
          currency?: string
          decided_at?: string | null
          host_id?: string
          id?: string
          reasons?: Json
          reviewer_id?: string | null
          reviewer_notes?: string | null
          risk_score?: number
          status?: string
        }
        Relationships: []
      }
      price_history: {
        Row: {
          base_price: number
          calculated_price: number
          created_at: string
          date: string
          demand_score: number | null
          factors_applied: Json | null
          id: string
          property_id: string
        }
        Insert: {
          base_price: number
          calculated_price: number
          created_at?: string
          date: string
          demand_score?: number | null
          factors_applied?: Json | null
          id?: string
          property_id: string
        }
        Update: {
          base_price?: number
          calculated_price?: number
          created_at?: string
          date?: string
          demand_score?: number | null
          factors_applied?: Json | null
          id?: string
          property_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "price_history_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "host_property_analytics"
            referencedColumns: ["property_id"]
          },
          {
            foreignKeyName: "price_history_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
        ]
      }
      pricing_alerts: {
        Row: {
          baseline_mean: number
          baseline_stddev: number
          city: string | null
          created_at: string
          current_price: number
          host_id: string | null
          id: string
          property_id: string
          property_type: string | null
          resolved_at: string | null
          reviewer_id: string | null
          reviewer_notes: string | null
          severity: string
          status: string
          updated_at: string
          z_score: number
        }
        Insert: {
          baseline_mean: number
          baseline_stddev: number
          city?: string | null
          created_at?: string
          current_price: number
          host_id?: string | null
          id?: string
          property_id: string
          property_type?: string | null
          resolved_at?: string | null
          reviewer_id?: string | null
          reviewer_notes?: string | null
          severity: string
          status?: string
          updated_at?: string
          z_score: number
        }
        Update: {
          baseline_mean?: number
          baseline_stddev?: number
          city?: string | null
          created_at?: string
          current_price?: number
          host_id?: string | null
          id?: string
          property_id?: string
          property_type?: string | null
          resolved_at?: string | null
          reviewer_id?: string | null
          reviewer_notes?: string | null
          severity?: string
          status?: string
          updated_at?: string
          z_score?: number
        }
        Relationships: []
      }
      pricing_baselines: {
        Row: {
          city: string
          computed_at: string
          id: string
          median_price: number
          property_type: string
          sample_size: number
          std_dev: number
        }
        Insert: {
          city: string
          computed_at?: string
          id?: string
          median_price: number
          property_type: string
          sample_size?: number
          std_dev?: number
        }
        Update: {
          city?: string
          computed_at?: string
          id?: string
          median_price?: number
          property_type?: string
          sample_size?: number
          std_dev?: number
        }
        Relationships: []
      }
      pricing_rules: {
        Row: {
          advance_booking_discount: number | null
          base_price: number
          created_at: string
          id: string
          is_active: boolean | null
          last_minute_discount: number | null
          max_price: number
          min_price: number
          occupancy_boost_multiplier: number | null
          occupancy_boost_threshold: number | null
          property_id: string
          updated_at: string
          weekend_multiplier: number | null
        }
        Insert: {
          advance_booking_discount?: number | null
          base_price: number
          created_at?: string
          id?: string
          is_active?: boolean | null
          last_minute_discount?: number | null
          max_price: number
          min_price: number
          occupancy_boost_multiplier?: number | null
          occupancy_boost_threshold?: number | null
          property_id: string
          updated_at?: string
          weekend_multiplier?: number | null
        }
        Update: {
          advance_booking_discount?: number | null
          base_price?: number
          created_at?: string
          id?: string
          is_active?: boolean | null
          last_minute_discount?: number | null
          max_price?: number
          min_price?: number
          occupancy_boost_multiplier?: number | null
          occupancy_boost_threshold?: number | null
          property_id?: string
          updated_at?: string
          weekend_multiplier?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "pricing_rules_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: true
            referencedRelation: "host_property_analytics"
            referencedColumns: ["property_id"]
          },
          {
            foreignKeyName: "pricing_rules_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: true
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
        ]
      }
      pricing_suggestions: {
        Row: {
          acted_at: string | null
          created_at: string
          current_price: number
          host_id: string
          id: string
          occupancy_pct: number | null
          property_id: string
          reason: string
          status: string
          suggested_price: number
          suggestion_type: string
        }
        Insert: {
          acted_at?: string | null
          created_at?: string
          current_price: number
          host_id: string
          id?: string
          occupancy_pct?: number | null
          property_id: string
          reason: string
          status?: string
          suggested_price: number
          suggestion_type: string
        }
        Update: {
          acted_at?: string | null
          created_at?: string
          current_price?: number
          host_id?: string
          id?: string
          occupancy_pct?: number | null
          property_id?: string
          reason?: string
          status?: string
          suggested_price?: number
          suggestion_type?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string | null
          full_name: string | null
          id: string
          id_verified: boolean | null
          phone_number: string | null
          updated_at: string | null
          verification_level: string | null
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string | null
          full_name?: string | null
          id: string
          id_verified?: boolean | null
          phone_number?: string | null
          updated_at?: string | null
          verification_level?: string | null
        }
        Update: {
          avatar_url?: string | null
          created_at?: string | null
          full_name?: string | null
          id?: string
          id_verified?: boolean | null
          phone_number?: string | null
          updated_at?: string | null
          verification_level?: string | null
        }
        Relationships: []
      }
      proof_of_presence: {
        Row: {
          agent_id: string
          bundle_hash: string
          captured_at: string
          created_at: string
          device_metadata: Json | null
          id: string
          latitude: number
          longitude: number
          photo_hash: string
          photo_url: string
          property_id: string
          verification_id: string | null
        }
        Insert: {
          agent_id: string
          bundle_hash: string
          captured_at: string
          created_at?: string
          device_metadata?: Json | null
          id?: string
          latitude: number
          longitude: number
          photo_hash: string
          photo_url: string
          property_id: string
          verification_id?: string | null
        }
        Update: {
          agent_id?: string
          bundle_hash?: string
          captured_at?: string
          created_at?: string
          device_metadata?: Json | null
          id?: string
          latitude?: number
          longitude?: number
          photo_hash?: string
          photo_url?: string
          property_id?: string
          verification_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "proof_of_presence_verification_id_fkey"
            columns: ["verification_id"]
            isOneToOne: false
            referencedRelation: "property_verifications"
            referencedColumns: ["id"]
          },
        ]
      }
      properties: {
        Row: {
          amenities: string[] | null
          bathrooms: number | null
          bedrooms: number | null
          created_at: string | null
          description: string | null
          host_id: string
          id: string
          images: string[] | null
          is_active: boolean | null
          latitude: number | null
          location: string
          longitude: number | null
          max_guests: number | null
          price_per_night: number
          property_type: Database["public"]["Enums"]["property_type"]
          title: string
          updated_at: string | null
        }
        Insert: {
          amenities?: string[] | null
          bathrooms?: number | null
          bedrooms?: number | null
          created_at?: string | null
          description?: string | null
          host_id: string
          id?: string
          images?: string[] | null
          is_active?: boolean | null
          latitude?: number | null
          location: string
          longitude?: number | null
          max_guests?: number | null
          price_per_night: number
          property_type: Database["public"]["Enums"]["property_type"]
          title: string
          updated_at?: string | null
        }
        Update: {
          amenities?: string[] | null
          bathrooms?: number | null
          bedrooms?: number | null
          created_at?: string | null
          description?: string | null
          host_id?: string
          id?: string
          images?: string[] | null
          is_active?: boolean | null
          latitude?: number | null
          location?: string
          longitude?: number | null
          max_guests?: number | null
          price_per_night?: number
          property_type?: Database["public"]["Enums"]["property_type"]
          title?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      property_inventory: {
        Row: {
          host_id: string
          id: string
          item_name: string
          last_restocked_at: string | null
          property_id: string
          quantity: number
          threshold: number
          unit: string | null
          updated_at: string
        }
        Insert: {
          host_id: string
          id?: string
          item_name: string
          last_restocked_at?: string | null
          property_id: string
          quantity?: number
          threshold?: number
          unit?: string | null
          updated_at?: string
        }
        Update: {
          host_id?: string
          id?: string
          item_name?: string
          last_restocked_at?: string | null
          property_id?: string
          quantity?: number
          threshold?: number
          unit?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      property_verifications: {
        Row: {
          agent_id: string
          agent_location_id: string | null
          checklist: Json | null
          created_at: string
          id: string
          notes: string | null
          photos: Json | null
          property_id: string
          rejection_reason: string | null
          scheduled_date: string | null
          status: string
          updated_at: string
          verification_type: string
          verified_at: string | null
        }
        Insert: {
          agent_id: string
          agent_location_id?: string | null
          checklist?: Json | null
          created_at?: string
          id?: string
          notes?: string | null
          photos?: Json | null
          property_id: string
          rejection_reason?: string | null
          scheduled_date?: string | null
          status?: string
          updated_at?: string
          verification_type?: string
          verified_at?: string | null
        }
        Update: {
          agent_id?: string
          agent_location_id?: string | null
          checklist?: Json | null
          created_at?: string
          id?: string
          notes?: string | null
          photos?: Json | null
          property_id?: string
          rejection_reason?: string | null
          scheduled_date?: string | null
          status?: string
          updated_at?: string
          verification_type?: string
          verified_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "property_verifications_agent_location_id_fkey"
            columns: ["agent_location_id"]
            isOneToOne: false
            referencedRelation: "agent_locations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "property_verifications_agent_location_id_fkey"
            columns: ["agent_location_id"]
            isOneToOne: false
            referencedRelation: "public_agent_locations"
            referencedColumns: ["id"]
          },
        ]
      }
      rate_limits: {
        Row: {
          created_at: string
          endpoint: string
          id: string
          identifier: string
          request_count: number
          window_start: string
        }
        Insert: {
          created_at?: string
          endpoint: string
          id?: string
          identifier: string
          request_count?: number
          window_start?: string
        }
        Update: {
          created_at?: string
          endpoint?: string
          id?: string
          identifier?: string
          request_count?: number
          window_start?: string
        }
        Relationships: []
      }
      restaurant_bookings: {
        Row: {
          booking_date: string
          booking_time: string
          created_at: string
          id: string
          number_of_guests: number
          restaurant_id: string
          special_requests: string | null
          status: string
          updated_at: string
          user_id: string
        }
        Insert: {
          booking_date: string
          booking_time: string
          created_at?: string
          id?: string
          number_of_guests: number
          restaurant_id: string
          special_requests?: string | null
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          booking_date?: string
          booking_time?: string
          created_at?: string
          id?: string
          number_of_guests?: number
          restaurant_id?: string
          special_requests?: string | null
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      ride_preferences: {
        Row: {
          accessibility_needs: Json | null
          created_at: string
          diaspora_mode: boolean | null
          id: string
          preferred_languages: string[] | null
          updated_at: string
          user_id: string
          women_only_driver: boolean | null
        }
        Insert: {
          accessibility_needs?: Json | null
          created_at?: string
          diaspora_mode?: boolean | null
          id?: string
          preferred_languages?: string[] | null
          updated_at?: string
          user_id: string
          women_only_driver?: boolean | null
        }
        Update: {
          accessibility_needs?: Json | null
          created_at?: string
          diaspora_mode?: boolean | null
          id?: string
          preferred_languages?: string[] | null
          updated_at?: string
          user_id?: string
          women_only_driver?: boolean | null
        }
        Relationships: []
      }
      risk_signals: {
        Row: {
          created_at: string
          decision: string
          device_fingerprint: string | null
          event_category: string
          event_type: string
          features: Json
          id: string
          ip_address: string | null
          resource_id: string | null
          resource_type: string | null
          risk_score: number
          user_id: string | null
        }
        Insert: {
          created_at?: string
          decision?: string
          device_fingerprint?: string | null
          event_category: string
          event_type: string
          features?: Json
          id?: string
          ip_address?: string | null
          resource_id?: string | null
          resource_type?: string | null
          risk_score: number
          user_id?: string | null
        }
        Update: {
          created_at?: string
          decision?: string
          device_fingerprint?: string | null
          event_category?: string
          event_type?: string
          features?: Json
          id?: string
          ip_address?: string | null
          resource_id?: string | null
          resource_type?: string | null
          risk_score?: number
          user_id?: string | null
        }
        Relationships: []
      }
      safe_zones: {
        Row: {
          city: string
          country: string
          created_at: string
          id: string
          latitude: number
          longitude: number
          name: string
          open_24_7: boolean | null
          phone_number: string | null
          trust_score: number | null
          zone_type: string
        }
        Insert: {
          city: string
          country: string
          created_at?: string
          id?: string
          latitude: number
          longitude: number
          name: string
          open_24_7?: boolean | null
          phone_number?: string | null
          trust_score?: number | null
          zone_type: string
        }
        Update: {
          city?: string
          country?: string
          created_at?: string
          id?: string
          latitude?: number
          longitude?: number
          name?: string
          open_24_7?: boolean | null
          phone_number?: string | null
          trust_score?: number | null
          zone_type?: string
        }
        Relationships: []
      }
      search_outbox: {
        Row: {
          created_at: string
          entity_id: string
          entity_type: string
          id: string
          operation: string
          payload: Json | null
          processed: boolean
        }
        Insert: {
          created_at?: string
          entity_id: string
          entity_type: string
          id?: string
          operation: string
          payload?: Json | null
          processed?: boolean
        }
        Update: {
          created_at?: string
          entity_id?: string
          entity_type?: string
          id?: string
          operation?: string
          payload?: Json | null
          processed?: boolean
        }
        Relationships: []
      }
      seasonal_adjustments: {
        Row: {
          created_at: string
          end_date: string
          id: string
          is_recurring: boolean | null
          name: string
          price_multiplier: number
          property_id: string
          start_date: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          end_date: string
          id?: string
          is_recurring?: boolean | null
          name: string
          price_multiplier?: number
          property_id: string
          start_date: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          end_date?: string
          id?: string
          is_recurring?: boolean | null
          name?: string
          price_multiplier?: number
          property_id?: string
          start_date?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "seasonal_adjustments_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "host_property_analytics"
            referencedColumns: ["property_id"]
          },
          {
            foreignKeyName: "seasonal_adjustments_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
        ]
      }
      security_audit_logs: {
        Row: {
          action: string
          created_at: string
          details: Json | null
          event_category: string
          event_type: string
          id: string
          ip_address: string | null
          metadata: Json | null
          resource_id: string | null
          resource_type: string | null
          risk_level: string | null
          status: string
          user_agent: string | null
          user_id: string | null
        }
        Insert: {
          action: string
          created_at?: string
          details?: Json | null
          event_category: string
          event_type: string
          id?: string
          ip_address?: string | null
          metadata?: Json | null
          resource_id?: string | null
          resource_type?: string | null
          risk_level?: string | null
          status?: string
          user_agent?: string | null
          user_id?: string | null
        }
        Update: {
          action?: string
          created_at?: string
          details?: Json | null
          event_category?: string
          event_type?: string
          id?: string
          ip_address?: string | null
          metadata?: Json | null
          resource_id?: string | null
          resource_type?: string | null
          risk_level?: string | null
          status?: string
          user_agent?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      sms_notifications: {
        Row: {
          created_at: string
          delivered_at: string | null
          error_message: string | null
          external_id: string | null
          id: string
          message_content: string
          message_type: string
          phone_number: string
          provider: string | null
          sent_at: string | null
          status: string
          user_id: string | null
        }
        Insert: {
          created_at?: string
          delivered_at?: string | null
          error_message?: string | null
          external_id?: string | null
          id?: string
          message_content: string
          message_type: string
          phone_number: string
          provider?: string | null
          sent_at?: string | null
          status?: string
          user_id?: string | null
        }
        Update: {
          created_at?: string
          delivered_at?: string | null
          error_message?: string | null
          external_id?: string | null
          id?: string
          message_content?: string
          message_type?: string
          phone_number?: string
          provider?: string | null
          sent_at?: string | null
          status?: string
          user_id?: string | null
        }
        Relationships: []
      }
      sos_events: {
        Row: {
          accuracy_meters: number | null
          contacts_notified: Json
          created_at: string
          embassy_notified: string | null
          id: string
          latitude: number | null
          longitude: number | null
          message: string | null
          ops_notified: boolean | null
          resolved_at: string | null
          resolved_by: string | null
          status: string
          user_id: string
        }
        Insert: {
          accuracy_meters?: number | null
          contacts_notified?: Json
          created_at?: string
          embassy_notified?: string | null
          id?: string
          latitude?: number | null
          longitude?: number | null
          message?: string | null
          ops_notified?: boolean | null
          resolved_at?: string | null
          resolved_by?: string | null
          status?: string
          user_id: string
        }
        Update: {
          accuracy_meters?: number | null
          contacts_notified?: Json
          created_at?: string
          embassy_notified?: string | null
          id?: string
          latitude?: number | null
          longitude?: number | null
          message?: string | null
          ops_notified?: boolean | null
          resolved_at?: string | null
          resolved_by?: string | null
          status?: string
          user_id?: string
        }
        Relationships: []
      }
      tos_acceptances: {
        Row: {
          accepted_at: string
          document_hash: string | null
          full_name: string | null
          id: string
          ip_address: string | null
          tos_version: string
          user_agent: string | null
          user_id: string
        }
        Insert: {
          accepted_at?: string
          document_hash?: string | null
          full_name?: string | null
          id?: string
          ip_address?: string | null
          tos_version: string
          user_agent?: string | null
          user_id: string
        }
        Update: {
          accepted_at?: string
          document_hash?: string | null
          full_name?: string | null
          id?: string
          ip_address?: string | null
          tos_version?: string
          user_agent?: string | null
          user_id?: string
        }
        Relationships: []
      }
      trip_shares: {
        Row: {
          created_at: string
          current_latitude: number | null
          current_longitude: number | null
          destination_label: string | null
          expires_at: string
          id: string
          is_active: boolean
          last_update_at: string | null
          recipients: Json
          share_token: string
          user_id: string
        }
        Insert: {
          created_at?: string
          current_latitude?: number | null
          current_longitude?: number | null
          destination_label?: string | null
          expires_at: string
          id?: string
          is_active?: boolean
          last_update_at?: string | null
          recipients?: Json
          share_token?: string
          user_id: string
        }
        Update: {
          created_at?: string
          current_latitude?: number | null
          current_longitude?: number | null
          destination_label?: string | null
          expires_at?: string
          id?: string
          is_active?: boolean
          last_update_at?: string | null
          recipients?: Json
          share_token?: string
          user_id?: string
        }
        Relationships: []
      }
      user_notification_preferences: {
        Row: {
          created_at: string
          email_enabled: boolean | null
          id: string
          preferred_sms_language: string | null
          push_enabled: boolean | null
          quiet_hours_end: string | null
          quiet_hours_start: string | null
          sms_booking_confirmations: boolean | null
          sms_check_in_reminders: boolean | null
          sms_enabled: boolean | null
          sms_payment_alerts: boolean | null
          sms_promotions: boolean | null
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          email_enabled?: boolean | null
          id?: string
          preferred_sms_language?: string | null
          push_enabled?: boolean | null
          quiet_hours_end?: string | null
          quiet_hours_start?: string | null
          sms_booking_confirmations?: boolean | null
          sms_check_in_reminders?: boolean | null
          sms_enabled?: boolean | null
          sms_payment_alerts?: boolean | null
          sms_promotions?: boolean | null
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          email_enabled?: boolean | null
          id?: string
          preferred_sms_language?: string | null
          push_enabled?: boolean | null
          quiet_hours_end?: string | null
          quiet_hours_start?: string | null
          sms_booking_confirmations?: boolean | null
          sms_check_in_reminders?: boolean | null
          sms_enabled?: boolean | null
          sms_payment_alerts?: boolean | null
          sms_promotions?: boolean | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string | null
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      vehicle_bookings: {
        Row: {
          cancellation_reason: string | null
          cancelled_at: string | null
          created_at: string
          currency: string
          daily_rate: number
          deposit_amount: number | null
          extras: Json | null
          id: string
          notes: string | null
          owner_id: string
          payment_method: string | null
          payment_status: string | null
          pickup_date: string
          pickup_location: string
          pickup_time: string | null
          renter_id: string
          return_date: string
          return_location: string | null
          return_time: string | null
          status: string
          total_days: number
          total_price: number
          updated_at: string
          vehicle_id: string
        }
        Insert: {
          cancellation_reason?: string | null
          cancelled_at?: string | null
          created_at?: string
          currency?: string
          daily_rate: number
          deposit_amount?: number | null
          extras?: Json | null
          id?: string
          notes?: string | null
          owner_id: string
          payment_method?: string | null
          payment_status?: string | null
          pickup_date: string
          pickup_location: string
          pickup_time?: string | null
          renter_id: string
          return_date: string
          return_location?: string | null
          return_time?: string | null
          status?: string
          total_days: number
          total_price: number
          updated_at?: string
          vehicle_id: string
        }
        Update: {
          cancellation_reason?: string | null
          cancelled_at?: string | null
          created_at?: string
          currency?: string
          daily_rate?: number
          deposit_amount?: number | null
          extras?: Json | null
          id?: string
          notes?: string | null
          owner_id?: string
          payment_method?: string | null
          payment_status?: string | null
          pickup_date?: string
          pickup_location?: string
          pickup_time?: string | null
          renter_id?: string
          return_date?: string
          return_location?: string | null
          return_time?: string | null
          status?: string
          total_days?: number
          total_price?: number
          updated_at?: string
          vehicle_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "vehicle_bookings_vehicle_id_fkey"
            columns: ["vehicle_id"]
            isOneToOne: false
            referencedRelation: "vehicles"
            referencedColumns: ["id"]
          },
        ]
      }
      vehicles: {
        Row: {
          address: string | null
          city: string
          country: string
          created_at: string
          currency: string
          deposit: number | null
          doors: number
          features: string[] | null
          fuel_type: string
          id: string
          images: string[] | null
          insurance_coverage: string[] | null
          insurance_deductible: number | null
          insurance_included: boolean | null
          international_license_required: boolean | null
          is_active: boolean | null
          is_available: boolean | null
          is_verified: boolean | null
          latitude: number | null
          license_required: boolean | null
          longitude: number | null
          make: string
          min_age: number | null
          model: string
          owner_id: string
          price_per_day: number
          price_per_week: number | null
          rating: number | null
          review_count: number | null
          seats: number
          transmission: string
          unavailable_dates: string[] | null
          updated_at: string
          vehicle_type: string
          year: number
        }
        Insert: {
          address?: string | null
          city: string
          country: string
          created_at?: string
          currency?: string
          deposit?: number | null
          doors?: number
          features?: string[] | null
          fuel_type?: string
          id?: string
          images?: string[] | null
          insurance_coverage?: string[] | null
          insurance_deductible?: number | null
          insurance_included?: boolean | null
          international_license_required?: boolean | null
          is_active?: boolean | null
          is_available?: boolean | null
          is_verified?: boolean | null
          latitude?: number | null
          license_required?: boolean | null
          longitude?: number | null
          make: string
          min_age?: number | null
          model: string
          owner_id: string
          price_per_day: number
          price_per_week?: number | null
          rating?: number | null
          review_count?: number | null
          seats?: number
          transmission?: string
          unavailable_dates?: string[] | null
          updated_at?: string
          vehicle_type?: string
          year: number
        }
        Update: {
          address?: string | null
          city?: string
          country?: string
          created_at?: string
          currency?: string
          deposit?: number | null
          doors?: number
          features?: string[] | null
          fuel_type?: string
          id?: string
          images?: string[] | null
          insurance_coverage?: string[] | null
          insurance_deductible?: number | null
          insurance_included?: boolean | null
          international_license_required?: boolean | null
          is_active?: boolean | null
          is_available?: boolean | null
          is_verified?: boolean | null
          latitude?: number | null
          license_required?: boolean | null
          longitude?: number | null
          make?: string
          min_age?: number | null
          model?: string
          owner_id?: string
          price_per_day?: number
          price_per_week?: number | null
          rating?: number | null
          review_count?: number | null
          seats?: number
          transmission?: string
          unavailable_dates?: string[] | null
          updated_at?: string
          vehicle_type?: string
          year?: number
        }
        Relationships: []
      }
      velocity_counters: {
        Row: {
          actor_key: string
          actor_type: string
          count: number
          counter_type: string
          expires_at: string
          id: string
          window_start: string
        }
        Insert: {
          actor_key: string
          actor_type: string
          count?: number
          counter_type: string
          expires_at: string
          id?: string
          window_start?: string
        }
        Update: {
          actor_key?: string
          actor_type?: string
          count?: number
          counter_type?: string
          expires_at?: string
          id?: string
          window_start?: string
        }
        Relationships: []
      }
      webhook_events: {
        Row: {
          event_type: string
          external_event_id: string
          id: string
          payload: Json | null
          processed_at: string
          provider: string
        }
        Insert: {
          event_type: string
          external_event_id: string
          id?: string
          payload?: Json | null
          processed_at?: string
          provider: string
        }
        Update: {
          event_type?: string
          external_event_id?: string
          id?: string
          payload?: Json | null
          processed_at?: string
          provider?: string
        }
        Relationships: []
      }
    }
    Views: {
      booking_profiles: {
        Row: {
          avatar_url: string | null
          created_at: string | null
          full_name: string | null
          id: string | null
          id_verified: boolean | null
          verification_level: string | null
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string | null
          full_name?: string | null
          id?: string | null
          id_verified?: boolean | null
          verification_level?: string | null
        }
        Update: {
          avatar_url?: string | null
          created_at?: string | null
          full_name?: string | null
          id?: string | null
          id_verified?: boolean | null
          verification_level?: string | null
        }
        Relationships: []
      }
      host_property_analytics: {
        Row: {
          active_bookings: number | null
          avg_booking_value: number | null
          avg_stay_length: number | null
          completed_bookings: number | null
          host_id: string | null
          location: string | null
          price_per_night: number | null
          property_id: string | null
          title: string | null
          total_bookings: number | null
          total_revenue: number | null
        }
        Relationships: []
      }
      public_agent_locations: {
        Row: {
          address: string | null
          agent_id: string | null
          city: string | null
          created_at: string | null
          id: string | null
          is_active: boolean | null
          latitude: number | null
          location_name: string | null
          longitude: number | null
          updated_at: string | null
        }
        Insert: {
          address?: string | null
          agent_id?: string | null
          city?: string | null
          created_at?: string | null
          id?: string | null
          is_active?: boolean | null
          latitude?: number | null
          location_name?: string | null
          longitude?: number | null
          updated_at?: string | null
        }
        Update: {
          address?: string | null
          agent_id?: string | null
          city?: string | null
          created_at?: string | null
          id?: string | null
          is_active?: boolean | null
          latitude?: number | null
          location_name?: string | null
          longitude?: number | null
          updated_at?: string | null
        }
        Relationships: []
      }
      public_cleaner_profiles: {
        Row: {
          city: string | null
          created_at: string | null
          currency: string | null
          full_name: string | null
          hourly_rate: number | null
          id: string | null
          is_available: boolean | null
          latitude: number | null
          longitude: number | null
          rating: number | null
          total_jobs: number | null
          updated_at: string | null
          user_id: string | null
        }
        Insert: {
          city?: string | null
          created_at?: string | null
          currency?: string | null
          full_name?: string | null
          hourly_rate?: number | null
          id?: string | null
          is_available?: boolean | null
          latitude?: number | null
          longitude?: number | null
          rating?: number | null
          total_jobs?: number | null
          updated_at?: string | null
          user_id?: string | null
        }
        Update: {
          city?: string | null
          created_at?: string | null
          currency?: string | null
          full_name?: string | null
          hourly_rate?: number | null
          id?: string | null
          is_available?: boolean | null
          latitude?: number | null
          longitude?: number | null
          rating?: number | null
          total_jobs?: number | null
          updated_at?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      public_donation_campaigns: {
        Row: {
          beneficiary_name: string | null
          category: string | null
          cover_image: string | null
          created_at: string | null
          creator_id: string | null
          currency: string | null
          current_amount: number | null
          description: string | null
          donor_count: number | null
          end_date: string | null
          id: string | null
          is_active: boolean | null
          is_verified: boolean | null
          start_date: string | null
          target_amount: number | null
          title: string | null
          updated_at: string | null
        }
        Insert: {
          beneficiary_name?: string | null
          category?: string | null
          cover_image?: string | null
          created_at?: string | null
          creator_id?: string | null
          currency?: string | null
          current_amount?: number | null
          description?: string | null
          donor_count?: number | null
          end_date?: string | null
          id?: string | null
          is_active?: boolean | null
          is_verified?: boolean | null
          start_date?: string | null
          target_amount?: number | null
          title?: string | null
          updated_at?: string | null
        }
        Update: {
          beneficiary_name?: string | null
          category?: string | null
          cover_image?: string | null
          created_at?: string | null
          creator_id?: string | null
          currency?: string | null
          current_amount?: number | null
          description?: string | null
          donor_count?: number | null
          end_date?: string | null
          id?: string | null
          is_active?: boolean | null
          is_verified?: boolean | null
          start_date?: string | null
          target_amount?: number | null
          title?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      public_profiles: {
        Row: {
          avatar_url: string | null
          created_at: string | null
          full_name: string | null
          id: string | null
          id_verified: boolean | null
          verification_level: string | null
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string | null
          full_name?: string | null
          id?: string | null
          id_verified?: boolean | null
          verification_level?: string | null
        }
        Update: {
          avatar_url?: string | null
          created_at?: string | null
          full_name?: string | null
          id?: string | null
          id_verified?: boolean | null
          verification_level?: string | null
        }
        Relationships: []
      }
    }
    Functions: {
      bump_velocity_counter: {
        Args: {
          p_actor_key: string
          p_actor_type: string
          p_counter_type: string
          p_window_minutes: number
        }
        Returns: number
      }
      check_account_lockout: {
        Args: { p_email: string }
        Returns: {
          attempt_count: number
          is_locked: boolean
          locked_until: string
        }[]
      }
      check_and_bump_ai_quota: {
        Args: {
          p_global_quota?: number
          p_user_id: string
          p_user_quota?: number
        }
        Returns: {
          allowed: boolean
          global_count: number
          reason: string
          user_count: number
        }[]
      }
      check_device_fingerprint: {
        Args: {
          p_browser?: string
          p_device_fingerprint: string
          p_device_name?: string
          p_ip_address?: string
          p_os?: string
        }
        Returns: Json
      }
      check_rate_limit: {
        Args: {
          p_endpoint: string
          p_identifier: string
          p_max_requests: number
          p_window_minutes: number
        }
        Returns: boolean
      }
      get_agent_contact_info: {
        Args: { agent_location_id: string }
        Returns: {
          email: string
          location_name: string
          phone_number: string
        }[]
      }
      get_booking_contact_phone: {
        Args: { p_booking_id: string }
        Returns: string
      }
      get_campaign_beneficiary_phone: {
        Args: { p_campaign_id: string }
        Returns: string
      }
      get_diaspora_referral_by_token: {
        Args: { p_token: string }
        Returns: {
          beneficiary_name: string
          expires_at: string
          id: string
          referrer_user_id: string
          share_token: string
          shares_count: number
          signups_attributed: number
        }[]
      }
      get_id_document_signed_url: {
        Args: { p_verification_id: string }
        Returns: {
          expires_at: string
          signed_url: string
        }[]
      }
      get_my_driver_declared_gender: { Args: never; Returns: string }
      get_my_influencer_affiliate: {
        Args: never
        Returns: {
          affiliate_code: string
          affiliate_rate: number
        }[]
      }
      get_trip_share_public: {
        Args: { p_token: string }
        Returns: {
          current_latitude: number
          current_longitude: number
          destination_label: string
          expires_at: string
          is_active: boolean
          last_update_at: string
        }[]
      }
      get_user_primary_role: { Args: { p_user_id: string }; Returns: string }
      has_accepted_tos: {
        Args: { _user_id: string; _version: string }
        Returns: boolean
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_ip_blocked: { Args: { p_ip_address: string }; Returns: boolean }
      list_cleaner_directory: {
        Args: never
        Returns: {
          city: string
          currency: string
          full_name: string
          hourly_rate: number
          id: string
          is_available: boolean
          rating: number
          total_jobs: number
          user_id: string
        }[]
      }
      log_security_event: {
        Args: {
          p_action: string
          p_details?: Json
          p_event_category: string
          p_event_type: string
          p_resource_id?: string
          p_resource_type?: string
          p_risk_level?: string
          p_status?: string
        }
        Returns: string
      }
      record_failed_login: {
        Args: { p_email: string; p_ip_address?: string; p_user_agent?: string }
        Returns: undefined
      }
      refresh_pricing_baselines: { Args: never; Returns: number }
    }
    Enums: {
      app_role: "admin" | "host" | "user" | "agent"
      booking_status: "pending" | "confirmed" | "cancelled" | "completed"
      property_type: "apartment" | "house" | "villa" | "room" | "hotel"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "host", "user", "agent"],
      booking_status: ["pending", "confirmed", "cancelled", "completed"],
      property_type: ["apartment", "house", "villa", "room", "hotel"],
    },
  },
} as const
