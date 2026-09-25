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
      profiles: {
        Row: {
          created_at: string
          edit_count: number
          email: string | null
          id: string
          subscription_end: string | null
          subscription_plan: string
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          edit_count?: number
          email?: string | null
          id?: string
          subscription_end?: string | null
          subscription_plan?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          edit_count?: number
          email?: string | null
          id?: string
          subscription_end?: string | null
          subscription_plan?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      project_materials: {
        Row: {
          coating_id: string | null
          created_at: string
          id: string
          material_id: string
          notes: string | null
          processes: Json | null
          project_id: string
          surface_area: number | null
          tab_type: string
          updated_at: string
          waste_factor: number | null
          weight: number
        }
        Insert: {
          coating_id?: string | null
          created_at?: string
          id?: string
          material_id: string
          notes?: string | null
          processes?: Json | null
          project_id: string
          surface_area?: number | null
          tab_type: string
          updated_at?: string
          waste_factor?: number | null
          weight?: number
        }
        Update: {
          coating_id?: string | null
          created_at?: string
          id?: string
          material_id?: string
          notes?: string | null
          processes?: Json | null
          project_id?: string
          surface_area?: number | null
          tab_type?: string
          updated_at?: string
          waste_factor?: number | null
          weight?: number
        }
        Relationships: [
          {
            foreignKeyName: "project_materials_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      project_subassemblies: {
        Row: {
          created_at: string
          id: string
          notes: string | null
          project_id: string
          quantity: number
          subassembly_id: string
          tab_type: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          id?: string
          notes?: string | null
          project_id: string
          quantity?: number
          subassembly_id: string
          tab_type?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          notes?: string | null
          project_id?: string
          quantity?: number
          subassembly_id?: string
          tab_type?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "project_subassemblies_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "project_subassemblies_subassembly_id_fkey"
            columns: ["subassembly_id"]
            isOneToOne: false
            referencedRelation: "subassemblies"
            referencedColumns: ["id"]
          },
        ]
      }
      projects: {
        Row: {
          created_at: string
          description: string | null
          id: string
          legacy_end_of_life: Json | null
          legacy_image_url: string | null
          legacy_life_expectancy: number | null
          legacy_transportation: Json | null
          legacy_use_phase: Json | null
          name: string
          proposed_end_of_life: Json | null
          proposed_image_url: string | null
          proposed_life_expectancy: number | null
          proposed_transportation: Json | null
          proposed_use_phase: Json | null
          updated_at: string
          user_id: string | null
        }
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          legacy_end_of_life?: Json | null
          legacy_image_url?: string | null
          legacy_life_expectancy?: number | null
          legacy_transportation?: Json | null
          legacy_use_phase?: Json | null
          name: string
          proposed_end_of_life?: Json | null
          proposed_image_url?: string | null
          proposed_life_expectancy?: number | null
          proposed_transportation?: Json | null
          proposed_use_phase?: Json | null
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          legacy_end_of_life?: Json | null
          legacy_image_url?: string | null
          legacy_life_expectancy?: number | null
          legacy_transportation?: Json | null
          legacy_use_phase?: Json | null
          name?: string
          proposed_end_of_life?: Json | null
          proposed_image_url?: string | null
          proposed_life_expectancy?: number | null
          proposed_transportation?: Json | null
          proposed_use_phase?: Json | null
          updated_at?: string
          user_id?: string | null
        }
        Relationships: []
      }
      subassemblies: {
        Row: {
          category: string | null
          created_at: string
          data_source: string | null
          description: string | null
          embodied_carbon: number
          embodied_energy: number
          embodied_water: number | null
          functional_unit: string
          id: string
          name: string
          updated_at: string
        }
        Insert: {
          category?: string | null
          created_at?: string
          data_source?: string | null
          description?: string | null
          embodied_carbon: number
          embodied_energy: number
          embodied_water?: number | null
          functional_unit?: string
          id?: string
          name: string
          updated_at?: string
        }
        Update: {
          category?: string | null
          created_at?: string
          data_source?: string | null
          description?: string | null
          embodied_carbon?: number
          embodied_energy?: number
          embodied_water?: number | null
          functional_unit?: string
          id?: string
          name?: string
          updated_at?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      get_profile_edit_count: { Args: { p_user_id: string }; Returns: number }
      get_profile_subscription_end: {
        Args: { p_user_id: string }
        Returns: string
      }
      get_profile_subscription_plan: {
        Args: { p_user_id: string }
        Returns: string
      }
      user_owns_project: { Args: { project_id: string }; Returns: boolean }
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
