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
    PostgrestVersion: "12.2.3 (519615d)"
  }
  public: {
    Tables: {
      agent_bookings: {
        Row: {
          agent_id: string | null
          booking_details: Json
          booking_type: string
          commission_amount: number | null
          confirmed_at: string | null
          created_at: string | null
          customer_name: string
          customer_phone: string
          id: string
          payment_method: string | null
          status: string | null
          total_amount: number
        }
        Insert: {
          agent_id?: string | null
          booking_details: Json
          booking_type: string
          commission_amount?: number | null
          confirmed_at?: string | null
          created_at?: string | null
          customer_name: string
          customer_phone: string
          id?: string
          payment_method?: string | null
          status?: string | null
          total_amount: number
        }
        Update: {
          agent_id?: string | null
          booking_details?: Json
          booking_type?: string
          commission_amount?: number | null
          confirmed_at?: string | null
          created_at?: string | null
          customer_name?: string
          customer_phone?: string
          id?: string
          payment_method?: string | null
          status?: string | null
          total_amount?: number
        }
        Relationships: [
          {
            foreignKeyName: "agent_bookings_agent_id_fkey"
            columns: ["agent_id"]
            isOneToOne: false
            referencedRelation: "agent_locations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "agent_bookings_agent_id_fkey"
            columns: ["agent_id"]
            isOneToOne: false
            referencedRelation: "agent_locations_safe"
            referencedColumns: ["id"]
          },
        ]
      }
      agent_locations: {
        Row: {
          address: string
          agent_name: string
          commission_rate: number | null
          country: string
          created_at: string | null
          email: string | null
          id: string
          is_active: boolean | null
          location: string
          operating_hours: Json | null
          phone_number: string
          region: string | null
          services_offered: string[] | null
          updated_at: string | null
        }
        Insert: {
          address: string
          agent_name: string
          commission_rate?: number | null
          country: string
          created_at?: string | null
          email?: string | null
          id?: string
          is_active?: boolean | null
          location: string
          operating_hours?: Json | null
          phone_number: string
          region?: string | null
          services_offered?: string[] | null
          updated_at?: string | null
        }
        Update: {
          address?: string
          agent_name?: string
          commission_rate?: number | null
          country?: string
          created_at?: string | null
          email?: string | null
          id?: string
          is_active?: boolean | null
          location?: string
          operating_hours?: Json | null
          phone_number?: string
          region?: string | null
          services_offered?: string[] | null
          updated_at?: string | null
        }
        Relationships: []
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
      api_rate_limits: {
        Row: {
          blocked_until: string | null
          created_at: string
          endpoint: string
          id: string
          identifier: string
          is_blocked: boolean | null
          request_count: number | null
          window_start: string | null
        }
        Insert: {
          blocked_until?: string | null
          created_at?: string
          endpoint: string
          id?: string
          identifier: string
          is_blocked?: boolean | null
          request_count?: number | null
          window_start?: string | null
        }
        Update: {
          blocked_until?: string | null
          created_at?: string
          endpoint?: string
          id?: string
          identifier?: string
          is_blocked?: boolean | null
          request_count?: number | null
          window_start?: string | null
        }
        Relationships: []
      }
      automatic_cleaning_requests: {
        Row: {
          actual_cost: number | null
          assigned_cleaner_id: string | null
          booking_id: string
          booking_type: string
          cleaning_service_id: string | null
          completed_at: string | null
          created_at: string
          estimated_cost: number | null
          guest_id: string
          host_id: string
          id: string
          is_big_city: boolean
          location: string
          request_status: string
          requested_at: string
          scheduled_for: string | null
          updated_at: string
        }
        Insert: {
          actual_cost?: number | null
          assigned_cleaner_id?: string | null
          booking_id: string
          booking_type: string
          cleaning_service_id?: string | null
          completed_at?: string | null
          created_at?: string
          estimated_cost?: number | null
          guest_id: string
          host_id: string
          id?: string
          is_big_city?: boolean
          location: string
          request_status?: string
          requested_at?: string
          scheduled_for?: string | null
          updated_at?: string
        }
        Update: {
          actual_cost?: number | null
          assigned_cleaner_id?: string | null
          booking_id?: string
          booking_type?: string
          cleaning_service_id?: string | null
          completed_at?: string | null
          created_at?: string
          estimated_cost?: number | null
          guest_id?: string
          host_id?: string
          id?: string
          is_big_city?: boolean
          location?: string
          request_status?: string
          requested_at?: string
          scheduled_for?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      big_cities_config: {
        Row: {
          city_name: string
          cleaning_fee_percentage: number | null
          country: string
          created_at: string
          id: string
          minimum_cleaning_fee: number | null
          requires_automatic_cleaning: boolean | null
        }
        Insert: {
          city_name: string
          cleaning_fee_percentage?: number | null
          country: string
          created_at?: string
          id?: string
          minimum_cleaning_fee?: number | null
          requires_automatic_cleaning?: boolean | null
        }
        Update: {
          city_name?: string
          cleaning_fee_percentage?: number | null
          country?: string
          created_at?: string
          id?: string
          minimum_cleaning_fee?: number | null
          requires_automatic_cleaning?: boolean | null
        }
        Relationships: []
      }
      bookings: {
        Row: {
          check_in: string
          check_out: string
          created_at: string | null
          guest_id: string
          host_id: string
          id: string
          property_id: string
          status: Database["public"]["Enums"]["booking_status"] | null
          total_amount: number
          updated_at: string | null
        }
        Insert: {
          check_in: string
          check_out: string
          created_at?: string | null
          guest_id: string
          host_id: string
          id?: string
          property_id: string
          status?: Database["public"]["Enums"]["booking_status"] | null
          total_amount: number
          updated_at?: string | null
        }
        Update: {
          check_in?: string
          check_out?: string
          created_at?: string | null
          guest_id?: string
          host_id?: string
          id?: string
          property_id?: string
          status?: Database["public"]["Enums"]["booking_status"] | null
          total_amount?: number
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "bookings_guest_id_fkey"
            columns: ["guest_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bookings_host_id_fkey"
            columns: ["host_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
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
      car_rental_bookings: {
        Row: {
          created_at: string | null
          customer_id: string
          driver_license_verified: boolean | null
          host_id: string
          id: string
          pickup_date: string
          pickup_location: string
          rental_id: string
          return_date: string
          return_location: string | null
          special_requests: string | null
          status: Database["public"]["Enums"]["booking_status"] | null
          total_amount: number
          updated_at: string | null
          with_chauffeur: boolean | null
        }
        Insert: {
          created_at?: string | null
          customer_id: string
          driver_license_verified?: boolean | null
          host_id: string
          id?: string
          pickup_date: string
          pickup_location: string
          rental_id: string
          return_date: string
          return_location?: string | null
          special_requests?: string | null
          status?: Database["public"]["Enums"]["booking_status"] | null
          total_amount: number
          updated_at?: string | null
          with_chauffeur?: boolean | null
        }
        Update: {
          created_at?: string | null
          customer_id?: string
          driver_license_verified?: boolean | null
          host_id?: string
          id?: string
          pickup_date?: string
          pickup_location?: string
          rental_id?: string
          return_date?: string
          return_location?: string | null
          special_requests?: string | null
          status?: Database["public"]["Enums"]["booking_status"] | null
          total_amount?: number
          updated_at?: string | null
          with_chauffeur?: boolean | null
        }
        Relationships: []
      }
      car_rentals: {
        Row: {
          car_make: string
          car_model: string
          car_year: number
          chauffeur_price_per_day: number | null
          created_at: string | null
          features: string[] | null
          fuel_type: string | null
          host_id: string
          host_permit_countries: string[]
          id: string
          images: string[] | null
          insurance_included: boolean | null
          is_active: boolean | null
          license_plate: string
          location: string
          minimum_rental_days: number | null
          price_per_day: number
          seats: number | null
          transmission: string | null
          updated_at: string | null
          verification_status:
            | Database["public"]["Enums"]["verification_status"]
            | null
          with_chauffeur: boolean | null
        }
        Insert: {
          car_make: string
          car_model: string
          car_year: number
          chauffeur_price_per_day?: number | null
          created_at?: string | null
          features?: string[] | null
          fuel_type?: string | null
          host_id: string
          host_permit_countries: string[]
          id?: string
          images?: string[] | null
          insurance_included?: boolean | null
          is_active?: boolean | null
          license_plate: string
          location: string
          minimum_rental_days?: number | null
          price_per_day: number
          seats?: number | null
          transmission?: string | null
          updated_at?: string | null
          verification_status?:
            | Database["public"]["Enums"]["verification_status"]
            | null
          with_chauffeur?: boolean | null
        }
        Update: {
          car_make?: string
          car_model?: string
          car_year?: number
          chauffeur_price_per_day?: number | null
          created_at?: string | null
          features?: string[] | null
          fuel_type?: string | null
          host_id?: string
          host_permit_countries?: string[]
          id?: string
          images?: string[] | null
          insurance_included?: boolean | null
          is_active?: boolean | null
          license_plate?: string
          location?: string
          minimum_rental_days?: number | null
          price_per_day?: number
          seats?: number | null
          transmission?: string | null
          updated_at?: string | null
          verification_status?:
            | Database["public"]["Enums"]["verification_status"]
            | null
          with_chauffeur?: boolean | null
        }
        Relationships: []
      }
      chat_messages: {
        Row: {
          content: string
          conversation_id: string
          created_at: string
          id: string
          is_read: boolean | null
          message_type: string | null
          metadata: Json | null
          sender_id: string
        }
        Insert: {
          content: string
          conversation_id: string
          created_at?: string
          id?: string
          is_read?: boolean | null
          message_type?: string | null
          metadata?: Json | null
          sender_id: string
        }
        Update: {
          content?: string
          conversation_id?: string
          created_at?: string
          id?: string
          is_read?: boolean | null
          message_type?: string | null
          metadata?: Json | null
          sender_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "chat_messages_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
        ]
      }
      cleaning_bookings: {
        Row: {
          booking_date: string
          created_at: string | null
          customer_id: string
          host_id: string
          hours: number
          id: string
          service_id: string
          special_requests: string | null
          start_time: string
          status: Database["public"]["Enums"]["booking_status"] | null
          team_size: number | null
          total_amount: number
          updated_at: string | null
        }
        Insert: {
          booking_date: string
          created_at?: string | null
          customer_id: string
          host_id: string
          hours: number
          id?: string
          service_id: string
          special_requests?: string | null
          start_time: string
          status?: Database["public"]["Enums"]["booking_status"] | null
          team_size?: number | null
          total_amount: number
          updated_at?: string | null
        }
        Update: {
          booking_date?: string
          created_at?: string | null
          customer_id?: string
          host_id?: string
          hours?: number
          id?: string
          service_id?: string
          special_requests?: string | null
          start_time?: string
          status?: Database["public"]["Enums"]["booking_status"] | null
          team_size?: number | null
          total_amount?: number
          updated_at?: string | null
        }
        Relationships: []
      }
      cleaning_services: {
        Row: {
          available_days: string[] | null
          created_at: string | null
          description: string | null
          equipment_included: boolean | null
          host_id: string
          id: string
          images: string[] | null
          is_active: boolean | null
          location: string
          max_team_size: number | null
          minimum_hours: number | null
          operating_hours: Json | null
          price_per_hour: number
          service_type: string
          title: string
          updated_at: string | null
          verification_status:
            | Database["public"]["Enums"]["verification_status"]
            | null
        }
        Insert: {
          available_days?: string[] | null
          created_at?: string | null
          description?: string | null
          equipment_included?: boolean | null
          host_id: string
          id?: string
          images?: string[] | null
          is_active?: boolean | null
          location: string
          max_team_size?: number | null
          minimum_hours?: number | null
          operating_hours?: Json | null
          price_per_hour: number
          service_type: string
          title: string
          updated_at?: string | null
          verification_status?:
            | Database["public"]["Enums"]["verification_status"]
            | null
        }
        Update: {
          available_days?: string[] | null
          created_at?: string | null
          description?: string | null
          equipment_included?: boolean | null
          host_id?: string
          id?: string
          images?: string[] | null
          is_active?: boolean | null
          location?: string
          max_team_size?: number | null
          minimum_hours?: number | null
          operating_hours?: Json | null
          price_per_hour?: number
          service_type?: string
          title?: string
          updated_at?: string | null
          verification_status?:
            | Database["public"]["Enums"]["verification_status"]
            | null
        }
        Relationships: []
      }
      cleaning_verification_photos: {
        Row: {
          cleaner_id: string
          cleaning_request_id: string
          created_at: string
          id: string
          is_verified: boolean | null
          location_data: Json | null
          photo_type: string
          photo_url: string
          taken_at: string
        }
        Insert: {
          cleaner_id: string
          cleaning_request_id: string
          created_at?: string
          id?: string
          is_verified?: boolean | null
          location_data?: Json | null
          photo_type: string
          photo_url: string
          taken_at?: string
        }
        Update: {
          cleaner_id?: string
          cleaning_request_id?: string
          created_at?: string
          id?: string
          is_verified?: boolean | null
          location_data?: Json | null
          photo_type?: string
          photo_url?: string
          taken_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "cleaning_verification_photos_cleaning_request_id_fkey"
            columns: ["cleaning_request_id"]
            isOneToOne: false
            referencedRelation: "automatic_cleaning_requests"
            referencedColumns: ["id"]
          },
        ]
      }
      community_reviews: {
        Row: {
          comment: string | null
          created_at: string | null
          entity_id: string
          entity_type: string
          helpful_votes: number | null
          id: string
          is_verified_local: boolean | null
          local_insights: Json | null
          photos: string[] | null
          rating: number
          review_type: string | null
          reviewer_id: string | null
          title: string | null
        }
        Insert: {
          comment?: string | null
          created_at?: string | null
          entity_id: string
          entity_type: string
          helpful_votes?: number | null
          id?: string
          is_verified_local?: boolean | null
          local_insights?: Json | null
          photos?: string[] | null
          rating: number
          review_type?: string | null
          reviewer_id?: string | null
          title?: string | null
        }
        Update: {
          comment?: string | null
          created_at?: string | null
          entity_id?: string
          entity_type?: string
          helpful_votes?: number | null
          id?: string
          is_verified_local?: boolean | null
          local_insights?: Json | null
          photos?: string[] | null
          rating?: number
          review_type?: string | null
          reviewer_id?: string | null
          title?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "community_reviews_reviewer_id_fkey"
            columns: ["reviewer_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      conversations: {
        Row: {
          booking_id: string | null
          created_at: string
          id: string
          last_message_at: string | null
          participant_ids: string[]
          title: string | null
          updated_at: string
        }
        Insert: {
          booking_id?: string | null
          created_at?: string
          id?: string
          last_message_at?: string | null
          participant_ids: string[]
          title?: string | null
          updated_at?: string
        }
        Update: {
          booking_id?: string | null
          created_at?: string
          id?: string
          last_message_at?: string | null
          participant_ids?: string[]
          title?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "conversations_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
        ]
      }
      csrf_tokens: {
        Row: {
          created_at: string | null
          expires_at: string
          id: string
          token: string
          used: boolean | null
          user_id: string | null
        }
        Insert: {
          created_at?: string | null
          expires_at: string
          id?: string
          token: string
          used?: boolean | null
          user_id?: string | null
        }
        Update: {
          created_at?: string | null
          expires_at?: string
          id?: string
          token?: string
          used?: boolean | null
          user_id?: string | null
        }
        Relationships: []
      }
      cultural_content: {
        Row: {
          content: string
          content_type: string
          context: Json | null
          country: string
          created_at: string | null
          id: string
          is_active: boolean | null
          language_code: string
          priority: number | null
          region: string | null
          title: string
        }
        Insert: {
          content: string
          content_type: string
          context?: Json | null
          country: string
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          language_code: string
          priority?: number | null
          region?: string | null
          title: string
        }
        Update: {
          content?: string
          content_type?: string
          context?: Json | null
          country?: string
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          language_code?: string
          priority?: number | null
          region?: string | null
          title?: string
        }
        Relationships: []
      }
      driver_license_verifications: {
        Row: {
          created_at: string | null
          document_url: string
          expiry_date: string
          id: string
          issue_date: string
          license_class: string
          license_country: string
          license_number: string
          rejection_reason: string | null
          updated_at: string | null
          user_id: string
          verification_status: string | null
          verified_at: string | null
          verified_by: string | null
        }
        Insert: {
          created_at?: string | null
          document_url: string
          expiry_date: string
          id?: string
          issue_date: string
          license_class: string
          license_country: string
          license_number: string
          rejection_reason?: string | null
          updated_at?: string | null
          user_id: string
          verification_status?: string | null
          verified_at?: string | null
          verified_by?: string | null
        }
        Update: {
          created_at?: string | null
          document_url?: string
          expiry_date?: string
          id?: string
          issue_date?: string
          license_class?: string
          license_country?: string
          license_number?: string
          rejection_reason?: string | null
          updated_at?: string | null
          user_id?: string
          verification_status?: string | null
          verified_at?: string | null
          verified_by?: string | null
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
          status: string | null
          user_id: string
        }
        Insert: {
          alert_type?: string
          booking_id?: string | null
          created_at?: string
          id?: string
          location_data?: Json | null
          resolved_at?: string | null
          status?: string | null
          user_id: string
        }
        Update: {
          alert_type?: string
          booking_id?: string | null
          created_at?: string
          id?: string
          location_data?: Json | null
          resolved_at?: string | null
          status?: string | null
          user_id?: string
        }
        Relationships: []
      }
      emergency_contacts: {
        Row: {
          contact_name: string
          created_at: string
          id: string
          is_primary: boolean | null
          phone_number: string
          relationship: string
          updated_at: string
          user_id: string
        }
        Insert: {
          contact_name: string
          created_at?: string
          id?: string
          is_primary?: boolean | null
          phone_number: string
          relationship: string
          updated_at?: string
          user_id: string
        }
        Update: {
          contact_name?: string
          created_at?: string
          id?: string
          is_primary?: boolean | null
          phone_number?: string
          relationship?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      experience_bookings: {
        Row: {
          booking_date: string
          booking_time: string
          created_at: string | null
          customer_id: string
          experience_id: string
          host_id: string
          id: string
          participants: number
          special_requests: string | null
          status: Database["public"]["Enums"]["booking_status"] | null
          total_amount: number
          updated_at: string | null
        }
        Insert: {
          booking_date: string
          booking_time: string
          created_at?: string | null
          customer_id: string
          experience_id: string
          host_id: string
          id?: string
          participants: number
          special_requests?: string | null
          status?: Database["public"]["Enums"]["booking_status"] | null
          total_amount: number
          updated_at?: string | null
        }
        Update: {
          booking_date?: string
          booking_time?: string
          created_at?: string | null
          customer_id?: string
          experience_id?: string
          host_id?: string
          id?: string
          participants?: number
          special_requests?: string | null
          status?: Database["public"]["Enums"]["booking_status"] | null
          total_amount?: number
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "experience_bookings_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "experience_bookings_experience_id_fkey"
            columns: ["experience_id"]
            isOneToOne: false
            referencedRelation: "experiences"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "experience_bookings_host_id_fkey"
            columns: ["host_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      experiences: {
        Row: {
          available_days: string[] | null
          created_at: string | null
          description: string | null
          difficulty_level: string | null
          duration_hours: number
          experience_type: string
          host_id: string
          id: string
          images: string[] | null
          included_items: string[] | null
          is_active: boolean | null
          languages: string[] | null
          location: string
          max_participants: number | null
          price_per_person: number
          start_times: string[] | null
          title: string
          updated_at: string | null
          verification_status:
            | Database["public"]["Enums"]["verification_status"]
            | null
          what_to_bring: string[] | null
        }
        Insert: {
          available_days?: string[] | null
          created_at?: string | null
          description?: string | null
          difficulty_level?: string | null
          duration_hours: number
          experience_type: string
          host_id: string
          id?: string
          images?: string[] | null
          included_items?: string[] | null
          is_active?: boolean | null
          languages?: string[] | null
          location: string
          max_participants?: number | null
          price_per_person: number
          start_times?: string[] | null
          title: string
          updated_at?: string | null
          verification_status?:
            | Database["public"]["Enums"]["verification_status"]
            | null
          what_to_bring?: string[] | null
        }
        Update: {
          available_days?: string[] | null
          created_at?: string | null
          description?: string | null
          difficulty_level?: string | null
          duration_hours?: number
          experience_type?: string
          host_id?: string
          id?: string
          images?: string[] | null
          included_items?: string[] | null
          is_active?: boolean | null
          languages?: string[] | null
          location?: string
          max_participants?: number | null
          price_per_person?: number
          start_times?: string[] | null
          title?: string
          updated_at?: string | null
          verification_status?:
            | Database["public"]["Enums"]["verification_status"]
            | null
          what_to_bring?: string[] | null
        }
        Relationships: [
          {
            foreignKeyName: "experiences_host_id_fkey"
            columns: ["host_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      failed_login_attempts: {
        Row: {
          attempt_count: number | null
          created_at: string
          email: string
          id: string
          ip_address: unknown
          last_attempt: string | null
          locked_until: string | null
        }
        Insert: {
          attempt_count?: number | null
          created_at?: string
          email: string
          id?: string
          ip_address: unknown
          last_attempt?: string | null
          locked_until?: string | null
        }
        Update: {
          attempt_count?: number | null
          created_at?: string
          email?: string
          id?: string
          ip_address?: unknown
          last_attempt?: string | null
          locked_until?: string | null
        }
        Relationships: []
      }
      id_verifications: {
        Row: {
          created_at: string
          document_type: string
          document_url: string
          extracted_data: Json | null
          id: string
          rejection_reason: string | null
          updated_at: string
          user_id: string
          verification_status: string | null
          verified_at: string | null
          verified_by: string | null
        }
        Insert: {
          created_at?: string
          document_type: string
          document_url: string
          extracted_data?: Json | null
          id?: string
          rejection_reason?: string | null
          updated_at?: string
          user_id: string
          verification_status?: string | null
          verified_at?: string | null
          verified_by?: string | null
        }
        Update: {
          created_at?: string
          document_type?: string
          document_url?: string
          extracted_data?: Json | null
          id?: string
          rejection_reason?: string | null
          updated_at?: string
          user_id?: string
          verification_status?: string | null
          verified_at?: string | null
          verified_by?: string | null
        }
        Relationships: []
      }
      membership_plans: {
        Row: {
          created_at: string | null
          expires_at: string | null
          id: string
          is_active: boolean | null
          monthly_fee: number | null
          plan_type: string
          started_at: string | null
          transaction_fee_percentage: number | null
          updated_at: string | null
          user_id: string
        }
        Insert: {
          created_at?: string | null
          expires_at?: string | null
          id?: string
          is_active?: boolean | null
          monthly_fee?: number | null
          plan_type: string
          started_at?: string | null
          transaction_fee_percentage?: number | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          expires_at?: string | null
          id?: string
          is_active?: boolean | null
          monthly_fee?: number | null
          plan_type?: string
          started_at?: string | null
          transaction_fee_percentage?: number | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      messages: {
        Row: {
          booking_id: string
          content: string
          created_at: string | null
          id: string
          is_read: boolean | null
          receiver_id: string
          sender_id: string
        }
        Insert: {
          booking_id: string
          content: string
          created_at?: string | null
          id?: string
          is_read?: boolean | null
          receiver_id: string
          sender_id: string
        }
        Update: {
          booking_id?: string
          content?: string
          created_at?: string | null
          id?: string
          is_read?: boolean | null
          receiver_id?: string
          sender_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "messages_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "messages_receiver_id_fkey"
            columns: ["receiver_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "messages_sender_id_fkey"
            columns: ["sender_id"]
            isOneToOne: false
            referencedRelation: "profiles"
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
          token_hash: string
          token_type: string
          user_id: string
        }
        Insert: {
          created_at?: string
          expires_at: string
          id?: string
          is_used?: boolean | null
          token_hash: string
          token_type: string
          user_id: string
        }
        Update: {
          created_at?: string
          expires_at?: string
          id?: string
          is_used?: boolean | null
          token_hash?: string
          token_type?: string
          user_id?: string
        }
        Relationships: []
      }
      notifications: {
        Row: {
          created_at: string
          data: Json | null
          id: string
          is_read: boolean | null
          message: string
          title: string
          type: string
          user_id: string
        }
        Insert: {
          created_at?: string
          data?: Json | null
          id?: string
          is_read?: boolean | null
          message: string
          title: string
          type: string
          user_id: string
        }
        Update: {
          created_at?: string
          data?: Json | null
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
          booking_id: string
          created_at: string
          currency: string | null
          gateway_response: Json | null
          id: string
          payment_method: string
          payment_status: string | null
          transaction_id: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          amount: number
          booking_id: string
          created_at?: string
          currency?: string | null
          gateway_response?: Json | null
          id?: string
          payment_method: string
          payment_status?: string | null
          transaction_id?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          amount?: number
          booking_id?: string
          created_at?: string
          currency?: string | null
          gateway_response?: Json | null
          id?: string
          payment_method?: string
          payment_status?: string | null
          transaction_id?: string | null
          updated_at?: string
          user_id?: string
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
          is_verified: boolean | null
          phone: string | null
          updated_at: string | null
          verification_level: string | null
          verification_status:
            | Database["public"]["Enums"]["verification_status"]
            | null
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string | null
          full_name?: string | null
          id: string
          id_verified?: boolean | null
          is_verified?: boolean | null
          phone?: string | null
          updated_at?: string | null
          verification_level?: string | null
          verification_status?:
            | Database["public"]["Enums"]["verification_status"]
            | null
        }
        Update: {
          avatar_url?: string | null
          created_at?: string | null
          full_name?: string | null
          id?: string
          id_verified?: boolean | null
          is_verified?: boolean | null
          phone?: string | null
          updated_at?: string | null
          verification_level?: string | null
          verification_status?:
            | Database["public"]["Enums"]["verification_status"]
            | null
        }
        Relationships: []
      }
      properties: {
        Row: {
          amenities: string[] | null
          created_at: string | null
          description: string | null
          host_id: string
          id: string
          images: string[] | null
          is_active: boolean | null
          location: string
          max_guests: number | null
          price_per_night: number
          property_tier: Database["public"]["Enums"]["property_tier"] | null
          property_type: Database["public"]["Enums"]["property_type"]
          title: string
          updated_at: string | null
          verification_status:
            | Database["public"]["Enums"]["verification_status"]
            | null
        }
        Insert: {
          amenities?: string[] | null
          created_at?: string | null
          description?: string | null
          host_id: string
          id?: string
          images?: string[] | null
          is_active?: boolean | null
          location: string
          max_guests?: number | null
          price_per_night: number
          property_tier?: Database["public"]["Enums"]["property_tier"] | null
          property_type: Database["public"]["Enums"]["property_type"]
          title: string
          updated_at?: string | null
          verification_status?:
            | Database["public"]["Enums"]["verification_status"]
            | null
        }
        Update: {
          amenities?: string[] | null
          created_at?: string | null
          description?: string | null
          host_id?: string
          id?: string
          images?: string[] | null
          is_active?: boolean | null
          location?: string
          max_guests?: number | null
          price_per_night?: number
          property_tier?: Database["public"]["Enums"]["property_tier"] | null
          property_type?: Database["public"]["Enums"]["property_type"]
          title?: string
          updated_at?: string | null
          verification_status?:
            | Database["public"]["Enums"]["verification_status"]
            | null
        }
        Relationships: [
          {
            foreignKeyName: "properties_host_id_fkey"
            columns: ["host_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      restaurant_bookings: {
        Row: {
          booking_date: string
          booking_time: string
          created_at: string | null
          customer_id: string
          id: string
          party_size: number
          restaurant_id: string
          special_requests: string | null
          status: Database["public"]["Enums"]["booking_status"] | null
          total_amount: number | null
          updated_at: string | null
        }
        Insert: {
          booking_date: string
          booking_time: string
          created_at?: string | null
          customer_id: string
          id?: string
          party_size: number
          restaurant_id: string
          special_requests?: string | null
          status?: Database["public"]["Enums"]["booking_status"] | null
          total_amount?: number | null
          updated_at?: string | null
        }
        Update: {
          booking_date?: string
          booking_time?: string
          created_at?: string | null
          customer_id?: string
          id?: string
          party_size?: number
          restaurant_id?: string
          special_requests?: string | null
          status?: Database["public"]["Enums"]["booking_status"] | null
          total_amount?: number | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "restaurant_bookings_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "restaurant_bookings_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurants"
            referencedColumns: ["id"]
          },
        ]
      }
      restaurants: {
        Row: {
          amenities: string[] | null
          average_rating: number | null
          capacity: number | null
          created_at: string | null
          cuisine_types: string[]
          description: string | null
          email: string | null
          id: string
          images: string[] | null
          is_active: boolean | null
          location: string
          name: string
          opening_hours: Json | null
          owner_id: string
          payment_methods: string[] | null
          phone: string | null
          price_range: string
          total_reviews: number | null
          updated_at: string | null
          verification_status:
            | Database["public"]["Enums"]["verification_status"]
            | null
          website: string | null
        }
        Insert: {
          amenities?: string[] | null
          average_rating?: number | null
          capacity?: number | null
          created_at?: string | null
          cuisine_types: string[]
          description?: string | null
          email?: string | null
          id?: string
          images?: string[] | null
          is_active?: boolean | null
          location: string
          name: string
          opening_hours?: Json | null
          owner_id: string
          payment_methods?: string[] | null
          phone?: string | null
          price_range: string
          total_reviews?: number | null
          updated_at?: string | null
          verification_status?:
            | Database["public"]["Enums"]["verification_status"]
            | null
          website?: string | null
        }
        Update: {
          amenities?: string[] | null
          average_rating?: number | null
          capacity?: number | null
          created_at?: string | null
          cuisine_types?: string[]
          description?: string | null
          email?: string | null
          id?: string
          images?: string[] | null
          is_active?: boolean | null
          location?: string
          name?: string
          opening_hours?: Json | null
          owner_id?: string
          payment_methods?: string[] | null
          phone?: string | null
          price_range?: string
          total_reviews?: number | null
          updated_at?: string | null
          verification_status?:
            | Database["public"]["Enums"]["verification_status"]
            | null
          website?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "restaurants_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      reviews: {
        Row: {
          booking_id: string
          comment: string | null
          created_at: string | null
          id: string
          rating: number
          reviewed_id: string
          reviewer_id: string
        }
        Insert: {
          booking_id: string
          comment?: string | null
          created_at?: string | null
          id?: string
          rating: number
          reviewed_id: string
          reviewer_id: string
        }
        Update: {
          booking_id?: string
          comment?: string | null
          created_at?: string | null
          id?: string
          rating?: number
          reviewed_id?: string
          reviewer_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "reviews_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reviews_reviewed_id_fkey"
            columns: ["reviewed_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reviews_reviewer_id_fkey"
            columns: ["reviewer_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      security_audit_logs: {
        Row: {
          created_at: string
          event_data: Json | null
          event_type: string
          id: string
          ip_address: unknown
          risk_level: string | null
          user_agent: string | null
          user_id: string | null
        }
        Insert: {
          created_at?: string
          event_data?: Json | null
          event_type: string
          id?: string
          ip_address?: unknown
          risk_level?: string | null
          user_agent?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string
          event_data?: Json | null
          event_type?: string
          id?: string
          ip_address?: unknown
          risk_level?: string | null
          user_agent?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      security_blacklist: {
        Row: {
          blocked_by: string | null
          created_at: string
          expires_at: string | null
          id: string
          is_active: boolean | null
          reason: string | null
          type: string
          value: string
        }
        Insert: {
          blocked_by?: string | null
          created_at?: string
          expires_at?: string | null
          id?: string
          is_active?: boolean | null
          reason?: string | null
          type: string
          value: string
        }
        Update: {
          blocked_by?: string | null
          created_at?: string
          expires_at?: string | null
          id?: string
          is_active?: boolean | null
          reason?: string | null
          type?: string
          value?: string
        }
        Relationships: []
      }
      service_ratings: {
        Row: {
          booking_id: string | null
          cleanliness_rating: number | null
          communication_rating: number | null
          created_at: string
          host_id: string
          id: string
          photos: string[] | null
          rating: number
          review_comment: string | null
          review_title: string | null
          reviewer_id: string
          service_id: string
          service_type: string
          updated_at: string
          value_rating: number | null
          would_recommend: boolean | null
        }
        Insert: {
          booking_id?: string | null
          cleanliness_rating?: number | null
          communication_rating?: number | null
          created_at?: string
          host_id: string
          id?: string
          photos?: string[] | null
          rating: number
          review_comment?: string | null
          review_title?: string | null
          reviewer_id: string
          service_id: string
          service_type: string
          updated_at?: string
          value_rating?: number | null
          would_recommend?: boolean | null
        }
        Update: {
          booking_id?: string | null
          cleanliness_rating?: number | null
          communication_rating?: number | null
          created_at?: string
          host_id?: string
          id?: string
          photos?: string[] | null
          rating?: number
          review_comment?: string | null
          review_title?: string | null
          reviewer_id?: string
          service_id?: string
          service_type?: string
          updated_at?: string
          value_rating?: number | null
          would_recommend?: boolean | null
        }
        Relationships: []
      }
      sms_bookings: {
        Row: {
          booking_details: Json | null
          created_at: string | null
          id: string
          message_content: string
          phone_number: string
          processed_at: string | null
          status: string | null
        }
        Insert: {
          booking_details?: Json | null
          created_at?: string | null
          id?: string
          message_content: string
          phone_number: string
          processed_at?: string | null
          status?: string | null
        }
        Update: {
          booking_details?: Json | null
          created_at?: string | null
          id?: string
          message_content?: string
          phone_number?: string
          processed_at?: string | null
          status?: string | null
        }
        Relationships: []
      }
      task_activity_log: {
        Row: {
          action: string
          changes: Json | null
          created_at: string
          id: string
          task_id: string
          user_id: string
        }
        Insert: {
          action: string
          changes?: Json | null
          created_at?: string
          id?: string
          task_id: string
          user_id: string
        }
        Update: {
          action?: string
          changes?: Json | null
          created_at?: string
          id?: string
          task_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "task_activity_log_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: false
            referencedRelation: "tasks"
            referencedColumns: ["id"]
          },
        ]
      }
      task_collaborators: {
        Row: {
          created_at: string
          id: string
          role: string
          task_id: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          role?: string
          task_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: string
          task_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "task_collaborators_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: false
            referencedRelation: "tasks"
            referencedColumns: ["id"]
          },
        ]
      }
      task_comments: {
        Row: {
          content: string
          created_at: string
          id: string
          task_id: string
          updated_at: string
          user_id: string
        }
        Insert: {
          content: string
          created_at?: string
          id?: string
          task_id: string
          updated_at?: string
          user_id: string
        }
        Update: {
          content?: string
          created_at?: string
          id?: string
          task_id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "task_comments_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: false
            referencedRelation: "tasks"
            referencedColumns: ["id"]
          },
        ]
      }
      tasks: {
        Row: {
          actual_duration: number | null
          completed_at: string | null
          created_at: string
          dependencies: string[] | null
          description: string | null
          due_date: string | null
          estimated_duration: number | null
          id: string
          is_recurring: boolean | null
          parent_task_id: string | null
          priority: Database["public"]["Enums"]["task_priority"]
          recurrence_pattern: Json | null
          status: Database["public"]["Enums"]["task_status"]
          tags: string[] | null
          title: string
          updated_at: string
          user_id: string
        }
        Insert: {
          actual_duration?: number | null
          completed_at?: string | null
          created_at?: string
          dependencies?: string[] | null
          description?: string | null
          due_date?: string | null
          estimated_duration?: number | null
          id?: string
          is_recurring?: boolean | null
          parent_task_id?: string | null
          priority?: Database["public"]["Enums"]["task_priority"]
          recurrence_pattern?: Json | null
          status?: Database["public"]["Enums"]["task_status"]
          tags?: string[] | null
          title: string
          updated_at?: string
          user_id: string
        }
        Update: {
          actual_duration?: number | null
          completed_at?: string | null
          created_at?: string
          dependencies?: string[] | null
          description?: string | null
          due_date?: string | null
          estimated_duration?: number | null
          id?: string
          is_recurring?: boolean | null
          parent_task_id?: string | null
          priority?: Database["public"]["Enums"]["task_priority"]
          recurrence_pattern?: Json | null
          status?: Database["public"]["Enums"]["task_status"]
          tags?: string[] | null
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "tasks_parent_task_id_fkey"
            columns: ["parent_task_id"]
            isOneToOne: false
            referencedRelation: "tasks"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          granted_at: string
          granted_by: string | null
          id: string
          role: Database["public"]["Enums"]["user_role"]
          user_id: string
        }
        Insert: {
          granted_at?: string
          granted_by?: string | null
          id?: string
          role: Database["public"]["Enums"]["user_role"]
          user_id: string
        }
        Update: {
          granted_at?: string
          granted_by?: string | null
          id?: string
          role?: Database["public"]["Enums"]["user_role"]
          user_id?: string
        }
        Relationships: []
      }
      user_sessions: {
        Row: {
          created_at: string
          device_fingerprint: string | null
          expires_at: string
          id: string
          ip_address: unknown
          is_active: boolean | null
          last_activity: string | null
          session_token: string
          user_agent: string | null
          user_id: string
        }
        Insert: {
          created_at?: string
          device_fingerprint?: string | null
          expires_at: string
          id?: string
          ip_address?: unknown
          is_active?: boolean | null
          last_activity?: string | null
          session_token: string
          user_agent?: string | null
          user_id: string
        }
        Update: {
          created_at?: string
          device_fingerprint?: string | null
          expires_at?: string
          id?: string
          ip_address?: unknown
          is_active?: boolean | null
          last_activity?: string | null
          session_token?: string
          user_agent?: string | null
          user_id?: string
        }
        Relationships: []
      }
      vacation_rental_bookings: {
        Row: {
          check_in: string
          check_out: string
          created_at: string | null
          guest_id: string
          guests: number
          host_id: string
          id: string
          rental_id: string
          special_requests: string | null
          status: Database["public"]["Enums"]["booking_status"] | null
          total_amount: number
          updated_at: string | null
        }
        Insert: {
          check_in: string
          check_out: string
          created_at?: string | null
          guest_id: string
          guests: number
          host_id: string
          id?: string
          rental_id: string
          special_requests?: string | null
          status?: Database["public"]["Enums"]["booking_status"] | null
          total_amount: number
          updated_at?: string | null
        }
        Update: {
          check_in?: string
          check_out?: string
          created_at?: string | null
          guest_id?: string
          guests?: number
          host_id?: string
          id?: string
          rental_id?: string
          special_requests?: string | null
          status?: Database["public"]["Enums"]["booking_status"] | null
          total_amount?: number
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "vacation_rental_bookings_guest_id_fkey"
            columns: ["guest_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "vacation_rental_bookings_host_id_fkey"
            columns: ["host_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "vacation_rental_bookings_rental_id_fkey"
            columns: ["rental_id"]
            isOneToOne: false
            referencedRelation: "vacation_rentals"
            referencedColumns: ["id"]
          },
        ]
      }
      vacation_rentals: {
        Row: {
          amenities: string[] | null
          bathrooms: number | null
          bedrooms: number | null
          check_in_time: string | null
          check_out_time: string | null
          created_at: string | null
          description: string | null
          host_id: string
          id: string
          images: string[] | null
          is_active: boolean | null
          location: string
          max_guests: number | null
          minimum_stay: number | null
          price_per_night: number
          property_tier: Database["public"]["Enums"]["property_tier"] | null
          rental_type: string
          title: string
          updated_at: string | null
          verification_status:
            | Database["public"]["Enums"]["verification_status"]
            | null
        }
        Insert: {
          amenities?: string[] | null
          bathrooms?: number | null
          bedrooms?: number | null
          check_in_time?: string | null
          check_out_time?: string | null
          created_at?: string | null
          description?: string | null
          host_id: string
          id?: string
          images?: string[] | null
          is_active?: boolean | null
          location: string
          max_guests?: number | null
          minimum_stay?: number | null
          price_per_night: number
          property_tier?: Database["public"]["Enums"]["property_tier"] | null
          rental_type: string
          title: string
          updated_at?: string | null
          verification_status?:
            | Database["public"]["Enums"]["verification_status"]
            | null
        }
        Update: {
          amenities?: string[] | null
          bathrooms?: number | null
          bedrooms?: number | null
          check_in_time?: string | null
          check_out_time?: string | null
          created_at?: string | null
          description?: string | null
          host_id?: string
          id?: string
          images?: string[] | null
          is_active?: boolean | null
          location?: string
          max_guests?: number | null
          minimum_stay?: number | null
          price_per_night?: number
          property_tier?: Database["public"]["Enums"]["property_tier"] | null
          rental_type?: string
          title?: string
          updated_at?: string | null
          verification_status?:
            | Database["public"]["Enums"]["verification_status"]
            | null
        }
        Relationships: [
          {
            foreignKeyName: "vacation_rentals_host_id_fkey"
            columns: ["host_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      agent_locations_safe: {
        Row: {
          agent_name: string | null
          country: string | null
          id: string | null
          is_active: boolean | null
          location: string | null
          operating_hours: Json | null
          region: string | null
          services_offered: string[] | null
        }
        Insert: {
          agent_name?: string | null
          country?: string | null
          id?: string | null
          is_active?: boolean | null
          location?: string | null
          operating_hours?: Json | null
          region?: string | null
          services_offered?: string[] | null
        }
        Update: {
          agent_name?: string | null
          country?: string | null
          id?: string | null
          is_active?: boolean | null
          location?: string | null
          operating_hours?: Json | null
          region?: string | null
          services_offered?: string[] | null
        }
        Relationships: []
      }
    }
    Functions: {
      check_rate_limit: {
        Args: {
          endpoint: string
          identifier: string
          max_requests?: number
          window_minutes?: number
        }
        Returns: boolean
      }
      clear_failed_attempts: {
        Args: { client_ip: unknown; user_email: string }
        Returns: undefined
      }
      get_agent_contact_info: {
        Args: { agent_id: string }
        Returns: {
          address: string
          agent_name: string
          email: string
          phone_number: string
        }[]
      }
      get_secure_agent_contact: { Args: { agent_id: string }; Returns: Json }
      handle_failed_login: {
        Args: { client_ip: unknown; user_email: string }
        Returns: Json
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["user_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_account_locked: {
        Args: { client_ip: unknown; user_email: string }
        Returns: boolean
      }
      is_admin_or_moderator: { Args: { _user_id: string }; Returns: boolean }
      is_blacklisted: {
        Args: { check_type: string; check_value: string }
        Returns: boolean
      }
      is_conversation_participant: {
        Args: { conv_id: string }
        Returns: boolean
      }
      log_security_event: {
        Args: { event_data?: Json; event_type: string; risk_level?: string }
        Returns: string
      }
      log_sensitive_data_access: {
        Args: {
          accessed_fields: string[]
          operation: string
          record_id: string
          table_name: string
        }
        Returns: undefined
      }
      mask_agent_contact_info: {
        Args: { email: string; phone_number: string; user_role?: string }
        Returns: Json
      }
      mask_customer_data: {
        Args: { customer_phone: string; user_role?: string }
        Returns: string
      }
      mask_customer_phone: {
        Args: { phone_number: string; user_role?: string }
        Returns: string
      }
    }
    Enums: {
      booking_status: "pending" | "confirmed" | "cancelled" | "completed"
      property_tier: "simple" | "normal" | "luxury"
      property_type: "apartment" | "house" | "room" | "hotel" | "guesthouse"
      task_priority: "low" | "medium" | "high" | "urgent"
      task_status: "todo" | "in_progress" | "completed" | "archived"
      user_role: "user" | "host" | "admin" | "moderator"
      verification_status: "pending" | "verified" | "rejected"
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
      booking_status: ["pending", "confirmed", "cancelled", "completed"],
      property_tier: ["simple", "normal", "luxury"],
      property_type: ["apartment", "house", "room", "hotel", "guesthouse"],
      task_priority: ["low", "medium", "high", "urgent"],
      task_status: ["todo", "in_progress", "completed", "archived"],
      user_role: ["user", "host", "admin", "moderator"],
      verification_status: ["pending", "verified", "rejected"],
    },
  },
} as const
