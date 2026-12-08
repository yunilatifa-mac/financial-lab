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
    PostgrestVersion: "14.17"
  }
  public: {
    Tables: {
      financial_snapshots: {
        Row: {
          balance: number
          id: string
          period: string
          recorded_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          balance?: number
          id?: string
          period?: string
          recorded_at?: string
          user_id: string
        }
        Update: {
          balance?: number
          id?: string
          period?: string
          recorded_at?: string
          user_id?: string
        }
        Relationships: []
      }
      live_assessments: {
        Row: {
          argumentation_score: number
          created_at: string
          decision_score: number
          id: string
          notes: string
          numeracy_score: number
          participant_id: string
          phase: string
          reflection_score: number
          session_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          argumentation_score: number
          created_at?: string
          decision_score: number
          id?: string
          notes?: string
          numeracy_score: number
          participant_id: string
          phase: string
          reflection_score: number
          session_id: string
          updated_at?: string
        }
        Update: {
          argumentation_score?: number
          created_at?: string
          decision_score?: number
          id?: string
          notes?: string
          numeracy_score?: number
          participant_id?: string
          phase?: string
          reflection_score?: number
          session_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "live_assessments_participant_id_fkey"
            columns: ["participant_id"]
            isOneToOne: false
            referencedRelation: "live_participants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "live_assessments_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "live_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      live_participants: {
        Row: {
          class_name: string
          created_at: string
          current_step: number
          display_name: string
          group_name: string | null
          id: string
          last_seen_at: string
          session_id: string
          status: string
          student_token_hash: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          class_name?: string
          created_at?: string
          current_step?: number
          display_name: string
          group_name?: string | null
          id?: string
          last_seen_at?: string
          session_id: string
          status?: string
          student_token_hash: string
          updated_at?: string
        }
        Update: {
          class_name?: string
          created_at?: string
          current_step?: number
          display_name?: string
          group_name?: string | null
          id?: string
          last_seen_at?: string
          session_id?: string
          status?: string
          student_token_hash?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "live_participants_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "live_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      live_sessions: {
        Row: {
          code: string
          created_at: string
          current_step: number
          duration_minutes: number
          finished_at: string | null
          id: string
          mission_slug: string
          sequence_locked: boolean
          started_at: string | null
          status: string
          teacher_journal: string
          teacher_token_hash: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          code: string
          created_at?: string
          current_step?: number
          duration_minutes?: number
          finished_at?: string | null
          id?: string
          mission_slug: string
          sequence_locked?: boolean
          started_at?: string | null
          status?: string
          teacher_journal?: string
          teacher_token_hash: string
          title: string
          updated_at?: string
        }
        Update: {
          code?: string
          created_at?: string
          current_step?: number
          duration_minutes?: number
          finished_at?: string | null
          id?: string
          mission_slug?: string
          sequence_locked?: boolean
          started_at?: string | null
          status?: string
          teacher_journal?: string
          teacher_token_hash?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      live_submissions: {
        Row: {
          ai_feedback: Json | null
          content: NonNullable<Json>
          created_at: string
          id: string
          kind: string
          participant_id: string
          session_id: string
          step: number
          submitted_at: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ai_feedback?: Json | null
          content?: NonNullable<Json>
          created_at?: string
          id?: string
          kind: string
          participant_id: string
          session_id: string
          step: number
          submitted_at?: string
          updated_at?: string
        }
        Update: {
          ai_feedback?: Json | null
          content?: NonNullable<Json>
          created_at?: string
          id?: string
          kind?: string
          participant_id?: string
          session_id?: string
          step?: number
          submitted_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "live_submissions_participant_id_fkey"
            columns: ["participant_id"]
            isOneToOne: false
            referencedRelation: "live_participants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "live_submissions_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "live_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          allowance_amount: number
          allowance_period: string
          class_name: string
          created_at: string
          display_name: string
          dream_target: string | null
          last_active_at: string
          savings_balance: number
          updated_at: string
          user_id: string
          username: string
        }
        ComputedFields: never
        Insert: {
          allowance_amount?: number
          allowance_period?: string
          class_name?: string
          created_at?: string
          display_name: string
          dream_target?: string | null
          last_active_at?: string
          savings_balance?: number
          updated_at?: string
          user_id: string
          username: string
        }
        Update: {
          allowance_amount?: number
          allowance_period?: string
          class_name?: string
          created_at?: string
          display_name?: string
          dream_target?: string | null
          last_active_at?: string
          savings_balance?: number
          updated_at?: string
          user_id?: string
          username?: string
        }
        Relationships: []
      }
      quiz_attempts: {
        Row: {
          answers: NonNullable<Json>
          attempt_number: number
          completed_at: string
          created_at: string
          id: string
          integration_score: number
          level: number
          literacy_score: number
          numeracy_score: number
          passed: boolean
          points: number
          practice_areas: string[]
          total_score: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          answers?: NonNullable<Json>
          attempt_number: number
          completed_at?: string
          created_at?: string
          id?: string
          integration_score?: number
          level: number
          literacy_score?: number
          numeracy_score?: number
          passed?: boolean
          points?: number
          practice_areas?: string[]
          total_score?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          answers?: NonNullable<Json>
          attempt_number?: number
          completed_at?: string
          created_at?: string
          id?: string
          integration_score?: number
          level?: number
          literacy_score?: number
          numeracy_score?: number
          passed?: boolean
          points?: number
          practice_areas?: string[]
          total_score?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      student_activity_logs: {
        Row: {
          activity_label: string
          activity_type: string
          created_at: string
          id: string
          metadata: NonNullable<Json>
          user_id: string
        }
        ComputedFields: never
        Insert: {
          activity_label: string
          activity_type: string
          created_at?: string
          id?: string
          metadata?: NonNullable<Json>
          user_id: string
        }
        Update: {
          activity_label?: string
          activity_type?: string
          created_at?: string
          id?: string
          metadata?: NonNullable<Json>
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
      withdrawal_requests: {
        Row: {
          amount: number
          created_at: string
          id: string
          reason: string
          reviewed_at: string | null
          reviewed_by: string | null
          status: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string
          id?: string
          reason: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          amount?: number
          created_at?: string
          id?: string
          reason?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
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
      record_savings_transaction: {
        Args: {
          p_amount: number
          p_dream_target?: string
          p_kind: string
          p_period: string
        }
        Returns: {
          amount: number
          balance: number
          created_at: string
          id: string
        }[]
      }
    }
    Enums: {
      app_role: "admin" | "student"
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
      app_role: ["admin", "student"],
    },
  },
} as const
