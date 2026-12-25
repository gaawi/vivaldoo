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
    PostgrestVersion: "17.2"
  }
  public: {
    Tables: {
      composers: {
        Row: {
          birth_year: number | null
          color: string | null
          created_at: string
          death_year: number | null
          full_name: string
          id: number
          short_name: string
          slug: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          birth_year?: number | null
          color?: string | null
          created_at?: string
          death_year?: number | null
          full_name: string
          id?: never
          short_name: string
          slug: string
          updated_at?: string
        }
        Update: {
          birth_year?: number | null
          color?: string | null
          created_at?: string
          death_year?: number | null
          full_name?: string
          id?: never
          short_name?: string
          slug?: string
          updated_at?: string
        }
        Relationships: []
      }
      event_sources: {
        Row: {
          content_hash: string
          event_id: number
          external_id: string
          fetched_at: string
          id: number
          raw: Json | null
          source_id: number
          source_url: string
        }
        ComputedFields: never
        Insert: {
          content_hash: string
          event_id: number
          external_id: string
          fetched_at?: string
          id?: never
          raw?: Json | null
          source_id: number
          source_url: string
        }
        Update: {
          content_hash?: string
          event_id?: number
          external_id?: string
          fetched_at?: string
          id?: never
          raw?: Json | null
          source_id?: number
          source_url?: string
        }
        Relationships: [
          {
            foreignKeyName: "event_sources_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_sources_source_id_fkey"
            columns: ["source_id"]
            isOneToOne: false
            referencedRelation: "sources"
            referencedColumns: ["id"]
          },
        ]
      }
      event_works: {
        Row: {
          and_more: boolean
          catalog: string | null
          composer_id: number | null
          composer_name: string | null
          detail: string | null
          event_id: number
          id: number
          position: number
          title: string | null
        }
        ComputedFields: never
        Insert: {
          and_more?: boolean
          catalog?: string | null
          composer_id?: number | null
          composer_name?: string | null
          detail?: string | null
          event_id: number
          id?: never
          position: number
          title?: string | null
        }
        Update: {
          and_more?: boolean
          catalog?: string | null
          composer_id?: number | null
          composer_name?: string | null
          detail?: string | null
          event_id?: number
          id?: never
          position?: number
          title?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "event_works_composer_id_fkey"
            columns: ["composer_id"]
            isOneToOne: false
            referencedRelation: "composers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_works_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
        ]
      }
      events: {
        Row: {
          blurb: string | null
          created_at: string
          ends_at: string | null
          format: string | null
          headliner: string
          id: number
          is_free: boolean
          last_verified_at: string | null
          passport_seats: number
          performers: NonNullable<Json>
          presenter_id: number | null
          price_max: number | null
          price_min: number | null
          slug: string
          source_url: string | null
          starts_at: string
          status: string
          tags: string[]
          ticket_url: string | null
          updated_at: string
          venue_id: number
        }
        ComputedFields: never
        Insert: {
          blurb?: string | null
          created_at?: string
          ends_at?: string | null
          format?: string | null
          headliner: string
          id?: never
          is_free?: boolean
          last_verified_at?: string | null
          passport_seats?: number
          performers?: NonNullable<Json>
          presenter_id?: number | null
          price_max?: number | null
          price_min?: number | null
          slug: string
          source_url?: string | null
          starts_at: string
          status?: string
          tags?: string[]
          ticket_url?: string | null
          updated_at?: string
          venue_id: number
        }
        Update: {
          blurb?: string | null
          created_at?: string
          ends_at?: string | null
          format?: string | null
          headliner?: string
          id?: never
          is_free?: boolean
          last_verified_at?: string | null
          passport_seats?: number
          performers?: NonNullable<Json>
          presenter_id?: number | null
          price_max?: number | null
          price_min?: number | null
          slug?: string
          source_url?: string | null
          starts_at?: string
          status?: string
          tags?: string[]
          ticket_url?: string | null
          updated_at?: string
          venue_id?: number
        }
        Relationships: [
          {
            foreignKeyName: "events_presenter_id_fkey"
            columns: ["presenter_id"]
            isOneToOne: false
            referencedRelation: "presenters"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "events_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      images: {
        Row: {
          created_at: string
          credit: string
          event_id: number | null
          granted_at: string | null
          id: number
          permission: boolean
          permission_note: string | null
          source_type: string
          url: string
          venue_id: number | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          credit: string
          event_id?: number | null
          granted_at?: string | null
          id?: never
          permission?: boolean
          permission_note?: string | null
          source_type: string
          url: string
          venue_id?: number | null
        }
        Update: {
          created_at?: string
          credit?: string
          event_id?: number | null
          granted_at?: string | null
          id?: never
          permission?: boolean
          permission_note?: string | null
          source_type?: string
          url?: string
          venue_id?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "images_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "images_venue_id_fkey"
            columns: ["venue_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      leads: {
        Row: {
          created_at: string
          email: string
          id: number
          kind: string | null
          message: string | null
          name: string
          organization: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: never
          kind?: string | null
          message?: string | null
          name: string
          organization?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          id?: never
          kind?: string | null
          message?: string | null
          name?: string
          organization?: string | null
        }
        Relationships: []
      }
      picks: {
        Row: {
          author: string | null
          created_at: string
          event_id: number
          id: number
          position: number
          reason: string | null
          week_start: string
        }
        ComputedFields: never
        Insert: {
          author?: string | null
          created_at?: string
          event_id: number
          id?: never
          position: number
          reason?: string | null
          week_start: string
        }
        Update: {
          author?: string | null
          created_at?: string
          event_id?: number
          id?: never
          position?: number
          reason?: string | null
          week_start?: string
        }
        Relationships: [
          {
            foreignKeyName: "picks_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
        ]
      }
      presenters: {
        Row: {
          created_at: string
          id: number
          kind: string
          name: string
          slug: string
          updated_at: string
          website: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: never
          kind?: string
          name: string
          slug: string
          updated_at?: string
          website?: string | null
        }
        Update: {
          created_at?: string
          id?: never
          kind?: string
          name?: string
          slug?: string
          updated_at?: string
          website?: string | null
        }
        Relationships: []
      }
      review_queue: {
        Row: {
          created_at: string
          detail: NonNullable<Json>
          event_id: number | null
          id: number
          kind: string
          related_event_id: number | null
          resolved_at: string | null
          source_id: number | null
          status: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          detail?: NonNullable<Json>
          event_id?: number | null
          id?: never
          kind: string
          related_event_id?: number | null
          resolved_at?: string | null
          source_id?: number | null
          status?: string
        }
        Update: {
          created_at?: string
          detail?: NonNullable<Json>
          event_id?: number | null
          id?: never
          kind?: string
          related_event_id?: number | null
          resolved_at?: string | null
          source_id?: number | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "review_queue_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "review_queue_related_event_id_fkey"
            columns: ["related_event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "review_queue_source_id_fkey"
            columns: ["source_id"]
            isOneToOne: false
            referencedRelation: "sources"
            referencedColumns: ["id"]
          },
        ]
      }
      sources: {
        Row: {
          active: boolean
          consecutive_failures: number
          created_at: string
          event_count: number
          frequency: string
          id: number
          last_error: string | null
          last_run_at: string | null
          last_status: string | null
          method: string
          name: string
          notes: string | null
          slug: string
          updated_at: string
          url: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          consecutive_failures?: number
          created_at?: string
          event_count?: number
          frequency?: string
          id?: never
          last_error?: string | null
          last_run_at?: string | null
          last_status?: string | null
          method: string
          name: string
          notes?: string | null
          slug: string
          updated_at?: string
          url: string
        }
        Update: {
          active?: boolean
          consecutive_failures?: number
          created_at?: string
          event_count?: number
          frequency?: string
          id?: never
          last_error?: string | null
          last_run_at?: string | null
          last_status?: string | null
          method?: string
          name?: string
          notes?: string | null
          slug?: string
          updated_at?: string
          url?: string
        }
        Relationships: []
      }
      submissions: {
        Row: {
          contact_email: string
          contact_name: string
          created_at: string
          event_id: number | null
          id: number
          image_permission: boolean
          payload: NonNullable<Json>
          reviewed_at: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          contact_email: string
          contact_name: string
          created_at?: string
          event_id?: number | null
          id?: never
          image_permission?: boolean
          payload: NonNullable<Json>
          reviewed_at?: string | null
          status?: string
        }
        Update: {
          contact_email?: string
          contact_name?: string
          created_at?: string
          event_id?: number | null
          id?: never
          image_permission?: boolean
          payload?: NonNullable<Json>
          reviewed_at?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "submissions_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
        ]
      }
      venues: {
        Row: {
          address: string | null
          borough: string | null
          capacity: number | null
          created_at: string
          id: number
          latitude: number | null
          longitude: number | null
          name: string
          neighborhood: string | null
          parent_id: number | null
          size: string | null
          slug: string
          updated_at: string
          website: string | null
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          borough?: string | null
          capacity?: number | null
          created_at?: string
          id?: never
          latitude?: number | null
          longitude?: number | null
          name: string
          neighborhood?: string | null
          parent_id?: number | null
          size?: string | null
          slug: string
          updated_at?: string
          website?: string | null
        }
        Update: {
          address?: string | null
          borough?: string | null
          capacity?: number | null
          created_at?: string
          id?: never
          latitude?: number | null
          longitude?: number | null
          name?: string
          neighborhood?: string | null
          parent_id?: number | null
          size?: string | null
          slug?: string
          updated_at?: string
          website?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "venues_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "venues"
            referencedColumns: ["id"]
          },
        ]
      }
      waitlist: {
        Row: {
          created_at: string
          email: string
          id: number
          source_page: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: never
          source_page?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          id?: never
          source_page?: string | null
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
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
    Enums: {},
  },
} as const

