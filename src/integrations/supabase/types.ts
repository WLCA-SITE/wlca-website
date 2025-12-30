export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  graphql_public: {
    Tables: {
      [_ in never]: never
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      graphql: {
        Args: {
          extensions?: Json
          operationName?: string
          query?: string
          variables?: Json
        }
        Returns: Json
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
  public: {
    Tables: {
      agent_media: {
        Row: {
          agent_id: string
          created_at: string
          id: string
          is_primary: boolean
          sort_order: number
          type: string
          url: string
        }
        Insert: {
          agent_id: string
          created_at?: string
          id?: string
          is_primary?: boolean
          sort_order?: number
          type?: string
          url: string
        }
        Update: {
          agent_id?: string
          created_at?: string
          id?: string
          is_primary?: boolean
          sort_order?: number
          type?: string
          url?: string
        }
        Relationships: [
          {
            foreignKeyName: "agent_media_agent_id_fkey"
            columns: ["agent_id"]
            isOneToOne: false
            referencedRelation: "agent_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      agent_profiles: {
        Row: {
          calendly_url: string | null
          contact_email: string | null
          created_at: string
          email: string | null
          first_name: string
          full_bio: string[] | null
          honorific: string | null
          id: string
          is_featured: boolean
          is_published: boolean
          last_name: string
          phone: string | null
          portfolio_label: string | null
          portfolio_url: string | null
          profile_completeness: number
          role_title: string | null
          short_bio: string | null
          slug: string
          specialties: string[] | null
          updated_at: string
          user_id: string
          website: string | null
        }
        Insert: {
          calendly_url?: string | null
          contact_email?: string | null
          created_at?: string
          email?: string | null
          first_name: string
          full_bio?: string[] | null
          honorific?: string | null
          id?: string
          is_featured?: boolean
          is_published?: boolean
          last_name: string
          phone?: string | null
          portfolio_label?: string | null
          portfolio_url?: string | null
          profile_completeness?: number
          role_title?: string | null
          short_bio?: string | null
          slug: string
          specialties?: string[] | null
          updated_at?: string
          user_id: string
          website?: string | null
        }
        Update: {
          calendly_url?: string | null
          contact_email?: string | null
          created_at?: string
          email?: string | null
          first_name?: string
          full_bio?: string[] | null
          honorific?: string | null
          id?: string
          is_featured?: boolean
          is_published?: boolean
          last_name?: string
          phone?: string | null
          portfolio_label?: string | null
          portfolio_url?: string | null
          profile_completeness?: number
          role_title?: string | null
          short_bio?: string | null
          slug?: string
          specialties?: string[] | null
          updated_at?: string
          user_id?: string
          website?: string | null
        }
        Relationships: []
      }
      agent_sections: {
        Row: {
          agent_id: string
          content: string
          created_at: string
          id: string
          sort_order: number
          subtitle: string | null
          title: string
        }
        Insert: {
          agent_id: string
          content: string
          created_at?: string
          id?: string
          sort_order?: number
          subtitle?: string | null
          title: string
        }
        Update: {
          agent_id?: string
          content?: string
          created_at?: string
          id?: string
          sort_order?: number
          subtitle?: string | null
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "agent_sections_agent_id_fkey"
            columns: ["agent_id"]
            isOneToOne: false
            referencedRelation: "agent_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      agent_socials: {
        Row: {
          agent_id: string
          created_at: string
          handle: string
          id: string
          platform: string
          url: string
        }
        Insert: {
          agent_id: string
          created_at?: string
          handle: string
          id?: string
          platform: string
          url: string
        }
        Update: {
          agent_id?: string
          created_at?: string
          handle?: string
          id?: string
          platform?: string
          url?: string
        }
        Relationships: [
          {
            foreignKeyName: "agent_socials_agent_id_fkey"
            columns: ["agent_id"]
            isOneToOne: false
            referencedRelation: "agent_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      ala_carte_purchases: {
        Row: {
          amount_paid: number
          assigned_agent_id: string | null
          created_at: string
          currency: string
          fulfilled_at: string | null
          id: string
          metadata: Json | null
          service_id: string
          status: string
          stripe_invoice_id: string | null
          stripe_payment_intent_id: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          amount_paid: number
          assigned_agent_id?: string | null
          created_at?: string
          currency?: string
          fulfilled_at?: string | null
          id?: string
          metadata?: Json | null
          service_id: string
          status?: string
          stripe_invoice_id?: string | null
          stripe_payment_intent_id?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          amount_paid?: number
          assigned_agent_id?: string | null
          created_at?: string
          currency?: string
          fulfilled_at?: string | null
          id?: string
          metadata?: Json | null
          service_id?: string
          status?: string
          stripe_invoice_id?: string | null
          stripe_payment_intent_id?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ala_carte_purchases_service_id_fkey"
            columns: ["service_id"]
            isOneToOne: false
            referencedRelation: "ala_carte_services"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fk_ala_carte_purchases_agent"
            columns: ["assigned_agent_id"]
            isOneToOne: false
            referencedRelation: "agent_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      ala_carte_services: {
        Row: {
          created_at: string
          currency: string
          description: string | null
          id: string
          is_active: boolean
          metadata: Json | null
          name: string
          price_amount: number
          service_id: string
          stripe_price_id: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          currency?: string
          description?: string | null
          id?: string
          is_active?: boolean
          metadata?: Json | null
          name: string
          price_amount: number
          service_id: string
          stripe_price_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          currency?: string
          description?: string | null
          id?: string
          is_active?: boolean
          metadata?: Json | null
          name?: string
          price_amount?: number
          service_id?: string
          stripe_price_id?: string
          updated_at?: string
        }
        Relationships: []
      }
      campaign_activity: {
        Row: {
          activity_type: string
          actor_id: string | null
          actor_name: string | null
          campaign_id: string
          created_at: string
          description: string | null
          id: string
          metadata: Json | null
          title: string
        }
        Insert: {
          activity_type: string
          actor_id?: string | null
          actor_name?: string | null
          campaign_id: string
          created_at?: string
          description?: string | null
          id?: string
          metadata?: Json | null
          title: string
        }
        Update: {
          activity_type?: string
          actor_id?: string | null
          actor_name?: string | null
          campaign_id?: string
          created_at?: string
          description?: string | null
          id?: string
          metadata?: Json | null
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "campaign_activity_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "campaigns"
            referencedColumns: ["id"]
          },
        ]
      }
      campaign_milestones: {
        Row: {
          campaign_id: string
          completed_at: string | null
          created_at: string
          deliverable_type: string | null
          description: string | null
          due_date: string | null
          id: string
          metadata: Json | null
          status: string
          title: string
          updated_at: string
        }
        Insert: {
          campaign_id: string
          completed_at?: string | null
          created_at?: string
          deliverable_type?: string | null
          description?: string | null
          due_date?: string | null
          id?: string
          metadata?: Json | null
          status?: string
          title: string
          updated_at?: string
        }
        Update: {
          campaign_id?: string
          completed_at?: string | null
          created_at?: string
          deliverable_type?: string | null
          description?: string | null
          due_date?: string | null
          id?: string
          metadata?: Json | null
          status?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "campaign_milestones_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "campaigns"
            referencedColumns: ["id"]
          },
        ]
      }
      campaigns: {
        Row: {
          assigned_agent_id: string | null
          campaign_type: string
          created_at: string
          description: string | null
          end_date: string | null
          id: string
          metadata: Json | null
          name: string
          partner_profile_id: string
          start_date: string
          status: string
          stripe_subscription_id: string | null
          tier_id: string
          updated_at: string
          user_id: string
        }
        Insert: {
          assigned_agent_id?: string | null
          campaign_type: string
          created_at?: string
          description?: string | null
          end_date?: string | null
          id?: string
          metadata?: Json | null
          name: string
          partner_profile_id: string
          start_date?: string
          status?: string
          stripe_subscription_id?: string | null
          tier_id: string
          updated_at?: string
          user_id: string
        }
        Update: {
          assigned_agent_id?: string | null
          campaign_type?: string
          created_at?: string
          description?: string | null
          end_date?: string | null
          id?: string
          metadata?: Json | null
          name?: string
          partner_profile_id?: string
          start_date?: string
          status?: string
          stripe_subscription_id?: string | null
          tier_id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "fk_campaigns_agent"
            columns: ["assigned_agent_id"]
            isOneToOne: false
            referencedRelation: "agent_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fk_campaigns_partner_profile"
            columns: ["partner_profile_id"]
            isOneToOne: false
            referencedRelation: "partner_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      content_pages: {
        Row: {
          body_json: Json
          created_at: string
          published: boolean
          slug: string
          title: string
          updated_at: string
        }
        Insert: {
          body_json: Json
          created_at?: string
          published?: boolean
          slug: string
          title: string
          updated_at?: string
        }
        Update: {
          body_json?: Json
          created_at?: string
          published?: boolean
          slug?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      inquiries: {
        Row: {
          agent_id: string | null
          created_at: string
          email: string
          id: string
          inquiry_type: string | null
          message: string | null
          metadata: Json | null
          name: string
          source: string | null
          status: string
        }
        Insert: {
          agent_id?: string | null
          created_at?: string
          email: string
          id?: string
          inquiry_type?: string | null
          message?: string | null
          metadata?: Json | null
          name: string
          source?: string | null
          status?: string
        }
        Update: {
          agent_id?: string | null
          created_at?: string
          email?: string
          id?: string
          inquiry_type?: string | null
          message?: string | null
          metadata?: Json | null
          name?: string
          source?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "inquiries_agent_id_fkey"
            columns: ["agent_id"]
            isOneToOne: false
            referencedRelation: "agent_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      partner_profiles: {
        Row: {
          account_status: string
          company_name: string | null
          contact_name: string
          created_at: string
          id: string
          industry: string | null
          is_active: boolean
          onboarding_completed: boolean
          onboarding_step: number | null
          updated_at: string
          user_id: string
          website: string | null
        }
        Insert: {
          account_status?: string
          company_name?: string | null
          contact_name: string
          created_at?: string
          id?: string
          industry?: string | null
          is_active?: boolean
          onboarding_completed?: boolean
          onboarding_step?: number | null
          updated_at?: string
          user_id: string
          website?: string | null
        }
        Update: {
          account_status?: string
          company_name?: string | null
          contact_name?: string
          created_at?: string
          id?: string
          industry?: string | null
          is_active?: boolean
          onboarding_completed?: boolean
          onboarding_step?: number | null
          updated_at?: string
          user_id?: string
          website?: string | null
        }
        Relationships: []
      }
      partner_signup_tokens: {
        Row: {
          created_at: string
          email: string
          expires_at: string
          id: string
          stripe_checkout_session_id: string | null
          token: string
          updated_at: string
          used: boolean
          used_at: string | null
          used_by_user_id: string | null
        }
        Insert: {
          created_at?: string
          email: string
          expires_at?: string
          id?: string
          stripe_checkout_session_id?: string | null
          token: string
          updated_at?: string
          used?: boolean
          used_at?: string | null
          used_by_user_id?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          expires_at?: string
          id?: string
          stripe_checkout_session_id?: string | null
          token?: string
          updated_at?: string
          used?: boolean
          used_at?: string | null
          used_by_user_id?: string | null
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          email: string | null
          full_name: string | null
          id: string
          updated_at: string
          user_id: string
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string
          email?: string | null
          full_name?: string | null
          id?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          email?: string | null
          full_name?: string | null
          id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      stripe_customers: {
        Row: {
          created_at: string
          email: string | null
          id: string
          name: string | null
          stripe_customer_id: string
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          email?: string | null
          id?: string
          name?: string | null
          stripe_customer_id: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          email?: string | null
          id?: string
          name?: string | null
          stripe_customer_id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      stripe_payments: {
        Row: {
          amount_subtotal: number | null
          amount_total: number
          created_at: string
          currency: string
          id: string
          metadata: Json | null
          payment_type: string
          purchase_id: string | null
          status: string
          stripe_charge_id: string | null
          stripe_customer_id: string
          stripe_invoice_id: string | null
          stripe_payment_intent_id: string | null
          stripe_subscription_id: string | null
          tier_id: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          amount_subtotal?: number | null
          amount_total: number
          created_at?: string
          currency?: string
          id?: string
          metadata?: Json | null
          payment_type: string
          purchase_id?: string | null
          status: string
          stripe_charge_id?: string | null
          stripe_customer_id: string
          stripe_invoice_id?: string | null
          stripe_payment_intent_id?: string | null
          stripe_subscription_id?: string | null
          tier_id?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          amount_subtotal?: number | null
          amount_total?: number
          created_at?: string
          currency?: string
          id?: string
          metadata?: Json | null
          payment_type?: string
          purchase_id?: string | null
          status?: string
          stripe_charge_id?: string | null
          stripe_customer_id?: string
          stripe_invoice_id?: string | null
          stripe_payment_intent_id?: string | null
          stripe_subscription_id?: string | null
          tier_id?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      stripe_subscriptions: {
        Row: {
          billing_period: string
          cancel_at_period_end: boolean
          canceled_at: string | null
          created_at: string
          current_period_end: string | null
          current_period_start: string | null
          ended_at: string | null
          id: string
          metadata: Json | null
          status: string
          stripe_customer_id: string
          stripe_price_id: string
          stripe_subscription_id: string
          tier_id: string
          trial_end: string | null
          trial_start: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          billing_period: string
          cancel_at_period_end?: boolean
          canceled_at?: string | null
          created_at?: string
          current_period_end?: string | null
          current_period_start?: string | null
          ended_at?: string | null
          id?: string
          metadata?: Json | null
          status: string
          stripe_customer_id: string
          stripe_price_id: string
          stripe_subscription_id: string
          tier_id: string
          trial_end?: string | null
          trial_start?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          billing_period?: string
          cancel_at_period_end?: boolean
          canceled_at?: string | null
          created_at?: string
          current_period_end?: string | null
          current_period_start?: string | null
          ended_at?: string | null
          id?: string
          metadata?: Json | null
          status?: string
          stripe_customer_id?: string
          stripe_price_id?: string
          stripe_subscription_id?: string
          tier_id?: string
          trial_end?: string | null
          trial_start?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "fk_stripe_subscriptions_customer"
            columns: ["stripe_customer_id"]
            isOneToOne: false
            referencedRelation: "stripe_customers"
            referencedColumns: ["stripe_customer_id"]
          },
        ]
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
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
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      generate_signup_token: { Args: never; Returns: string }
      get_active_campaigns_count: {
        Args: { _user_id: string }
        Returns: number
      }
      get_agent_profile_id: { Args: { _user_id: string }; Returns: string }
      get_partner_profile_id: { Args: { _user_id: string }; Returns: string }
      get_user_role: {
        Args: { _user_id: string }
        Returns: Database["public"]["Enums"]["app_role"]
      }
      get_user_subscription_status: {
        Args: { _user_id: string }
        Returns: string
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_admin: { Args: { _user_id: string }; Returns: boolean }
      is_agent: { Args: { _user_id: string }; Returns: boolean }
      is_partner: { Args: { _user_id: string }; Returns: boolean }
      mark_token_used: {
        Args: { _token: string; _user_id: string }
        Returns: boolean
      }
      process_pending_token_purchases: {
        Args: never
        Returns: {
          details: Json
          processed_count: number
        }[]
      }
      validate_signup_token: {
        Args: { _email: string; _token: string }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "user" | "agent" | "admin" | "super_admin" | "partner"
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
  graphql_public: {
    Enums: {},
  },
  public: {
    Enums: {
      app_role: ["user", "agent", "admin", "super_admin", "partner"],
    },
  },
} as const

