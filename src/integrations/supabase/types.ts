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
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      creator_bank_info: {
        Row: {
          account_holder_name: string
          bank_country: string
          bic_swift: string
          created_at: string
          creator_id: string
          iban_encrypted: string
          iban_last4: string
          id: string
          is_verified: boolean | null
          updated_at: string
          verified_at: string | null
        }
        Insert: {
          account_holder_name: string
          bank_country: string
          bic_swift: string
          created_at?: string
          creator_id: string
          iban_encrypted: string
          iban_last4: string
          id?: string
          is_verified?: boolean | null
          updated_at?: string
          verified_at?: string | null
        }
        Update: {
          account_holder_name?: string
          bank_country?: string
          bic_swift?: string
          created_at?: string
          creator_id?: string
          iban_encrypted?: string
          iban_last4?: string
          id?: string
          is_verified?: boolean | null
          updated_at?: string
          verified_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "creator_bank_info_creator_id_fkey"
            columns: ["creator_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "creator_bank_info_creator_id_fkey"
            columns: ["creator_id"]
            isOneToOne: true
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      creator_forbidden_words: {
        Row: {
          created_at: string
          creator_id: string
          id: string
          word: string
        }
        Insert: {
          created_at?: string
          creator_id: string
          id?: string
          word: string
        }
        Update: {
          created_at?: string
          creator_id?: string
          id?: string
          word?: string
        }
        Relationships: [
          {
            foreignKeyName: "creator_forbidden_words_creator_id_fkey"
            columns: ["creator_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "creator_forbidden_words_creator_id_fkey"
            columns: ["creator_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      creator_gallery_photos: {
        Row: {
          caption: string | null
          created_at: string
          creator_id: string
          display_order: number
          id: string
          photo_url: string
          visibility: string
        }
        Insert: {
          caption?: string | null
          created_at?: string
          creator_id: string
          display_order?: number
          id?: string
          photo_url: string
          visibility?: string
        }
        Update: {
          caption?: string | null
          created_at?: string
          creator_id?: string
          display_order?: number
          id?: string
          photo_url?: string
          visibility?: string
        }
        Relationships: [
          {
            foreignKeyName: "creator_gallery_photos_creator_id_fkey"
            columns: ["creator_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "creator_gallery_photos_creator_id_fkey"
            columns: ["creator_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      creator_legal_info: {
        Row: {
          address_line1: string
          address_line2: string | null
          city: string
          country: string
          created_at: string
          creator_id: string
          date_of_birth: string
          first_name: string
          id: string
          is_verified: boolean | null
          last_name: string
          postal_code: string
          status: string
          tax_number: string | null
          updated_at: string
          verified_at: string | null
        }
        Insert: {
          address_line1: string
          address_line2?: string | null
          city: string
          country: string
          created_at?: string
          creator_id: string
          date_of_birth: string
          first_name: string
          id?: string
          is_verified?: boolean | null
          last_name: string
          postal_code: string
          status: string
          tax_number?: string | null
          updated_at?: string
          verified_at?: string | null
        }
        Update: {
          address_line1?: string
          address_line2?: string | null
          city?: string
          country?: string
          created_at?: string
          creator_id?: string
          date_of_birth?: string
          first_name?: string
          id?: string
          is_verified?: boolean | null
          last_name?: string
          postal_code?: string
          status?: string
          tax_number?: string | null
          updated_at?: string
          verified_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "creator_legal_info_creator_id_fkey"
            columns: ["creator_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "creator_legal_info_creator_id_fkey"
            columns: ["creator_id"]
            isOneToOne: true
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      creator_moderators: {
        Row: {
          created_at: string
          creator_id: string
          granted_at: string
          granted_by: string
          id: string
          user_id: string
        }
        Insert: {
          created_at?: string
          creator_id: string
          granted_at?: string
          granted_by: string
          id?: string
          user_id: string
        }
        Update: {
          created_at?: string
          creator_id?: string
          granted_at?: string
          granted_by?: string
          id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "creator_moderators_creator_id_fkey"
            columns: ["creator_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "creator_moderators_creator_id_fkey"
            columns: ["creator_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "creator_moderators_granted_by_fkey"
            columns: ["granted_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "creator_moderators_granted_by_fkey"
            columns: ["granted_by"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "creator_moderators_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "creator_moderators_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      creator_subscriptions: {
        Row: {
          cancelled_at: string | null
          created_at: string
          creator_id: string
          expires_at: string | null
          id: string
          is_active: boolean
          started_at: string
          status: string | null
          subscriber_id: string
        }
        Insert: {
          cancelled_at?: string | null
          created_at?: string
          creator_id: string
          expires_at?: string | null
          id?: string
          is_active?: boolean
          started_at?: string
          status?: string | null
          subscriber_id: string
        }
        Update: {
          cancelled_at?: string | null
          created_at?: string
          creator_id?: string
          expires_at?: string | null
          id?: string
          is_active?: boolean
          started_at?: string
          status?: string | null
          subscriber_id?: string
        }
        Relationships: []
      }
      data_requests: {
        Row: {
          created_at: string
          id: string
          notes: string | null
          processed_at: string | null
          request_type: string
          requested_at: string
          status: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          notes?: string | null
          processed_at?: string | null
          request_type: string
          requested_at?: string
          status?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          notes?: string | null
          processed_at?: string | null
          request_type?: string
          requested_at?: string
          status?: string
          user_id?: string
        }
        Relationships: []
      }
      donation_events: {
        Row: {
          amount: number
          created_at: string
          creator_id: string
          donor_id: string
          id: string
          transaction_id: string
        }
        Insert: {
          amount: number
          created_at?: string
          creator_id: string
          donor_id: string
          id?: string
          transaction_id: string
        }
        Update: {
          amount?: number
          created_at?: string
          creator_id?: string
          donor_id?: string
          id?: string
          transaction_id?: string
        }
        Relationships: []
      }
      koi_transactions: {
        Row: {
          amount: number
          balance_after: number
          balance_before: number
          created_at: string
          id: string
          metadata: Json | null
          type: Database["public"]["Enums"]["koi_transaction_type"]
          user_id: string
        }
        Insert: {
          amount: number
          balance_after: number
          balance_before: number
          created_at?: string
          id?: string
          metadata?: Json | null
          type: Database["public"]["Enums"]["koi_transaction_type"]
          user_id: string
        }
        Update: {
          amount?: number
          balance_after?: number
          balance_before?: number
          created_at?: string
          id?: string
          metadata?: Json | null
          type?: Database["public"]["Enums"]["koi_transaction_type"]
          user_id?: string
        }
        Relationships: []
      }
      live_messages: {
        Row: {
          created_at: string
          id: string
          live_id: string
          message: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          live_id: string
          message: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          live_id?: string
          message?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "live_messages_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "live_messages_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      live_muted_users: {
        Row: {
          created_at: string
          id: string
          live_id: string
          muted_at: string
          muted_by: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          live_id: string
          muted_at?: string
          muted_by: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          live_id?: string
          muted_at?: string
          muted_by?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "live_muted_users_live_id_fkey"
            columns: ["live_id"]
            isOneToOne: false
            referencedRelation: "lives"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "live_muted_users_muted_by_fkey"
            columns: ["muted_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "live_muted_users_muted_by_fkey"
            columns: ["muted_by"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "live_muted_users_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "live_muted_users_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      live_summaries: {
        Row: {
          avg_watch_time_seconds: number | null
          biggest_donation: number | null
          created_at: string
          creator_id: string
          description: string | null
          desktop_viewers: number | null
          duration_seconds: number | null
          ended_at: string | null
          engagement_score: string | null
          generosity_score: string | null
          id: string
          level_after: number | null
          level_before: number | null
          live_id: string
          live_type: string
          mobile_viewers: number | null
          new_followers: number | null
          peak_activity_timestamps: Json | null
          peak_viewers: number | null
          recommendations: Json | null
          started_at: string | null
          tablet_viewers: number | null
          title: string
          top_donors: Json | null
          total_coins_received: number | null
          total_credits_earned: number | null
          total_donations_count: number | null
          total_messages: number | null
          unique_chatters: number | null
          unique_viewers: number | null
          xp_after: number | null
          xp_before: number | null
        }
        Insert: {
          avg_watch_time_seconds?: number | null
          biggest_donation?: number | null
          created_at?: string
          creator_id: string
          description?: string | null
          desktop_viewers?: number | null
          duration_seconds?: number | null
          ended_at?: string | null
          engagement_score?: string | null
          generosity_score?: string | null
          id?: string
          level_after?: number | null
          level_before?: number | null
          live_id: string
          live_type: string
          mobile_viewers?: number | null
          new_followers?: number | null
          peak_activity_timestamps?: Json | null
          peak_viewers?: number | null
          recommendations?: Json | null
          started_at?: string | null
          tablet_viewers?: number | null
          title: string
          top_donors?: Json | null
          total_coins_received?: number | null
          total_credits_earned?: number | null
          total_donations_count?: number | null
          total_messages?: number | null
          unique_chatters?: number | null
          unique_viewers?: number | null
          xp_after?: number | null
          xp_before?: number | null
        }
        Update: {
          avg_watch_time_seconds?: number | null
          biggest_donation?: number | null
          created_at?: string
          creator_id?: string
          description?: string | null
          desktop_viewers?: number | null
          duration_seconds?: number | null
          ended_at?: string | null
          engagement_score?: string | null
          generosity_score?: string | null
          id?: string
          level_after?: number | null
          level_before?: number | null
          live_id?: string
          live_type?: string
          mobile_viewers?: number | null
          new_followers?: number | null
          peak_activity_timestamps?: Json | null
          peak_viewers?: number | null
          recommendations?: Json | null
          started_at?: string | null
          tablet_viewers?: number | null
          title?: string
          top_donors?: Json | null
          total_coins_received?: number | null
          total_credits_earned?: number | null
          total_donations_count?: number | null
          total_messages?: number | null
          unique_chatters?: number | null
          unique_viewers?: number | null
          xp_after?: number | null
          xp_before?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "live_summaries_live_id_fkey"
            columns: ["live_id"]
            isOneToOne: true
            referencedRelation: "lives"
            referencedColumns: ["id"]
          },
        ]
      }
      live_technical_feedback: {
        Row: {
          created_at: string
          creator_id: string
          description: string | null
          id: string
          live_id: string
          problem_type: string
          timing: string | null
        }
        Insert: {
          created_at?: string
          creator_id: string
          description?: string | null
          id?: string
          live_id: string
          problem_type: string
          timing?: string | null
        }
        Update: {
          created_at?: string
          creator_id?: string
          description?: string | null
          id?: string
          live_id?: string
          problem_type?: string
          timing?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "live_technical_feedback_live_id_fkey"
            columns: ["live_id"]
            isOneToOne: true
            referencedRelation: "lives"
            referencedColumns: ["id"]
          },
        ]
      }
      live_viewers: {
        Row: {
          created_at: string
          device_type: string | null
          duration_seconds: number | null
          id: string
          joined_at: string
          left_at: string | null
          live_id: string
          session_id: string
          user_id: string | null
        }
        Insert: {
          created_at?: string
          device_type?: string | null
          duration_seconds?: number | null
          id?: string
          joined_at?: string
          left_at?: string | null
          live_id: string
          session_id: string
          user_id?: string | null
        }
        Update: {
          created_at?: string
          device_type?: string | null
          duration_seconds?: number | null
          id?: string
          joined_at?: string
          left_at?: string | null
          live_id?: string
          session_id?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "live_viewers_live_id_fkey"
            columns: ["live_id"]
            isOneToOne: false
            referencedRelation: "lives"
            referencedColumns: ["id"]
          },
        ]
      }
      lives: {
        Row: {
          audio_enabled: boolean
          chat_enabled: boolean
          created_at: string
          creator_id: string
          description: string | null
          duration_seconds: number | null
          ended_at: string | null
          estimated_duration_minutes: number | null
          id: string
          mirror_enabled: boolean
          mute_by_default: boolean
          peak_viewers: number
          scheduled_at: string | null
          slow_chat_enabled: boolean
          started_at: string | null
          status: Database["public"]["Enums"]["live_status"]
          tags: string[] | null
          title: string
          total_coins_received: number
          type: Database["public"]["Enums"]["live_type"]
          video_enabled: boolean
          viewer_count: number
        }
        Insert: {
          audio_enabled?: boolean
          chat_enabled?: boolean
          created_at?: string
          creator_id: string
          description?: string | null
          duration_seconds?: number | null
          ended_at?: string | null
          estimated_duration_minutes?: number | null
          id?: string
          mirror_enabled?: boolean
          mute_by_default?: boolean
          peak_viewers?: number
          scheduled_at?: string | null
          slow_chat_enabled?: boolean
          started_at?: string | null
          status?: Database["public"]["Enums"]["live_status"]
          tags?: string[] | null
          title: string
          total_coins_received?: number
          type?: Database["public"]["Enums"]["live_type"]
          video_enabled?: boolean
          viewer_count?: number
        }
        Update: {
          audio_enabled?: boolean
          chat_enabled?: boolean
          created_at?: string
          creator_id?: string
          description?: string | null
          duration_seconds?: number | null
          ended_at?: string | null
          estimated_duration_minutes?: number | null
          id?: string
          mirror_enabled?: boolean
          mute_by_default?: boolean
          peak_viewers?: number
          scheduled_at?: string | null
          slow_chat_enabled?: boolean
          started_at?: string | null
          status?: Database["public"]["Enums"]["live_status"]
          tags?: string[] | null
          title?: string
          total_coins_received?: number
          type?: Database["public"]["Enums"]["live_type"]
          video_enabled?: boolean
          viewer_count?: number
        }
        Relationships: [
          {
            foreignKeyName: "lives_creator_id_fkey"
            columns: ["creator_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lives_creator_id_fkey"
            columns: ["creator_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      login_history: {
        Row: {
          created_at: string
          device_type: string | null
          id: string
          ip_address: string | null
          is_current: boolean | null
          location_city: string | null
          location_country: string | null
          logged_in_at: string
          session_id: string | null
          user_agent: string | null
          user_id: string
        }
        Insert: {
          created_at?: string
          device_type?: string | null
          id?: string
          ip_address?: string | null
          is_current?: boolean | null
          location_city?: string | null
          location_country?: string | null
          logged_in_at?: string
          session_id?: string | null
          user_agent?: string | null
          user_id: string
        }
        Update: {
          created_at?: string
          device_type?: string | null
          id?: string
          ip_address?: string | null
          is_current?: boolean | null
          location_city?: string | null
          location_country?: string | null
          logged_in_at?: string
          session_id?: string | null
          user_agent?: string | null
          user_id?: string
        }
        Relationships: []
      }
      notification_settings: {
        Row: {
          created_at: string
          creator_live: boolean
          id: string
          in_app_enabled: boolean
          koi_coins_purchase: boolean
          push_enabled: boolean
          scheduled_live: boolean
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          creator_live?: boolean
          id?: string
          in_app_enabled?: boolean
          koi_coins_purchase?: boolean
          push_enabled?: boolean
          scheduled_live?: boolean
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          creator_live?: boolean
          id?: string
          in_app_enabled?: boolean
          koi_coins_purchase?: boolean
          push_enabled?: boolean
          scheduled_live?: boolean
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "notification_settings_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notification_settings_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      private_messages: {
        Row: {
          amount_paid: number
          created_at: string
          creator_id: string
          id: string
          is_creator_reply: boolean
          is_first_message: boolean
          is_read: boolean
          message: string
          sender_id: string
        }
        Insert: {
          amount_paid: number
          created_at?: string
          creator_id: string
          id?: string
          is_creator_reply?: boolean
          is_first_message?: boolean
          is_read?: boolean
          message: string
          sender_id: string
        }
        Update: {
          amount_paid?: number
          created_at?: string
          creator_id?: string
          id?: string
          is_creator_reply?: boolean
          is_first_message?: boolean
          is_read?: boolean
          message?: string
          sender_id?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          bio: string | null
          content_preference: Database["public"]["Enums"]["content_preference"]
          cover_photo_url: string | null
          created_at: string
          creator_activated_at: string | null
          creator_bio: string | null
          creator_country: string | null
          creator_description: string | null
          creator_gender: Database["public"]["Enums"]["creator_gender"] | null
          creator_tags: string[] | null
          date_of_birth: string | null
          first_message_discount_enabled: boolean | null
          first_message_price: number | null
          id: string
          is_creator: boolean
          koi_coins: number
          koi_credits: number
          last_profile_edit_at: string | null
          message_price: number | null
          messaging_enabled: boolean | null
          no_ads_expires_at: string | null
          no_ads_lifetime: boolean | null
          subscription_price: number | null
          subscriptions_enabled: boolean | null
          tip_note_private_price: number | null
          tip_note_public_price: number | null
          tip_notes_enabled: boolean | null
          total_coins_received: number
          total_xp: number
          username: string
        }
        Insert: {
          avatar_url?: string | null
          bio?: string | null
          content_preference?: Database["public"]["Enums"]["content_preference"]
          cover_photo_url?: string | null
          created_at?: string
          creator_activated_at?: string | null
          creator_bio?: string | null
          creator_country?: string | null
          creator_description?: string | null
          creator_gender?: Database["public"]["Enums"]["creator_gender"] | null
          creator_tags?: string[] | null
          date_of_birth?: string | null
          first_message_discount_enabled?: boolean | null
          first_message_price?: number | null
          id: string
          is_creator?: boolean
          koi_coins?: number
          koi_credits?: number
          last_profile_edit_at?: string | null
          message_price?: number | null
          messaging_enabled?: boolean | null
          no_ads_expires_at?: string | null
          no_ads_lifetime?: boolean | null
          subscription_price?: number | null
          subscriptions_enabled?: boolean | null
          tip_note_private_price?: number | null
          tip_note_public_price?: number | null
          tip_notes_enabled?: boolean | null
          total_coins_received?: number
          total_xp?: number
          username: string
        }
        Update: {
          avatar_url?: string | null
          bio?: string | null
          content_preference?: Database["public"]["Enums"]["content_preference"]
          cover_photo_url?: string | null
          created_at?: string
          creator_activated_at?: string | null
          creator_bio?: string | null
          creator_country?: string | null
          creator_description?: string | null
          creator_gender?: Database["public"]["Enums"]["creator_gender"] | null
          creator_tags?: string[] | null
          date_of_birth?: string | null
          first_message_discount_enabled?: boolean | null
          first_message_price?: number | null
          id?: string
          is_creator?: boolean
          koi_coins?: number
          koi_credits?: number
          last_profile_edit_at?: string | null
          message_price?: number | null
          messaging_enabled?: boolean | null
          no_ads_expires_at?: string | null
          no_ads_lifetime?: boolean | null
          subscription_price?: number | null
          subscriptions_enabled?: boolean | null
          tip_note_private_price?: number | null
          tip_note_public_price?: number | null
          tip_notes_enabled?: boolean | null
          total_coins_received?: number
          total_xp?: number
          username?: string
        }
        Relationships: []
      }
      tip_notes: {
        Row: {
          amount: number
          created_at: string
          creator_id: string
          id: string
          is_private: boolean
          live_id: string
          message: string
          sender_id: string
        }
        Insert: {
          amount: number
          created_at?: string
          creator_id: string
          id?: string
          is_private?: boolean
          live_id: string
          message: string
          sender_id: string
        }
        Update: {
          amount?: number
          created_at?: string
          creator_id?: string
          id?: string
          is_private?: boolean
          live_id?: string
          message?: string
          sender_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "tip_notes_live_id_fkey"
            columns: ["live_id"]
            isOneToOne: false
            referencedRelation: "lives"
            referencedColumns: ["id"]
          },
        ]
      }
      user_blocks: {
        Row: {
          blocked_user_id: string
          blocker_id: string
          created_at: string
          id: string
        }
        Insert: {
          blocked_user_id: string
          blocker_id: string
          created_at?: string
          id?: string
        }
        Update: {
          blocked_user_id?: string
          blocker_id?: string
          created_at?: string
          id?: string
        }
        Relationships: []
      }
      user_consents: {
        Row: {
          accepted: boolean
          accepted_at: string | null
          consent_type: string
          created_at: string
          id: string
          updated_at: string
          user_id: string
          version: string | null
          withdrawn_at: string | null
        }
        Insert: {
          accepted?: boolean
          accepted_at?: string | null
          consent_type: string
          created_at?: string
          id?: string
          updated_at?: string
          user_id: string
          version?: string | null
          withdrawn_at?: string | null
        }
        Update: {
          accepted?: boolean
          accepted_at?: string | null
          consent_type?: string
          created_at?: string
          id?: string
          updated_at?: string
          user_id?: string
          version?: string | null
          withdrawn_at?: string | null
        }
        Relationships: []
      }
      user_favorites: {
        Row: {
          created_at: string
          creator_id: string
          id: string
          user_id: string
        }
        Insert: {
          created_at?: string
          creator_id: string
          id?: string
          user_id: string
        }
        Update: {
          created_at?: string
          creator_id?: string
          id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_favorites_creator_id_fkey"
            columns: ["creator_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_favorites_creator_id_fkey"
            columns: ["creator_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_favorites_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_favorites_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      user_reports: {
        Row: {
          additional_details: string | null
          created_at: string
          id: string
          reason: Database["public"]["Enums"]["report_reason"]
          reported_user_id: string
          reported_user_type: string
          reporter_id: string
        }
        Insert: {
          additional_details?: string | null
          created_at?: string
          id?: string
          reason: Database["public"]["Enums"]["report_reason"]
          reported_user_id: string
          reported_user_type?: string
          reporter_id: string
        }
        Update: {
          additional_details?: string | null
          created_at?: string
          id?: string
          reason?: Database["public"]["Enums"]["report_reason"]
          reported_user_id?: string
          reported_user_type?: string
          reporter_id?: string
        }
        Relationships: []
      }
      withdrawal_requests: {
        Row: {
          amount_credits: number
          amount_euros: number
          created_at: string
          creator_id: string
          id: string
          paid_at: string | null
          processed_at: string | null
          rejection_reason: string | null
          requested_at: string
          status: string
        }
        Insert: {
          amount_credits: number
          amount_euros: number
          created_at?: string
          creator_id: string
          id?: string
          paid_at?: string | null
          processed_at?: string | null
          rejection_reason?: string | null
          requested_at?: string
          status?: string
        }
        Update: {
          amount_credits?: number
          amount_euros?: number
          created_at?: string
          creator_id?: string
          id?: string
          paid_at?: string | null
          processed_at?: string | null
          rejection_reason?: string | null
          requested_at?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "withdrawal_requests_creator_id_fkey"
            columns: ["creator_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "withdrawal_requests_creator_id_fkey"
            columns: ["creator_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      public_profiles: {
        Row: {
          avatar_url: string | null
          bio: string | null
          cover_photo_url: string | null
          created_at: string | null
          creator_activated_at: string | null
          creator_bio: string | null
          creator_description: string | null
          creator_tags: string[] | null
          id: string | null
          is_creator: boolean | null
          subscription_price: number | null
          subscriptions_enabled: boolean | null
          total_xp: number | null
          username: string | null
        }
        Insert: {
          avatar_url?: string | null
          bio?: string | null
          cover_photo_url?: string | null
          created_at?: string | null
          creator_activated_at?: string | null
          creator_bio?: string | null
          creator_description?: string | null
          creator_tags?: string[] | null
          id?: string | null
          is_creator?: boolean | null
          subscription_price?: number | null
          subscriptions_enabled?: boolean | null
          total_xp?: number | null
          username?: string | null
        }
        Update: {
          avatar_url?: string | null
          bio?: string | null
          cover_photo_url?: string | null
          created_at?: string | null
          creator_activated_at?: string | null
          creator_bio?: string | null
          creator_description?: string | null
          creator_tags?: string[] | null
          id?: string | null
          is_creator?: boolean | null
          subscription_price?: number | null
          subscriptions_enabled?: boolean | null
          total_xp?: number | null
          username?: string | null
        }
        Relationships: []
      }
    }
    Functions: {
      add_koi_coins: {
        Args: {
          p_amount: number
          p_metadata?: Json
          p_type?: Database["public"]["Enums"]["koi_transaction_type"]
          p_user_id: string
        }
        Returns: {
          new_balance: number
          transaction_id: string
        }[]
      }
      cancel_subscription: { Args: { p_creator_id: string }; Returns: boolean }
      check_forbidden_words: {
        Args: { p_creator_id: string; p_message: string }
        Returns: boolean
      }
      count_subscriber_photos: {
        Args: { p_creator_id: string }
        Returns: number
      }
      creator_reply_message: {
        Args: { p_message: string; p_sender_id: string }
        Returns: {
          message_id: string
        }[]
      }
      decrement_viewer_count: {
        Args: { p_live_id: string }
        Returns: undefined
      }
      end_live: {
        Args: { p_live_id: string }
        Returns: {
          coins: number
          duration: number
          viewers: number
        }[]
      }
      get_message_price: {
        Args: { p_creator_id: string; p_sender_id: string }
        Returns: number
      }
      has_active_live: { Args: { p_creator_id: string }; Returns: boolean }
      has_active_subscription: {
        Args: { p_creator_id: string; p_subscriber_id: string }
        Returns: boolean
      }
      increment_viewer_count: {
        Args: { p_live_id: string }
        Returns: undefined
      }
      is_blocked: {
        Args: { checker_id: string; target_id: string }
        Returns: boolean
      }
      is_blocked_by: { Args: { target_id: string }; Returns: boolean }
      is_first_message: {
        Args: { p_creator_id: string; p_sender_id: string }
        Returns: boolean
      }
      is_moderator: {
        Args: { p_creator_id: string; p_user_id: string }
        Returns: boolean
      }
      is_muted_in_live: {
        Args: { p_live_id: string; p_user_id: string }
        Returns: boolean
      }
      is_subscribed_to: { Args: { creator: string }; Returns: boolean }
      request_withdrawal: {
        Args: { p_amount_credits: number }
        Returns: {
          amount_euros: number
          withdrawal_id: string
        }[]
      }
      send_paid_message: {
        Args: { p_creator_id: string; p_message: string }
        Returns: {
          amount_charged: number
          message_id: string
        }[]
      }
      spend_koi_coins: {
        Args: {
          p_amount: number
          p_metadata?: Json
          p_type?: Database["public"]["Enums"]["koi_transaction_type"]
          p_user_id: string
        }
        Returns: {
          new_balance: number
          transaction_id: string
        }[]
      }
      start_live: { Args: { p_live_id: string }; Returns: boolean }
      subscribe_to_creator: {
        Args: { p_creator_id: string }
        Returns: {
          expires_at: string
          subscription_id: string
        }[]
      }
      unaccent: { Args: { "": string }; Returns: string }
    }
    Enums: {
      content_preference: "female" | "male" | "both"
      creator_gender: "female" | "male"
      koi_transaction_type:
        | "purchase"
        | "tip_sent"
        | "tip_received"
        | "bonus"
        | "refund"
      live_status: "scheduled" | "preparing" | "live" | "ended"
      live_type: "video" | "audio"
      report_reason:
        | "inappropriate_content"
        | "abusive_behavior"
        | "harassment"
        | "spam"
        | "other"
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
      content_preference: ["female", "male", "both"],
      creator_gender: ["female", "male"],
      koi_transaction_type: [
        "purchase",
        "tip_sent",
        "tip_received",
        "bonus",
        "refund",
      ],
      live_status: ["scheduled", "preparing", "live", "ended"],
      live_type: ["video", "audio"],
      report_reason: [
        "inappropriate_content",
        "abusive_behavior",
        "harassment",
        "spam",
        "other",
      ],
    },
  },
} as const
