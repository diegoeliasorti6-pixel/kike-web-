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
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      appointment_messages: {
        Row: {
          appointment_id: string
          author_id: string
          body: string
          created_at: string
          id: string
        }
        Insert: {
          appointment_id: string
          author_id: string
          body: string
          created_at?: string
          id?: string
        }
        Update: {
          appointment_id?: string
          author_id?: string
          body?: string
          created_at?: string
          id?: string
        }
        Relationships: [
          {
            foreignKeyName: "appointment_messages_appointment_id_fkey"
            columns: ["appointment_id"]
            isOneToOne: false
            referencedRelation: "appointments"
            referencedColumns: ["id"]
          },
        ]
      }
      availability_slots: {
        Row: { start_time: string; weekday: number }
        Insert: { start_time: string; weekday: number }
        Update: { start_time?: string; weekday?: number }
        Relationships: []
      }
      progress_entries: {
        Row: {
          created_at: string
          day: string
          hip_cm: number | null
          id: string
          note: string | null
          user_id: string
          waist_cm: number | null
          weight_kg: number | null
        }
        Insert: {
          created_at?: string
          day: string
          hip_cm?: number | null
          id?: string
          note?: string | null
          user_id: string
          waist_cm?: number | null
          weight_kg?: number | null
        }
        Update: {
          created_at?: string
          day?: string
          hip_cm?: number | null
          id?: string
          note?: string | null
          user_id?: string
          waist_cm?: number | null
          weight_kg?: number | null
        }
        Relationships: []
      }
      reminder_log: {
        Row: { appointment_id: string; day: string; sent_at: string }
        Insert: { appointment_id: string; day: string; sent_at?: string }
        Update: { appointment_id?: string; day?: string; sent_at?: string }
        Relationships: []
      }
      reviews: {
        Row: {
          author_name: string
          body: string
          created_at: string
          id: string
          rating: number
          status: string
          user_id: string
        }
        Insert: {
          author_name: string
          body: string
          created_at?: string
          id?: string
          rating: number
          status?: string
          user_id: string
        }
        Update: {
          author_name?: string
          body?: string
          created_at?: string
          id?: string
          rating?: number
          status?: string
          user_id?: string
        }
        Relationships: []
      }
      appointments: {
        Row: {
          address: string
          created_at: string
          day: string
          ends_at: string | null
          id: string
          name: string
          phone: string
          proposed_by: string | null
          proposed_day: string | null
          proposed_time: string | null
          requested_time: string | null
          starts_at: string | null
          status: string
          surname: string
          user_id: string
          weekly: boolean
        }
        Insert: {
          address: string
          created_at?: string
          day: string
          ends_at?: string | null
          id?: string
          name: string
          phone: string
          proposed_by?: string | null
          proposed_day?: string | null
          proposed_time?: string | null
          requested_time?: string | null
          starts_at?: string | null
          status?: string
          surname: string
          user_id: string
          weekly?: boolean
        }
        Update: {
          address?: string
          created_at?: string
          day?: string
          ends_at?: string | null
          id?: string
          name?: string
          phone?: string
          proposed_by?: string | null
          proposed_day?: string | null
          proposed_time?: string | null
          requested_time?: string | null
          starts_at?: string | null
          status?: string
          surname?: string
          user_id?: string
          weekly?: boolean
        }
        Relationships: []
      }
      booking_requests: {
        Row: {
          created_at: string
          goal: string
          id: string
          message: string
          name: string
          phone: string
          schedule: string
          zone: string
        }
        Insert: {
          created_at?: string
          goal?: string
          id?: string
          message?: string
          name: string
          phone: string
          schedule?: string
          zone?: string
        }
        Update: {
          created_at?: string
          goal?: string
          id?: string
          message?: string
          name?: string
          phone?: string
          schedule?: string
          zone?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          address: string
          created_at: string
          id: string
          name: string
          phone: string
          surname: string
        }
        Insert: {
          address?: string
          created_at?: string
          id: string
          name?: string
          phone?: string
          surname?: string
        }
        Update: {
          address?: string
          created_at?: string
          id?: string
          name?: string
          phone?: string
          surname?: string
        }
        Relationships: []
      }
      training_plan_messages: {
        Row: {
          author_id: string
          body: string
          created_at: string
          id: string
          plan_id: string
        }
        Insert: {
          author_id: string
          body: string
          created_at?: string
          id?: string
          plan_id: string
        }
        Update: {
          author_id?: string
          body?: string
          created_at?: string
          id?: string
          plan_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "training_plan_messages_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "training_plan_messages_plan_id_fkey"
            columns: ["plan_id"]
            isOneToOne: false
            referencedRelation: "training_plans"
            referencedColumns: ["id"]
          },
        ]
      }
      training_plans: {
        Row: {
          created_at: string
          equipment: string
          goal: string
          id: string
          name: string
          status: string
          surname: string
          user_id: string
        }
        Insert: {
          created_at?: string
          equipment?: string
          goal: string
          id?: string
          name: string
          status?: string
          surname: string
          user_id: string
        }
        Update: {
          created_at?: string
          equipment?: string
          goal?: string
          id?: string
          name?: string
          status?: string
          surname?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "training_plans_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      training_workouts: {
        Row: {
          day: string
          id: string
          instructions: string
          plan_id: string
          title: string
        }
        Insert: {
          day: string
          id?: string
          instructions?: string
          plan_id: string
          title: string
        }
        Update: {
          day?: string
          id?: string
          instructions?: string
          plan_id?: string
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "training_workouts_plan_id_fkey"
            columns: ["plan_id"]
            isOneToOne: false
            referencedRelation: "training_plans"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      add_manual_appointment: {
        Args: {
          p_address: string
          p_day: string
          p_name: string
          p_phone: string
          p_surname: string
          p_time: string
        }
        Returns: string
      }
      free_slots: {
        Args: { p_from: string; p_to: string }
        Returns: { day: string; slot_time: string }[]
      }
      list_progress_clients: {
        Args: Record<PropertyKey, never>
        Returns: { name: string; surname: string; user_id: string }[]
      }
      moderate_review: {
        Args: { p_id: string; p_status: string }
        Returns: undefined
      }
      request_appointment_slot: {
        Args: {
          p_address: string
          p_day: string
          p_name: string
          p_phone: string
          p_surname: string
          p_time: string
        }
        Returns: string
      }
      save_availability: { Args: { p_slots: Json }; Returns: undefined }
      submit_review: {
        Args: { p_body: string; p_rating: number }
        Returns: undefined
      }
      cancel_appointment: { Args: { p_id: string }; Returns: undefined }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      list_owners: {
        Args: Record<PropertyKey, never>
        Returns: { email: string; name: string; user_id: string }[]
      }
      set_owner_by_email: {
        Args: { p_email: string; p_enable: boolean }
        Returns: undefined
      }
      propose_appointment_change: {
        Args: { p_day: string; p_id: string; p_time?: string }
        Returns: undefined
      }
      request_appointment: {
        Args: {
          p_address: string
          p_day: string
          p_name: string
          p_phone: string
          p_surname: string
        }
        Returns: string
      }
      respond_appointment_change: {
        Args: { p_accept: boolean; p_id: string; p_time?: string }
        Returns: undefined
      }
      review_appointment: {
        Args: { p_id: string; p_status: string; p_time?: string }
        Returns: undefined
      }
      set_appointment_weekly: {
        Args: { p_id: string; p_weekly: boolean }
        Returns: undefined
      }
    }
    Enums: {
      app_role: "owner"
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
      app_role: ["owner"],
    },
  },
} as const
