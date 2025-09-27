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
            referencedRelation: "agent_locations_public"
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
          role: Database["public"]["Enums"]["user_role"] | null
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
          role?: Database["public"]["Enums"]["user_role"] | null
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
          role?: Database["public"]["Enums"]["user_role"] | null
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
          ip_address: unknown | null
          risk_level: string | null
          user_agent: string | null
          user_id: string | null
        }
        Insert: {
          created_at?: string
          event_data?: Json | null
          event_type: string
          id?: string
          ip_address?: unknown | null
          risk_level?: string | null
          user_agent?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string
          event_data?: Json | null
          event_type?: string
          id?: string
          ip_address?: unknown | null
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
      user_sessions: {
        Row: {
          created_at: string
          device_fingerprint: string | null
          expires_at: string
          id: string
          ip_address: unknown | null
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
          ip_address?: unknown | null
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
          ip_address?: unknown | null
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
      agent_bookings_secure: {
        Row: {
          agent_id: string | null
          booking_details: Json | null
          booking_type: string | null
          commission_amount: number | null
          confirmed_at: string | null
          created_at: string | null
          customer_name: string | null
          customer_phone: string | null
          id: string | null
          payment_method: string | null
          status: string | null
          total_amount: number | null
        }
        Insert: {
          agent_id?: string | null
          booking_details?: Json | null
          booking_type?: string | null
          commission_amount?: number | null
          confirmed_at?: string | null
          created_at?: string | null
          customer_name?: string | null
          customer_phone?: never
          id?: string | null
          payment_method?: string | null
          status?: string | null
          total_amount?: number | null
        }
        Update: {
          agent_id?: string | null
          booking_details?: Json | null
          booking_type?: string | null
          commission_amount?: number | null
          confirmed_at?: string | null
          created_at?: string | null
          customer_name?: string | null
          customer_phone?: never
          id?: string | null
          payment_method?: string | null
          status?: string | null
          total_amount?: number | null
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
            referencedRelation: "agent_locations_public"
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
      agent_locations_public: {
        Row: {
          address: string | null
          agent_name: string | null
          commission_rate: number | null
          country: string | null
          created_at: string | null
          email: string | null
          id: string | null
          is_active: boolean | null
          location: string | null
          operating_hours: Json | null
          phone_number: string | null
          region: string | null
          services_offered: string[] | null
          updated_at: string | null
        }
        Insert: {
          address?: never
          agent_name?: string | null
          commission_rate?: number | null
          country?: string | null
          created_at?: string | null
          email?: never
          id?: string | null
          is_active?: boolean | null
          location?: string | null
          operating_hours?: Json | null
          phone_number?: never
          region?: string | null
          services_offered?: string[] | null
          updated_at?: string | null
        }
        Update: {
          address?: never
          agent_name?: string | null
          commission_rate?: number | null
          country?: string | null
          created_at?: string | null
          email?: never
          id?: string | null
          is_active?: boolean | null
          location?: string | null
          operating_hours?: Json | null
          phone_number?: never
          region?: string | null
          services_offered?: string[] | null
          updated_at?: string | null
        }
        Relationships: []
      }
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
      get_user_role: {
        Args: { user_id: string }
        Returns: Database["public"]["Enums"]["user_role"]
      }
      handle_failed_login: {
        Args: { client_ip: unknown; user_email: string }
        Returns: Json
      }
      is_account_locked: {
        Args: { client_ip: unknown; user_email: string }
        Returns: boolean
      }
      is_admin_or_moderator: {
        Args: { user_id: string }
        Returns: boolean
      }
      is_blacklisted: {
        Args: { check_type: string; check_value: string }
        Returns: boolean
      }
      log_security_event: {
        Args: { event_data?: Json; event_type: string; risk_level?: string }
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
      user_role: ["user", "host", "admin", "moderator"],
      verification_status: ["pending", "verified", "rejected"],
    },
  },
} as const
