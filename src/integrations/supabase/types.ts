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
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      account_suspensions: {
        Row: {
          created_at: string
          created_by: string
          reason: string
          until: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by: string
          reason: string
          until?: string | null
          user_id: string
        }
        Update: {
          created_at?: string
          created_by?: string
          reason?: string
          until?: string | null
          user_id?: string
        }
        Relationships: []
      }
      admin_audit_log: {
        Row: {
          action: string
          admin_id: string
          created_at: string
          details: NonNullable<Json>
          id: string
          target: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          admin_id: string
          created_at?: string
          details?: NonNullable<Json>
          id?: string
          target?: string | null
        }
        Update: {
          action?: string
          admin_id?: string
          created_at?: string
          details?: NonNullable<Json>
          id?: string
          target?: string | null
        }
        Relationships: []
      }
      admin_broadcasts: {
        Row: {
          body: string
          created_at: string
          created_by: string
          id: string
          title: string
        }
        ComputedFields: never
        Insert: {
          body: string
          created_at?: string
          created_by: string
          id?: string
          title: string
        }
        Update: {
          body?: string
          created_at?: string
          created_by?: string
          id?: string
          title?: string
        }
        Relationships: []
      }
      ai_conversations: {
        Row: {
          created_at: string
          id: string
          last_message_at: string
          title: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          last_message_at?: string
          title?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          last_message_at?: string
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      ai_message_feedback: {
        Row: {
          conversation_id: string | null
          created_at: string
          id: string
          message_id: string
          rating: string
          reason: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          conversation_id?: string | null
          created_at?: string
          id?: string
          message_id: string
          rating: string
          reason?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          conversation_id?: string | null
          created_at?: string
          id?: string
          message_id?: string
          rating?: string
          reason?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      ai_messages: {
        Row: {
          attachments: NonNullable<Json>
          content: string | null
          conversation_id: string
          created_at: string
          id: string
          image_url: string | null
          role: string
        }
        ComputedFields: never
        Insert: {
          attachments?: NonNullable<Json>
          content?: string | null
          conversation_id: string
          created_at?: string
          id?: string
          image_url?: string | null
          role: string
        }
        Update: {
          attachments?: NonNullable<Json>
          content?: string | null
          conversation_id?: string
          created_at?: string
          id?: string
          image_url?: string | null
          role?: string
        }
        Relationships: [
          {
            foreignKeyName: "ai_messages_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "ai_conversations"
            referencedColumns: ["id"]
          },
        ]
      }
      ai_premium_subscriptions: {
        Row: {
          amount: number
          created_at: string
          expires_at: string
          id: string
          idempotency_key: string | null
          paid_with: string
          plan: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string
          expires_at: string
          id?: string
          idempotency_key?: string | null
          paid_with: string
          plan: string
          user_id: string
        }
        Update: {
          amount?: number
          created_at?: string
          expires_at?: string
          id?: string
          idempotency_key?: string | null
          paid_with?: string
          plan?: string
          user_id?: string
        }
        Relationships: []
      }
      ai_usage_daily: {
        Row: {
          count: number
          day: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          count?: number
          day?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          count?: number
          day?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      airtime_topups: {
        Row: {
          amount: number
          created_at: string
          id: string
          idempotency_key: string
          phone: string
          status: string
          user_id: string
          wallet_transaction_id: string | null
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string
          id?: string
          idempotency_key: string
          phone: string
          status?: string
          user_id: string
          wallet_transaction_id?: string | null
        }
        Update: {
          amount?: number
          created_at?: string
          id?: string
          idempotency_key?: string
          phone?: string
          status?: string
          user_id?: string
          wallet_transaction_id?: string | null
        }
        Relationships: []
      }
      app_error_logs: {
        Row: {
          asset: string
          browser: string
          bucket: string
          code: string
          fingerprint: string
          first_seen: string
          id: string
          last_seen: string
          occurrences: number
          online: boolean
          page: string
          platform: string
          release: string
          source: string
          stage: string
        }
        ComputedFields: never
        Insert: {
          asset?: string
          browser: string
          bucket: string
          code: string
          fingerprint: string
          first_seen?: string
          id?: string
          last_seen?: string
          occurrences?: number
          online?: boolean
          page: string
          platform: string
          release?: string
          source?: string
          stage: string
        }
        Update: {
          asset?: string
          browser?: string
          bucket?: string
          code?: string
          fingerprint?: string
          first_seen?: string
          id?: string
          last_seen?: string
          occurrences?: number
          online?: boolean
          page?: string
          platform?: string
          release?: string
          source?: string
          stage?: string
        }
        Relationships: []
      }
      app_settings: {
        Row: {
          key: string
          updated_at: string
          updated_by: string | null
          value: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          key: string
          updated_at?: string
          updated_by?: string | null
          value: NonNullable<Json>
        }
        Update: {
          key?: string
          updated_at?: string
          updated_by?: string | null
          value?: NonNullable<Json>
        }
        Relationships: []
      }
      bonus_budget: {
        Row: {
          bonus_amount: number
          cap: number
          id: number
          spent: number
        }
        ComputedFields: never
        Insert: {
          bonus_amount?: number
          cap?: number
          id?: number
          spent?: number
        }
        Update: {
          bonus_amount?: number
          cap?: number
          id?: number
          spent?: number
        }
        Relationships: []
      }
      call_logs: {
        Row: {
          call_type: string
          caller_id: string
          created_at: string
          duration_seconds: number | null
          ended_at: string | null
          id: string
          receiver_accepted: boolean
          receiver_id: string
          room_id: string | null
          started_at: string
          status: string
        }
        ComputedFields: never
        Insert: {
          call_type: string
          caller_id: string
          created_at?: string
          duration_seconds?: number | null
          ended_at?: string | null
          id?: string
          receiver_accepted?: boolean
          receiver_id: string
          room_id?: string | null
          started_at?: string
          status?: string
        }
        Update: {
          call_type?: string
          caller_id?: string
          created_at?: string
          duration_seconds?: number | null
          ended_at?: string | null
          id?: string
          receiver_accepted?: boolean
          receiver_id?: string
          room_id?: string | null
          started_at?: string
          status?: string
        }
        Relationships: []
      }
      channel_post_comments: {
        Row: {
          author_id: string
          channel_id: string
          created_at: string
          id: string
          post_id: string
          text: string
        }
        ComputedFields: never
        Insert: {
          author_id: string
          channel_id: string
          created_at?: string
          id?: string
          post_id: string
          text: string
        }
        Update: {
          author_id?: string
          channel_id?: string
          created_at?: string
          id?: string
          post_id?: string
          text?: string
        }
        Relationships: [
          {
            foreignKeyName: "channel_post_comments_channel_id_fkey"
            columns: ["channel_id"]
            isOneToOne: false
            referencedRelation: "channels"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "channel_post_comments_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "channel_posts"
            referencedColumns: ["id"]
          },
        ]
      }
      channel_posts: {
        Row: {
          channel_id: string
          comments_count: number
          comments_enabled: boolean
          content: string
          created_at: string
          edited: boolean
          id: string
          reactions: NonNullable<Json>
          sender_id: string
          sender_name: string
          type: string
          views: number
        }
        ComputedFields: never
        Insert: {
          channel_id: string
          comments_count?: number
          comments_enabled?: boolean
          content?: string
          created_at?: string
          edited?: boolean
          id: string
          reactions?: NonNullable<Json>
          sender_id: string
          sender_name?: string
          type?: string
          views?: number
        }
        Update: {
          channel_id?: string
          comments_count?: number
          comments_enabled?: boolean
          content?: string
          created_at?: string
          edited?: boolean
          id?: string
          reactions?: NonNullable<Json>
          sender_id?: string
          sender_name?: string
          type?: string
          views?: number
        }
        Relationships: [
          {
            foreignKeyName: "channel_posts_channel_id_fkey"
            columns: ["channel_id"]
            isOneToOne: false
            referencedRelation: "channels"
            referencedColumns: ["id"]
          },
        ]
      }
      channel_subscribers: {
        Row: {
          channel_id: string
          created_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          channel_id: string
          created_at?: string
          user_id: string
        }
        Update: {
          channel_id?: string
          created_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "channel_subscribers_channel_id_fkey"
            columns: ["channel_id"]
            isOneToOne: false
            referencedRelation: "channels"
            referencedColumns: ["id"]
          },
        ]
      }
      channels: {
        Row: {
          avatar_color: string
          created_at: string
          created_by: string
          description: string
          id: string
          is_public: boolean
          link: string | null
          name: string
          pinned_message_id: string | null
          subscriber_count: number
          username: string | null
        }
        ComputedFields: never
        Insert: {
          avatar_color?: string
          created_at?: string
          created_by: string
          description?: string
          id: string
          is_public?: boolean
          link?: string | null
          name: string
          pinned_message_id?: string | null
          subscriber_count?: number
          username?: string | null
        }
        Update: {
          avatar_color?: string
          created_at?: string
          created_by?: string
          description?: string
          id?: string
          is_public?: boolean
          link?: string | null
          name?: string
          pinned_message_id?: string | null
          subscriber_count?: number
          username?: string | null
        }
        Relationships: []
      }
      chat_folder_acceptances: {
        Row: {
          folder_id: string | null
          invite_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          folder_id?: string | null
          invite_id: string
          user_id: string
        }
        Update: {
          folder_id?: string | null
          invite_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "chat_folder_acceptances_folder_id_fkey"
            columns: ["folder_id"]
            isOneToOne: false
            referencedRelation: "chat_folders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "chat_folder_acceptances_invite_id_fkey"
            columns: ["invite_id"]
            isOneToOne: false
            referencedRelation: "chat_folder_invites"
            referencedColumns: ["id"]
          },
        ]
      }
      chat_folder_invite_grants: {
        Row: {
          invite_id: string
          item_id: string
          kind: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          invite_id: string
          item_id: string
          kind: string
          user_id: string
        }
        Update: {
          invite_id?: string
          item_id?: string
          kind?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "chat_folder_invite_grants_invite_id_fkey"
            columns: ["invite_id"]
            isOneToOne: false
            referencedRelation: "chat_folder_invites"
            referencedColumns: ["id"]
          },
        ]
      }
      chat_folder_invite_items: {
        Row: {
          invite_id: string
          item_id: string
          kind: string
        }
        ComputedFields: never
        Insert: {
          invite_id: string
          item_id: string
          kind: string
        }
        Update: {
          invite_id?: string
          item_id?: string
          kind?: string
        }
        Relationships: [
          {
            foreignKeyName: "chat_folder_invite_items_invite_id_fkey"
            columns: ["invite_id"]
            isOneToOne: false
            referencedRelation: "chat_folder_invites"
            referencedColumns: ["id"]
          },
        ]
      }
      chat_folder_invites: {
        Row: {
          created_at: string
          folder_id: string
          id: string
          revoked_at: string | null
          token: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          folder_id: string
          id?: string
          revoked_at?: string | null
          token?: string
        }
        Update: {
          created_at?: string
          folder_id?: string
          id?: string
          revoked_at?: string | null
          token?: string
        }
        Relationships: [
          {
            foreignKeyName: "chat_folder_invites_folder_id_fkey"
            columns: ["folder_id"]
            isOneToOne: false
            referencedRelation: "chat_folders"
            referencedColumns: ["id"]
          },
        ]
      }
      chat_folder_items: {
        Row: {
          folder_id: string
          item_id: string
          kind: string
        }
        ComputedFields: never
        Insert: {
          folder_id: string
          item_id: string
          kind: string
        }
        Update: {
          folder_id?: string
          item_id?: string
          kind?: string
        }
        Relationships: [
          {
            foreignKeyName: "chat_folder_items_folder_id_fkey"
            columns: ["folder_id"]
            isOneToOne: false
            referencedRelation: "chat_folders"
            referencedColumns: ["id"]
          },
        ]
      }
      chat_folders: {
        Row: {
          color: string
          created_at: string
          icon: string
          id: string
          name: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          color?: string
          created_at?: string
          icon?: string
          id: string
          name: string
          user_id: string
        }
        Update: {
          color?: string
          created_at?: string
          icon?: string
          id?: string
          name?: string
          user_id?: string
        }
        Relationships: []
      }
      chat_locks: {
        Row: {
          chat_id: string
          created_at: string
          pin_hash: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          chat_id: string
          created_at?: string
          pin_hash: string
          user_id: string
        }
        Update: {
          chat_id?: string
          created_at?: string
          pin_hash?: string
          user_id?: string
        }
        Relationships: []
      }
      chats: {
        Row: {
          created_at: string
          id: string
          last_message: string | null
          last_message_time: string | null
          last_sender_id: string | null
          participant_1: string
          participant_2: string
          unread_count_1: number | null
          unread_count_2: number | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          last_message?: string | null
          last_message_time?: string | null
          last_sender_id?: string | null
          participant_1: string
          participant_2: string
          unread_count_1?: number | null
          unread_count_2?: number | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          last_message?: string | null
          last_message_time?: string | null
          last_sender_id?: string | null
          participant_1?: string
          participant_2?: string
          unread_count_1?: number | null
          unread_count_2?: number | null
          updated_at?: string
        }
        Relationships: []
      }
      crypto_deposits: {
        Row: {
          amount_usd: number
          created_at: string
          id: string
          invoice_url: string | null
          pay_currency: string | null
          provider_invoice_id: string | null
          status: string
          updated_at: string
          user_id: string
          wallet_transaction_id: string
        }
        ComputedFields: never
        Insert: {
          amount_usd: number
          created_at?: string
          id?: string
          invoice_url?: string | null
          pay_currency?: string | null
          provider_invoice_id?: string | null
          status?: string
          updated_at?: string
          user_id: string
          wallet_transaction_id: string
        }
        Update: {
          amount_usd?: number
          created_at?: string
          id?: string
          invoice_url?: string | null
          pay_currency?: string | null
          provider_invoice_id?: string | null
          status?: string
          updated_at?: string
          user_id?: string
          wallet_transaction_id?: string
        }
        Relationships: []
      }
      device_tokens: {
        Row: {
          created_at: string
          id: string
          platform: string
          token: string
          updated_at: string
          user_agent: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          platform?: string
          token: string
          updated_at?: string
          user_agent?: string | null
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          platform?: string
          token?: string
          updated_at?: string
          user_agent?: string | null
          user_id?: string
        }
        Relationships: []
      }
      email_2fa_attempts: {
        Row: {
          failed_count: number
          last_sent_at: string | null
          user_id: string
          window_start: string
        }
        ComputedFields: never
        Insert: {
          failed_count?: number
          last_sent_at?: string | null
          user_id: string
          window_start?: string
        }
        Update: {
          failed_count?: number
          last_sent_at?: string | null
          user_id?: string
          window_start?: string
        }
        Relationships: []
      }
      etok_blocked_users: {
        Row: {
          blocked_at: string
          blocked_id: string
          blocker_id: string
        }
        ComputedFields: never
        Insert: {
          blocked_at?: string
          blocked_id: string
          blocker_id: string
        }
        Update: {
          blocked_at?: string
          blocked_id?: string
          blocker_id?: string
        }
        Relationships: []
      }
      etok_coins: {
        Row: {
          balance: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          balance?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          balance?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      etok_comments: {
        Row: {
          author_id: string
          created_at: string
          id: string
          is_pinned: boolean
          likes: number
          parent_id: string | null
          text: string
          video_id: string
        }
        ComputedFields: never
        Insert: {
          author_id: string
          created_at?: string
          id?: string
          is_pinned?: boolean
          likes?: number
          parent_id?: string | null
          text: string
          video_id: string
        }
        Update: {
          author_id?: string
          created_at?: string
          id?: string
          is_pinned?: boolean
          likes?: number
          parent_id?: string | null
          text?: string
          video_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "etok_comments_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "etok_comments_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "etok_comments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "etok_comments_video_id_fkey"
            columns: ["video_id"]
            isOneToOne: false
            referencedRelation: "etok_videos"
            referencedColumns: ["id"]
          },
        ]
      }
      etok_creator_rewards: {
        Row: {
          amount_usd: number
          created_at: string
          id: string
          period_end: string
          period_start: string
          status: string
          user_id: string
          views_earned: number
        }
        ComputedFields: never
        Insert: {
          amount_usd?: number
          created_at?: string
          id?: string
          period_end: string
          period_start: string
          status?: string
          user_id: string
          views_earned?: number
        }
        Update: {
          amount_usd?: number
          created_at?: string
          id?: string
          period_end?: string
          period_start?: string
          status?: string
          user_id?: string
          views_earned?: number
        }
        Relationships: []
      }
      etok_follows: {
        Row: {
          created_at: string
          follower_id: string
          following_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          follower_id: string
          following_id: string
        }
        Update: {
          created_at?: string
          follower_id?: string
          following_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "etok_follows_follower_id_fkey"
            columns: ["follower_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "etok_follows_following_id_fkey"
            columns: ["following_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      etok_gifts_sent: {
        Row: {
          coins: number
          created_at: string
          gift_emoji: string
          gift_id: string
          gift_name: string
          id: string
          recipient_id: string
          sender_id: string
          stream_id: string
        }
        ComputedFields: never
        Insert: {
          coins: number
          created_at?: string
          gift_emoji: string
          gift_id: string
          gift_name: string
          id?: string
          recipient_id: string
          sender_id: string
          stream_id: string
        }
        Update: {
          coins?: number
          created_at?: string
          gift_emoji?: string
          gift_id?: string
          gift_name?: string
          id?: string
          recipient_id?: string
          sender_id?: string
          stream_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "etok_gifts_sent_stream_id_fkey"
            columns: ["stream_id"]
            isOneToOne: false
            referencedRelation: "etok_live_streams"
            referencedColumns: ["id"]
          },
        ]
      }
      etok_hashtags: {
        Row: {
          created_at: string
          id: string
          name: string
          trending: boolean
          view_count: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          name: string
          trending?: boolean
          view_count?: number
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          trending?: boolean
          view_count?: number
        }
        Relationships: []
      }
      etok_likes: {
        Row: {
          created_at: string
          id: string
          user_id: string
          video_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          user_id: string
          video_id: string
        }
        Update: {
          created_at?: string
          id?: string
          user_id?: string
          video_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "etok_likes_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "etok_likes_video_id_fkey"
            columns: ["video_id"]
            isOneToOne: false
            referencedRelation: "etok_videos"
            referencedColumns: ["id"]
          },
        ]
      }
      etok_live_comments: {
        Row: {
          author_id: string
          created_at: string
          gift_emoji: string | null
          id: string
          is_gift: boolean
          stream_id: string
          text: string
        }
        ComputedFields: never
        Insert: {
          author_id: string
          created_at?: string
          gift_emoji?: string | null
          id?: string
          is_gift?: boolean
          stream_id: string
          text: string
        }
        Update: {
          author_id?: string
          created_at?: string
          gift_emoji?: string | null
          id?: string
          is_gift?: boolean
          stream_id?: string
          text?: string
        }
        Relationships: [
          {
            foreignKeyName: "etok_live_comments_stream_id_fkey"
            columns: ["stream_id"]
            isOneToOne: false
            referencedRelation: "etok_live_streams"
            referencedColumns: ["id"]
          },
        ]
      }
      etok_live_streams: {
        Row: {
          category: string
          created_at: string
          ended_at: string | null
          gift_total: number
          host_id: string
          id: string
          is_live: boolean
          last_heartbeat: string
          started_at: string
          thumbnail_color: string
          thumbnail_emoji: string
          title: string
          viewer_count: number
        }
        ComputedFields: never
        Insert: {
          category?: string
          created_at?: string
          ended_at?: string | null
          gift_total?: number
          host_id: string
          id?: string
          is_live?: boolean
          last_heartbeat?: string
          started_at?: string
          thumbnail_color?: string
          thumbnail_emoji?: string
          title: string
          viewer_count?: number
        }
        Update: {
          category?: string
          created_at?: string
          ended_at?: string | null
          gift_total?: number
          host_id?: string
          id?: string
          is_live?: boolean
          last_heartbeat?: string
          started_at?: string
          thumbnail_color?: string
          thumbnail_emoji?: string
          title?: string
          viewer_count?: number
        }
        Relationships: []
      }
      etok_live_viewers: {
        Row: {
          joined_at: string
          stream_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          joined_at?: string
          stream_id: string
          user_id: string
        }
        Update: {
          joined_at?: string
          stream_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "etok_live_viewers_stream_id_fkey"
            columns: ["stream_id"]
            isOneToOne: false
            referencedRelation: "etok_live_streams"
            referencedColumns: ["id"]
          },
        ]
      }
      etok_onboarding: {
        Row: {
          account_type: string | null
          created_at: string
          details: NonNullable<Json>
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          account_type?: string | null
          created_at?: string
          details?: NonNullable<Json>
          updated_at?: string
          user_id: string
        }
        Update: {
          account_type?: string | null
          created_at?: string
          details?: NonNullable<Json>
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      etok_privacy_settings: {
        Row: {
          allow_comments: string
          allow_download: boolean
          comment_keywords: string[]
          default_video_privacy: string
          duet_permission: string
          family_pairing_email: string
          family_pairing_linked: boolean
          filter_spam: boolean
          is_business_account: boolean
          private_account: boolean
          screen_time_limit_minutes: number
          screen_time_reminder_enabled: boolean
          screen_time_reminder_interval: number
          stitch_permission: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          allow_comments?: string
          allow_download?: boolean
          comment_keywords?: string[]
          default_video_privacy?: string
          duet_permission?: string
          family_pairing_email?: string
          family_pairing_linked?: boolean
          filter_spam?: boolean
          is_business_account?: boolean
          private_account?: boolean
          screen_time_limit_minutes?: number
          screen_time_reminder_enabled?: boolean
          screen_time_reminder_interval?: number
          stitch_permission?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          allow_comments?: string
          allow_download?: boolean
          comment_keywords?: string[]
          default_video_privacy?: string
          duet_permission?: string
          family_pairing_email?: string
          family_pairing_linked?: boolean
          filter_spam?: boolean
          is_business_account?: boolean
          private_account?: boolean
          screen_time_limit_minutes?: number
          screen_time_reminder_enabled?: boolean
          screen_time_reminder_interval?: number
          stitch_permission?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      etok_reports: {
        Row: {
          content_id: string
          content_type: string
          id: string
          reason: string
          reported_at: string
          reporter_id: string
        }
        ComputedFields: never
        Insert: {
          content_id: string
          content_type: string
          id?: string
          reason: string
          reported_at?: string
          reporter_id: string
        }
        Update: {
          content_id?: string
          content_type?: string
          id?: string
          reason?: string
          reported_at?: string
          reporter_id?: string
        }
        Relationships: []
      }
      etok_saved_videos: {
        Row: {
          created_at: string
          user_id: string
          video_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          user_id: string
          video_id: string
        }
        Update: {
          created_at?: string
          user_id?: string
          video_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "etok_saved_videos_video_id_fkey"
            columns: ["video_id"]
            isOneToOne: false
            referencedRelation: "etok_videos"
            referencedColumns: ["id"]
          },
        ]
      }
      etok_scheduled_lives: {
        Row: {
          category: string
          created_at: string
          host_id: string
          id: string
          scheduled_at: string
          thumbnail_emoji: string
          title: string
        }
        ComputedFields: never
        Insert: {
          category?: string
          created_at?: string
          host_id: string
          id?: string
          scheduled_at: string
          thumbnail_emoji?: string
          title: string
        }
        Update: {
          category?: string
          created_at?: string
          host_id?: string
          id?: string
          scheduled_at?: string
          thumbnail_emoji?: string
          title?: string
        }
        Relationships: []
      }
      etok_scheduled_reminders: {
        Row: {
          created_at: string
          scheduled_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          scheduled_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          scheduled_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "etok_scheduled_reminders_scheduled_id_fkey"
            columns: ["scheduled_id"]
            isOneToOne: false
            referencedRelation: "etok_scheduled_lives"
            referencedColumns: ["id"]
          },
        ]
      }
      etok_series: {
        Row: {
          cover_emoji: string
          created_at: string
          creator_id: string
          description: string
          episode_count: number
          id: string
          price: number
          subscribers: number
          title: string
        }
        ComputedFields: never
        Insert: {
          cover_emoji?: string
          created_at?: string
          creator_id: string
          description?: string
          episode_count?: number
          id?: string
          price?: number
          subscribers?: number
          title: string
        }
        Update: {
          cover_emoji?: string
          created_at?: string
          creator_id?: string
          description?: string
          episode_count?: number
          id?: string
          price?: number
          subscribers?: number
          title?: string
        }
        Relationships: []
      }
      etok_series_subscribers: {
        Row: {
          series_id: string
          subscribed_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          series_id: string
          subscribed_at?: string
          user_id: string
        }
        Update: {
          series_id?: string
          subscribed_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "etok_series_subscribers_series_id_fkey"
            columns: ["series_id"]
            isOneToOne: false
            referencedRelation: "etok_series"
            referencedColumns: ["id"]
          },
        ]
      }
      etok_shop_items: {
        Row: {
          category: string
          created_at: string
          currency: string
          description: string
          emoji: string
          id: string
          in_stock: boolean
          name: string
          price: number
          seller_id: string
          sold: number
        }
        ComputedFields: never
        Insert: {
          category?: string
          created_at?: string
          currency?: string
          description?: string
          emoji?: string
          id?: string
          in_stock?: boolean
          name: string
          price?: number
          seller_id: string
          sold?: number
        }
        Update: {
          category?: string
          created_at?: string
          currency?: string
          description?: string
          emoji?: string
          id?: string
          in_stock?: boolean
          name?: string
          price?: number
          seller_id?: string
          sold?: number
        }
        Relationships: []
      }
      etok_sounds: {
        Row: {
          audio_url: string | null
          author_id: string | null
          author_name: string
          cover_emoji: string
          created_at: string
          duration: number
          id: string
          is_original: boolean
          title: string
          video_count: number
        }
        ComputedFields: never
        Insert: {
          audio_url?: string | null
          author_id?: string | null
          author_name: string
          cover_emoji?: string
          created_at?: string
          duration?: number
          id?: string
          is_original?: boolean
          title: string
          video_count?: number
        }
        Update: {
          audio_url?: string | null
          author_id?: string | null
          author_name?: string
          cover_emoji?: string
          created_at?: string
          duration?: number
          id?: string
          is_original?: boolean
          title?: string
          video_count?: number
        }
        Relationships: []
      }
      etok_video_analytics_daily: {
        Row: {
          author_id: string
          avg_watch_percent: number
          comments: number
          date: string
          id: string
          likes: number
          shares: number
          source_following: number
          source_fyp: number
          source_profile: number
          source_search: number
          video_id: string
          views: number
        }
        ComputedFields: never
        Insert: {
          author_id: string
          avg_watch_percent?: number
          comments?: number
          date: string
          id?: string
          likes?: number
          shares?: number
          source_following?: number
          source_fyp?: number
          source_profile?: number
          source_search?: number
          video_id: string
          views?: number
        }
        Update: {
          author_id?: string
          avg_watch_percent?: number
          comments?: number
          date?: string
          id?: string
          likes?: number
          shares?: number
          source_following?: number
          source_fyp?: number
          source_profile?: number
          source_search?: number
          video_id?: string
          views?: number
        }
        Relationships: [
          {
            foreignKeyName: "etok_video_analytics_daily_video_id_fkey"
            columns: ["video_id"]
            isOneToOne: false
            referencedRelation: "etok_videos"
            referencedColumns: ["id"]
          },
        ]
      }
      etok_video_view_receipts: {
        Row: {
          day: string
          user_id: string
          video_id: string
        }
        ComputedFields: never
        Insert: {
          day?: string
          user_id: string
          video_id: string
        }
        Update: {
          day?: string
          user_id?: string
          video_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "etok_video_view_receipts_video_id_fkey"
            columns: ["video_id"]
            isOneToOne: false
            referencedRelation: "etok_videos"
            referencedColumns: ["id"]
          },
        ]
      }
      etok_videos: {
        Row: {
          allow_comments: boolean
          allow_download: boolean
          allow_duet: boolean
          allow_stitch: boolean
          author_id: string
          comments: number
          created_at: string
          description: string
          duration: number
          hashtags: string[]
          id: string
          is_sponsored: boolean
          likes: number
          privacy: string
          shares: number
          sound_name: string
          thumbnail_url: string | null
          video_url: string
          views: number
        }
        ComputedFields: never
        Insert: {
          allow_comments?: boolean
          allow_download?: boolean
          allow_duet?: boolean
          allow_stitch?: boolean
          author_id: string
          comments?: number
          created_at?: string
          description?: string
          duration?: number
          hashtags?: string[]
          id?: string
          is_sponsored?: boolean
          likes?: number
          privacy?: string
          shares?: number
          sound_name?: string
          thumbnail_url?: string | null
          video_url: string
          views?: number
        }
        Update: {
          allow_comments?: boolean
          allow_download?: boolean
          allow_duet?: boolean
          allow_stitch?: boolean
          author_id?: string
          comments?: number
          created_at?: string
          description?: string
          duration?: number
          hashtags?: string[]
          id?: string
          is_sponsored?: boolean
          likes?: number
          privacy?: string
          shares?: number
          sound_name?: string
          thumbnail_url?: string | null
          video_url?: string
          views?: number
        }
        Relationships: [
          {
            foreignKeyName: "etok_videos_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      etok_webrtc_signals: {
        Row: {
          created_at: string
          from_user_id: string
          id: string
          payload: NonNullable<Json>
          signal_type: string
          stream_id: string
          to_user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          from_user_id: string
          id?: string
          payload: NonNullable<Json>
          signal_type: string
          stream_id: string
          to_user_id: string
        }
        Update: {
          created_at?: string
          from_user_id?: string
          id?: string
          payload?: NonNullable<Json>
          signal_type?: string
          stream_id?: string
          to_user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "etok_webrtc_signals_stream_id_fkey"
            columns: ["stream_id"]
            isOneToOne: false
            referencedRelation: "etok_live_streams"
            referencedColumns: ["id"]
          },
        ]
      }
      group_members: {
        Row: {
          group_id: string
          id: string
          joined_at: string
          role: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          group_id: string
          id?: string
          joined_at?: string
          role?: string
          user_id: string
        }
        Update: {
          group_id?: string
          id?: string
          joined_at?: string
          role?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "group_members_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "groups"
            referencedColumns: ["id"]
          },
        ]
      }
      group_messages: {
        Row: {
          content: string | null
          created_at: string
          edited_at: string | null
          file_name: string | null
          group_id: string
          id: string
          media_url: string | null
          message_type: string
          sender_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          content?: string | null
          created_at?: string
          edited_at?: string | null
          file_name?: string | null
          group_id: string
          id?: string
          media_url?: string | null
          message_type?: string
          sender_id: string
          updated_at?: string
        }
        Update: {
          content?: string | null
          created_at?: string
          edited_at?: string | null
          file_name?: string | null
          group_id?: string
          id?: string
          media_url?: string | null
          message_type?: string
          sender_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "group_messages_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "groups"
            referencedColumns: ["id"]
          },
        ]
      }
      group_mutes: {
        Row: {
          created_at: string
          group_id: string
          muted_by: string | null
          muted_until: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          group_id: string
          muted_by?: string | null
          muted_until?: string | null
          user_id: string
        }
        Update: {
          created_at?: string
          group_id?: string
          muted_by?: string | null
          muted_until?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "group_mutes_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "groups"
            referencedColumns: ["id"]
          },
        ]
      }
      groups: {
        Row: {
          avatar_url: string | null
          created_at: string
          created_by: string
          description: string | null
          id: string
          name: string
          updated_at: string
          username: string | null
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          created_at?: string
          created_by: string
          description?: string | null
          id?: string
          name: string
          updated_at?: string
          username?: string | null
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          created_by?: string
          description?: string | null
          id?: string
          name?: string
          updated_at?: string
          username?: string | null
        }
        Relationships: []
      }
      local_ads: {
        Row: {
          created_at: string
          currency: string
          description: string
          id: string
          image_url: string | null
          is_active: boolean
          owner_id: string
          price_etb: number
          target_url: string | null
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          currency?: string
          description?: string
          id?: string
          image_url?: string | null
          is_active?: boolean
          owner_id: string
          price_etb?: number
          target_url?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          currency?: string
          description?: string
          id?: string
          image_url?: string | null
          is_active?: boolean
          owner_id?: string
          price_etb?: number
          target_url?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      message_reactions: {
        Row: {
          created_at: string
          emoji: string
          id: string
          message_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          emoji: string
          id?: string
          message_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          emoji?: string
          id?: string
          message_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "message_reactions_message_id_fkey"
            columns: ["message_id"]
            isOneToOne: false
            referencedRelation: "messages"
            referencedColumns: ["id"]
          },
        ]
      }
      messages: {
        Row: {
          chat_id: string
          content: string | null
          created_at: string
          edited_at: string | null
          file_name: string | null
          id: string
          media_url: string | null
          message_type: string
          receiver_id: string
          sender_id: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          chat_id: string
          content?: string | null
          created_at?: string
          edited_at?: string | null
          file_name?: string | null
          id?: string
          media_url?: string | null
          message_type?: string
          receiver_id: string
          sender_id: string
          status?: string
          updated_at?: string
        }
        Update: {
          chat_id?: string
          content?: string | null
          created_at?: string
          edited_at?: string | null
          file_name?: string | null
          id?: string
          media_url?: string | null
          message_type?: string
          receiver_id?: string
          sender_id?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "messages_chat_id_fkey"
            columns: ["chat_id"]
            isOneToOne: false
            referencedRelation: "chats"
            referencedColumns: ["id"]
          },
        ]
      }
      mm_deposits: {
        Row: {
          amount: number
          created_at: string
          expires_at: string
          id: string
          payer_phone: string
          provider: string
          review_reason: string | null
          sms_id: string | null
          status: string
          updated_at: string
          user_id: string
          wallet_transaction_id: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string
          expires_at?: string
          id?: string
          payer_phone: string
          provider: string
          review_reason?: string | null
          sms_id?: string | null
          status?: string
          updated_at?: string
          user_id: string
          wallet_transaction_id: string
        }
        Update: {
          amount?: number
          created_at?: string
          expires_at?: string
          id?: string
          payer_phone?: string
          provider?: string
          review_reason?: string | null
          sms_id?: string | null
          status?: string
          updated_at?: string
          user_id?: string
          wallet_transaction_id?: string
        }
        Relationships: []
      }
      mm_incoming_sms: {
        Row: {
          amount: number
          created_at: string
          device_id: string
          id: string
          matched_deposit_id: string | null
          payer_phone: string | null
          provider: string
          raw_text: string
          received_at: string
          txid: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string
          device_id: string
          id?: string
          matched_deposit_id?: string | null
          payer_phone?: string | null
          provider: string
          raw_text: string
          received_at: string
          txid: string
        }
        Update: {
          amount?: number
          created_at?: string
          device_id?: string
          id?: string
          matched_deposit_id?: string | null
          payer_phone?: string | null
          provider?: string
          raw_text?: string
          received_at?: string
          txid?: string
        }
        Relationships: []
      }
      mm_nonces: {
        Row: {
          created_at: string
          device_id: string
          nonce: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          device_id: string
          nonce: string
        }
        Update: {
          created_at?: string
          device_id?: string
          nonce?: string
        }
        Relationships: []
      }
      mm_receiver_devices: {
        Row: {
          active: boolean
          created_at: string
          id: string
          label: string
          last_seen_at: string | null
          public_key_jwk: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          created_at?: string
          id?: string
          label: string
          last_seen_at?: string | null
          public_key_jwk: NonNullable<Json>
        }
        Update: {
          active?: boolean
          created_at?: string
          id?: string
          label?: string
          last_seen_at?: string | null
          public_key_jwk?: NonNullable<Json>
        }
        Relationships: []
      }
      mm_withdrawals: {
        Row: {
          admin_note: string | null
          amount: number
          created_at: string
          id: string
          payout_ref: string | null
          phone: string
          provider: string
          refund_transaction_id: string | null
          status: string
          updated_at: string
          user_id: string
          wallet_transaction_id: string
        }
        ComputedFields: never
        Insert: {
          admin_note?: string | null
          amount: number
          created_at?: string
          id?: string
          payout_ref?: string | null
          phone: string
          provider: string
          refund_transaction_id?: string | null
          status?: string
          updated_at?: string
          user_id: string
          wallet_transaction_id: string
        }
        Update: {
          admin_note?: string | null
          amount?: number
          created_at?: string
          id?: string
          payout_ref?: string | null
          phone?: string
          provider?: string
          refund_transaction_id?: string | null
          status?: string
          updated_at?: string
          user_id?: string
          wallet_transaction_id?: string
        }
        Relationships: []
      }
      notification_preferences: {
        Row: {
          calls: boolean
          groups: boolean
          message_preview: boolean
          messages: boolean
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          calls?: boolean
          groups?: boolean
          message_preview?: boolean
          messages?: boolean
          updated_at?: string
          user_id: string
        }
        Update: {
          calls?: boolean
          groups?: boolean
          message_preview?: boolean
          messages?: boolean
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      notification_privacy: {
        Row: {
          show_identity: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          show_identity?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          show_identity?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      payment_requests: {
        Row: {
          amount: number
          created_at: string
          id: string
          note: string
          paid_transaction_id: string | null
          payer_id: string
          requester_id: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string
          id?: string
          note?: string
          paid_transaction_id?: string | null
          payer_id: string
          requester_id: string
          status?: string
          updated_at?: string
        }
        Update: {
          amount?: number
          created_at?: string
          id?: string
          note?: string
          paid_transaction_id?: string | null
          payer_id?: string
          requester_id?: string
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      profile_contacts: {
        Row: {
          contact_user_id: string
          created_at: string
          owner_id: string
        }
        ComputedFields: never
        Insert: {
          contact_user_id: string
          created_at?: string
          owner_id: string
        }
        Update: {
          contact_user_id?: string
          created_at?: string
          owner_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "profile_contacts_contact_fk"
            columns: ["contact_user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "profile_contacts_owner_fk"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          bio: string | null
          birthday: string | null
          created_at: string
          id: string
          is_active: boolean | null
          is_online: boolean | null
          last_seen: string | null
          name: string | null
          phone: string | null
          updated_at: string
          username: string | null
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          bio?: string | null
          birthday?: string | null
          created_at?: string
          id: string
          is_active?: boolean | null
          is_online?: boolean | null
          last_seen?: string | null
          name?: string | null
          phone?: string | null
          updated_at?: string
          username?: string | null
        }
        Update: {
          avatar_url?: string | null
          bio?: string | null
          birthday?: string | null
          created_at?: string
          id?: string
          is_active?: boolean | null
          is_online?: boolean | null
          last_seen?: string | null
          name?: string | null
          phone?: string | null
          updated_at?: string
          username?: string | null
        }
        Relationships: []
      }
      push_dispatch_config: {
        Row: {
          endpoint: string
          id: number
          secret: string
        }
        ComputedFields: never
        Insert: {
          endpoint: string
          id?: number
          secret?: string
        }
        Update: {
          endpoint?: string
          id?: number
          secret?: string
        }
        Relationships: []
      }
      push_subscriptions: {
        Row: {
          created_at: string
          endpoint: string
          id: string
          keys: Json | null
          subscription_data: Json | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          endpoint: string
          id?: string
          keys?: Json | null
          subscription_data?: Json | null
          user_id: string
        }
        Update: {
          created_at?: string
          endpoint?: string
          id?: string
          keys?: Json | null
          subscription_data?: Json | null
          user_id?: string
        }
        Relationships: []
      }
      saved_messages: {
        Row: {
          chat_id: string
          id: string
          message_id: string
          note: string | null
          saved_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          chat_id: string
          id?: string
          message_id: string
          note?: string | null
          saved_at?: string
          user_id: string
        }
        Update: {
          chat_id?: string
          id?: string
          message_id?: string
          note?: string | null
          saved_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "saved_messages_chat_id_fkey"
            columns: ["chat_id"]
            isOneToOne: false
            referencedRelation: "chats"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "saved_messages_message_id_fkey"
            columns: ["message_id"]
            isOneToOne: false
            referencedRelation: "messages"
            referencedColumns: ["id"]
          },
        ]
      }
      session_2fa_verifications: {
        Row: {
          session_id: string
          user_id: string
          verified_at: string
        }
        ComputedFields: never
        Insert: {
          session_id: string
          user_id: string
          verified_at?: string
        }
        Update: {
          session_id?: string
          user_id?: string
          verified_at?: string
        }
        Relationships: []
      }
      signup_bonus_claims: {
        Row: {
          amount: number
          claimed_at: string
          device_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          claimed_at?: string
          device_id: string
          user_id: string
        }
        Update: {
          amount?: number
          claimed_at?: string
          device_id?: string
          user_id?: string
        }
        Relationships: []
      }
      stars_balances: {
        Row: {
          balance: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          balance?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          balance?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      stars_gifts: {
        Row: {
          chat_id: string
          converted: boolean
          gift_id: string
          id: string
          message: string | null
          receiver_id: string
          sender_id: string
          sent_at: string
          stars: number
          stars_converted: number | null
        }
        ComputedFields: never
        Insert: {
          chat_id: string
          converted?: boolean
          gift_id: string
          id?: string
          message?: string | null
          receiver_id: string
          sender_id: string
          sent_at?: string
          stars: number
          stars_converted?: number | null
        }
        Update: {
          chat_id?: string
          converted?: boolean
          gift_id?: string
          id?: string
          message?: string | null
          receiver_id?: string
          sender_id?: string
          sent_at?: string
          stars?: number
          stars_converted?: number | null
        }
        Relationships: []
      }
      stars_purchases: {
        Row: {
          bonus_stars: number
          id: string
          price: number
          purchased_at: string
          stars: number
          user_id: string
          wallet_transaction_id: string | null
        }
        ComputedFields: never
        Insert: {
          bonus_stars?: number
          id?: string
          price: number
          purchased_at?: string
          stars: number
          user_id: string
          wallet_transaction_id?: string | null
        }
        Update: {
          bonus_stars?: number
          id?: string
          price?: number
          purchased_at?: string
          stars?: number
          user_id?: string
          wallet_transaction_id?: string | null
        }
        Relationships: []
      }
      story_close_friends: {
        Row: {
          contact_user_id: string
          created_at: string
          owner_id: string
        }
        ComputedFields: never
        Insert: {
          contact_user_id: string
          created_at?: string
          owner_id: string
        }
        Update: {
          contact_user_id?: string
          created_at?: string
          owner_id?: string
        }
        Relationships: []
      }
      story_poll_votes: {
        Row: {
          choice: string
          created_at: string
          sticker_id: string
          story_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          choice: string
          created_at?: string
          sticker_id: string
          story_id: string
          user_id: string
        }
        Update: {
          choice?: string
          created_at?: string
          sticker_id?: string
          story_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "story_poll_votes_story_id_fkey"
            columns: ["story_id"]
            isOneToOne: false
            referencedRelation: "user_stories"
            referencedColumns: ["id"]
          },
        ]
      }
      story_views: {
        Row: {
          id: string
          story_id: string
          viewed_at: string
          viewer_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          story_id: string
          viewed_at?: string
          viewer_id: string
        }
        Update: {
          id?: string
          story_id?: string
          viewed_at?: string
          viewer_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "story_views_story_id_fkey"
            columns: ["story_id"]
            isOneToOne: false
            referencedRelation: "user_stories"
            referencedColumns: ["id"]
          },
        ]
      }
      support_reply_jobs: {
        Row: {
          created_at: string
          due_at: string
          id: string
          kind: string
          payload: NonNullable<Json>
          status: string
          ticket_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          due_at: string
          id?: string
          kind: string
          payload?: NonNullable<Json>
          status?: string
          ticket_id?: string | null
        }
        Update: {
          created_at?: string
          due_at?: string
          id?: string
          kind?: string
          payload?: NonNullable<Json>
          status?: string
          ticket_id?: string | null
        }
        Relationships: []
      }
      support_ticket_messages: {
        Row: {
          body: string
          created_at: string
          id: string
          mailbox: string
          sender_email: string
          sender_type: string
          subject: string | null
          ticket_id: string | null
        }
        ComputedFields: never
        Insert: {
          body: string
          created_at?: string
          id?: string
          mailbox?: string
          sender_email: string
          sender_type: string
          subject?: string | null
          ticket_id?: string | null
        }
        Update: {
          body?: string
          created_at?: string
          id?: string
          mailbox?: string
          sender_email?: string
          sender_type?: string
          subject?: string | null
          ticket_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "support_ticket_messages_ticket_id_fkey"
            columns: ["ticket_id"]
            isOneToOne: false
            referencedRelation: "support_tickets"
            referencedColumns: ["id"]
          },
        ]
      }
      support_tickets: {
        Row: {
          admin_reply: string | null
          auto_replied: boolean
          category: string
          created_at: string
          id: string
          message: string
          replied_at: string | null
          status: string
          subject: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          admin_reply?: string | null
          auto_replied?: boolean
          category?: string
          created_at?: string
          id?: string
          message: string
          replied_at?: string | null
          status?: string
          subject: string
          user_id?: string
        }
        Update: {
          admin_reply?: string | null
          auto_replied?: boolean
          category?: string
          created_at?: string
          id?: string
          message?: string
          replied_at?: string | null
          status?: string
          subject?: string
          user_id?: string
        }
        Relationships: []
      }
      typing_indicators: {
        Row: {
          chat_id: string
          id: string
          is_typing: boolean | null
          updated_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          chat_id: string
          id?: string
          is_typing?: boolean | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          chat_id?: string
          id?: string
          is_typing?: boolean | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "typing_indicators_chat_id_fkey"
            columns: ["chat_id"]
            isOneToOne: false
            referencedRelation: "chats"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "typing_indicators_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      user_2fa_settings: {
        Row: {
          enabled: boolean
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          enabled?: boolean
          updated_at?: string
          user_id: string
        }
        Update: {
          enabled?: boolean
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      user_stories: {
        Row: {
          background_color: string | null
          content: string | null
          created_at: string
          duration: number | null
          expires_at: string
          id: string
          media_path: string | null
          media_url: string | null
          privacy: string
          story_type: string
          user_id: string
          views_count: number | null
        }
        ComputedFields: never
        Insert: {
          background_color?: string | null
          content?: string | null
          created_at?: string
          duration?: number | null
          expires_at?: string
          id?: string
          media_path?: string | null
          media_url?: string | null
          privacy?: string
          story_type?: string
          user_id: string
          views_count?: number | null
        }
        Update: {
          background_color?: string | null
          content?: string | null
          created_at?: string
          duration?: number | null
          expires_at?: string
          id?: string
          media_path?: string | null
          media_url?: string | null
          privacy?: string
          story_type?: string
          user_id?: string
          views_count?: number | null
        }
        Relationships: []
      }
      user_verifications: {
        Row: {
          badge: Database["public"]["Enums"]["verification_badge"]
          created_at: string
          description: string | null
          updated_at: string
          user_id: string
          verified_by: string
        }
        ComputedFields: never
        Insert: {
          badge: Database["public"]["Enums"]["verification_badge"]
          created_at?: string
          description?: string | null
          updated_at?: string
          user_id: string
          verified_by?: string
        }
        Update: {
          badge?: Database["public"]["Enums"]["verification_badge"]
          created_at?: string
          description?: string | null
          updated_at?: string
          user_id?: string
          verified_by?: string
        }
        Relationships: []
      }
      wallet_pin_failures: {
        Row: {
          failed_count: number
          locked_until: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          failed_count?: number
          locked_until?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          failed_count?: number
          locked_until?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      wallet_terms_acceptance: {
        Row: {
          accepted_at: string
          id: string
          ip_address: string | null
          terms_version: string
          user_agent: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          accepted_at?: string
          id?: string
          ip_address?: string | null
          terms_version?: string
          user_agent?: string | null
          user_id: string
        }
        Update: {
          accepted_at?: string
          id?: string
          ip_address?: string | null
          terms_version?: string
          user_agent?: string | null
          user_id?: string
        }
        Relationships: []
      }
      wallet_transactions: {
        Row: {
          amount: number
          balance_after: number
          balance_before: number
          completed_at: string | null
          counterparty_name: string | null
          counterparty_wallet_id: string | null
          created_at: string
          description: string | null
          fee: number
          id: string
          idempotency_key: string | null
          metadata: Json | null
          reference_id: string | null
          status: Database["public"]["Enums"]["wallet_transaction_status"]
          type: Database["public"]["Enums"]["wallet_transaction_type"]
          wallet_id: string | null
        }
        ComputedFields: never
        Insert: {
          amount: number
          balance_after: number
          balance_before: number
          completed_at?: string | null
          counterparty_name?: string | null
          counterparty_wallet_id?: string | null
          created_at?: string
          description?: string | null
          fee?: number
          id?: string
          idempotency_key?: string | null
          metadata?: Json | null
          reference_id?: string | null
          status?: Database["public"]["Enums"]["wallet_transaction_status"]
          type: Database["public"]["Enums"]["wallet_transaction_type"]
          wallet_id?: string | null
        }
        Update: {
          amount?: number
          balance_after?: number
          balance_before?: number
          completed_at?: string | null
          counterparty_name?: string | null
          counterparty_wallet_id?: string | null
          created_at?: string
          description?: string | null
          fee?: number
          id?: string
          idempotency_key?: string | null
          metadata?: Json | null
          reference_id?: string | null
          status?: Database["public"]["Enums"]["wallet_transaction_status"]
          type?: Database["public"]["Enums"]["wallet_transaction_type"]
          wallet_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "wallet_transactions_counterparty_wallet_id_fkey"
            columns: ["counterparty_wallet_id"]
            isOneToOne: false
            referencedRelation: "wallets"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "wallet_transactions_wallet_id_fkey"
            columns: ["wallet_id"]
            isOneToOne: false
            referencedRelation: "wallets"
            referencedColumns: ["id"]
          },
        ]
      }
      wallet_trusted_devices: {
        Row: {
          created_at: string
          device_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          device_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          device_id?: string
          user_id?: string
        }
        Relationships: []
      }
      wallet_unlock_sessions: {
        Row: {
          expires_at: string
          session_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          expires_at: string
          session_id: string
          user_id: string
        }
        Update: {
          expires_at?: string
          session_id?: string
          user_id?: string
        }
        Relationships: []
      }
      wallets: {
        Row: {
          balance: number
          created_at: string
          currency: string
          daily_limit: number
          device_id: string | null
          id: string
          monthly_limit: number
          pin_hash: string | null
          status: Database["public"]["Enums"]["wallet_status"]
          terms_accepted: boolean
          terms_accepted_at: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          balance?: number
          created_at?: string
          currency?: string
          daily_limit?: number
          device_id?: string | null
          id?: string
          monthly_limit?: number
          pin_hash?: string | null
          status?: Database["public"]["Enums"]["wallet_status"]
          terms_accepted?: boolean
          terms_accepted_at?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          balance?: number
          created_at?: string
          currency?: string
          daily_limit?: number
          device_id?: string | null
          id?: string
          monthly_limit?: number
          pin_hash?: string | null
          status?: Database["public"]["Enums"]["wallet_status"]
          terms_accepted?: boolean
          terms_accepted_at?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      accept_chat_folder_invite: {
        Args: { p_items: Json; p_token: string }
        Returns: string
      }
      accept_profile_call: { Args: { p_room_id: string }; Returns: boolean }
      admin_add_ticket_message: {
        Args: {
          p_body: string
          p_email: string
          p_mailbox: string
          p_ticket: string
        }
        Returns: string
      }
      admin_delete_channel: { Args: { p_id: string }; Returns: undefined }
      admin_delete_etok_video: { Args: { p_id: string }; Returns: undefined }
      admin_delete_group: { Args: { p_id: string }; Returns: undefined }
      admin_list_app_errors: {
        Args: { p_code?: string; p_offset?: number }
        Returns: Json
      }
      admin_list_audit: {
        Args: { p_limit: number }
        Returns: {
          action: string
          admin_id: string
          created_at: string
          details: NonNullable<Json>
          id: string
          target: string | null
        }[]
        SetofOptions: {
          from: "*"
          to: "admin_audit_log"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      admin_list_broadcasts: {
        Args: { p_limit?: number }
        Returns: {
          body: string
          created_at: string
          created_by: string
          id: string
          title: string
        }[]
        SetofOptions: {
          from: "*"
          to: "admin_broadcasts"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      admin_list_communities: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      admin_list_etok_videos: { Args: { p_limit?: number }; Returns: Json }
      admin_list_mm_deposits: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      admin_list_reports: {
        Args: { p_limit?: number }
        Returns: {
          content_id: string
          content_type: string
          id: string
          reason: string
          reported_at: string
          reporter_email: string
        }[]
      }
      admin_list_settings: {
        Args: Record<PropertyKey, never>
        Returns: {
          key: string
          updated_at: string
          updated_by: string | null
          value: NonNullable<Json>
        }[]
        SetofOptions: {
          from: "*"
          to: "app_settings"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      admin_list_suspensions: {
        Args: Record<PropertyKey, never>
        Returns: {
          created_at: string
          created_by: string
          reason: string
          until: string | null
          user_id: string
        }[]
        SetofOptions: {
          from: "*"
          to: "account_suspensions"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      admin_list_ticket_messages: {
        Args: { p_limit?: number }
        Returns: {
          body: string
          created_at: string
          id: string
          mailbox: string
          sender_email: string
          sender_type: string
          subject: string | null
          ticket_id: string | null
        }[]
        SetofOptions: {
          from: "*"
          to: "support_ticket_messages"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      admin_list_tickets: {
        Args: { p_limit?: number }
        Returns: {
          admin_reply: string
          category: string
          created_at: string
          id: string
          message: string
          replied_at: string
          status: string
          subject: string
          user_email: string
          user_name: string
        }[]
      }
      admin_list_users: {
        Args: { p_limit?: number; p_search?: string }
        Returns: {
          created_at: string
          email: string
          id: string
          is_banned: boolean
          is_online: boolean
          last_sign_in_at: string
          name: string
          phone: string
          username: string
          wallet_balance: number
          wallet_status: string
        }[]
      }
      admin_list_withdrawals: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      admin_log: {
        Args: { p_action: string; p_details: Json; p_target: string }
        Returns: undefined
      }
      admin_overview: { Args: Record<PropertyKey, never>; Returns: Json }
      admin_recent_transactions: {
        Args: { p_limit?: number }
        Returns: {
          amount: number
          counterparty_name: string
          created_at: string
          description: string
          fee: number
          id: string
          status: string
          type: string
          user_email: string
        }[]
      }
      admin_reply_ticket: {
        Args: { p_id: string; p_reply: string; p_status?: string }
        Returns: undefined
      }
      admin_resolve_mm_deposit: {
        Args: { p_approve: boolean; p_deposit: string }
        Returns: Json
      }
      admin_resolve_withdrawal: {
        Args: {
          p_approve: boolean
          p_id: string
          p_note: string
          p_ref: string
        }
        Returns: Json
      }
      admin_send_broadcast: {
        Args: { p_body: string; p_title: string }
        Returns: string
      }
      admin_set_setting: {
        Args: { p_key: string; p_reason: string; p_value: Json }
        Returns: Json
      }
      admin_set_verification: {
        Args: { p_badge: string; p_user: string }
        Returns: undefined
      }
      admin_set_wallet_status: {
        Args: { p_status: string; p_user: string }
        Returns: undefined
      }
      admin_suspend_user: {
        Args: { p_hours: number; p_reason: string; p_user: string }
        Returns: undefined
      }
      admin_treasury_summary: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      admin_unsuspend_user: {
        Args: { p_reason: string; p_user: string }
        Returns: undefined
      }
      admin_user_detail: { Args: { p_user: string }; Returns: Json }
      admin_user_security: { Args: { p_user: string }; Returns: Json }
      admin_wallet_adjust: {
        Args: {
          p_amount: number
          p_direction: string
          p_key: string
          p_reason: string
          p_user: string
        }
        Returns: Json
      }
      airtime_topup:
        | {
            Args: {
              p_amount: number
              p_idempotency_key: string
              p_phone: string
              p_pin: string
            }
            Returns: {
              balance: number
              duplicate: boolean
              error: string
              success: boolean
              topup_id: string
            }[]
          }
        | {
            Args: {
              p_amount: number
              p_device: string
              p_idempotency_key: string
              p_phone: string
              p_pin: string
            }
            Returns: {
              balance: number
              duplicate: boolean
              error: string
              success: boolean
              topup_id: string
            }[]
          }
      app_feature_allowed: { Args: { p_feature: string }; Returns: boolean }
      app_operation_error: {
        Args: { p_feature: string; p_user: string }
        Returns: string
      }
      can_comment_etok: { Args: { p_id: string }; Returns: boolean }
      can_read_chat_attachment: { Args: { p_name: string }; Returns: boolean }
      can_read_etok_media: { Args: { p_name: string }; Returns: boolean }
      can_read_profile: { Args: { p_subject: string }; Returns: boolean }
      can_read_story_media: { Args: { p_name: string }; Returns: boolean }
      can_view_channel: {
        Args: { _channel_id: string; _uid: string }
        Returns: boolean
      }
      can_view_etok_video: { Args: { p_id: string }; Returns: boolean }
      can_view_story: { Args: { p_id: string }; Returns: boolean }
      chat_attachment_path: { Args: { p_source: string }; Returns: string }
      check_app_feature: { Args: { p_feature: string }; Returns: Json }
      check_username: { Args: { p_username: string }; Returns: string }
      check_wallet_device: { Args: { p_device_id: string }; Returns: string }
      community_username_available: {
        Args: { p_username: string }
        Returns: boolean
      }
      consume_ai_quota: {
        Args: { p_user_id: string }
        Returns: {
          allowed: boolean
          daily_limit: number
          is_premium: boolean
          used: number
        }[]
      }
      convert_chat_gift_to_stars: {
        Args: { p_gift_instance_id: string }
        Returns: {
          balance: number
          stars_added: number
          success: boolean
        }[]
      }
      create_chat_folder_invite: {
        Args: { p_folder_id: string }
        Returns: string
      }
      crypto_deposit_attach: {
        Args: { p_invoice: string; p_order: string; p_url: string }
        Returns: undefined
      }
      crypto_deposit_open: {
        Args: { p_amount: number; p_device: string; p_key: string }
        Returns: Json
      }
      crypto_deposit_settle: {
        Args: {
          p_order: string
          p_pay_currency: string
          p_price: number
          p_status: string
        }
        Returns: Json
      }
      decode_attachment_path: { Args: { p_path: string }; Returns: string }
      delete_chat_folder: { Args: { p_id: string }; Returns: undefined }
      etok_are_friends: {
        Args: { p_owner: string; p_viewer: string }
        Returns: boolean
      }
      etok_live_active: { Args: { p_id: string }; Returns: boolean }
      etok_not_blocked: {
        Args: { p_owner: string; p_viewer: string }
        Returns: boolean
      }
      etok_valid_signal: {
        Args: { p_from: string; p_kind: string; p_stream: string; p_to: string }
        Returns: boolean
      }
      feature_media_path: {
        Args: { p_bucket: string; p_source: string }
        Returns: string
      }
      find_or_create_chat: {
        Args: { user1_id: string; user2_id: string }
        Returns: string
      }
      folder_item_access: {
        Args: { p_id: string; p_kind: string; p_user: string }
        Returns: boolean
      }
      folder_item_shareable: {
        Args: { p_id: string; p_kind: string; p_owner: string }
        Returns: boolean
      }
      get_ai_quota_status: {
        Args: { p_user_id?: string }
        Returns: {
          daily_limit: number
          is_premium: boolean
          premium_expires_at: string
          used: number
        }[]
      }
      get_channel_post_comments: {
        Args: { p_post_id: string }
        Returns: {
          author_id: string
          author_name: string
          body: string
          channel_id: string
          created_at: string
          id: string
          post_id: string
        }[]
      }
      get_channel_posts_page: {
        Args: { p_before?: string; p_before_id?: string; p_channel_id: string }
        Returns: {
          channel_id: string
          comments_count: number
          comments_enabled: boolean
          content: string
          created_at: string
          edited: boolean
          id: string
          reactions: Json
          sender_id: string
          sender_name: string
          type: string
          views: number
        }[]
      }
      get_channel_posts_safe: {
        Args: { p_channel_id: string }
        Returns: {
          channel_id: string
          comments_count: number
          comments_enabled: boolean
          content: string
          created_at: string
          edited: boolean
          id: string
          reactions: Json
          sender_id: string
          sender_name: string
          type: string
          views: number
        }[]
      }
      get_chat_folder_state: { Args: Record<PropertyKey, never>; Returns: Json }
      get_folder_candidates: { Args: Record<PropertyKey, never>; Returns: Json }
      get_my_private_profile: {
        Args: Record<PropertyKey, never>
        Returns: {
          birthday: string
          phone: string
        }[]
      }
      get_or_create_etok_coins: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      get_profile_access_state: { Args: { p_subject: string }; Returns: string }
      get_profiles_safe: { Args: { p_ids: string[] }; Returns: Json }
      get_public_profile: {
        Args: { profile_id: string }
        Returns: {
          avatar_url: string
          bio: string
          id: string
          is_active: boolean
          is_online: boolean
          last_seen: string
          name: string
          username: string
        }[]
      }
      get_stars_balance: { Args: Record<PropertyKey, never>; Returns: number }
      get_user_wallet: {
        Args: { p_user_id: string }
        Returns: {
          balance: number
          created_at: string
          currency: string
          daily_limit: number
          id: string
          monthly_limit: number
          status: Database["public"]["Enums"]["wallet_status"]
          terms_accepted: boolean
          user_id: string
        }[]
      }
      get_wallet_balance: { Args: { p_wallet_id: string }; Returns: number }
      has_accepted_wallet_terms: {
        Args: { p_user_id: string }
        Returns: boolean
      }
      has_recent_otp: { Args: { p_seconds?: number }; Returns: boolean }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      has_wallet_pin: { Args: Record<PropertyKey, never>; Returns: boolean }
      heartbeat_etok_live: { Args: { p_id: string }; Returns: boolean }
      is_channel_owner: {
        Args: { _channel_id: string; _uid: string }
        Returns: boolean
      }
      is_group_admin: {
        Args: { _group_id: string; _user_id: string }
        Returns: boolean
      }
      is_group_member: {
        Args: { _group_id: string; _user_id: string }
        Returns: boolean
      }
      is_group_member_muted: {
        Args: { _group_id: string; _user_id: string }
        Returns: boolean
      }
      is_session_2fa_ok: { Args: Record<PropertyKey, never>; Returns: boolean }
      is_super_admin: { Args: Record<PropertyKey, never>; Returns: boolean }
      is_username_available: { Args: { p_username: string }; Returns: boolean }
      list_my_chat_locks: {
        Args: Record<PropertyKey, never>
        Returns: string[]
      }
      mm_deposit_claim_txid: {
        Args: { p_deposit: string; p_txid: string }
        Returns: Json
      }
      mm_deposit_open: {
        Args: {
          p_amount: number
          p_device: string
          p_key: string
          p_provider: string
        }
        Returns: Json
      }
      mm_expire_deposits: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      mm_ingest_sms: {
        Args: {
          p_amount: number
          p_device: string
          p_phone: string
          p_provider: string
          p_raw: string
          p_received: string
          p_txid: string
        }
        Returns: Json
      }
      mm_norm_phone: { Args: { p: string }; Returns: string }
      mm_settle: { Args: { p_dep: string; p_sms: string }; Returns: undefined }
      mute_group_member: {
        Args: {
          p_group_id: string
          p_mute: boolean
          p_muted_until?: string
          p_user_id: string
        }
        Returns: undefined
      }
      my_account_status: { Args: Record<PropertyKey, never>; Returns: Json }
      notification_identity_allowed: {
        Args: { p_subject: string; p_viewer: string }
        Returns: boolean
      }
      notification_profile_name: {
        Args: { p_subject: string; p_viewer: string }
        Returns: string
      }
      preview_chat_folder_invite: { Args: { p_token: string }; Returns: Json }
      profile_access_allowed: {
        Args: { p_subject: string; p_viewer: string }
        Returns: boolean
      }
      purchase_ai_premium: {
        Args: { p_method: string; p_plan: string }
        Returns: {
          expires_at: string
          success: boolean
        }[]
      }
      purchase_ai_premium_secure: {
        Args: {
          p_device?: string
          p_key: string
          p_method: string
          p_pin?: string
          p_plan: string
        }
        Returns: Json
      }
      purchase_stars_with_wallet:
        | {
            Args: {
              p_bonus: number
              p_idempotency_key?: string
              p_price: number
              p_stars: number
            }
            Returns: {
              balance: number
              purchase_id: string
              success: boolean
              wallet_balance: number
            }[]
          }
        | {
            Args: {
              p_bonus: number
              p_device: string
              p_idempotency_key: string
              p_pin: string
              p_price: number
              p_stars: number
            }
            Returns: Json
          }
      record_channel_views: {
        Args: { p_channel_id: string }
        Returns: undefined
      }
      record_etok_video_interaction: {
        Args: { _kind: string; _video_id: string }
        Returns: undefined
      }
      record_etok_video_view: {
        Args: { _source?: string; _video_id: string }
        Returns: undefined
      }
      register_device_token: {
        Args: { p_platform?: string; p_token: string; p_user_agent?: string }
        Returns: string
      }
      remove_chat_lock: {
        Args: { p_chat_id: string; p_pin: string }
        Returns: boolean
      }
      report_app_error: { Args: { p_event: Json }; Returns: boolean }
      resolve_community_username: {
        Args: { p_username: string }
        Returns: Json
      }
      resolve_payment_destination: {
        Args: { p_request?: string; p_user?: string; p_username?: string }
        Returns: Json
      }
      respond_payment_request: {
        Args: { p_action: string; p_id: string }
        Returns: string
      }
      revoke_chat_folder_invite: {
        Args: { p_token: string }
        Returns: undefined
      }
      save_chat_folder: {
        Args: {
          p_color: string
          p_icon: string
          p_id: string
          p_items?: Json
          p_name: string
        }
        Returns: undefined
      }
      search_etok_videos: {
        Args: { p_query: string }
        Returns: {
          allow_comments: boolean
          allow_download: boolean
          allow_duet: boolean
          allow_stitch: boolean
          author_id: string
          comments: number
          created_at: string
          description: string
          duration: number
          hashtags: string[]
          id: string
          is_sponsored: boolean
          likes: number
          privacy: string
          shares: number
          sound_name: string
          thumbnail_url: string | null
          video_url: string
          views: number
        }[]
        SetofOptions: {
          from: "*"
          to: "etok_videos"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      search_users_public: {
        Args: { search_term: string }
        Returns: {
          avatar_url: string
          bio: string
          id: string
          is_active: boolean
          is_online: boolean
          last_seen: string
          name: string
          username: string
        }[]
      }
      send_chat_gift: {
        Args: {
          p_chat_id: string
          p_gift_id: string
          p_message: string
          p_receiver_id: string
          p_stars: number
        }
        Returns: {
          balance: number
          gift_instance_id: string
          success: boolean
        }[]
      }
      send_etok_live_gift: {
        Args: {
          p_coins: number
          p_gift_emoji: string
          p_gift_id: string
          p_gift_name: string
          p_recipient_id: string
          p_stream_id: string
        }
        Returns: {
          balance: number
          success: boolean
        }[]
      }
      set_chat_lock: {
        Args: { p_chat_id: string; p_pin: string }
        Returns: undefined
      }
      set_community_username: {
        Args: { p_id: string; p_kind: string; p_username: string }
        Returns: string
      }
      set_etok_like: {
        Args: { p_liked: boolean; p_video: string }
        Returns: Json
      }
      set_wallet_pin: { Args: { p_pin: string }; Returns: undefined }
      story_content_privacy: { Args: { p_content: string }; Returns: string }
      story_notification_allowed: {
        Args: { p_story: string; p_viewer: string }
        Returns: boolean
      }
      support_find_user_by_email: { Args: { p_email: string }; Returns: string }
      toggle_channel_reaction: {
        Args: { p_add: boolean; p_emoji: string; p_post_id: string }
        Returns: Json
      }
      unregister_device_token: { Args: { p_token: string }; Returns: undefined }
      verify_chat_lock: {
        Args: { p_chat_id: string; p_pin: string }
        Returns: boolean
      }
      verify_wallet_pin: {
        Args: { p_pin: string; p_user_id: string }
        Returns: boolean
      }
      wallet_activate_secure: {
        Args: { p_agent: string; p_device: string; p_ip: string }
        Returns: Json
      }
      wallet_deposit_request: {
        Args: {
          p_amount: number
          p_device: string
          p_key: string
          p_method: string
        }
        Returns: Json
      }
      wallet_pin_error: {
        Args: { p_pin: string; p_user: string }
        Returns: string
      }
      wallet_purchase_error: {
        Args: { p_amount: number; p_device: string; p_pin: string }
        Returns: string
      }
      wallet_request_withdrawal: {
        Args: {
          p_amount: number
          p_device: string
          p_key: string
          p_phone: string
          p_pin: string
          p_provider: string
        }
        Returns: Json
      }
      wallet_session_unlocked: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      wallet_transfer_atomic: {
        Args: {
          p_amount: number
          p_device: string
          p_key: string
          p_note: string
          p_pin: string
          p_recipient: string
          p_request?: string
        }
        Returns: Json
      }
      wallet_tx_is_detach: {
        Args: {
          n: Omit<
            Database["public"]["Tables"]["wallet_transactions"]["Row"],
            Database["public"]["Tables"]["wallet_transactions"]["ComputedFields"]
          >
          o: Omit<
            Database["public"]["Tables"]["wallet_transactions"]["Row"],
            Database["public"]["Tables"]["wallet_transactions"]["ComputedFields"]
          >
        }
        Returns: boolean
      }
      wallet_verify_own_pin: {
        Args: { p_device: string; p_pin: string }
        Returns: Json
      }
    }
    Enums: {
      app_role: "super_admin" | "admin" | "moderator" | "user"
      verification_badge:
        | "official"
        | "press"
        | "business"
        | "government"
        | "premium"
      wallet_status: "active" | "suspended" | "pending_activation"
      wallet_transaction_status:
        | "pending"
        | "completed"
        | "failed"
        | "cancelled"
        | "reversed"
      wallet_transaction_type:
        | "deposit"
        | "withdrawal"
        | "transfer_in"
        | "transfer_out"
        | "payment"
        | "refund"
        | "bonus"
        | "fee"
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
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
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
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
      app_role: ["super_admin", "admin", "moderator", "user"],
      verification_badge: [
        "official",
        "press",
        "business",
        "government",
        "premium",
      ],
      wallet_status: ["active", "suspended", "pending_activation"],
      wallet_transaction_status: [
        "pending",
        "completed",
        "failed",
        "cancelled",
        "reversed",
      ],
      wallet_transaction_type: [
        "deposit",
        "withdrawal",
        "transfer_in",
        "transfer_out",
        "payment",
        "refund",
        "bonus",
        "fee",
      ],
    },
  },
} as const
