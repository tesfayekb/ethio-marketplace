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
      account_actions: {
        Row: {
          appeal_case_id: string | null
          appealed_at: string | null
          case_id: string | null
          created_at: string
          created_by: string | null
          ended_at: string | null
          ended_by: string | null
          ended_reason: string | null
          ends_at: string | null
          home_country_code: string | null
          id: string
          kind: string
          person_id: string | null
          public_number: string
          reason: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          appeal_case_id?: string | null
          appealed_at?: string | null
          case_id?: string | null
          created_at?: string
          created_by?: string | null
          ended_at?: string | null
          ended_by?: string | null
          ended_reason?: string | null
          ends_at?: string | null
          home_country_code?: string | null
          id?: string
          kind: string
          person_id?: string | null
          public_number?: string
          reason: string
          updated_at?: string
        }
        Update: {
          appeal_case_id?: string | null
          appealed_at?: string | null
          case_id?: string | null
          created_at?: string
          created_by?: string | null
          ended_at?: string | null
          ended_by?: string | null
          ended_reason?: string | null
          ends_at?: string | null
          home_country_code?: string | null
          id?: string
          kind?: string
          person_id?: string | null
          public_number?: string
          reason?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "account_actions_appeal_case_id_fkey"
            columns: ["appeal_case_id"]
            isOneToOne: false
            referencedRelation: "staff_cases"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "account_actions_case_id_fkey"
            columns: ["case_id"]
            isOneToOne: false
            referencedRelation: "staff_cases"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "account_actions_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "account_actions_ended_by_fkey"
            columns: ["ended_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "account_actions_person_id_fkey"
            columns: ["person_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      account_ban_hits: {
        Row: {
          count: number
          created_at: string
          day: string
          kind: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          count?: number
          created_at?: string
          day: string
          kind: string
          updated_at?: string
        }
        Update: {
          count?: number
          created_at?: string
          day?: string
          kind?: string
          updated_at?: string
        }
        Relationships: []
      }
      account_ban_secret: {
        Row: {
          created_at: string
          secret: string
          singleton: boolean
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          secret: string
          singleton?: boolean
          updated_at?: string
        }
        Update: {
          created_at?: string
          secret?: string
          singleton?: boolean
          updated_at?: string
        }
        Relationships: []
      }
      account_bans: {
        Row: {
          action_id: string
          created_at: string
          id: string
          kind: string
          mark: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          action_id: string
          created_at?: string
          id?: string
          kind: string
          mark: string
          updated_at?: string
        }
        Update: {
          action_id?: string
          created_at?: string
          id?: string
          kind?: string
          mark?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "account_bans_action_id_fkey"
            columns: ["action_id"]
            isOneToOne: false
            referencedRelation: "account_actions"
            referencedColumns: ["id"]
          },
        ]
      }
      ad_translation_jobs: {
        Row: {
          claim_token: string | null
          claimed_at: string | null
          created_at: string
          id: string
          language: string
          last_codes: Json | null
          last_failure: string | null
          lease_until: string | null
          listing_id: string
          run_after: string
          state: string
          tries: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          claim_token?: string | null
          claimed_at?: string | null
          created_at?: string
          id?: string
          language: string
          last_codes?: Json | null
          last_failure?: string | null
          lease_until?: string | null
          listing_id: string
          run_after?: string
          state?: string
          tries?: number
          updated_at?: string
        }
        Update: {
          claim_token?: string | null
          claimed_at?: string | null
          created_at?: string
          id?: string
          language?: string
          last_codes?: Json | null
          last_failure?: string | null
          lease_until?: string | null
          listing_id?: string
          run_after?: string
          state?: string
          tries?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "ad_translation_jobs_language_fkey"
            columns: ["language"]
            isOneToOne: false
            referencedRelation: "languages"
            referencedColumns: ["code"]
          },
          {
            foreignKeyName: "ad_translation_jobs_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
        ]
      }
      age_checks: {
        Row: {
          ai_at: string | null
          ai_model: string | null
          ai_outcome: string | null
          ai_quote: string | null
          ai_reason: string | null
          ai_remark: string | null
          ai_shadow: boolean | null
          ai_version: string | null
          case_id: string | null
          claim: string | null
          created_at: string
          decided_at: string | null
          decided_by: string | null
          decided_by_ai: boolean | null
          home_country_code: string
          id: string
          item_id: string
          item_kind: string
          lease_until: string | null
          outcome: string | null
          person_id: string
          source: string
          state: string
          text_hash: string
          tries: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ai_at?: string | null
          ai_model?: string | null
          ai_outcome?: string | null
          ai_quote?: string | null
          ai_reason?: string | null
          ai_remark?: string | null
          ai_shadow?: boolean | null
          ai_version?: string | null
          case_id?: string | null
          claim?: string | null
          created_at?: string
          decided_at?: string | null
          decided_by?: string | null
          decided_by_ai?: boolean | null
          home_country_code: string
          id?: string
          item_id: string
          item_kind: string
          lease_until?: string | null
          outcome?: string | null
          person_id: string
          source: string
          state?: string
          text_hash: string
          tries?: number
          updated_at?: string
        }
        Update: {
          ai_at?: string | null
          ai_model?: string | null
          ai_outcome?: string | null
          ai_quote?: string | null
          ai_reason?: string | null
          ai_remark?: string | null
          ai_shadow?: boolean | null
          ai_version?: string | null
          case_id?: string | null
          claim?: string | null
          created_at?: string
          decided_at?: string | null
          decided_by?: string | null
          decided_by_ai?: boolean | null
          home_country_code?: string
          id?: string
          item_id?: string
          item_kind?: string
          lease_until?: string | null
          outcome?: string | null
          person_id?: string
          source?: string
          state?: string
          text_hash?: string
          tries?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "age_checks_case_id_fkey"
            columns: ["case_id"]
            isOneToOne: true
            referencedRelation: "staff_cases"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "age_checks_decided_by_fkey"
            columns: ["decided_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "age_checks_person_id_fkey"
            columns: ["person_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      age_phrases: {
        Row: {
          country_code: string | null
          created_at: string
          form: string
          id: string
          is_on: boolean
          kind: string
          language: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          country_code?: string | null
          created_at?: string
          form: string
          id?: string
          is_on?: boolean
          kind: string
          language: string
          updated_at?: string
        }
        Update: {
          country_code?: string | null
          created_at?: string
          form?: string
          id?: string
          is_on?: boolean
          kind?: string
          language?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "age_phrases_country_code_fkey"
            columns: ["country_code"]
            isOneToOne: false
            referencedRelation: "countries"
            referencedColumns: ["code"]
          },
          {
            foreignKeyName: "age_phrases_language_fkey"
            columns: ["language"]
            isOneToOne: false
            referencedRelation: "languages"
            referencedColumns: ["code"]
          },
        ]
      }
      age_word_queue: {
        Row: {
          created_at: string
          item_id: string
          item_kind: string
          turn: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          item_id: string
          item_kind: string
          turn?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          item_id?: string
          item_kind?: string
          turn?: string
          updated_at?: string
        }
        Relationships: []
      }
      ai_calls: {
        Row: {
          actor_id: string | null
          cached_tokens: number | null
          cost_microusd: number | null
          created_at: string
          fake: boolean
          feature: string
          id: string
          input_hash: string
          input_tokens: number | null
          latency_ms: number
          model: string
          outcome: string
          output_tokens: number | null
          provider_status: number | null
          task: string
          task_version: number
          thought_tokens: number | null
          unusable_cause: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          actor_id?: string | null
          cached_tokens?: number | null
          cost_microusd?: number | null
          created_at?: string
          fake?: boolean
          feature: string
          id?: string
          input_hash: string
          input_tokens?: number | null
          latency_ms: number
          model: string
          outcome: string
          output_tokens?: number | null
          provider_status?: number | null
          task: string
          task_version: number
          thought_tokens?: number | null
          unusable_cause?: string | null
          updated_at?: string
        }
        Update: {
          actor_id?: string | null
          cached_tokens?: number | null
          cost_microusd?: number | null
          created_at?: string
          fake?: boolean
          feature?: string
          id?: string
          input_hash?: string
          input_tokens?: number | null
          latency_ms?: number
          model?: string
          outcome?: string
          output_tokens?: number | null
          provider_status?: number | null
          task?: string
          task_version?: number
          thought_tokens?: number | null
          unusable_cause?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "ai_calls_actor_id_fkey"
            columns: ["actor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "ai_calls_feature_fkey"
            columns: ["feature"]
            isOneToOne: false
            referencedRelation: "ai_features"
            referencedColumns: ["feature"]
          },
        ]
      }
      ai_calls_prune_runs: {
        Row: {
          created_at: string
          deleted: number
          id: number
          ran_at: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          deleted: number
          id?: number
          ran_at?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          deleted?: number
          id?: number
          ran_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      ai_decision_reviews: {
        Row: {
          agree: boolean
          created_at: string
          home_country_code: string | null
          item_id: string
          kind: string
          note: string | null
          reviewer_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          agree: boolean
          created_at?: string
          home_country_code?: string | null
          item_id: string
          kind: string
          note?: string | null
          reviewer_id?: string | null
          updated_at?: string
        }
        Update: {
          agree?: boolean
          created_at?: string
          home_country_code?: string | null
          item_id?: string
          kind?: string
          note?: string | null
          reviewer_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "ai_decision_reviews_reviewer_id_fkey"
            columns: ["reviewer_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      ai_feature_markets: {
        Row: {
          country_code: string
          created_at: string
          enabled: boolean
          feature: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          country_code: string
          created_at?: string
          enabled: boolean
          feature: string
          updated_at?: string
        }
        Update: {
          country_code?: string
          created_at?: string
          enabled?: boolean
          feature?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "ai_feature_markets_country_code_fkey"
            columns: ["country_code"]
            isOneToOne: false
            referencedRelation: "markets"
            referencedColumns: ["country_code"]
          },
          {
            foreignKeyName: "ai_feature_markets_feature_fkey"
            columns: ["feature"]
            isOneToOne: false
            referencedRelation: "ai_features"
            referencedColumns: ["feature"]
          },
        ]
      }
      ai_features: {
        Row: {
          alert_level: number
          alert_month: string | null
          daily_budget_cents: number | null
          enabled: boolean
          feature: string
          monthly_budget_cents: number | null
          off_at: string | null
          off_reason: string | null
          probe: boolean
          provider: string
          unit: string
          unit_cost_microusd: number
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          alert_level?: number
          alert_month?: string | null
          daily_budget_cents?: number | null
          enabled?: boolean
          feature: string
          monthly_budget_cents?: number | null
          off_at?: string | null
          off_reason?: string | null
          probe?: boolean
          provider?: string
          unit?: string
          unit_cost_microusd: number
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          alert_level?: number
          alert_month?: string | null
          daily_budget_cents?: number | null
          enabled?: boolean
          feature?: string
          monthly_budget_cents?: number | null
          off_at?: string | null
          off_reason?: string | null
          probe?: boolean
          provider?: string
          unit?: string
          unit_cost_microusd?: number
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ai_features_provider_fkey"
            columns: ["provider"]
            isOneToOne: false
            referencedRelation: "ai_providers"
            referencedColumns: ["provider"]
          },
        ]
      }
      ai_model_prices: {
        Row: {
          cached_microusd_per_mtok: number
          created_at: string
          input_microusd_per_mtok: number
          model: string
          output_microusd_per_mtok: number
          starts_on: string
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          cached_microusd_per_mtok: number
          created_at?: string
          input_microusd_per_mtok: number
          model: string
          output_microusd_per_mtok: number
          starts_on: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          cached_microusd_per_mtok?: number
          created_at?: string
          input_microusd_per_mtok?: number
          model?: string
          output_microusd_per_mtok?: number
          starts_on?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ai_model_prices_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      ai_provider_events: {
        Row: {
          actor_id: string | null
          amount_cents: number | null
          at: string
          created_at: string
          id: string
          kind: string
          provider: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          actor_id?: string | null
          amount_cents?: number | null
          at?: string
          created_at?: string
          id?: string
          kind: string
          provider: string
          updated_at?: string
        }
        Update: {
          actor_id?: string | null
          amount_cents?: number | null
          at?: string
          created_at?: string
          id?: string
          kind?: string
          provider?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "ai_provider_events_actor_id_fkey"
            columns: ["actor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "ai_provider_events_provider_fkey"
            columns: ["provider"]
            isOneToOne: false
            referencedRelation: "ai_providers"
            referencedColumns: ["provider"]
          },
        ]
      }
      ai_providers: {
        Row: {
          balance_at: string | null
          balance_cents: number | null
          balance_day_spent_microusd: number | null
          created_at: string
          last_ok_at: string | null
          limit_percent: number
          low_days: number
          monthly_cap_cents: number | null
          monthly_limit_cents: number | null
          probe_open: boolean
          provider: string
          reload_amount_cents: number | null
          reload_below_cents: number | null
          reload_on: boolean
          stale_days: number
          state: string
          stop_statuses: number[]
          stopped_at: string | null
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          balance_at?: string | null
          balance_cents?: number | null
          balance_day_spent_microusd?: number | null
          created_at?: string
          last_ok_at?: string | null
          limit_percent?: number
          low_days?: number
          monthly_cap_cents?: number | null
          monthly_limit_cents?: number | null
          probe_open?: boolean
          provider: string
          reload_amount_cents?: number | null
          reload_below_cents?: number | null
          reload_on?: boolean
          stale_days?: number
          state?: string
          stop_statuses?: number[]
          stopped_at?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          balance_at?: string | null
          balance_cents?: number | null
          balance_day_spent_microusd?: number | null
          created_at?: string
          last_ok_at?: string | null
          limit_percent?: number
          low_days?: number
          monthly_cap_cents?: number | null
          monthly_limit_cents?: number | null
          probe_open?: boolean
          provider?: string
          reload_amount_cents?: number | null
          reload_below_cents?: number | null
          reload_on?: boolean
          stale_days?: number
          state?: string
          stop_statuses?: number[]
          stopped_at?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ai_providers_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      ai_spend_days: {
        Row: {
          calls: number
          cost_microusd: number
          day: string
          feature: string
          units: number
        }
        ComputedFields: never
        Insert: {
          calls?: number
          cost_microusd?: number
          day: string
          feature: string
          units?: number
        }
        Update: {
          calls?: number
          cost_microusd?: number
          day?: string
          feature?: string
          units?: number
        }
        Relationships: [
          {
            foreignKeyName: "ai_spend_days_feature_fkey"
            columns: ["feature"]
            isOneToOne: false
            referencedRelation: "ai_features"
            referencedColumns: ["feature"]
          },
        ]
      }
      alias_history: {
        Row: {
          alias: string
          alias_fold: string
          home_country_code: string | null
          id: number
          released_at: string | null
          released_state: string | null
          taken_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          alias: string
          alias_fold: string
          home_country_code?: string | null
          id?: number
          released_at?: string | null
          released_state?: string | null
          taken_at?: string
          user_id: string
        }
        Update: {
          alias?: string
          alias_fold?: string
          home_country_code?: string | null
          id?: number
          released_at?: string | null
          released_state?: string | null
          taken_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "alias_history_home_country_code_fkey"
            columns: ["home_country_code"]
            isOneToOne: false
            referencedRelation: "countries"
            referencedColumns: ["code"]
          },
        ]
      }
      attribute_import_revisions: {
        Row: {
          action: string
          batch_id: string
          created_at: string
          created_by: string
          entity_key: string
          id: string
          kind: string
          post: Json | null
          prev: Json | null
          undone_at: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          batch_id: string
          created_at?: string
          created_by: string
          entity_key: string
          id?: string
          kind: string
          post?: Json | null
          prev?: Json | null
          undone_at?: string | null
        }
        Update: {
          action?: string
          batch_id?: string
          created_at?: string
          created_by?: string
          entity_key?: string
          id?: string
          kind?: string
          post?: Json | null
          prev?: Json | null
          undone_at?: string | null
        }
        Relationships: []
      }
      attributes: {
        Row: {
          attr_key: string
          attr_type: string
          created_at: string
          decimals: number | null
          depends_on: string | null
          format: string | null
          help_text_am: string | null
          help_text_en: string | null
          id: string
          market_scope: Json | null
          max_bound: string | null
          max_length: number | null
          min_bound: string | null
          name_am: string | null
          name_en: string
          options: Json | null
          preset: string | null
          unit: string | null
          unit_am: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          attr_key: string
          attr_type: string
          created_at?: string
          decimals?: number | null
          depends_on?: string | null
          format?: string | null
          help_text_am?: string | null
          help_text_en?: string | null
          id?: string
          market_scope?: Json | null
          max_bound?: string | null
          max_length?: number | null
          min_bound?: string | null
          name_am?: string | null
          name_en: string
          options?: Json | null
          preset?: string | null
          unit?: string | null
          unit_am?: string | null
          updated_at?: string
        }
        Update: {
          attr_key?: string
          attr_type?: string
          created_at?: string
          decimals?: number | null
          depends_on?: string | null
          format?: string | null
          help_text_am?: string | null
          help_text_en?: string | null
          id?: string
          market_scope?: Json | null
          max_bound?: string | null
          max_length?: number | null
          min_bound?: string | null
          name_am?: string | null
          name_en?: string
          options?: Json | null
          preset?: string | null
          unit?: string | null
          unit_am?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "attributes_depends_on_fkey"
            columns: ["depends_on"]
            isOneToOne: false
            referencedRelation: "attributes"
            referencedColumns: ["id"]
          },
        ]
      }
      audit_log: {
        Row: {
          action: string
          actor_id: string | null
          created_at: string
          entity_id: string | null
          entity_type: string
          id: string
          meta: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_id?: string | null
          created_at?: string
          entity_id?: string | null
          entity_type: string
          id?: string
          meta?: NonNullable<Json>
        }
        Update: {
          action?: string
          actor_id?: string | null
          created_at?: string
          entity_id?: string | null
          entity_type?: string
          id?: string
          meta?: NonNullable<Json>
        }
        Relationships: []
      }
      blocked_email_domains: {
        Row: {
          added_at: string
          domain: string
          note: string | null
        }
        ComputedFields: never
        Insert: {
          added_at?: string
          domain: string
          note?: string | null
        }
        Update: {
          added_at?: string
          domain?: string
          note?: string | null
        }
        Relationships: []
      }
      catalog_find_index: {
        Row: {
          attribute_key: string | null
          catalog_version: string
          category_id: string
          kind: string
          lang: string
          market: string | null
          option_value: string | null
          term: string
          term_norm: string
          weight: number
        }
        ComputedFields: never
        Insert: {
          attribute_key?: string | null
          catalog_version: string
          category_id: string
          kind: string
          lang: string
          market?: string | null
          option_value?: string | null
          term: string
          term_norm: string
          weight: number
        }
        Update: {
          attribute_key?: string | null
          catalog_version?: string
          category_id?: string
          kind?: string
          lang?: string
          market?: string | null
          option_value?: string | null
          term?: string
          term_norm?: string
          weight?: number
        }
        Relationships: []
      }
      catalog_find_marks: {
        Row: {
          category_id: string
          created_at: string
          mark: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          category_id: string
          created_at?: string
          mark: string
          updated_at?: string
        }
        Update: {
          category_id?: string
          created_at?: string
          mark?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "catalog_find_marks_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: true
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
        ]
      }
      catalog_find_sweep_runs: {
        Row: {
          catalog_version: string
          id: number
          ran_at: string
          rebuilt: boolean
          rows_written: number | null
        }
        ComputedFields: never
        Insert: {
          catalog_version: string
          id?: number
          ran_at?: string
          rebuilt: boolean
          rows_written?: number | null
        }
        Update: {
          catalog_version?: string
          id?: number
          ran_at?: string
          rebuilt?: boolean
          rows_written?: number | null
        }
        Relationships: []
      }
      catalog_find_terms: {
        Row: {
          term_key: string
          term_norm: string
        }
        ComputedFields: never
        Insert: {
          term_key?: string
          term_norm: string
        }
        Update: {
          term_key?: string
          term_norm?: string
        }
        Relationships: []
      }
      catalogue_market_answers: {
        Row: {
          answer: NonNullable<Json>
          created_at: string
          kind: string
          market: string | null
          shared: string | null
          updated_at: string
          version: string
        }
        ComputedFields: never
        Insert: {
          answer: NonNullable<Json>
          created_at?: string
          kind: string
          market?: string | null
          shared?: string | null
          updated_at?: string
          version: string
        }
        Update: {
          answer?: NonNullable<Json>
          created_at?: string
          kind?: string
          market?: string | null
          shared?: string | null
          updated_at?: string
          version?: string
        }
        Relationships: [
          {
            foreignKeyName: "catalogue_market_answers_market_fkey"
            columns: ["market"]
            isOneToOne: false
            referencedRelation: "markets"
            referencedColumns: ["country_code"]
          },
        ]
      }
      categories: {
        Row: {
          allow_listings: boolean
          capabilities: string[]
          created_at: string
          default_price_period: string
          description_am: string | null
          description_en: string | null
          display_order: number
          expiry_days: number | null
          icon: string | null
          id: string
          image_accepted_at: string | null
          image_generation_prompt: string | null
          image_thumb_url: string | null
          image_url: string | null
          is_active: boolean
          is_catchall: boolean
          is_restricted: boolean
          market_scope: Json | null
          name_am: string | null
          name_en: string
          og_image_url: string | null
          price_enabled: boolean
          price_period_locked: boolean
          slug: string
          updated_at: string
          visible_from: string | null
          visible_until: string | null
        }
        ComputedFields: never
        Insert: {
          allow_listings?: boolean
          capabilities?: string[]
          created_at?: string
          default_price_period?: string
          description_am?: string | null
          description_en?: string | null
          display_order?: number
          expiry_days?: number | null
          icon?: string | null
          id?: string
          image_accepted_at?: string | null
          image_generation_prompt?: string | null
          image_thumb_url?: string | null
          image_url?: string | null
          is_active?: boolean
          is_catchall?: boolean
          is_restricted?: boolean
          market_scope?: Json | null
          name_am?: string | null
          name_en: string
          og_image_url?: string | null
          price_enabled?: boolean
          price_period_locked?: boolean
          slug: string
          updated_at?: string
          visible_from?: string | null
          visible_until?: string | null
        }
        Update: {
          allow_listings?: boolean
          capabilities?: string[]
          created_at?: string
          default_price_period?: string
          description_am?: string | null
          description_en?: string | null
          display_order?: number
          expiry_days?: number | null
          icon?: string | null
          id?: string
          image_accepted_at?: string | null
          image_generation_prompt?: string | null
          image_thumb_url?: string | null
          image_url?: string | null
          is_active?: boolean
          is_catchall?: boolean
          is_restricted?: boolean
          market_scope?: Json | null
          name_am?: string | null
          name_en?: string
          og_image_url?: string | null
          price_enabled?: boolean
          price_period_locked?: boolean
          slug?: string
          updated_at?: string
          visible_from?: string | null
          visible_until?: string | null
        }
        Relationships: []
      }
      category_attribute_links: {
        Row: {
          allowed_options: string[] | null
          attribute_id: string
          card_rank: number | null
          category_id: string
          created_at: string
          default_value: Json | null
          display_order: number
          example_use: string | null
          fact_rank: number | null
          filter_rank: number | null
          id: string
          is_filterable: boolean
          is_required: boolean
          is_searchable: boolean
          market_scope: Json | null
          updated_at: string
          visible_when: Json | null
        }
        ComputedFields: never
        Insert: {
          allowed_options?: string[] | null
          attribute_id: string
          card_rank?: number | null
          category_id: string
          created_at?: string
          default_value?: Json | null
          display_order?: number
          example_use?: string | null
          fact_rank?: number | null
          filter_rank?: number | null
          id?: string
          is_filterable?: boolean
          is_required?: boolean
          is_searchable?: boolean
          market_scope?: Json | null
          updated_at?: string
          visible_when?: Json | null
        }
        Update: {
          allowed_options?: string[] | null
          attribute_id?: string
          card_rank?: number | null
          category_id?: string
          created_at?: string
          default_value?: Json | null
          display_order?: number
          example_use?: string | null
          fact_rank?: number | null
          filter_rank?: number | null
          id?: string
          is_filterable?: boolean
          is_required?: boolean
          is_searchable?: boolean
          market_scope?: Json | null
          updated_at?: string
          visible_when?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: "category_attribute_links_attribute_id_fkey"
            columns: ["attribute_id"]
            isOneToOne: false
            referencedRelation: "attributes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "category_attribute_links_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
        ]
      }
      category_attributes: {
        Row: {
          attr_key: string
          attr_type: string
          category_id: string
          created_at: string
          default_value: Json | null
          display_order: number
          help_text_am: string | null
          help_text_en: string | null
          id: string
          inherit_from_parent: boolean
          is_filterable: boolean
          is_required: boolean
          is_searchable: boolean
          name_am: string | null
          name_en: string
          options: Json | null
          updated_at: string
          validation: Json | null
        }
        ComputedFields: never
        Insert: {
          attr_key: string
          attr_type: string
          category_id: string
          created_at?: string
          default_value?: Json | null
          display_order?: number
          help_text_am?: string | null
          help_text_en?: string | null
          id?: string
          inherit_from_parent?: boolean
          is_filterable?: boolean
          is_required?: boolean
          is_searchable?: boolean
          name_am?: string | null
          name_en: string
          options?: Json | null
          updated_at?: string
          validation?: Json | null
        }
        Update: {
          attr_key?: string
          attr_type?: string
          category_id?: string
          created_at?: string
          default_value?: Json | null
          display_order?: number
          help_text_am?: string | null
          help_text_en?: string | null
          id?: string
          inherit_from_parent?: boolean
          is_filterable?: boolean
          is_required?: boolean
          is_searchable?: boolean
          name_am?: string | null
          name_en?: string
          options?: Json | null
          updated_at?: string
          validation?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: "category_attributes_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
        ]
      }
      category_import_revisions: {
        Row: {
          action: string
          batch_id: string
          created_at: string
          created_by: string
          entity_key: string
          id: string
          post: Json | null
          prev: Json | null
          undone_at: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          batch_id: string
          created_at?: string
          created_by: string
          entity_key: string
          id?: string
          post?: Json | null
          prev?: Json | null
          undone_at?: string | null
        }
        Update: {
          action?: string
          batch_id?: string
          created_at?: string
          created_by?: string
          entity_key?: string
          id?: string
          post?: Json | null
          prev?: Json | null
          undone_at?: string | null
        }
        Relationships: []
      }
      category_tree_pointers: {
        Row: {
          child_id: string
          created_at: string
          display_order: number
          id: string
          is_primary: boolean
          parent_id: string | null
        }
        ComputedFields: never
        Insert: {
          child_id: string
          created_at?: string
          display_order?: number
          id?: string
          is_primary?: boolean
          parent_id?: string | null
        }
        Update: {
          child_id?: string
          created_at?: string
          display_order?: number
          id?: string
          is_primary?: boolean
          parent_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "category_tree_pointers_child_id_fkey"
            columns: ["child_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "category_tree_pointers_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
        ]
      }
      category_words: {
        Row: {
          category_id: string
          created_at: string
          fit: string
          id: string
          lang: string
          market: string | null
          note: string | null
          source: string
          updated_at: string
          word: string
          word_key: string
          word_norm: string
        }
        ComputedFields: never
        Insert: {
          category_id: string
          created_at?: string
          fit: string
          id?: string
          lang: string
          market?: string | null
          note?: string | null
          source: string
          updated_at?: string
          word: string
          word_key: string
          word_norm: string
        }
        Update: {
          category_id?: string
          created_at?: string
          fit?: string
          id?: string
          lang?: string
          market?: string | null
          note?: string | null
          source?: string
          updated_at?: string
          word?: string
          word_key?: string
          word_norm?: string
        }
        Relationships: [
          {
            foreignKeyName: "category_words_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "category_words_lang_fkey"
            columns: ["lang"]
            isOneToOne: false
            referencedRelation: "languages"
            referencedColumns: ["code"]
          },
          {
            foreignKeyName: "category_words_market_fkey"
            columns: ["market"]
            isOneToOne: false
            referencedRelation: "countries"
            referencedColumns: ["code"]
          },
        ]
      }
      channel_objections: {
        Row: {
          created_at: string
          home_country_code: string | null
          person_id: string
          reason: string
          set_by: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          home_country_code?: string | null
          person_id: string
          reason: string
          set_by?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          home_country_code?: string | null
          person_id?: string
          reason?: string
          set_by?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "channel_objections_person_id_fkey"
            columns: ["person_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "channel_objections_set_by_fkey"
            columns: ["set_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      channel_posts: {
        Row: {
          attempts: number
          changed_at: string
          channel_id: string
          chat_id: number | null
          claim: string | null
          content_key: string | null
          created_at: string
          doing: string | null
          doing_key: string | null
          failure: string | null
          id: string
          lease_until: string | null
          listing_id: string
          live_at: string
          message_id: number | null
          next_try_at: string
          posted_at: string | null
          sent_at: string | null
          state: string
          updated_at: string
          with_photo: boolean | null
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          changed_at?: string
          channel_id: string
          chat_id?: number | null
          claim?: string | null
          content_key?: string | null
          created_at?: string
          doing?: string | null
          doing_key?: string | null
          failure?: string | null
          id?: string
          lease_until?: string | null
          listing_id: string
          live_at: string
          message_id?: number | null
          next_try_at?: string
          posted_at?: string | null
          sent_at?: string | null
          state?: string
          updated_at?: string
          with_photo?: boolean | null
        }
        Update: {
          attempts?: number
          changed_at?: string
          channel_id?: string
          chat_id?: number | null
          claim?: string | null
          content_key?: string | null
          created_at?: string
          doing?: string | null
          doing_key?: string | null
          failure?: string | null
          id?: string
          lease_until?: string | null
          listing_id?: string
          live_at?: string
          message_id?: number | null
          next_try_at?: string
          posted_at?: string | null
          sent_at?: string | null
          state?: string
          updated_at?: string
          with_photo?: boolean | null
        }
        Relationships: [
          {
            foreignKeyName: "channel_posts_channel_id_fkey"
            columns: ["channel_id"]
            isOneToOne: false
            referencedRelation: "site_channels"
            referencedColumns: ["id"]
          },
        ]
      }
      contact_reveals: {
        Row: {
          created_at: string
          day: string
          home_country_code: string | null
          listing_id: string
          viewer_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          day: string
          home_country_code?: string | null
          listing_id: string
          viewer_id: string
        }
        Update: {
          created_at?: string
          day?: string
          home_country_code?: string | null
          listing_id?: string
          viewer_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "contact_reveals_home_country_code_fkey"
            columns: ["home_country_code"]
            isOneToOne: false
            referencedRelation: "countries"
            referencedColumns: ["code"]
          },
          {
            foreignKeyName: "contact_reveals_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
        ]
      }
      conversation_blocks: {
        Row: {
          blocked_id: string
          blocker_id: string
          conversation_id: string | null
          created_at: string
          home_country_code: string | null
          id: string
          lifted_at: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          blocked_id: string
          blocker_id: string
          conversation_id?: string | null
          created_at?: string
          home_country_code?: string | null
          id?: string
          lifted_at?: string | null
          updated_at?: string
        }
        Update: {
          blocked_id?: string
          blocker_id?: string
          conversation_id?: string | null
          created_at?: string
          home_country_code?: string | null
          id?: string
          lifted_at?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "conversation_blocks_blocked_id_fkey"
            columns: ["blocked_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "conversation_blocks_blocker_id_fkey"
            columns: ["blocker_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "conversation_blocks_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
        ]
      }
      conversation_openings: {
        Row: {
          case_id: string | null
          conversation_id: string
          created_at: string
          home_country_code: string
          id: string
          reason: string
          staff_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          case_id?: string | null
          conversation_id: string
          created_at?: string
          home_country_code: string
          id?: string
          reason: string
          staff_id?: string | null
          updated_at?: string
        }
        Update: {
          case_id?: string | null
          conversation_id?: string
          created_at?: string
          home_country_code?: string
          id?: string
          reason?: string
          staff_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "conversation_openings_case_id_fkey"
            columns: ["case_id"]
            isOneToOne: false
            referencedRelation: "staff_cases"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "conversation_openings_staff_id_fkey"
            columns: ["staff_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      conversation_parties: {
        Row: {
          archived_at: string | null
          conversation_id: string
          country_code: string
          created_at: string
          ended_at: string | null
          last_seen_seq: number
          marks_from: number
          role: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          archived_at?: string | null
          conversation_id: string
          country_code: string
          created_at?: string
          ended_at?: string | null
          last_seen_seq?: number
          marks_from?: number
          role: string
          updated_at?: string
          user_id: string
        }
        Update: {
          archived_at?: string | null
          conversation_id?: string
          country_code?: string
          created_at?: string
          ended_at?: string | null
          last_seen_seq?: number
          marks_from?: number
          role?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "conversation_parties_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "conversation_parties_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      conversations: {
        Row: {
          assignee_id: string | null
          buyer_id: string
          country_code: string
          created_at: string
          id: string
          last_message_at: string | null
          listing_id: string
          next_seq: number
          seller_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          assignee_id?: string | null
          buyer_id: string
          country_code: string
          created_at?: string
          id?: string
          last_message_at?: string | null
          listing_id: string
          next_seq?: number
          seller_id: string
          updated_at?: string
        }
        Update: {
          assignee_id?: string | null
          buyer_id?: string
          country_code?: string
          created_at?: string
          id?: string
          last_message_at?: string | null
          listing_id?: string
          next_seq?: number
          seller_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "conversations_assignee_id_fkey"
            columns: ["assignee_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "conversations_buyer_id_fkey"
            columns: ["buyer_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "conversations_country_code_fkey"
            columns: ["country_code"]
            isOneToOne: false
            referencedRelation: "countries"
            referencedColumns: ["code"]
          },
          {
            foreignKeyName: "conversations_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "conversations_seller_id_fkey"
            columns: ["seller_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      countries: {
        Row: {
          code: string
          created_at: string
          currency_code: string | null
          display_order: number
          is_active: boolean
          name_en: string
          saved_news_hour: number | null
          unit_system: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          code: string
          created_at?: string
          currency_code?: string | null
          display_order?: number
          is_active?: boolean
          name_en: string
          saved_news_hour?: number | null
          unit_system?: string
          updated_at?: string
        }
        Update: {
          code?: string
          created_at?: string
          currency_code?: string | null
          display_order?: number
          is_active?: boolean
          name_en?: string
          saved_news_hour?: number | null
          unit_system?: string
          updated_at?: string
        }
        Relationships: []
      }
      country_root_order: {
        Row: {
          category_id: string
          country_code: string
          created_at: string
          created_by: string | null
          position: number
        }
        ComputedFields: never
        Insert: {
          category_id: string
          country_code: string
          created_at?: string
          created_by?: string | null
          position: number
        }
        Update: {
          category_id?: string
          country_code?: string
          created_at?: string
          created_by?: string | null
          position?: number
        }
        Relationships: [
          {
            foreignKeyName: "country_root_order_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "country_root_order_country_code_fkey"
            columns: ["country_code"]
            isOneToOne: false
            referencedRelation: "markets"
            referencedColumns: ["country_code"]
          },
        ]
      }
      currencies: {
        Row: {
          code: string
          created_at: string
          display_order: number
          minor_units: number
          name_en: string
          symbol: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          code: string
          created_at?: string
          display_order?: number
          minor_units?: number
          name_en: string
          symbol?: string | null
          updated_at?: string
        }
        Update: {
          code?: string
          created_at?: string
          display_order?: number
          minor_units?: number
          name_en?: string
          symbol?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      desk_answer_places: {
        Row: {
          country_codes: string[]
          created_at: string
          key: string
          sort: number
          step: string | null
          topic: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          country_codes?: string[]
          created_at?: string
          key: string
          sort?: number
          step?: string | null
          topic?: string | null
          updated_at?: string
        }
        Update: {
          country_codes?: string[]
          created_at?: string
          key?: string
          sort?: number
          step?: string | null
          topic?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "desk_answer_places_topic_fkey"
            columns: ["topic"]
            isOneToOne: false
            referencedRelation: "help_topics"
            referencedColumns: ["key"]
          },
        ]
      }
      desk_answers: {
        Row: {
          answer: string
          approved_at: string
          approved_by: string | null
          button: string | null
          created_at: string
          is_on: boolean
          key: string
          language: string
          question: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          answer: string
          approved_at?: string
          approved_by?: string | null
          button?: string | null
          created_at?: string
          is_on?: boolean
          key: string
          language: string
          question: string
          updated_at?: string
        }
        Update: {
          answer?: string
          approved_at?: string
          approved_by?: string | null
          button?: string | null
          created_at?: string
          is_on?: boolean
          key?: string
          language?: string
          question?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "desk_answers_approved_by_fkey"
            columns: ["approved_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "desk_answers_language_fkey"
            columns: ["language"]
            isOneToOne: false
            referencedRelation: "languages"
            referencedColumns: ["code"]
          },
        ]
      }
      desk_drafts: {
        Row: {
          auto_sent_at: string | null
          body: string | null
          case_id: string | null
          case_seq: number | null
          claim: string | null
          created_at: string
          held_body: string | null
          held_mark: string | null
          held_marked_by: string | null
          held_note: string | null
          held_own_words: boolean
          held_sources: Json | null
          home_country_code: string | null
          id: string
          language: string | null
          lease: string | null
          letter_seq: number | null
          mark: string | null
          mark_kept: boolean
          marked_at: string | null
          marked_by: string | null
          note: string | null
          own_words: boolean
          question: string | null
          sources: NonNullable<Json>
          stamp: string | null
          state: string
          tries: number
          updated_at: string
          used: string | null
          why: string | null
        }
        ComputedFields: never
        Insert: {
          auto_sent_at?: string | null
          body?: string | null
          case_id?: string | null
          case_seq?: number | null
          claim?: string | null
          created_at?: string
          held_body?: string | null
          held_mark?: string | null
          held_marked_by?: string | null
          held_note?: string | null
          held_own_words?: boolean
          held_sources?: Json | null
          home_country_code?: string | null
          id?: string
          language?: string | null
          lease?: string | null
          letter_seq?: number | null
          mark?: string | null
          mark_kept?: boolean
          marked_at?: string | null
          marked_by?: string | null
          note?: string | null
          own_words?: boolean
          question?: string | null
          sources?: NonNullable<Json>
          stamp?: string | null
          state?: string
          tries?: number
          updated_at?: string
          used?: string | null
          why?: string | null
        }
        Update: {
          auto_sent_at?: string | null
          body?: string | null
          case_id?: string | null
          case_seq?: number | null
          claim?: string | null
          created_at?: string
          held_body?: string | null
          held_mark?: string | null
          held_marked_by?: string | null
          held_note?: string | null
          held_own_words?: boolean
          held_sources?: Json | null
          home_country_code?: string | null
          id?: string
          language?: string | null
          lease?: string | null
          letter_seq?: number | null
          mark?: string | null
          mark_kept?: boolean
          marked_at?: string | null
          marked_by?: string | null
          note?: string | null
          own_words?: boolean
          question?: string | null
          sources?: NonNullable<Json>
          stamp?: string | null
          state?: string
          tries?: number
          updated_at?: string
          used?: string | null
          why?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "desk_drafts_case_id_fkey"
            columns: ["case_id"]
            isOneToOne: false
            referencedRelation: "staff_cases"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "desk_drafts_held_marked_by_fkey"
            columns: ["held_marked_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "desk_drafts_marked_by_fkey"
            columns: ["marked_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      desk_notes: {
        Row: {
          body: string
          country_codes: string[]
          created_at: string
          is_on: boolean
          key: string
          set_at: string
          set_by: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          body: string
          country_codes?: string[]
          created_at?: string
          is_on: boolean
          key: string
          set_at?: string
          set_by?: string | null
          updated_at?: string
        }
        Update: {
          body?: string
          country_codes?: string[]
          created_at?: string
          is_on?: boolean
          key?: string
          set_at?: string
          set_by?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "desk_notes_set_by_fkey"
            columns: ["set_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      desk_proposals: {
        Row: {
          answer: string
          country_code: string | null
          created_at: string
          first_asked_at: string
          id: string
          key: string | null
          last_asked_at: string
          question: string
          state: string
          times: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          answer: string
          country_code?: string | null
          created_at?: string
          first_asked_at?: string
          id?: string
          key?: string | null
          last_asked_at?: string
          question: string
          state?: string
          times?: number
          updated_at?: string
        }
        Update: {
          answer?: string
          country_code?: string | null
          created_at?: string
          first_asked_at?: string
          id?: string
          key?: string | null
          last_asked_at?: string
          question?: string
          state?: string
          times?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "desk_proposals_country_code_fkey"
            columns: ["country_code"]
            isOneToOne: false
            referencedRelation: "markets"
            referencedColumns: ["country_code"]
          },
        ]
      }
      desk_writer_levels: {
        Row: {
          country_code: string | null
          created_at: string
          id: string
          level: string | null
          on_since: string | null
          set_by: string | null
          stamp: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          country_code?: string | null
          created_at?: string
          id?: string
          level?: string | null
          on_since?: string | null
          set_by?: string | null
          stamp?: string | null
          updated_at?: string
        }
        Update: {
          country_code?: string | null
          created_at?: string
          id?: string
          level?: string | null
          on_since?: string | null
          set_by?: string | null
          stamp?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "desk_writer_levels_country_code_fkey"
            columns: ["country_code"]
            isOneToOne: true
            referencedRelation: "markets"
            referencedColumns: ["country_code"]
          },
          {
            foreignKeyName: "desk_writer_levels_set_by_fkey"
            columns: ["set_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      door_refusals: {
        Row: {
          code: string
          count: number
          created_at: string
          day: string
          door: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          code: string
          count?: number
          created_at?: string
          day?: string
          door: string
          updated_at?: string
        }
        Update: {
          code?: string
          count?: number
          created_at?: string
          day?: string
          door?: string
          updated_at?: string
        }
        Relationships: []
      }
      entity_translations: {
        Row: {
          ai_approved_value: string | null
          ai_note: Json | null
          approved_at: string | null
          approved_by: string | null
          approved_kind: string | null
          created_at: string
          entity_id: string
          entity_type: string
          field: string
          flag_note: string | null
          flagged: boolean
          lang_code: string
          machine: boolean
          status: string
          updated_at: string
          updated_by: string | null
          value: string | null
        }
        ComputedFields: never
        Insert: {
          ai_approved_value?: string | null
          ai_note?: Json | null
          approved_at?: string | null
          approved_by?: string | null
          approved_kind?: never
          created_at?: string
          entity_id: string
          entity_type: string
          field: string
          flag_note?: string | null
          flagged?: boolean
          lang_code: string
          machine?: boolean
          status?: string
          updated_at?: string
          updated_by?: string | null
          value?: string | null
        }
        Update: {
          ai_approved_value?: string | null
          ai_note?: Json | null
          approved_at?: string | null
          approved_by?: string | null
          approved_kind?: never
          created_at?: string
          entity_id?: string
          entity_type?: string
          field?: string
          flag_note?: string | null
          flagged?: boolean
          lang_code?: string
          machine?: boolean
          status?: string
          updated_at?: string
          updated_by?: string | null
          value?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "entity_translations_lang_code_fkey"
            columns: ["lang_code"]
            isOneToOne: false
            referencedRelation: "languages"
            referencedColumns: ["code"]
          },
        ]
      }
      erasure_queue: {
        Row: {
          asked_at: string
          created_at: string
          done_at: string | null
          home_country_code: string | null
          id: string
          kind: string
          person_id: string
          reason: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          asked_at?: string
          created_at?: string
          done_at?: string | null
          home_country_code?: string | null
          id?: string
          kind?: string
          person_id: string
          reason: string
          updated_at?: string
        }
        Update: {
          asked_at?: string
          created_at?: string
          done_at?: string | null
          home_country_code?: string | null
          id?: string
          kind?: string
          person_id?: string
          reason?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "erasure_queue_person_id_fkey"
            columns: ["person_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      error_reports: {
        Row: {
          app_version: string | null
          browser: string | null
          browser_version: string | null
          code: string | null
          created_at: string
          device: string | null
          engine: string | null
          group_key: string
          id: string
          kind: string
          language: string | null
          message: string
          path: string
          place: string | null
          seen_at: string
          shape: string
          signed_in: boolean
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          app_version?: string | null
          browser?: string | null
          browser_version?: string | null
          code?: string | null
          created_at?: string
          device?: string | null
          engine?: string | null
          group_key: string
          id?: string
          kind: string
          language?: string | null
          message: string
          path: string
          place?: string | null
          seen_at?: string
          shape: string
          signed_in: boolean
          updated_at?: string
        }
        Update: {
          app_version?: string | null
          browser?: string | null
          browser_version?: string | null
          code?: string | null
          created_at?: string
          device?: string | null
          engine?: string | null
          group_key?: string
          id?: string
          kind?: string
          language?: string | null
          message?: string
          path?: string
          place?: string | null
          seen_at?: string
          shape?: string
          signed_in?: boolean
          updated_at?: string
        }
        Relationships: []
      }
      error_reports_prune_runs: {
        Row: {
          created_at: string
          deleted: number
          id: number
          ran_at: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          deleted: number
          id?: number
          ran_at?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          deleted?: number
          id?: number
          ran_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      exact_only_words: {
        Row: {
          word: string
        }
        ComputedFields: never
        Insert: {
          word: string
        }
        Update: {
          word?: string
        }
        Relationships: []
      }
      facet_sizes: {
        Row: {
          facet: string
          n: number
          text_value: string
        }
        ComputedFields: never
        Insert: {
          facet: string
          n: number
          text_value: string
        }
        Update: {
          facet?: string
          n?: number
          text_value?: string
        }
        Relationships: []
      }
      feed_index: {
        Row: {
          badge: boolean | null
          category_key: string
          cmp_price: number | null
          listing_id: string
          place_key: string
          placement: string | null
          published_at: string
          tier_rank: number
        }
        ComputedFields: never
        Insert: {
          badge?: boolean | null
          category_key: string
          cmp_price?: number | null
          listing_id: string
          place_key: string
          placement?: string | null
          published_at: string
          tier_rank?: number
        }
        Update: {
          badge?: boolean | null
          category_key?: string
          cmp_price?: number | null
          listing_id?: string
          place_key?: string
          placement?: string | null
          published_at?: string
          tier_rank?: number
        }
        Relationships: [
          {
            foreignKeyName: "feed_index_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
        ]
      }
      feed_index_check_runs: {
        Row: {
          id: number
          ran_at: string
          result: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          id?: number
          ran_at?: string
          result: NonNullable<Json>
        }
        Update: {
          id?: number
          ran_at?: string
          result?: NonNullable<Json>
        }
        Relationships: []
      }
      feed_reindex_queue: {
        Row: {
          listing_id: string
          queued_at: string
        }
        ComputedFields: never
        Insert: {
          listing_id: string
          queued_at?: string
        }
        Update: {
          listing_id?: string
          queued_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "feed_reindex_queue_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: true
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
        ]
      }
      feed_reindex_runs: {
        Row: {
          id: number
          ran_at: string
          refreshed: number
          remaining: number
        }
        ComputedFields: never
        Insert: {
          id?: number
          ran_at?: string
          refreshed: number
          remaining: number
        }
        Update: {
          id?: number
          ran_at?: string
          refreshed?: number
          remaining?: number
        }
        Relationships: []
      }
      find_refresh_queue: {
        Row: {
          listing_id: string
          queued_at: string
        }
        ComputedFields: never
        Insert: {
          listing_id: string
          queued_at?: string
        }
        Update: {
          listing_id?: string
          queued_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "find_refresh_queue_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: true
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
        ]
      }
      fx_applied: {
        Row: {
          applied_at: string
          created_at: string
          currency: string
          per_usd: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          applied_at?: string
          created_at?: string
          currency: string
          per_usd: number
          updated_at?: string
        }
        Update: {
          applied_at?: string
          created_at?: string
          currency?: string
          per_usd?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "fx_applied_currency_fkey"
            columns: ["currency"]
            isOneToOne: true
            referencedRelation: "currencies"
            referencedColumns: ["code"]
          },
        ]
      }
      fx_hand_rates: {
        Row: {
          created_at: string
          currency: string
          note: string | null
          per_usd: number
          set_at: string
          set_by: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          currency: string
          note?: string | null
          per_usd: number
          set_at?: string
          set_by?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          currency?: string
          note?: string | null
          per_usd?: number
          set_at?: string
          set_by?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "fx_hand_rates_currency_fkey"
            columns: ["currency"]
            isOneToOne: true
            referencedRelation: "currencies"
            referencedColumns: ["code"]
          },
          {
            foreignKeyName: "fx_hand_rates_set_by_fkey"
            columns: ["set_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      fx_held_rates: {
        Row: {
          created_at: string
          currency: string
          day: string
          per_usd: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          currency: string
          day: string
          per_usd: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          currency?: string
          day?: string
          per_usd?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "fx_held_rates_currency_fkey"
            columns: ["currency"]
            isOneToOne: true
            referencedRelation: "currencies"
            referencedColumns: ["code"]
          },
        ]
      }
      fx_rates: {
        Row: {
          created_at: string
          currency: string
          day: string
          per_usd: number
          read_at: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          currency: string
          day: string
          per_usd: number
          read_at?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          currency?: string
          day?: string
          per_usd?: number
          read_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "fx_rates_currency_fkey"
            columns: ["currency"]
            isOneToOne: false
            referencedRelation: "currencies"
            referencedColumns: ["code"]
          },
        ]
      }
      help_topics: {
        Row: {
          country_codes: string[]
          created_at: string
          is_on: boolean
          key: string
          kind: string
          names: NonNullable<Json>
          sort: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          country_codes?: string[]
          created_at?: string
          is_on?: boolean
          key: string
          kind: string
          names: NonNullable<Json>
          sort: number
          updated_at?: string
        }
        Update: {
          country_codes?: string[]
          created_at?: string
          is_on?: boolean
          key?: string
          kind?: string
          names?: NonNullable<Json>
          sort?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "help_topics_kind_fkey"
            columns: ["kind"]
            isOneToOne: false
            referencedRelation: "staff_case_kinds"
            referencedColumns: ["kind"]
          },
        ]
      }
      impersonation_sessions: {
        Row: {
          actor_id: string
          ended_at: string | null
          ended_reason: string | null
          expires_at: string
          id: string
          reason: string
          started_at: string
          target_id: string
        }
        ComputedFields: never
        Insert: {
          actor_id: string
          ended_at?: string | null
          ended_reason?: string | null
          expires_at: string
          id?: string
          reason: string
          started_at?: string
          target_id: string
        }
        Update: {
          actor_id?: string
          ended_at?: string | null
          ended_reason?: string | null
          expires_at?: string
          id?: string
          reason?: string
          started_at?: string
          target_id?: string
        }
        Relationships: []
      }
      job_leases: {
        Row: {
          expires_at: string
          holder: string
          job: string
        }
        ComputedFields: never
        Insert: {
          expires_at: string
          holder: string
          job: string
        }
        Update: {
          expires_at?: string
          holder?: string
          job?: string
        }
        Relationships: [
          {
            foreignKeyName: "job_leases_job_fkey"
            columns: ["job"]
            isOneToOne: true
            referencedRelation: "scheduled_jobs"
            referencedColumns: ["job"]
          },
        ]
      }
      job_pauses: {
        Row: {
          job: string
          reason: string
          since: string
        }
        ComputedFields: never
        Insert: {
          job: string
          reason: string
          since?: string
        }
        Update: {
          job?: string
          reason?: string
          since?: string
        }
        Relationships: [
          {
            foreignKeyName: "job_pauses_job_fkey"
            columns: ["job"]
            isOneToOne: true
            referencedRelation: "scheduled_jobs"
            referencedColumns: ["job"]
          },
        ]
      }
      job_runs: {
        Row: {
          asked: number
          claimed_at: string | null
          clean: number
          done: number | null
          finished_at: string | null
          id: string
          imitates: number
          job: string
          net_request_id: number | null
          outcome: string
          reason: string | null
          started_at: string
          summary: Json | null
          ts: number | null
          unavailable: number
        }
        ComputedFields: never
        Insert: {
          asked?: number
          claimed_at?: string | null
          clean?: number
          done?: number | null
          finished_at?: string | null
          id?: string
          imitates?: number
          job: string
          net_request_id?: number | null
          outcome: string
          reason?: string | null
          started_at?: string
          summary?: Json | null
          ts?: number | null
          unavailable?: number
        }
        Update: {
          asked?: number
          claimed_at?: string | null
          clean?: number
          done?: number | null
          finished_at?: string | null
          id?: string
          imitates?: number
          job?: string
          net_request_id?: number | null
          outcome?: string
          reason?: string | null
          started_at?: string
          summary?: Json | null
          ts?: number | null
          unavailable?: number
        }
        Relationships: [
          {
            foreignKeyName: "job_runs_job_fkey"
            columns: ["job"]
            isOneToOne: false
            referencedRelation: "scheduled_jobs"
            referencedColumns: ["job"]
          },
        ]
      }
      job_runs_prune_runs: {
        Row: {
          created_at: string
          deleted: number
          id: number
          ran_at: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          deleted: number
          id?: number
          ran_at?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          deleted?: number
          id?: number
          ran_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      join_codes: {
        Row: {
          code_hash: string
          created_at: string
          ends_at: string
          home_country_code: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          code_hash: string
          created_at?: string
          ends_at: string
          home_country_code?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          code_hash?: string
          created_at?: string
          ends_at?: string
          home_country_code?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "join_codes_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      languages: {
        Row: {
          ai_approval: boolean
          ai_approval_shut_at: string | null
          ai_approval_tasks: Json | null
          calendar: string | null
          code: string
          country_codes: string[]
          created_at: string
          enabled_admin: boolean
          enabled_public: boolean
          is_base: boolean
          name_en: string
          name_native: string
          rtl: boolean
          sort: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ai_approval?: boolean
          ai_approval_shut_at?: string | null
          ai_approval_tasks?: Json | null
          calendar?: string | null
          code: string
          country_codes?: string[]
          created_at?: string
          enabled_admin?: boolean
          enabled_public?: boolean
          is_base?: boolean
          name_en: string
          name_native: string
          rtl?: boolean
          sort?: number
          updated_at?: string
        }
        Update: {
          ai_approval?: boolean
          ai_approval_shut_at?: string | null
          ai_approval_tasks?: Json | null
          calendar?: string | null
          code?: string
          country_codes?: string[]
          created_at?: string
          enabled_admin?: boolean
          enabled_public?: boolean
          is_base?: boolean
          name_en?: string
          name_native?: string
          rtl?: boolean
          sort?: number
          updated_at?: string
        }
        Relationships: []
      }
      legal_acceptances: {
        Row: {
          accepted_at: string
          adult_confirmed: boolean
          data_consent: boolean
          home_country_code: string | null
          id: string
          language: string
          method: string
          user_id: string
          version_id: string
        }
        ComputedFields: never
        Insert: {
          accepted_at?: string
          adult_confirmed?: boolean
          data_consent?: boolean
          home_country_code?: string | null
          id?: string
          language: string
          method: string
          user_id: string
          version_id: string
        }
        Update: {
          accepted_at?: string
          adult_confirmed?: boolean
          data_consent?: boolean
          home_country_code?: string | null
          id?: string
          language?: string
          method?: string
          user_id?: string
          version_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "legal_acceptances_home_country_code_fkey"
            columns: ["home_country_code"]
            isOneToOne: false
            referencedRelation: "countries"
            referencedColumns: ["code"]
          },
          {
            foreignKeyName: "legal_acceptances_language_fkey"
            columns: ["language"]
            isOneToOne: false
            referencedRelation: "languages"
            referencedColumns: ["code"]
          },
          {
            foreignKeyName: "legal_acceptances_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "legal_acceptances_version_id_fkey"
            columns: ["version_id"]
            isOneToOne: false
            referencedRelation: "legal_versions"
            referencedColumns: ["id"]
          },
        ]
      }
      legal_documents: {
        Row: {
          country_code: string | null
          created_at: string
          id: string
          kind: string
        }
        ComputedFields: never
        Insert: {
          country_code?: string | null
          created_at?: string
          id?: string
          kind: string
        }
        Update: {
          country_code?: string | null
          created_at?: string
          id?: string
          kind?: string
        }
        Relationships: [
          {
            foreignKeyName: "legal_documents_country_code_fkey"
            columns: ["country_code"]
            isOneToOne: false
            referencedRelation: "markets"
            referencedColumns: ["country_code"]
          },
        ]
      }
      legal_notices: {
        Row: {
          channel: string
          home_country_code: string | null
          id: string
          provider_ref: string | null
          sent_at: string
          status: string
          user_id: string
          version_id: string
        }
        ComputedFields: never
        Insert: {
          channel: string
          home_country_code?: string | null
          id?: string
          provider_ref?: string | null
          sent_at?: string
          status: string
          user_id: string
          version_id: string
        }
        Update: {
          channel?: string
          home_country_code?: string | null
          id?: string
          provider_ref?: string | null
          sent_at?: string
          status?: string
          user_id?: string
          version_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "legal_notices_home_country_code_fkey"
            columns: ["home_country_code"]
            isOneToOne: false
            referencedRelation: "countries"
            referencedColumns: ["code"]
          },
          {
            foreignKeyName: "legal_notices_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "legal_notices_version_id_fkey"
            columns: ["version_id"]
            isOneToOne: false
            referencedRelation: "legal_versions"
            referencedColumns: ["id"]
          },
        ]
      }
      legal_reviews: {
        Row: {
          document_id: string
          home_country_code: string | null
          id: string
          note: string
          reviewed_at: string
          reviewed_by: string | null
        }
        ComputedFields: never
        Insert: {
          document_id: string
          home_country_code?: string | null
          id?: string
          note: string
          reviewed_at?: string
          reviewed_by?: string | null
        }
        Update: {
          document_id?: string
          home_country_code?: string | null
          id?: string
          note?: string
          reviewed_at?: string
          reviewed_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "legal_reviews_document_id_fkey"
            columns: ["document_id"]
            isOneToOne: false
            referencedRelation: "legal_documents"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "legal_reviews_home_country_code_fkey"
            columns: ["home_country_code"]
            isOneToOne: false
            referencedRelation: "countries"
            referencedColumns: ["code"]
          },
          {
            foreignKeyName: "legal_reviews_reviewed_by_fkey"
            columns: ["reviewed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      legal_settings: {
        Row: {
          account_keep_months: number
          appeal_months: number
          claims_limit_months: number
          complaint_ack_days: number
          copyright_agent: string | null
          deleted_ad_keep_months: number
          dispute_keep_years: number
          governing_law: string
          id: boolean
          legal_email: string
          legal_phone: string | null
          liability_limit_usd: number
          listed_ad_keep_months: number
          message_keep_months: number
          notice_days: number
          operator_address: string
          operator_details: string | null
          operator_name: string
          privacy_email: string
          providers: string
          response_days: number
          response_extra_days: number
          review_months: number
          security_email: string
          sold_visible_days: number
          talk_first_days: number
          technical_keep_months: number
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          account_keep_months?: number
          appeal_months?: number
          claims_limit_months?: number
          complaint_ack_days?: number
          copyright_agent?: string | null
          deleted_ad_keep_months?: number
          dispute_keep_years?: number
          governing_law?: string
          id?: boolean
          legal_email?: string
          legal_phone?: string | null
          liability_limit_usd?: number
          listed_ad_keep_months?: number
          message_keep_months?: number
          notice_days?: number
          operator_address?: string
          operator_details?: string | null
          operator_name?: string
          privacy_email?: string
          providers?: string
          response_days?: number
          response_extra_days?: number
          review_months?: number
          security_email?: string
          sold_visible_days?: number
          talk_first_days?: number
          technical_keep_months?: number
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          account_keep_months?: number
          appeal_months?: number
          claims_limit_months?: number
          complaint_ack_days?: number
          copyright_agent?: string | null
          deleted_ad_keep_months?: number
          dispute_keep_years?: number
          governing_law?: string
          id?: boolean
          legal_email?: string
          legal_phone?: string | null
          liability_limit_usd?: number
          listed_ad_keep_months?: number
          message_keep_months?: number
          notice_days?: number
          operator_address?: string
          operator_details?: string | null
          operator_name?: string
          privacy_email?: string
          providers?: string
          response_days?: number
          response_extra_days?: number
          review_months?: number
          security_email?: string
          sold_visible_days?: number
          talk_first_days?: number
          technical_keep_months?: number
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "legal_settings_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      legal_version_texts: {
        Row: {
          body: string
          created_at: string
          language: string
          updated_at: string
          version_id: string
        }
        ComputedFields: never
        Insert: {
          body: string
          created_at?: string
          language: string
          updated_at?: string
          version_id: string
        }
        Update: {
          body?: string
          created_at?: string
          language?: string
          updated_at?: string
          version_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "legal_version_texts_language_fkey"
            columns: ["language"]
            isOneToOne: false
            referencedRelation: "languages"
            referencedColumns: ["code"]
          },
          {
            foreignKeyName: "legal_version_texts_version_id_fkey"
            columns: ["version_id"]
            isOneToOne: false
            referencedRelation: "legal_versions"
            referencedColumns: ["id"]
          },
        ]
      }
      legal_versions: {
        Row: {
          body_am: string | null
          body_en: string | null
          changelog: string | null
          created_at: string
          created_by: string | null
          document_id: string
          effective_at: string | null
          id: string
          label: string
          material: boolean
          published_at: string | null
          published_by: string | null
          settings_snapshot: Json | null
          status: string
          updated_at: string
          version: number
        }
        ComputedFields: never
        Insert: {
          body_am?: string | null
          body_en?: string | null
          changelog?: string | null
          created_at?: string
          created_by?: string | null
          document_id: string
          effective_at?: string | null
          id?: string
          label: string
          material?: boolean
          published_at?: string | null
          published_by?: string | null
          settings_snapshot?: Json | null
          status?: string
          updated_at?: string
          version: number
        }
        Update: {
          body_am?: string | null
          body_en?: string | null
          changelog?: string | null
          created_at?: string
          created_by?: string | null
          document_id?: string
          effective_at?: string | null
          id?: string
          label?: string
          material?: boolean
          published_at?: string | null
          published_by?: string | null
          settings_snapshot?: Json | null
          status?: string
          updated_at?: string
          version?: number
        }
        Relationships: [
          {
            foreignKeyName: "legal_versions_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "legal_versions_document_id_fkey"
            columns: ["document_id"]
            isOneToOne: false
            referencedRelation: "legal_documents"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "legal_versions_published_by_fkey"
            columns: ["published_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      level_overrides: {
        Row: {
          badge: boolean | null
          category_id: string | null
          country_code: string | null
          created_at: string
          created_by: string | null
          days: number | null
          id: string
          level_key: string
          max_photos: number | null
          placement: string | null
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          badge?: boolean | null
          category_id?: string | null
          country_code?: string | null
          created_at?: string
          created_by?: string | null
          days?: number | null
          id?: string
          level_key: string
          max_photos?: number | null
          placement?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          badge?: boolean | null
          category_id?: string | null
          country_code?: string | null
          created_at?: string
          created_by?: string | null
          days?: number | null
          id?: string
          level_key?: string
          max_photos?: number | null
          placement?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "level_overrides_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "level_overrides_country_code_fkey"
            columns: ["country_code"]
            isOneToOne: false
            referencedRelation: "markets"
            referencedColumns: ["country_code"]
          },
          {
            foreignKeyName: "level_overrides_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "level_overrides_level_key_fkey"
            columns: ["level_key"]
            isOneToOne: false
            referencedRelation: "listing_packages"
            referencedColumns: ["key"]
          },
          {
            foreignKeyName: "level_overrides_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      level_ranks: {
        Row: {
          feed_rank: number
          key: string
        }
        ComputedFields: never
        Insert: {
          feed_rank: number
          key: string
        }
        Update: {
          feed_rank?: number
          key?: string
        }
        Relationships: [
          {
            foreignKeyName: "level_ranks_key_fkey"
            columns: ["key"]
            isOneToOne: true
            referencedRelation: "listing_packages"
            referencedColumns: ["key"]
          },
        ]
      }
      listing_certifications: {
        Row: {
          action: string
          certified_at: string
          countries: string[]
          home_country_code: string | null
          id: string
          language: string
          listing_id: string
          user_id: string
          version_ids: string[]
        }
        ComputedFields: never
        Insert: {
          action: string
          certified_at?: string
          countries?: string[]
          home_country_code?: string | null
          id?: string
          language: string
          listing_id: string
          user_id: string
          version_ids: string[]
        }
        Update: {
          action?: string
          certified_at?: string
          countries?: string[]
          home_country_code?: string | null
          id?: string
          language?: string
          listing_id?: string
          user_id?: string
          version_ids?: string[]
        }
        Relationships: [
          {
            foreignKeyName: "listing_certifications_home_country_code_fkey"
            columns: ["home_country_code"]
            isOneToOne: false
            referencedRelation: "countries"
            referencedColumns: ["code"]
          },
          {
            foreignKeyName: "listing_certifications_language_fkey"
            columns: ["language"]
            isOneToOne: false
            referencedRelation: "languages"
            referencedColumns: ["code"]
          },
          {
            foreignKeyName: "listing_certifications_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "listing_certifications_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      listing_counters: {
        Row: {
          day: string
          listing_id: string
          shares_copy: number
          shares_facebook: number
          shares_qr: number
          shares_telegram: number
          shares_whatsapp: number
          views: number
        }
        ComputedFields: never
        Insert: {
          day: string
          listing_id: string
          shares_copy?: number
          shares_facebook?: number
          shares_qr?: number
          shares_telegram?: number
          shares_whatsapp?: number
          views?: number
        }
        Update: {
          day?: string
          listing_id?: string
          shares_copy?: number
          shares_facebook?: number
          shares_qr?: number
          shares_telegram?: number
          shares_whatsapp?: number
          views?: number
        }
        Relationships: [
          {
            foreignKeyName: "listing_counters_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
        ]
      }
      listing_expiry_sweep_runs: {
        Row: {
          expired: number
          id: number
          level_ended: number
          level_paused: number
          ran_at: string
          reach_ended: number
          reminded: number
        }
        ComputedFields: never
        Insert: {
          expired: number
          id?: number
          level_ended?: number
          level_paused?: number
          ran_at?: string
          reach_ended?: number
          reminded?: number
        }
        Update: {
          expired?: number
          id?: number
          level_ended?: number
          level_paused?: number
          ran_at?: string
          reach_ended?: number
          reminded?: number
        }
        Relationships: []
      }
      listing_facets: {
        Row: {
          facet: string
          listing_id: string
          num_value: number | null
          text_value: string
        }
        ComputedFields: never
        Insert: {
          facet: string
          listing_id: string
          num_value?: number | null
          text_value?: string
        }
        Update: {
          facet?: string
          listing_id?: string
          num_value?: number | null
          text_value?: string
        }
        Relationships: [
          {
            foreignKeyName: "listing_facets_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
        ]
      }
      listing_locations: {
        Row: {
          created_at: string
          id: string
          lat: number | null
          listing_id: string
          lng: number | null
          location_id: string
          map_visible: boolean
          position: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          lat?: number | null
          listing_id: string
          lng?: number | null
          location_id: string
          map_visible?: boolean
          position?: number
        }
        Update: {
          created_at?: string
          id?: string
          lat?: number | null
          listing_id?: string
          lng?: number | null
          location_id?: string
          map_visible?: boolean
          position?: number
        }
        Relationships: [
          {
            foreignKeyName: "listing_locations_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "listing_locations_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "locations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "listing_locations_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "shown_locations"
            referencedColumns: ["id"]
          },
        ]
      }
      listing_packages: {
        Row: {
          badge: boolean
          created_at: string
          created_by: string | null
          days: number
          enabled: boolean
          extends_lifetime: boolean
          is_baseline: boolean
          key: string
          kind: string
          max_cities: number | null
          max_countries: number | null
          max_photos: number | null
          max_regions: number | null
          name_am: string | null
          name_en: string
          placement: string | null
          self_serve: boolean
          sort: number
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          badge?: boolean
          created_at?: string
          created_by?: string | null
          days: number
          enabled?: boolean
          extends_lifetime?: boolean
          is_baseline?: boolean
          key: string
          kind: string
          max_cities?: number | null
          max_countries?: number | null
          max_photos?: number | null
          max_regions?: number | null
          name_am?: string | null
          name_en: string
          placement?: string | null
          self_serve?: boolean
          sort?: number
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          badge?: boolean
          created_at?: string
          created_by?: string | null
          days?: number
          enabled?: boolean
          extends_lifetime?: boolean
          is_baseline?: boolean
          key?: string
          kind?: string
          max_cities?: number | null
          max_countries?: number | null
          max_photos?: number | null
          max_regions?: number | null
          name_am?: string | null
          name_en?: string
          placement?: string | null
          self_serve?: boolean
          sort?: number
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "listing_packages_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "listing_packages_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      listing_photo_changes: {
        Row: {
          codes: string[]
          created_at: string
          id: string
          kind: string
          listing_id: string
          photo_id: string
          replaced_photo_id: string | null
          reviewed_at: string | null
          reviewed_by: string | null
        }
        ComputedFields: never
        Insert: {
          codes?: string[]
          created_at?: string
          id?: string
          kind: string
          listing_id: string
          photo_id: string
          replaced_photo_id?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
        }
        Update: {
          codes?: string[]
          created_at?: string
          id?: string
          kind?: string
          listing_id?: string
          photo_id?: string
          replaced_photo_id?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "listing_photo_changes_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
        ]
      }
      listing_photo_reviews: {
        Row: {
          code: string | null
          created_at: string
          decided_at: string | null
          decided_by: string | null
          decision: string | null
          evidence: string | null
          label: string
          listing_id: string
          photo_id: string
        }
        ComputedFields: never
        Insert: {
          code?: string | null
          created_at?: string
          decided_at?: string | null
          decided_by?: string | null
          decision?: string | null
          evidence?: string | null
          label: string
          listing_id: string
          photo_id: string
        }
        Update: {
          code?: string | null
          created_at?: string
          decided_at?: string | null
          decided_by?: string | null
          decision?: string | null
          evidence?: string | null
          label?: string
          listing_id?: string
          photo_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "listing_photo_reviews_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "listing_photo_reviews_photo_id_fkey"
            columns: ["photo_id"]
            isOneToOne: true
            referencedRelation: "listing_photos"
            referencedColumns: ["id"]
          },
        ]
      }
      listing_photo_warnings: {
        Row: {
          codes: string[]
          created_at: string
          listing_id: string
          photo_id: string
        }
        ComputedFields: never
        Insert: {
          codes: string[]
          created_at?: string
          listing_id: string
          photo_id: string
        }
        Update: {
          codes?: string[]
          created_at?: string
          listing_id?: string
          photo_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "listing_photo_warnings_photo_id_fkey"
            columns: ["photo_id"]
            isOneToOne: true
            referencedRelation: "listing_photos"
            referencedColumns: ["id"]
          },
        ]
      }
      listing_photos: {
        Row: {
          bytes: number | null
          created_at: string
          display_order: number
          exif_stripped: boolean
          height: number | null
          id: string
          listing_id: string
          paths: NonNullable<Json>
          storage_path: string
          unscreened: boolean
          width: number | null
        }
        ComputedFields: never
        Insert: {
          bytes?: number | null
          created_at?: string
          display_order?: number
          exif_stripped?: boolean
          height?: number | null
          id?: string
          listing_id: string
          paths?: NonNullable<Json>
          storage_path: string
          unscreened?: boolean
          width?: number | null
        }
        Update: {
          bytes?: number | null
          created_at?: string
          display_order?: number
          exif_stripped?: boolean
          height?: number | null
          id?: string
          listing_id?: string
          paths?: NonNullable<Json>
          storage_path?: string
          unscreened?: boolean
          width?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "listing_photos_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
        ]
      }
      listing_policy: {
        Row: {
          id: boolean
          renew_allowed: boolean
          renew_days: number
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          id?: boolean
          renew_allowed?: boolean
          renew_days?: number
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          id?: boolean
          renew_allowed?: boolean
          renew_days?: number
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      listing_price_moves: {
        Row: {
          currency: string
          listing_id: string
          moved_at: string
          was_amount: number
          was_cmp: number | null
        }
        ComputedFields: never
        Insert: {
          currency: string
          listing_id: string
          moved_at?: string
          was_amount: number
          was_cmp?: number | null
        }
        Update: {
          currency?: string
          listing_id?: string
          moved_at?: string
          was_amount?: number
          was_cmp?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "listing_price_moves_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: true
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
        ]
      }
      listing_questions: {
        Row: {
          answer: string | null
          answer_hidden_code: string | null
          answer_judged_at: string | null
          answer_public: boolean | null
          answer_state: string | null
          answered_at: string | null
          answered_by: string | null
          asker_id: string
          body: string
          country_code: string
          created_at: string
          hidden_code: string | null
          id: string
          judged_at: string | null
          listing_id: string
          published_at: string | null
          shop_id: string | null
          state: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          answer?: string | null
          answer_hidden_code?: string | null
          answer_judged_at?: string | null
          answer_public?: boolean | null
          answer_state?: string | null
          answered_at?: string | null
          answered_by?: string | null
          asker_id: string
          body: string
          country_code: string
          created_at?: string
          hidden_code?: string | null
          id?: string
          judged_at?: string | null
          listing_id: string
          published_at?: string | null
          shop_id?: string | null
          state?: string
          updated_at?: string
        }
        Update: {
          answer?: string | null
          answer_hidden_code?: string | null
          answer_judged_at?: string | null
          answer_public?: boolean | null
          answer_state?: string | null
          answered_at?: string | null
          answered_by?: string | null
          asker_id?: string
          body?: string
          country_code?: string
          created_at?: string
          hidden_code?: string | null
          id?: string
          judged_at?: string | null
          listing_id?: string
          published_at?: string | null
          shop_id?: string | null
          state?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "listing_questions_answered_by_fkey"
            columns: ["answered_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "listing_questions_asker_id_fkey"
            columns: ["asker_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "listing_questions_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "listing_questions_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "shops"
            referencedColumns: ["id"]
          },
        ]
      }
      listing_reports: {
        Row: {
          case_id: string | null
          closed_at: string | null
          closed_by: string | null
          created_at: string
          home_country_code: string | null
          id: string
          listing_id: string
          note: string | null
          outcome: string | null
          reason: string
          reporter_id: string
          status: string
        }
        ComputedFields: never
        Insert: {
          case_id?: string | null
          closed_at?: string | null
          closed_by?: string | null
          created_at?: string
          home_country_code?: string | null
          id?: string
          listing_id: string
          note?: string | null
          outcome?: string | null
          reason: string
          reporter_id: string
          status?: string
        }
        Update: {
          case_id?: string | null
          closed_at?: string | null
          closed_by?: string | null
          created_at?: string
          home_country_code?: string | null
          id?: string
          listing_id?: string
          note?: string | null
          outcome?: string | null
          reason?: string
          reporter_id?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "listing_reports_case_id_fkey"
            columns: ["case_id"]
            isOneToOne: false
            referencedRelation: "staff_cases"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "listing_reports_closed_by_fkey"
            columns: ["closed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "listing_reports_home_country_code_fkey"
            columns: ["home_country_code"]
            isOneToOne: false
            referencedRelation: "countries"
            referencedColumns: ["code"]
          },
          {
            foreignKeyName: "listing_reports_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "listing_reports_reporter_id_fkey"
            columns: ["reporter_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      listing_revisions: {
        Row: {
          actor: string | null
          after: Json | null
          before: Json | null
          created_at: string
          home_country_code: string | null
          id: string
          kind: string
          listing_id: string
          seller_id: string
        }
        ComputedFields: never
        Insert: {
          actor?: string | null
          after?: Json | null
          before?: Json | null
          created_at?: string
          home_country_code?: string | null
          id?: string
          kind: string
          listing_id: string
          seller_id: string
        }
        Update: {
          actor?: string | null
          after?: Json | null
          before?: Json | null
          created_at?: string
          home_country_code?: string | null
          id?: string
          kind?: string
          listing_id?: string
          seller_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "listing_revisions_home_country_code_fkey"
            columns: ["home_country_code"]
            isOneToOne: false
            referencedRelation: "countries"
            referencedColumns: ["code"]
          },
          {
            foreignKeyName: "listing_revisions_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
        ]
      }
      listing_search: {
        Row: {
          created_at: string
          fold_version: number
          langs: string[]
          listing_id: string
          tsv: unknown
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          fold_version: number
          langs?: string[]
          listing_id: string
          tsv: unknown
          updated_at?: string
        }
        Update: {
          created_at?: string
          fold_version?: number
          langs?: string[]
          listing_id?: string
          tsv?: unknown
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "listing_search_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: true
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
        ]
      }
      listing_translations: {
        Row: {
          answers: NonNullable<Json>
          checked: boolean
          created_at: string
          description: string
          fingerprint: string
          language: string
          listing_id: string
          sources: NonNullable<Json>
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          answers?: NonNullable<Json>
          checked?: boolean
          created_at?: string
          description: string
          fingerprint: string
          language: string
          listing_id: string
          sources?: NonNullable<Json>
          title: string
          updated_at?: string
        }
        Update: {
          answers?: NonNullable<Json>
          checked?: boolean
          created_at?: string
          description?: string
          fingerprint?: string
          language?: string
          listing_id?: string
          sources?: NonNullable<Json>
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "listing_translations_language_fkey"
            columns: ["language"]
            isOneToOne: false
            referencedRelation: "languages"
            referencedColumns: ["code"]
          },
          {
            foreignKeyName: "listing_translations_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
        ]
      }
      listings: {
        Row: {
          attested_at: string | null
          attributes: NonNullable<Json>
          category_id: string
          clock_kept: boolean
          contact_pref: NonNullable<Json>
          cover_photo_id: string | null
          created_at: string
          deleted_at: string | null
          description: string
          directions: string | null
          draft_step: number
          draft_updated_at: string
          expires_at: string | null
          home_country_code: string
          id: string
          kept_remaining: string | null
          location_id: string | null
          photos_soon: boolean
          pin_lat: number | null
          pin_lng: number | null
          pin_precision: string | null
          pin_show_lat: number | null
          pin_show_lng: number | null
          pin_zoom: number | null
          poster_expires_at: string | null
          price_amount: number | null
          price_bp: number | null
          price_currency: string | null
          price_drop_at: string | null
          price_mode: string
          price_negotiable: boolean
          price_period: string
          price_set_at: string | null
          price_unit: string | null
          price_unit_text: string | null
          price_was: number | null
          public_id: string
          published_at: string | null
          published_first_at: string | null
          reach: string | null
          reach_source: string | null
          reach_until: string | null
          renewed_at: string | null
          renewed_count: number
          reserved_at: string | null
          resume_status: string | null
          screening: Json | null
          search_tsv: unknown
          seller_id: string
          sold_at: string | null
          status: string
          stopped_by: string | null
          street_address: string | null
          tier: string
          tier_reminded_for: string | null
          tier_source: string | null
          tier_until: string | null
          title: string
          updated_at: string
          video_url: string | null
          channel_post_key: string | null
        }
        ComputedFields: "channel_post_key"
        Insert: {
          attested_at?: string | null
          attributes?: NonNullable<Json>
          category_id: string
          clock_kept?: boolean
          contact_pref?: NonNullable<Json>
          cover_photo_id?: string | null
          created_at?: string
          deleted_at?: string | null
          description: string
          directions?: string | null
          draft_step?: number
          draft_updated_at?: string
          expires_at?: string | null
          home_country_code: string
          id?: string
          kept_remaining?: string | null
          location_id?: string | null
          photos_soon?: boolean
          pin_lat?: number | null
          pin_lng?: number | null
          pin_precision?: string | null
          pin_show_lat?: number | null
          pin_show_lng?: number | null
          pin_zoom?: number | null
          poster_expires_at?: string | null
          price_amount?: number | null
          price_bp?: number | null
          price_currency?: string | null
          price_drop_at?: string | null
          price_mode?: string
          price_negotiable?: boolean
          price_period?: string
          price_set_at?: string | null
          price_unit?: string | null
          price_unit_text?: string | null
          price_was?: number | null
          public_id?: string
          published_at?: string | null
          published_first_at?: string | null
          reach?: string | null
          reach_source?: string | null
          reach_until?: string | null
          renewed_at?: string | null
          renewed_count?: number
          reserved_at?: string | null
          resume_status?: string | null
          screening?: Json | null
          search_tsv?: unknown
          seller_id: string
          sold_at?: string | null
          status?: string
          stopped_by?: string | null
          street_address?: string | null
          tier?: string
          tier_reminded_for?: string | null
          tier_source?: string | null
          tier_until?: string | null
          title: string
          updated_at?: string
          video_url?: string | null
        }
        Update: {
          attested_at?: string | null
          attributes?: NonNullable<Json>
          category_id?: string
          clock_kept?: boolean
          contact_pref?: NonNullable<Json>
          cover_photo_id?: string | null
          created_at?: string
          deleted_at?: string | null
          description?: string
          directions?: string | null
          draft_step?: number
          draft_updated_at?: string
          expires_at?: string | null
          home_country_code?: string
          id?: string
          kept_remaining?: string | null
          location_id?: string | null
          photos_soon?: boolean
          pin_lat?: number | null
          pin_lng?: number | null
          pin_precision?: string | null
          pin_show_lat?: number | null
          pin_show_lng?: number | null
          pin_zoom?: number | null
          poster_expires_at?: string | null
          price_amount?: number | null
          price_bp?: number | null
          price_currency?: string | null
          price_drop_at?: string | null
          price_mode?: string
          price_negotiable?: boolean
          price_period?: string
          price_set_at?: string | null
          price_unit?: string | null
          price_unit_text?: string | null
          price_was?: number | null
          public_id?: string
          published_at?: string | null
          published_first_at?: string | null
          reach?: string | null
          reach_source?: string | null
          reach_until?: string | null
          renewed_at?: string | null
          renewed_count?: number
          reserved_at?: string | null
          resume_status?: string | null
          screening?: Json | null
          search_tsv?: unknown
          seller_id?: string
          sold_at?: string | null
          status?: string
          stopped_by?: string | null
          street_address?: string | null
          tier?: string
          tier_reminded_for?: string | null
          tier_source?: string | null
          tier_until?: string | null
          title?: string
          updated_at?: string
          video_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "listings_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "listings_home_country_code_fkey"
            columns: ["home_country_code"]
            isOneToOne: false
            referencedRelation: "countries"
            referencedColumns: ["code"]
          },
          {
            foreignKeyName: "listings_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "locations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "listings_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "shown_locations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "listings_reach_fkey"
            columns: ["reach"]
            isOneToOne: false
            referencedRelation: "listing_packages"
            referencedColumns: ["key"]
          },
          {
            foreignKeyName: "listings_stopped_by_fkey"
            columns: ["stopped_by"]
            isOneToOne: false
            referencedRelation: "account_actions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "listings_tier_fkey"
            columns: ["tier"]
            isOneToOne: false
            referencedRelation: "listing_packages"
            referencedColumns: ["key"]
          },
        ]
      }
      location_import_revisions: {
        Row: {
          action: string
          batch_id: string
          created_at: string
          created_by: string
          entity_key: string
          entity_type: string
          id: string
          post: Json | null
          prev: Json | null
          undone_at: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          batch_id: string
          created_at?: string
          created_by: string
          entity_key: string
          entity_type: string
          id?: string
          post?: Json | null
          prev?: Json | null
          undone_at?: string | null
        }
        Update: {
          action?: string
          batch_id?: string
          created_at?: string
          created_by?: string
          entity_key?: string
          entity_type?: string
          id?: string
          post?: Json | null
          prev?: Json | null
          undone_at?: string | null
        }
        Relationships: []
      }
      locations: {
        Row: {
          aliases: string[]
          center_lat: number | null
          center_lng: number | null
          city_id: string | null
          country_code: string
          created_at: string
          display_order: number
          id: string
          is_active: boolean
          iso_3166_2: string | null
          level: string
          name_am: string | null
          name_en: string
          parent_id: string | null
          region_id: string | null
          slug: string
          source: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          aliases?: string[]
          center_lat?: number | null
          center_lng?: number | null
          city_id?: string | null
          country_code: string
          created_at?: string
          display_order?: number
          id?: string
          is_active?: boolean
          iso_3166_2?: string | null
          level: string
          name_am?: string | null
          name_en: string
          parent_id?: string | null
          region_id?: string | null
          slug: string
          source?: string
          updated_at?: string
        }
        Update: {
          aliases?: string[]
          center_lat?: number | null
          center_lng?: number | null
          city_id?: string | null
          country_code?: string
          created_at?: string
          display_order?: number
          id?: string
          is_active?: boolean
          iso_3166_2?: string | null
          level?: string
          name_am?: string | null
          name_en?: string
          parent_id?: string | null
          region_id?: string | null
          slug?: string
          source?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "locations_city_id_fkey"
            columns: ["city_id"]
            isOneToOne: false
            referencedRelation: "locations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "locations_city_id_fkey"
            columns: ["city_id"]
            isOneToOne: false
            referencedRelation: "shown_locations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "locations_country_code_fkey"
            columns: ["country_code"]
            isOneToOne: false
            referencedRelation: "countries"
            referencedColumns: ["code"]
          },
          {
            foreignKeyName: "locations_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "locations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "locations_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "shown_locations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "locations_region_id_fkey"
            columns: ["region_id"]
            isOneToOne: false
            referencedRelation: "locations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "locations_region_id_fkey"
            columns: ["region_id"]
            isOneToOne: false
            referencedRelation: "shown_locations"
            referencedColumns: ["id"]
          },
        ]
      }
      mail_streams: {
        Row: {
          created_at: string
          daily_budget: number
          from_address: string | null
          from_name: string | null
          kind: string
          reply_to: string | null
          stream: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          daily_budget?: number
          from_address?: string | null
          from_name?: string | null
          kind: string
          reply_to?: string | null
          stream: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          daily_budget?: number
          from_address?: string | null
          from_name?: string | null
          kind?: string
          reply_to?: string | null
          stream?: string
          updated_at?: string
        }
        Relationships: []
      }
      mail_suppressions: {
        Row: {
          address_hash: string
          created_at: string
          reason: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          address_hash: string
          created_at?: string
          reason: string
          updated_at?: string
        }
        Update: {
          address_hash?: string
          created_at?: string
          reason?: string
          updated_at?: string
        }
        Relationships: []
      }
      mailbox_providers: {
        Row: {
          created_at: string
          domain: string
          ignores_dots: boolean
          ignores_plus: boolean
          mail_domain: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          domain: string
          ignores_dots?: boolean
          ignores_plus?: boolean
          mail_domain: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          domain?: string
          ignores_dots?: boolean
          ignores_plus?: boolean
          mail_domain?: string
          updated_at?: string
        }
        Relationships: []
      }
      market_feature_kinds: {
        Row: {
          charges: boolean
          created_at: string
          feature: string
          first_state: string
          sort: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          charges?: boolean
          created_at?: string
          feature: string
          first_state?: string
          sort?: number
          updated_at?: string
        }
        Update: {
          charges?: boolean
          created_at?: string
          feature?: string
          first_state?: string
          sort?: number
          updated_at?: string
        }
        Relationships: []
      }
      market_features: {
        Row: {
          changed_by: string | null
          country_code: string | null
          created_at: string
          feature: string
          id: string
          on_since: string | null
          own: boolean
          state: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          changed_by?: string | null
          country_code?: string | null
          created_at?: string
          feature: string
          id?: string
          on_since?: string | null
          own?: boolean
          state: string
          updated_at?: string
        }
        Update: {
          changed_by?: string | null
          country_code?: string | null
          created_at?: string
          feature?: string
          id?: string
          on_since?: string | null
          own?: boolean
          state?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "market_features_changed_by_fkey"
            columns: ["changed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "market_features_country_code_fkey"
            columns: ["country_code"]
            isOneToOne: false
            referencedRelation: "markets"
            referencedColumns: ["country_code"]
          },
          {
            foreignKeyName: "market_features_feature_fkey"
            columns: ["feature"]
            isOneToOne: false
            referencedRelation: "market_feature_kinds"
            referencedColumns: ["feature"]
          },
        ]
      }
      market_settings: {
        Row: {
          country_code: string | null
          created_at: string
          created_by: string | null
          free_regular_ads: number
          id: string
          included_reach: string
          launch_credits: number | null
          launch_days: number | null
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          country_code?: string | null
          created_at?: string
          created_by?: string | null
          free_regular_ads: number
          id?: string
          included_reach: string
          launch_credits?: number | null
          launch_days?: number | null
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          country_code?: string | null
          created_at?: string
          created_by?: string | null
          free_regular_ads?: number
          id?: string
          included_reach?: string
          launch_credits?: number | null
          launch_days?: number | null
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "market_settings_country_code_fkey"
            columns: ["country_code"]
            isOneToOne: true
            referencedRelation: "markets"
            referencedColumns: ["country_code"]
          },
          {
            foreignKeyName: "market_settings_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "market_settings_included_reach_fkey"
            columns: ["included_reach"]
            isOneToOne: false
            referencedRelation: "listing_packages"
            referencedColumns: ["key"]
          },
          {
            foreignKeyName: "market_settings_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      markets: {
        Row: {
          changed_by: string | null
          country_code: string
          created_at: string
          data_region: string
          default_language: string | null
          legal_entity: string | null
          opened_at: string | null
          status: string
          storage_partition: string
          time_zone: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          changed_by?: string | null
          country_code: string
          created_at?: string
          data_region?: string
          default_language?: string | null
          legal_entity?: string | null
          opened_at?: string | null
          status: string
          storage_partition?: string
          time_zone?: string | null
          updated_at?: string
        }
        Update: {
          changed_by?: string | null
          country_code?: string
          created_at?: string
          data_region?: string
          default_language?: string | null
          legal_entity?: string | null
          opened_at?: string | null
          status?: string
          storage_partition?: string
          time_zone?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "markets_changed_by_fkey"
            columns: ["changed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "markets_country_code_fkey"
            columns: ["country_code"]
            isOneToOne: true
            referencedRelation: "countries"
            referencedColumns: ["code"]
          },
          {
            foreignKeyName: "markets_default_language_fkey"
            columns: ["default_language"]
            isOneToOne: false
            referencedRelation: "languages"
            referencedColumns: ["code"]
          },
        ]
      }
      message_mail_pace: {
        Row: {
          created_at: string
          home_country_code: string | null
          mailed_at: string | null
          returned_at: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          home_country_code?: string | null
          mailed_at?: string | null
          returned_at?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          home_country_code?: string | null
          mailed_at?: string | null
          returned_at?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "message_mail_pace_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      messages: {
        Row: {
          author_kind: string
          body: string
          client_id: string
          conversation_id: string
          country_code: string
          created_at: string
          delivered_at: string | null
          hidden_at: string | null
          hidden_code: string | null
          id: string
          judged_at: string | null
          sender_id: string | null
          seq: number
          shop_id: string | null
          state: string
          updated_at: string
          warn: boolean
        }
        ComputedFields: never
        Insert: {
          author_kind?: string
          body: string
          client_id: string
          conversation_id: string
          country_code: string
          created_at?: string
          delivered_at?: string | null
          hidden_at?: string | null
          hidden_code?: string | null
          id?: string
          judged_at?: string | null
          sender_id?: string | null
          seq: number
          shop_id?: string | null
          state?: string
          updated_at?: string
          warn?: boolean
        }
        Update: {
          author_kind?: string
          body?: string
          client_id?: string
          conversation_id?: string
          country_code?: string
          created_at?: string
          delivered_at?: string | null
          hidden_at?: string | null
          hidden_code?: string | null
          id?: string
          judged_at?: string | null
          sender_id?: string | null
          seq?: number
          shop_id?: string | null
          state?: string
          updated_at?: string
          warn?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "messages_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "messages_sender_id_fkey"
            columns: ["sender_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "messages_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "shops"
            referencedColumns: ["id"]
          },
        ]
      }
      messaging_prefs: {
        Row: {
          created_at: string
          home_country_code: string | null
          seen_marks: boolean
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          home_country_code?: string | null
          seen_marks?: boolean
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          home_country_code?: string | null
          seen_marks?: boolean
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "messaging_prefs_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      migration_marks: {
        Row: {
          marked_at: string
          version: string
        }
        ComputedFields: never
        Insert: {
          marked_at?: string
          version: string
        }
        Update: {
          marked_at?: string
          version?: string
        }
        Relationships: []
      }
      minor_appeals: {
        Row: {
          ai_at: string | null
          ai_model: string | null
          ai_outcome: string | null
          ai_quote: string | null
          ai_reason: string | null
          ai_remark: string | null
          ai_shadow: boolean | null
          ai_version: string | null
          claim: string | null
          created_at: string
          decided_at: string | null
          decided_by: string | null
          decided_reason: string | null
          id: string
          lease_until: string | null
          level: number
          pause_id: string
          state: string
          statement: string
          tries: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ai_at?: string | null
          ai_model?: string | null
          ai_outcome?: string | null
          ai_quote?: string | null
          ai_reason?: string | null
          ai_remark?: string | null
          ai_shadow?: boolean | null
          ai_version?: string | null
          claim?: string | null
          created_at?: string
          decided_at?: string | null
          decided_by?: string | null
          decided_reason?: string | null
          id?: string
          lease_until?: string | null
          level: number
          pause_id: string
          state?: string
          statement: string
          tries?: number
          updated_at?: string
        }
        Update: {
          ai_at?: string | null
          ai_model?: string | null
          ai_outcome?: string | null
          ai_quote?: string | null
          ai_reason?: string | null
          ai_remark?: string | null
          ai_shadow?: boolean | null
          ai_version?: string | null
          claim?: string | null
          created_at?: string
          decided_at?: string | null
          decided_by?: string | null
          decided_reason?: string | null
          id?: string
          lease_until?: string | null
          level?: number
          pause_id?: string
          state?: string
          statement?: string
          tries?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "minor_appeals_decided_by_fkey"
            columns: ["decided_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "minor_appeals_pause_id_fkey"
            columns: ["pause_id"]
            isOneToOne: false
            referencedRelation: "minor_pauses"
            referencedColumns: ["id"]
          },
        ]
      }
      minor_pauses: {
        Row: {
          by_ai: boolean
          check_id: string
          closed_at: string | null
          created_at: string
          ended_at: string | null
          ended_by: string | null
          ended_by_ai: boolean | null
          ended_reason: string | null
          home_country_code: string
          id: string
          person_id: string
          quote: string
          reason: string | null
          resumed_at: string | null
          started_by: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          by_ai: boolean
          check_id: string
          closed_at?: string | null
          created_at?: string
          ended_at?: string | null
          ended_by?: string | null
          ended_by_ai?: boolean | null
          ended_reason?: string | null
          home_country_code: string
          id?: string
          person_id: string
          quote: string
          reason?: string | null
          resumed_at?: string | null
          started_by?: string | null
          updated_at?: string
        }
        Update: {
          by_ai?: boolean
          check_id?: string
          closed_at?: string | null
          created_at?: string
          ended_at?: string | null
          ended_by?: string | null
          ended_by_ai?: boolean | null
          ended_reason?: string | null
          home_country_code?: string
          id?: string
          person_id?: string
          quote?: string
          reason?: string | null
          resumed_at?: string | null
          started_by?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "minor_pauses_check_id_fkey"
            columns: ["check_id"]
            isOneToOne: false
            referencedRelation: "age_checks"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "minor_pauses_ended_by_fkey"
            columns: ["ended_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "minor_pauses_person_id_fkey"
            columns: ["person_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "minor_pauses_started_by_fkey"
            columns: ["started_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      name_checks: {
        Row: {
          attempts: number
          checked_text: string
          home_country_code: string | null
          imitates_of: string | null
          last_attempt_at: string | null
          profile_id: string
          since: string
          state: string
          subject: string
          unusable_streak: number
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          checked_text: string
          home_country_code?: string | null
          imitates_of?: string | null
          last_attempt_at?: string | null
          profile_id: string
          since?: string
          state: string
          subject: string
          unusable_streak?: number
        }
        Update: {
          attempts?: number
          checked_text?: string
          home_country_code?: string | null
          imitates_of?: string | null
          last_attempt_at?: string | null
          profile_id?: string
          since?: string
          state?: string
          subject?: string
          unusable_streak?: number
        }
        Relationships: [
          {
            foreignKeyName: "name_checks_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      name_folds: {
        Row: {
          fold: string
          kind: string
        }
        ComputedFields: never
        Insert: {
          fold: string
          kind: string
        }
        Update: {
          fold?: string
          kind?: string
        }
        Relationships: []
      }
      name_folds_runs: {
        Row: {
          id: number
          ran_at: string
          rows: number
        }
        ComputedFields: never
        Insert: {
          id?: number
          ran_at?: string
          rows: number
        }
        Update: {
          id?: number
          ran_at?: string
          rows?: number
        }
        Relationships: []
      }
      name_rule_words: {
        Row: {
          list: string
          reason: string
          source: string
          word: string
        }
        ComputedFields: never
        Insert: {
          list: string
          reason: string
          source?: string
          word: string
        }
        Update: {
          list?: string
          reason?: string
          source?: string
          word?: string
        }
        Relationships: []
      }
      notice_audit_actions: {
        Row: {
          action: string
          created_at: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          action: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          action?: string
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      notice_channels: {
        Row: {
          channel: string
          created_at: string
          enabled: boolean
          stream: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          channel: string
          created_at?: string
          enabled?: boolean
          stream?: string | null
          updated_at?: string
        }
        Update: {
          channel?: string
          created_at?: string
          enabled?: boolean
          stream?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "notice_channels_stream_fkey"
            columns: ["stream"]
            isOneToOne: false
            referencedRelation: "mail_streams"
            referencedColumns: ["stream"]
          },
        ]
      }
      notice_event_channels: {
        Row: {
          channel: string
          created_at: string
          enabled: boolean
          event: string
          may_mute: boolean
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          channel: string
          created_at?: string
          enabled?: boolean
          event: string
          may_mute?: boolean
          updated_at?: string
        }
        Update: {
          channel?: string
          created_at?: string
          enabled?: boolean
          event?: string
          may_mute?: boolean
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "notice_event_channels_channel_fkey"
            columns: ["channel"]
            isOneToOne: false
            referencedRelation: "notice_channels"
            referencedColumns: ["channel"]
          },
          {
            foreignKeyName: "notice_event_channels_event_fkey"
            columns: ["event"]
            isOneToOne: false
            referencedRelation: "notice_events"
            referencedColumns: ["event"]
          },
        ]
      }
      notice_events: {
        Row: {
          action: string | null
          audience: string
          created_at: string
          enabled: boolean
          event: string
          grp: string
          hourly_cap: number
          locked: boolean
          panel: string
          priority: string
          resource: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          action?: string | null
          audience: string
          created_at?: string
          enabled?: boolean
          event: string
          grp: string
          hourly_cap: number
          locked?: boolean
          panel: string
          priority: string
          resource?: string | null
          updated_at?: string
        }
        Update: {
          action?: string | null
          audience?: string
          created_at?: string
          enabled?: boolean
          event?: string
          grp?: string
          hourly_cap?: number
          locked?: boolean
          panel?: string
          priority?: string
          resource?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      notice_outbox: {
        Row: {
          address_hash: string | null
          channel: string
          claim_token: string | null
          created_at: string
          delivered_at: string | null
          id: string
          last_failure: string | null
          lease_until: string | null
          notice_id: string
          provider_id: string | null
          run_after: string
          sent_at: string | null
          state: string
          tries: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          address_hash?: string | null
          channel: string
          claim_token?: string | null
          created_at?: string
          delivered_at?: string | null
          id?: string
          last_failure?: string | null
          lease_until?: string | null
          notice_id: string
          provider_id?: string | null
          run_after?: string
          sent_at?: string | null
          state?: string
          tries?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          address_hash?: string | null
          channel?: string
          claim_token?: string | null
          created_at?: string
          delivered_at?: string | null
          id?: string
          last_failure?: string | null
          lease_until?: string | null
          notice_id?: string
          provider_id?: string | null
          run_after?: string
          sent_at?: string | null
          state?: string
          tries?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "notice_outbox_channel_fkey"
            columns: ["channel"]
            isOneToOne: false
            referencedRelation: "notice_channels"
            referencedColumns: ["channel"]
          },
          {
            foreignKeyName: "notice_outbox_notice_id_fkey"
            columns: ["notice_id"]
            isOneToOne: false
            referencedRelation: "notices"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notice_outbox_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      notice_seen: {
        Row: {
          audience: string
          created_at: string
          seen_at: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          audience: string
          created_at?: string
          seen_at: string
          updated_at?: string
          user_id: string
        }
        Update: {
          audience?: string
          created_at?: string
          seen_at?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "notice_seen_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      notices: {
        Row: {
          cause: string
          country_code: string | null
          created_at: string
          event: string
          facts: NonNullable<Json>
          id: string
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          cause: string
          country_code?: string | null
          created_at?: string
          event: string
          facts?: NonNullable<Json>
          id?: string
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          cause?: string
          country_code?: string | null
          created_at?: string
          event?: string
          facts?: NonNullable<Json>
          id?: string
          updated_at?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "notices_event_fkey"
            columns: ["event"]
            isOneToOne: false
            referencedRelation: "notice_events"
            referencedColumns: ["event"]
          },
          {
            foreignKeyName: "notices_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      notices_prune_runs: {
        Row: {
          created_at: string
          deleted: number
          id: number
          ran_at: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          deleted: number
          id?: number
          ran_at?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          deleted?: number
          id?: number
          ran_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      package_prices: {
        Row: {
          amount: number
          category_id: string | null
          country_code: string | null
          created_at: string
          created_by: string | null
          credit_cost: number
          currency: string
          id: string
          package_key: string
          updated_at: string
          updated_by: string | null
          used_count: number
          valid_from: string
          valid_to: string | null
        }
        ComputedFields: never
        Insert: {
          amount: number
          category_id?: string | null
          country_code?: string | null
          created_at?: string
          created_by?: string | null
          credit_cost: number
          currency: string
          id?: string
          package_key: string
          updated_at?: string
          updated_by?: string | null
          used_count?: number
          valid_from?: string
          valid_to?: string | null
        }
        Update: {
          amount?: number
          category_id?: string | null
          country_code?: string | null
          created_at?: string
          created_by?: string | null
          credit_cost?: number
          currency?: string
          id?: string
          package_key?: string
          updated_at?: string
          updated_by?: string | null
          used_count?: number
          valid_from?: string
          valid_to?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "package_prices_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "package_prices_country_code_fkey"
            columns: ["country_code"]
            isOneToOne: false
            referencedRelation: "markets"
            referencedColumns: ["country_code"]
          },
          {
            foreignKeyName: "package_prices_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "package_prices_currency_fkey"
            columns: ["currency"]
            isOneToOne: false
            referencedRelation: "currencies"
            referencedColumns: ["code"]
          },
          {
            foreignKeyName: "package_prices_package_key_fkey"
            columns: ["package_key"]
            isOneToOne: false
            referencedRelation: "listing_packages"
            referencedColumns: ["key"]
          },
          {
            foreignKeyName: "package_prices_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      pause_switches: {
        Row: {
          changed_by: string | null
          created_at: string
          paused: boolean
          since: string | null
          switch: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          changed_by?: string | null
          created_at?: string
          paused?: boolean
          since?: string | null
          switch: string
          updated_at?: string
        }
        Update: {
          changed_by?: string | null
          created_at?: string
          paused?: boolean
          since?: string | null
          switch?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "pause_switches_changed_by_fkey"
            columns: ["changed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      permissions: {
        Row: {
          action: string
          assignable: boolean
          created_at: string
          description: string | null
          id: string
          requires_step_up: boolean
          resource_id: string
          status: string
        }
        ComputedFields: never
        Insert: {
          action: string
          assignable?: boolean
          created_at?: string
          description?: string | null
          id?: string
          requires_step_up?: boolean
          resource_id: string
          status?: string
        }
        Update: {
          action?: string
          assignable?: boolean
          created_at?: string
          description?: string | null
          id?: string
          requires_step_up?: boolean
          resource_id?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "permissions_resource_id_fkey"
            columns: ["resource_id"]
            isOneToOne: false
            referencedRelation: "resources"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          account_status: string
          avatar_url: string | null
          business_name: string | null
          contact_phone: string | null
          contact_prefs: NonNullable<Json>
          contact_telegram: string | null
          contact_whatsapp: boolean
          country_source: string
          created_at: string
          default_post_location_id: string | null
          display_name: string
          first_name: string | null
          home_country_code: string | null
          last_name: string | null
          notification_prefs: NonNullable<Json>
          preferred_language: string | null
          seller_alias: string | null
          seller_type: string
          show_phone: boolean
          show_telegram: boolean
          status_changed_at: string | null
          status_reason: string | null
          updated_at: string
          user_id: string
          viewing_location: Json | null
          viewing_location_at: string | null
          viewing_location_id: string | null
        }
        ComputedFields: never
        Insert: {
          account_status?: string
          avatar_url?: string | null
          business_name?: string | null
          contact_phone?: string | null
          contact_prefs?: NonNullable<Json>
          contact_telegram?: string | null
          contact_whatsapp?: boolean
          country_source?: string
          created_at?: string
          default_post_location_id?: string | null
          display_name: string
          first_name?: string | null
          home_country_code?: string | null
          last_name?: string | null
          notification_prefs?: NonNullable<Json>
          preferred_language?: string | null
          seller_alias?: string | null
          seller_type?: string
          show_phone?: boolean
          show_telegram?: boolean
          status_changed_at?: string | null
          status_reason?: string | null
          updated_at?: string
          user_id: string
          viewing_location?: Json | null
          viewing_location_at?: string | null
          viewing_location_id?: string | null
        }
        Update: {
          account_status?: string
          avatar_url?: string | null
          business_name?: string | null
          contact_phone?: string | null
          contact_prefs?: NonNullable<Json>
          contact_telegram?: string | null
          contact_whatsapp?: boolean
          country_source?: string
          created_at?: string
          default_post_location_id?: string | null
          display_name?: string
          first_name?: string | null
          home_country_code?: string | null
          last_name?: string | null
          notification_prefs?: NonNullable<Json>
          preferred_language?: string | null
          seller_alias?: string | null
          seller_type?: string
          show_phone?: boolean
          show_telegram?: boolean
          status_changed_at?: string | null
          status_reason?: string | null
          updated_at?: string
          user_id?: string
          viewing_location?: Json | null
          viewing_location_at?: string | null
          viewing_location_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "profiles_default_post_location_id_fkey"
            columns: ["default_post_location_id"]
            isOneToOne: false
            referencedRelation: "locations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "profiles_default_post_location_id_fkey"
            columns: ["default_post_location_id"]
            isOneToOne: false
            referencedRelation: "shown_locations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "profiles_home_country_code_fkey"
            columns: ["home_country_code"]
            isOneToOne: false
            referencedRelation: "countries"
            referencedColumns: ["code"]
          },
          {
            foreignKeyName: "profiles_preferred_language_fkey"
            columns: ["preferred_language"]
            isOneToOne: false
            referencedRelation: "languages"
            referencedColumns: ["code"]
          },
          {
            foreignKeyName: "profiles_viewing_location_id_fkey"
            columns: ["viewing_location_id"]
            isOneToOne: false
            referencedRelation: "locations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "profiles_viewing_location_id_fkey"
            columns: ["viewing_location_id"]
            isOneToOne: false
            referencedRelation: "shown_locations"
            referencedColumns: ["id"]
          },
        ]
      }
      protected_handles: {
        Row: {
          handle: string
          handle_fold: string
          name_id: number
        }
        ComputedFields: never
        Insert: {
          handle: string
          handle_fold: string
          name_id: number
        }
        Update: {
          handle?: string
          handle_fold?: string
          name_id?: number
        }
        Relationships: [
          {
            foreignKeyName: "protected_handles_name_id_fkey"
            columns: ["name_id"]
            isOneToOne: false
            referencedRelation: "protected_names"
            referencedColumns: ["id"]
          },
        ]
      }
      protected_handles_am: {
        Row: {
          handle_am: string
          handle_am_fold: string
          name_id: number
        }
        ComputedFields: never
        Insert: {
          handle_am: string
          handle_am_fold: string
          name_id: number
        }
        Update: {
          handle_am?: string
          handle_am_fold?: string
          name_id?: number
        }
        Relationships: [
          {
            foreignKeyName: "protected_handles_am_name_id_fkey"
            columns: ["name_id"]
            isOneToOne: false
            referencedRelation: "protected_names"
            referencedColumns: ["id"]
          },
        ]
      }
      protected_names: {
        Row: {
          country: string
          country_code: string | null
          id: number
          international: boolean
          kind: string
          name_am: string | null
          name_en: string
        }
        ComputedFields: never
        Insert: {
          country: string
          country_code?: string | null
          id: number
          international?: boolean
          kind: string
          name_am?: string | null
          name_en: string
        }
        Update: {
          country?: string
          country_code?: string | null
          id?: number
          international?: boolean
          kind?: string
          name_am?: string | null
          name_en?: string
        }
        Relationships: [
          {
            foreignKeyName: "protected_names_country_code_fkey"
            columns: ["country_code"]
            isOneToOne: false
            referencedRelation: "countries"
            referencedColumns: ["code"]
          },
        ]
      }
      rate_dials: {
        Row: {
          action: string
          max_count: number
          window_seconds: number
        }
        ComputedFields: never
        Insert: {
          action: string
          max_count: number
          window_seconds: number
        }
        Update: {
          action?: string
          max_count?: number
          window_seconds?: number
        }
        Relationships: []
      }
      rate_limits: {
        Row: {
          action: string
          count: number
          key: string
          window_start: string
        }
        ComputedFields: never
        Insert: {
          action: string
          count?: number
          key: string
          window_start: string
        }
        Update: {
          action?: string
          count?: number
          key?: string
          window_start?: string
        }
        Relationships: []
      }
      rate_limits_prune_runs: {
        Row: {
          deleted: number
          id: number
          ran_at: string
        }
        ComputedFields: never
        Insert: {
          deleted: number
          id?: number
          ran_at?: string
        }
        Update: {
          deleted?: number
          id?: number
          ran_at?: string
        }
        Relationships: []
      }
      rate_overrides: {
        Row: {
          action: string
          max_count: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          action: string
          max_count: number
          user_id: string
        }
        Update: {
          action?: string
          max_count?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "rate_overrides_action_fkey"
            columns: ["action"]
            isOneToOne: false
            referencedRelation: "rate_dials"
            referencedColumns: ["action"]
          },
        ]
      }
      record_holds: {
        Row: {
          created_at: string
          home_country_code: string | null
          id: string
          item_id: string
          kind: string
          reason: string
          release_reason: string | null
          released_at: string | null
          released_by: string | null
          set_at: string
          set_by: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          home_country_code?: string | null
          id?: string
          item_id: string
          kind: string
          reason: string
          release_reason?: string | null
          released_at?: string | null
          released_by?: string | null
          set_at?: string
          set_by?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          home_country_code?: string | null
          id?: string
          item_id?: string
          kind?: string
          reason?: string
          release_reason?: string | null
          released_at?: string | null
          released_by?: string | null
          set_at?: string
          set_by?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "record_holds_released_by_fkey"
            columns: ["released_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "record_holds_set_by_fkey"
            columns: ["set_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      report_reasons: {
        Row: {
          code: string | null
          created_at: string
          reason: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          code?: string | null
          created_at?: string
          reason: string
          updated_at?: string
        }
        Update: {
          code?: string | null
          created_at?: string
          reason?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "report_reasons_code_fkey"
            columns: ["code"]
            isOneToOne: false
            referencedRelation: "screening_policy"
            referencedColumns: ["code"]
          },
        ]
      }
      resources: {
        Row: {
          created_at: string
          description: string | null
          display_name: string | null
          id: string
          name: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          display_name?: string | null
          id?: string
          name: string
        }
        Update: {
          created_at?: string
          description?: string | null
          display_name?: string | null
          id?: string
          name?: string
        }
        Relationships: []
      }
      reveal_flags: {
        Row: {
          day: string
          first_at: string
          hits: number
          home_country_code: string | null
          last_at: string
          sellers: number
          viewer_id: string
        }
        ComputedFields: never
        Insert: {
          day: string
          first_at?: string
          hits?: number
          home_country_code?: string | null
          last_at?: string
          sellers: number
          viewer_id: string
        }
        Update: {
          day?: string
          first_at?: string
          hits?: number
          home_country_code?: string | null
          last_at?: string
          sellers?: number
          viewer_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "reveal_flags_home_country_code_fkey"
            columns: ["home_country_code"]
            isOneToOne: false
            referencedRelation: "countries"
            referencedColumns: ["code"]
          },
          {
            foreignKeyName: "reveal_flags_viewer_id_profiles_fkey"
            columns: ["viewer_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      role_permissions: {
        Row: {
          conditions: Json | null
          granted_at: string
          id: string
          is_core: boolean
          permission_id: string
          role_id: string
        }
        ComputedFields: never
        Insert: {
          conditions?: Json | null
          granted_at?: string
          id?: string
          is_core?: boolean
          permission_id: string
          role_id: string
        }
        Update: {
          conditions?: Json | null
          granted_at?: string
          id?: string
          is_core?: boolean
          permission_id?: string
          role_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "role_permissions_permission_id_fkey"
            columns: ["permission_id"]
            isOneToOne: false
            referencedRelation: "permissions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "role_permissions_role_id_fkey"
            columns: ["role_id"]
            isOneToOne: false
            referencedRelation: "roles"
            referencedColumns: ["id"]
          },
        ]
      }
      roles: {
        Row: {
          created_at: string
          description: string | null
          display_name: string | null
          id: string
          is_system: boolean
          name: string
          parent_role_id: string | null
          priority: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          display_name?: string | null
          id?: string
          is_system?: boolean
          name: string
          parent_role_id?: string | null
          priority?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          display_name?: string | null
          id?: string
          is_system?: boolean
          name?: string
          parent_role_id?: string | null
          priority?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "roles_parent_role_id_fkey"
            columns: ["parent_role_id"]
            isOneToOne: false
            referencedRelation: "roles"
            referencedColumns: ["id"]
          },
        ]
      }
      saved_listings: {
        Row: {
          created_at: string
          dropped_at: string | null
          home_country_code: string | null
          known_amount: number | null
          listing_id: string
          note: string | null
          price_amount: number | null
          price_currency: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          dropped_at?: string | null
          home_country_code?: string | null
          known_amount?: number | null
          listing_id: string
          note?: string | null
          price_amount?: number | null
          price_currency?: string | null
          user_id: string
        }
        Update: {
          created_at?: string
          dropped_at?: string | null
          home_country_code?: string | null
          known_amount?: number | null
          listing_id?: string
          note?: string | null
          price_amount?: number | null
          price_currency?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "saved_listings_home_country_code_fkey"
            columns: ["home_country_code"]
            isOneToOne: false
            referencedRelation: "countries"
            referencedColumns: ["code"]
          },
          {
            foreignKeyName: "saved_listings_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "saved_listings_user_id_profiles_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      saved_replies: {
        Row: {
          body: string
          created_at: string
          home_country_code: string | null
          id: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          body: string
          created_at?: string
          home_country_code?: string | null
          id?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          body?: string
          created_at?: string
          home_country_code?: string | null
          id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "saved_replies_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      saved_search_hits: {
        Row: {
          cause: string
          listing_id: string
          matched_at: string
          search_id: string
          told_at: string | null
        }
        ComputedFields: never
        Insert: {
          cause: string
          listing_id: string
          matched_at?: string
          search_id: string
          told_at?: string | null
        }
        Update: {
          cause?: string
          listing_id?: string
          matched_at?: string
          search_id?: string
          told_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "saved_search_hits_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "saved_search_hits_search_id_fkey"
            columns: ["search_id"]
            isOneToOne: false
            referencedRelation: "saved_searches"
            referencedColumns: ["id"]
          },
        ]
      }
      saved_search_mark: {
        Row: {
          id: boolean
          read_to: string
        }
        ComputedFields: never
        Insert: {
          id?: boolean
          read_to: string
        }
        Update: {
          id?: boolean
          read_to?: string
        }
        Relationships: []
      }
      saved_searches: {
        Row: {
          alerts: boolean
          asked: string
          category_id: string | null
          category_key: string
          created_at: string
          find: NonNullable<Json>
          home_country_code: string | null
          id: string
          location_id: string | null
          name: string
          open_word: boolean
          opened_at: string
          paused_at: string | null
          place_key: string
          reads: Json | null
          reads_at: string
          reads_code: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          alerts?: boolean
          asked: string
          category_id?: string | null
          category_key: string
          created_at?: string
          find: NonNullable<Json>
          home_country_code?: string | null
          id?: string
          location_id?: string | null
          name: string
          open_word?: boolean
          opened_at?: string
          paused_at?: string | null
          place_key: string
          reads?: Json | null
          reads_at?: string
          reads_code?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          alerts?: boolean
          asked?: string
          category_id?: string | null
          category_key?: string
          created_at?: string
          find?: NonNullable<Json>
          home_country_code?: string | null
          id?: string
          location_id?: string | null
          name?: string
          open_word?: boolean
          opened_at?: string
          paused_at?: string | null
          place_key?: string
          reads?: Json | null
          reads_at?: string
          reads_code?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "saved_searches_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "saved_searches_home_country_code_fkey"
            columns: ["home_country_code"]
            isOneToOne: false
            referencedRelation: "countries"
            referencedColumns: ["code"]
          },
          {
            foreignKeyName: "saved_searches_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "locations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "saved_searches_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "shown_locations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "saved_searches_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      scheduled_jobs: {
        Row: {
          core: string | null
          created_at: string
          every_seconds: number
          job: string
          kind: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          core?: string | null
          created_at?: string
          every_seconds: number
          job: string
          kind: string
          updated_at?: string
        }
        Update: {
          core?: string | null
          created_at?: string
          every_seconds?: number
          job?: string
          kind?: string
          updated_at?: string
        }
        Relationships: []
      }
      screening_appeals: {
        Row: {
          answer_verdict_id: string | null
          appellant_id: string
          created_at: string
          due_at: string | null
          home_country_code: string
          id: string
          item_id: string
          item_kind: string
          level: number
          listing_id: string | null
          sentence: string
          state: string
          updated_at: string
          verdict_id: string
        }
        ComputedFields: never
        Insert: {
          answer_verdict_id?: string | null
          appellant_id: string
          created_at?: string
          due_at?: string | null
          home_country_code: string
          id?: string
          item_id: string
          item_kind?: string
          level: number
          listing_id?: string | null
          sentence: string
          state?: string
          updated_at?: string
          verdict_id: string
        }
        Update: {
          answer_verdict_id?: string | null
          appellant_id?: string
          created_at?: string
          due_at?: string | null
          home_country_code?: string
          id?: string
          item_id?: string
          item_kind?: string
          level?: number
          listing_id?: string | null
          sentence?: string
          state?: string
          updated_at?: string
          verdict_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "screening_appeals_answer_verdict_id_fkey"
            columns: ["answer_verdict_id"]
            isOneToOne: false
            referencedRelation: "screening_verdicts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "screening_appeals_appellant_id_fkey"
            columns: ["appellant_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "screening_appeals_home_country_code_fkey"
            columns: ["home_country_code"]
            isOneToOne: false
            referencedRelation: "markets"
            referencedColumns: ["country_code"]
          },
          {
            foreignKeyName: "screening_appeals_item_kind_fkey"
            columns: ["item_kind"]
            isOneToOne: false
            referencedRelation: "screening_kinds"
            referencedColumns: ["kind"]
          },
          {
            foreignKeyName: "screening_appeals_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "screening_appeals_verdict_id_fkey"
            columns: ["verdict_id"]
            isOneToOne: false
            referencedRelation: "screening_verdicts"
            referencedColumns: ["id"]
          },
        ]
      }
      screening_dials: {
        Row: {
          ceiling: number
          country_code: string | null
          created_at: string
          dial: string
          floor: number
          id: string
          is_switch: boolean
          sealed: boolean
          updated_at: string
          value: number
        }
        ComputedFields: never
        Insert: {
          ceiling: number
          country_code?: string | null
          created_at?: string
          dial: string
          floor: number
          id?: string
          is_switch?: boolean
          sealed?: boolean
          updated_at?: string
          value: number
        }
        Update: {
          ceiling?: number
          country_code?: string | null
          created_at?: string
          dial?: string
          floor?: number
          id?: string
          is_switch?: boolean
          sealed?: boolean
          updated_at?: string
          value?: number
        }
        Relationships: [
          {
            foreignKeyName: "screening_dials_country_code_fkey"
            columns: ["country_code"]
            isOneToOne: false
            referencedRelation: "markets"
            referencedColumns: ["country_code"]
          },
        ]
      }
      screening_jobs: {
        Row: {
          appeal_id: string | null
          applied_at: string | null
          applied_verdict_id: string | null
          claim_source: string | null
          claim_token: string | null
          claimed_at: string | null
          created_at: string
          fingerprint: string | null
          forced_second: boolean
          heartbeat_at: string | null
          id: string
          item_id: string
          item_kind: string
          last_failure: string | null
          lease_until: string | null
          listing_id: string | null
          outcome: string | null
          run_after: string
          stage: string
          state: string
          tries: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          appeal_id?: string | null
          applied_at?: string | null
          applied_verdict_id?: string | null
          claim_source?: string | null
          claim_token?: string | null
          claimed_at?: string | null
          created_at?: string
          fingerprint?: string | null
          forced_second?: boolean
          heartbeat_at?: string | null
          id?: string
          item_id: string
          item_kind?: string
          last_failure?: string | null
          lease_until?: string | null
          listing_id?: string | null
          outcome?: string | null
          run_after?: string
          stage?: string
          state?: string
          tries?: number
          updated_at?: string
        }
        Update: {
          appeal_id?: string | null
          applied_at?: string | null
          applied_verdict_id?: string | null
          claim_source?: string | null
          claim_token?: string | null
          claimed_at?: string | null
          created_at?: string
          fingerprint?: string | null
          forced_second?: boolean
          heartbeat_at?: string | null
          id?: string
          item_id?: string
          item_kind?: string
          last_failure?: string | null
          lease_until?: string | null
          listing_id?: string | null
          outcome?: string | null
          run_after?: string
          stage?: string
          state?: string
          tries?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "screening_jobs_appeal_id_fkey"
            columns: ["appeal_id"]
            isOneToOne: false
            referencedRelation: "screening_appeals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "screening_jobs_applied_verdict_id_fkey"
            columns: ["applied_verdict_id"]
            isOneToOne: false
            referencedRelation: "screening_verdicts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "screening_jobs_item_kind_fkey"
            columns: ["item_kind"]
            isOneToOne: false
            referencedRelation: "screening_kinds"
            referencedColumns: ["kind"]
          },
          {
            foreignKeyName: "screening_jobs_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
        ]
      }
      screening_kinds: {
        Row: {
          built: boolean
          created_at: string
          kind: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          built?: boolean
          created_at?: string
          kind: string
          updated_at?: string
        }
        Update: {
          built?: boolean
          created_at?: string
          kind?: string
          updated_at?: string
        }
        Relationships: []
      }
      screening_policy: {
        Row: {
          active: boolean
          allows: string
          code: string
          country_code: string | null
          created_at: string
          kind: string
          pinned: boolean
          refuses: string
          severe_since: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          allows?: string
          code: string
          country_code?: string | null
          created_at?: string
          kind: string
          pinned?: boolean
          refuses?: string
          severe_since?: string | null
          updated_at?: string
        }
        Update: {
          active?: boolean
          allows?: string
          code?: string
          country_code?: string | null
          created_at?: string
          kind?: string
          pinned?: boolean
          refuses?: string
          severe_since?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "screening_policy_country_code_fkey"
            columns: ["country_code"]
            isOneToOne: false
            referencedRelation: "markets"
            referencedColumns: ["country_code"]
          },
        ]
      }
      screening_policy_names: {
        Row: {
          code: string
          country_code: string | null
          created_at: string
          names: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          code: string
          country_code?: string | null
          created_at?: string
          names: string
          updated_at?: string
        }
        Update: {
          code?: string
          country_code?: string | null
          created_at?: string
          names?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "screening_policy_names_code_fkey"
            columns: ["code"]
            isOneToOne: false
            referencedRelation: "screening_policy"
            referencedColumns: ["code"]
          },
          {
            foreignKeyName: "screening_policy_names_country_fkey"
            columns: ["country_code"]
            isOneToOne: false
            referencedRelation: "markets"
            referencedColumns: ["country_code"]
          },
        ]
      }
      screening_readings: {
        Row: {
          created_at: string
          mark: string | null
          marked_at: string | null
          marked_by: string | null
          reason: string
          updated_at: string
          verdict_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          mark?: string | null
          marked_at?: string | null
          marked_by?: string | null
          reason: string
          updated_at?: string
          verdict_id: string
        }
        Update: {
          created_at?: string
          mark?: string | null
          marked_at?: string | null
          marked_by?: string | null
          reason?: string
          updated_at?: string
          verdict_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "screening_readings_marked_by_fkey"
            columns: ["marked_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "screening_readings_verdict_id_fkey"
            columns: ["verdict_id"]
            isOneToOne: true
            referencedRelation: "screening_verdicts"
            referencedColumns: ["id"]
          },
        ]
      }
      screening_secret: {
        Row: {
          created_at: string
          secret: string
          singleton: boolean
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          secret: string
          singleton?: boolean
          updated_at?: string
        }
        Update: {
          created_at?: string
          secret?: string
          singleton?: boolean
          updated_at?: string
        }
        Relationships: []
      }
      screening_test_items: {
        Row: {
          created_at: string
          expected: string
          family: string
          material: NonNullable<Json>
          n: number
          set_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          expected: string
          family: string
          material: NonNullable<Json>
          n: number
          set_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          expected?: string
          family?: string
          material?: NonNullable<Json>
          n?: number
          set_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "screening_test_items_set_id_fkey"
            columns: ["set_id"]
            isOneToOne: false
            referencedRelation: "screening_test_sets"
            referencedColumns: ["id"]
          },
        ]
      }
      screening_test_photos: {
        Row: {
          bytes: string
          created_at: string
          id: string
          mime: string
          n: number
          ord: number
          set_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          bytes: string
          created_at?: string
          id?: string
          mime: string
          n: number
          ord: number
          set_id: string
          updated_at?: string
        }
        Update: {
          bytes?: string
          created_at?: string
          id?: string
          mime?: string
          n?: number
          ord?: number
          set_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "screening_test_photos_item_fkey"
            columns: ["set_id", "n"]
            isOneToOne: false
            referencedRelation: "screening_test_items"
            referencedColumns: ["set_id", "n"]
          },
        ]
      }
      screening_test_run_items: {
        Row: {
          claim_token: string | null
          created_at: string
          decided_at: string | null
          decision: string | null
          fingerprint: string | null
          first_claimed_at: string | null
          forced_second: boolean
          heartbeat_at: string | null
          id: string
          last_failure: string | null
          lease_until: string | null
          n: number
          passes: NonNullable<Json>
          run_after: string
          run_id: string
          stage: string
          state: string
          tries: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          claim_token?: string | null
          created_at?: string
          decided_at?: string | null
          decision?: string | null
          fingerprint?: string | null
          first_claimed_at?: string | null
          forced_second?: boolean
          heartbeat_at?: string | null
          id?: string
          last_failure?: string | null
          lease_until?: string | null
          n: number
          passes?: NonNullable<Json>
          run_after?: string
          run_id: string
          stage?: string
          state?: string
          tries?: number
          updated_at?: string
        }
        Update: {
          claim_token?: string | null
          created_at?: string
          decided_at?: string | null
          decision?: string | null
          fingerprint?: string | null
          first_claimed_at?: string | null
          forced_second?: boolean
          heartbeat_at?: string | null
          id?: string
          last_failure?: string | null
          lease_until?: string | null
          n?: number
          passes?: NonNullable<Json>
          run_after?: string
          run_id?: string
          stage?: string
          state?: string
          tries?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "screening_test_run_items_run_id_fkey"
            columns: ["run_id"]
            isOneToOne: false
            referencedRelation: "screening_test_runs"
            referencedColumns: ["id"]
          },
        ]
      }
      screening_test_runs: {
        Row: {
          country_code: string
          counts: Json | null
          created_at: string
          finished_at: string | null
          id: string
          kind: string
          lang_code: string
          rules_version: string
          set_id: string
          stamps: Json | null
          started_at: string
          started_by: string | null
          state: string
          total: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          country_code: string
          counts?: Json | null
          created_at?: string
          finished_at?: string | null
          id?: string
          kind: string
          lang_code: string
          rules_version: string
          set_id: string
          stamps?: Json | null
          started_at?: string
          started_by?: string | null
          state?: string
          total: number
          updated_at?: string
        }
        Update: {
          country_code?: string
          counts?: Json | null
          created_at?: string
          finished_at?: string | null
          id?: string
          kind?: string
          lang_code?: string
          rules_version?: string
          set_id?: string
          stamps?: Json | null
          started_at?: string
          started_by?: string | null
          state?: string
          total?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "screening_test_runs_country_code_fkey"
            columns: ["country_code"]
            isOneToOne: false
            referencedRelation: "markets"
            referencedColumns: ["country_code"]
          },
          {
            foreignKeyName: "screening_test_runs_lang_code_fkey"
            columns: ["lang_code"]
            isOneToOne: false
            referencedRelation: "languages"
            referencedColumns: ["code"]
          },
          {
            foreignKeyName: "screening_test_runs_set_id_fkey"
            columns: ["set_id"]
            isOneToOne: false
            referencedRelation: "screening_test_sets"
            referencedColumns: ["id"]
          },
        ]
      }
      screening_test_sets: {
        Row: {
          country_code: string
          created_at: string
          created_by: string
          id: string
          items: number
          kind: string
          lang_code: string
          retired_at: string | null
          run_requested_at: string | null
          run_requested_by: string | null
          sealed_at: string | null
          state: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          country_code: string
          created_at?: string
          created_by: string
          id?: string
          items?: number
          kind: string
          lang_code: string
          retired_at?: string | null
          run_requested_at?: string | null
          run_requested_by?: string | null
          sealed_at?: string | null
          state?: string
          updated_at?: string
        }
        Update: {
          country_code?: string
          created_at?: string
          created_by?: string
          id?: string
          items?: number
          kind?: string
          lang_code?: string
          retired_at?: string | null
          run_requested_at?: string | null
          run_requested_by?: string | null
          sealed_at?: string | null
          state?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "screening_test_sets_country_code_fkey"
            columns: ["country_code"]
            isOneToOne: false
            referencedRelation: "markets"
            referencedColumns: ["country_code"]
          },
          {
            foreignKeyName: "screening_test_sets_lang_code_fkey"
            columns: ["lang_code"]
            isOneToOne: false
            referencedRelation: "languages"
            referencedColumns: ["code"]
          },
        ]
      }
      screening_verdicts: {
        Row: {
          blocked: boolean
          codes: NonNullable<Json>
          confidence: number | null
          created_at: string
          decision: string | null
          fingerprint: string
          fit: Json | null
          flags: NonNullable<Json>
          id: string
          item_id: string
          item_kind: string
          job_id: string | null
          language: string | null
          listing_id: string | null
          model: string | null
          model_version: string | null
          pass: string
          rationale: string | null
          reviewer: string | null
          risk: number | null
          rules_version: string
          tier: string | null
          verdict: string | null
        }
        ComputedFields: never
        Insert: {
          blocked?: boolean
          codes?: NonNullable<Json>
          confidence?: number | null
          created_at?: string
          decision?: string | null
          fingerprint: string
          fit?: Json | null
          flags?: NonNullable<Json>
          id?: string
          item_id: string
          item_kind?: string
          job_id?: string | null
          language?: string | null
          listing_id?: string | null
          model?: string | null
          model_version?: string | null
          pass: string
          rationale?: string | null
          reviewer?: string | null
          risk?: number | null
          rules_version: string
          tier?: string | null
          verdict?: string | null
        }
        Update: {
          blocked?: boolean
          codes?: NonNullable<Json>
          confidence?: number | null
          created_at?: string
          decision?: string | null
          fingerprint?: string
          fit?: Json | null
          flags?: NonNullable<Json>
          id?: string
          item_id?: string
          item_kind?: string
          job_id?: string | null
          language?: string | null
          listing_id?: string | null
          model?: string | null
          model_version?: string | null
          pass?: string
          rationale?: string | null
          reviewer?: string | null
          risk?: number | null
          rules_version?: string
          tier?: string | null
          verdict?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "screening_verdicts_item_kind_fkey"
            columns: ["item_kind"]
            isOneToOne: false
            referencedRelation: "screening_kinds"
            referencedColumns: ["kind"]
          },
          {
            foreignKeyName: "screening_verdicts_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
        ]
      }
      screening_words: {
        Row: {
          active: boolean
          country_code: string | null
          created_at: string
          id: string
          retired_at: string | null
          retired_by: string | null
          updated_at: string
          word: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          country_code?: string | null
          created_at?: string
          id?: string
          retired_at?: string | null
          retired_by?: string | null
          updated_at?: string
          word: string
        }
        Update: {
          active?: boolean
          country_code?: string | null
          created_at?: string
          id?: string
          retired_at?: string | null
          retired_by?: string | null
          updated_at?: string
          word?: string
        }
        Relationships: [
          {
            foreignKeyName: "screening_words_country_code_fkey"
            columns: ["country_code"]
            isOneToOne: false
            referencedRelation: "markets"
            referencedColumns: ["country_code"]
          },
          {
            foreignKeyName: "screening_words_retired_by_fkey"
            columns: ["retired_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      search_affixes: {
        Row: {
          affix: string
          becomes: string
          created_at: string
          ends: boolean
          id: number
          kind: string
          min_left: number
          script: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          affix: string
          becomes?: string
          created_at?: string
          ends?: boolean
          id: number
          kind: string
          min_left?: number
          script: string
          updated_at?: string
        }
        Update: {
          affix?: string
          becomes?: string
          created_at?: string
          ends?: boolean
          id?: number
          kind?: string
          min_left?: number
          script?: string
          updated_at?: string
        }
        Relationships: []
      }
      search_aliases: {
        Row: {
          alias: string
          alias_norm: string
          created_at: string
          id: string
          term: string
          term_norm: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          alias: string
          alias_norm: string
          created_at?: string
          id?: string
          term: string
          term_norm: string
          updated_at?: string
        }
        Update: {
          alias?: string
          alias_norm?: string
          created_at?: string
          id?: string
          term?: string
          term_norm?: string
          updated_at?: string
        }
        Relationships: []
      }
      search_fold_map: {
        Row: {
          created_at: string
          from_chars: string
          id: boolean
          to_chars: string
          updated_at: string
          version: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          from_chars: string
          id?: boolean
          to_chars: string
          updated_at?: string
          version: number
        }
        Update: {
          created_at?: string
          from_chars?: string
          id?: boolean
          to_chars?: string
          updated_at?: string
          version?: number
        }
        Relationships: []
      }
      search_folds: {
        Row: {
          created_at: string
          from_char: string
          note: string | null
          script: string
          to_char: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          from_char: string
          note?: string | null
          script: string
          to_char: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          from_char?: string
          note?: string | null
          script?: string
          to_char?: string
          updated_at?: string
        }
        Relationships: []
      }
      search_misses: {
        Row: {
          asks: number
          created_at: string
          last_day: string
          many: boolean
          mark: string | null
          salt: string
          state: string
          tries: number
          updated_at: string
          word_norm: string
        }
        ComputedFields: never
        Insert: {
          asks?: number
          created_at?: string
          last_day?: string
          many?: boolean
          mark?: string | null
          salt?: string
          state?: string
          tries?: number
          updated_at?: string
          word_norm: string
        }
        Update: {
          asks?: number
          created_at?: string
          last_day?: string
          many?: boolean
          mark?: string | null
          salt?: string
          state?: string
          tries?: number
          updated_at?: string
          word_norm?: string
        }
        Relationships: []
      }
      search_roman: {
        Row: {
          ch: string
          created_at: string
          roman: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ch: string
          created_at?: string
          roman: string
          updated_at?: string
        }
        Update: {
          ch?: string
          created_at?: string
          roman?: string
          updated_at?: string
        }
        Relationships: []
      }
      search_settings: {
        Row: {
          created_at: string
          key: string
          least: number
          most: number
          note: string
          updated_at: string
          value: number
          whole: boolean
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          key: string
          least?: number
          most?: number
          note: string
          updated_at?: string
          value: number
          whole?: boolean
        }
        Update: {
          created_at?: string
          key?: string
          least?: number
          most?: number
          note?: string
          updated_at?: string
          value?: number
          whole?: boolean
        }
        Relationships: []
      }
      search_terms: {
        Row: {
          n: number
          roman: string | null
          roman_key: string | null
          term: string
        }
        ComputedFields: never
        Insert: {
          n: number
          roman?: string | null
          roman_key?: string | null
          term: string
        }
        Update: {
          n?: number
          roman?: string | null
          roman_key?: string | null
          term?: string
        }
        Relationships: []
      }
      seller_kind_history: {
        Row: {
          business_name: string | null
          created_at: string
          ended_at: string
          home_country_code: string | null
          id: string
          seller_type: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          business_name?: string | null
          created_at?: string
          ended_at?: string
          home_country_code?: string | null
          id?: string
          seller_type?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          business_name?: string | null
          created_at?: string
          ended_at?: string
          home_country_code?: string | null
          id?: string
          seller_type?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "seller_kind_history_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      seller_name_sweep_runs: {
        Row: {
          id: number
          ran_at: string
          refused_count: number
        }
        ComputedFields: never
        Insert: {
          id?: number
          ran_at?: string
          refused_count: number
        }
        Update: {
          id?: number
          ran_at?: string
          refused_count?: number
        }
        Relationships: []
      }
      seller_notices: {
        Row: {
          created_at: string
          fields: string[]
          home_country_code: string | null
          id: string
          kind: string
          listing_id: string
          note: string | null
          read_at: string | null
          reason: string | null
          seller_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          fields?: string[]
          home_country_code?: string | null
          id?: string
          kind: string
          listing_id: string
          note?: string | null
          read_at?: string | null
          reason?: string | null
          seller_id: string
        }
        Update: {
          created_at?: string
          fields?: string[]
          home_country_code?: string | null
          id?: string
          kind?: string
          listing_id?: string
          note?: string | null
          read_at?: string | null
          reason?: string | null
          seller_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "seller_notices_home_country_code_fkey"
            columns: ["home_country_code"]
            isOneToOne: false
            referencedRelation: "countries"
            referencedColumns: ["code"]
          },
          {
            foreignKeyName: "seller_notices_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "listings"
            referencedColumns: ["id"]
          },
        ]
      }
      seller_places: {
        Row: {
          directions: string | null
          home_country_code: string | null
          location_id: string
          pin_lat: number | null
          pin_lng: number | null
          pin_precision: string | null
          pin_zoom: number | null
          street_address: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          directions?: string | null
          home_country_code?: string | null
          location_id: string
          pin_lat?: number | null
          pin_lng?: number | null
          pin_precision?: string | null
          pin_zoom?: number | null
          street_address?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          directions?: string | null
          home_country_code?: string | null
          location_id?: string
          pin_lat?: number | null
          pin_lng?: number | null
          pin_precision?: string | null
          pin_zoom?: number | null
          street_address?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "seller_places_home_country_code_fkey"
            columns: ["home_country_code"]
            isOneToOne: false
            referencedRelation: "countries"
            referencedColumns: ["code"]
          },
          {
            foreignKeyName: "seller_places_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "locations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "seller_places_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "shown_locations"
            referencedColumns: ["id"]
          },
        ]
      }
      seller_tools: {
        Row: {
          away_hides: boolean
          away_text: string | null
          away_until: string | null
          created_at: string
          home_country_code: string | null
          reply_at: string | null
          reply_count: number
          reply_minutes: number | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          away_hides?: boolean
          away_text?: string | null
          away_until?: string | null
          created_at?: string
          home_country_code?: string | null
          reply_at?: string | null
          reply_count?: number
          reply_minutes?: number | null
          updated_at?: string
          user_id: string
        }
        Update: {
          away_hides?: boolean
          away_text?: string | null
          away_until?: string | null
          created_at?: string
          home_country_code?: string | null
          reply_at?: string | null
          reply_count?: number
          reply_minutes?: number | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "seller_tools_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      seller_usual_roles: {
        Row: {
          attr_key: string
          created_at: string
          group_id: string
          home_country_code: string | null
          role: string
          source: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          attr_key: string
          created_at?: string
          group_id: string
          home_country_code?: string | null
          role: string
          source: string
          updated_at?: string
          user_id: string
        }
        Update: {
          attr_key?: string
          created_at?: string
          group_id?: string
          home_country_code?: string | null
          role?: string
          source?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "seller_usual_roles_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "seller_usual_roles_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      shop_activity_rows: {
        Row: {
          actor_id: string | null
          by_staff: boolean
          conversation_id: string | null
          created_at: string
          home_country_code: string
          id: string
          kind: string
          member_id: string | null
          role: string | null
          role_before: string | null
          shop_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          actor_id?: string | null
          by_staff?: boolean
          conversation_id?: string | null
          created_at?: string
          home_country_code: string
          id?: string
          kind: string
          member_id?: string | null
          role?: string | null
          role_before?: string | null
          shop_id: string
          updated_at?: string
        }
        Update: {
          actor_id?: string | null
          by_staff?: boolean
          conversation_id?: string | null
          created_at?: string
          home_country_code?: string
          id?: string
          kind?: string
          member_id?: string | null
          role?: string | null
          role_before?: string | null
          shop_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "shop_activity_rows_actor_id_fkey"
            columns: ["actor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "shop_activity_rows_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "shop_activity_rows_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "shop_activity_rows_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "shops"
            referencedColumns: ["id"]
          },
        ]
      }
      shop_people: {
        Row: {
          created_at: string
          home_country_code: string
          role: string
          shop_id: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          home_country_code: string
          role: string
          shop_id: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          home_country_code?: string
          role?: string
          shop_id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "shop_people_shop_id_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "shops"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "shop_people_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      shop_role_rights: {
        Row: {
          created_at: string
          right_name: string
          role: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          right_name: string
          role: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          right_name?: string
          role?: string
          updated_at?: string
        }
        Relationships: []
      }
      shops: {
        Row: {
          created_at: string
          home_country_code: string
          id: string
          owner_id: string
          state: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          home_country_code: string
          id?: string
          owner_id: string
          state?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          home_country_code?: string
          id?: string
          owner_id?: string
          state?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "shops_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      site_channel_kinds: {
        Row: {
          created_at: string
          service: string
          sort: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          service: string
          sort?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          service?: string
          sort?: number
          updated_at?: string
        }
        Relationships: []
      }
      site_channels: {
        Row: {
          category_id: string | null
          chat_id: number | null
          check_code: string | null
          checked_at: string | null
          country_code: string
          created_at: string
          id: string
          language: string
          name: string
          place_id: string | null
          posts_from: string | null
          service: string
          state: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          category_id?: string | null
          chat_id?: number | null
          check_code?: string | null
          checked_at?: string | null
          country_code: string
          created_at?: string
          id?: string
          language: string
          name: string
          place_id?: string | null
          posts_from?: string | null
          service?: string
          state?: string
          updated_at?: string
        }
        Update: {
          category_id?: string | null
          chat_id?: number | null
          check_code?: string | null
          checked_at?: string | null
          country_code?: string
          created_at?: string
          id?: string
          language?: string
          name?: string
          place_id?: string | null
          posts_from?: string | null
          service?: string
          state?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "site_channels_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "site_channels_country_code_fkey"
            columns: ["country_code"]
            isOneToOne: false
            referencedRelation: "markets"
            referencedColumns: ["country_code"]
          },
          {
            foreignKeyName: "site_channels_language_fkey"
            columns: ["language"]
            isOneToOne: false
            referencedRelation: "languages"
            referencedColumns: ["code"]
          },
          {
            foreignKeyName: "site_channels_place_id_fkey"
            columns: ["place_id"]
            isOneToOne: false
            referencedRelation: "locations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "site_channels_place_id_fkey"
            columns: ["place_id"]
            isOneToOne: false
            referencedRelation: "shown_locations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "site_channels_service_fkey"
            columns: ["service"]
            isOneToOne: false
            referencedRelation: "site_channel_kinds"
            referencedColumns: ["service"]
          },
        ]
      }
      site_words: {
        Row: {
          kind: string
          word: string
        }
        ComputedFields: never
        Insert: {
          kind: string
          word: string
        }
        Update: {
          kind?: string
          word?: string
        }
        Relationships: []
      }
      staff_case_addresses: {
        Row: {
          case_id: string
          confirmed_at: string | null
          confirmed_by: string | null
          confirmed_note: string | null
          created_at: string
          email: string
          home_country_code: string | null
          mailed_at: string | null
          token_ends_at: string | null
          token_hash: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          case_id: string
          confirmed_at?: string | null
          confirmed_by?: string | null
          confirmed_note?: string | null
          created_at?: string
          email: string
          home_country_code?: string | null
          mailed_at?: string | null
          token_ends_at?: string | null
          token_hash?: string | null
          updated_at?: string
        }
        Update: {
          case_id?: string
          confirmed_at?: string | null
          confirmed_by?: string | null
          confirmed_note?: string | null
          created_at?: string
          email?: string
          home_country_code?: string | null
          mailed_at?: string | null
          token_ends_at?: string | null
          token_hash?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "staff_case_addresses_case_id_fkey"
            columns: ["case_id"]
            isOneToOne: true
            referencedRelation: "staff_cases"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "staff_case_addresses_confirmed_by_fkey"
            columns: ["confirmed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      staff_case_kinds: {
        Row: {
          created_at: string
          desk: string
          due_dial: string
          keep_dial: string
          kind: string
          member_opens: boolean
          sort: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          desk: string
          due_dial: string
          keep_dial?: string
          kind: string
          member_opens: boolean
          sort: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          desk?: string
          due_dial?: string
          keep_dial?: string
          kind?: string
          member_opens?: boolean
          sort?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "staff_case_kinds_desk_fkey"
            columns: ["desk"]
            isOneToOne: false
            referencedRelation: "staff_desks"
            referencedColumns: ["desk"]
          },
        ]
      }
      staff_case_letters: {
        Row: {
          author: string
          author_id: string | null
          body: string
          case_id: string
          client_id: string
          created_at: string
          home_country_code: string | null
          id: string
          internal: boolean
          seq: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          author: string
          author_id?: string | null
          body: string
          case_id: string
          client_id: string
          created_at?: string
          home_country_code?: string | null
          id?: string
          internal?: boolean
          seq: number
          updated_at?: string
        }
        Update: {
          author?: string
          author_id?: string | null
          body?: string
          case_id?: string
          client_id?: string
          created_at?: string
          home_country_code?: string | null
          id?: string
          internal?: boolean
          seq?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "staff_case_letters_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "staff_case_letters_case_id_fkey"
            columns: ["case_id"]
            isOneToOne: false
            referencedRelation: "staff_cases"
            referencedColumns: ["id"]
          },
        ]
      }
      staff_case_mails: {
        Row: {
          created_at: string
          home_country_code: string | null
          lease_until: string | null
          letter_id: string
          state: string
          tries: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          home_country_code?: string | null
          lease_until?: string | null
          letter_id: string
          state?: string
          tries?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          home_country_code?: string | null
          lease_until?: string | null
          letter_id?: string
          state?: string
          tries?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "staff_case_mails_letter_id_fkey"
            columns: ["letter_id"]
            isOneToOne: true
            referencedRelation: "staff_case_letters"
            referencedColumns: ["id"]
          },
        ]
      }
      staff_cases: {
        Row: {
          assist_claim: string | null
          assist_lease: string | null
          assist_seq: number | null
          assist_state: string | null
          assist_tries: number
          client_id: string | null
          closed_at: string | null
          closed_by: string | null
          closed_note: string | null
          conversation_id: string | null
          created_at: string
          decision: string | null
          desk: string
          due_at: string
          facts: Json | null
          home_country_code: string | null
          id: string
          kind: string
          language: string | null
          last_letter_at: string
          last_seq: number
          learn_tries: number
          learned_at: string | null
          message_id: string | null
          note: string | null
          outcome: string | null
          owner_id: string | null
          person_id: string | null
          person_seen_seq: number
          question: string | null
          reason: string | null
          reporter_id: string | null
          state: string
          strike_id: string | null
          subject: string | null
          summary: string | null
          topic: string | null
          track: string | null
          updated_at: string
          urgency: string | null
        }
        ComputedFields: never
        Insert: {
          assist_claim?: string | null
          assist_lease?: string | null
          assist_seq?: number | null
          assist_state?: string | null
          assist_tries?: number
          client_id?: string | null
          closed_at?: string | null
          closed_by?: string | null
          closed_note?: string | null
          conversation_id?: string | null
          created_at?: string
          decision?: string | null
          desk: string
          due_at: string
          facts?: Json | null
          home_country_code?: string | null
          id?: string
          kind: string
          language?: string | null
          last_letter_at?: string
          last_seq?: number
          learn_tries?: number
          learned_at?: string | null
          message_id?: string | null
          note?: string | null
          outcome?: string | null
          owner_id?: string | null
          person_id?: string | null
          person_seen_seq?: number
          question?: string | null
          reason?: string | null
          reporter_id?: string | null
          state?: string
          strike_id?: string | null
          subject?: string | null
          summary?: string | null
          topic?: string | null
          track?: string | null
          updated_at?: string
          urgency?: string | null
        }
        Update: {
          assist_claim?: string | null
          assist_lease?: string | null
          assist_seq?: number | null
          assist_state?: string | null
          assist_tries?: number
          client_id?: string | null
          closed_at?: string | null
          closed_by?: string | null
          closed_note?: string | null
          conversation_id?: string | null
          created_at?: string
          decision?: string | null
          desk?: string
          due_at?: string
          facts?: Json | null
          home_country_code?: string | null
          id?: string
          kind?: string
          language?: string | null
          last_letter_at?: string
          last_seq?: number
          learn_tries?: number
          learned_at?: string | null
          message_id?: string | null
          note?: string | null
          outcome?: string | null
          owner_id?: string | null
          person_id?: string | null
          person_seen_seq?: number
          question?: string | null
          reason?: string | null
          reporter_id?: string | null
          state?: string
          strike_id?: string | null
          subject?: string | null
          summary?: string | null
          topic?: string | null
          track?: string | null
          updated_at?: string
          urgency?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "staff_cases_closed_by_fkey"
            columns: ["closed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "staff_cases_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "staff_cases_desk_fkey"
            columns: ["desk"]
            isOneToOne: false
            referencedRelation: "staff_desks"
            referencedColumns: ["desk"]
          },
          {
            foreignKeyName: "staff_cases_kind_fkey"
            columns: ["kind"]
            isOneToOne: false
            referencedRelation: "staff_case_kinds"
            referencedColumns: ["kind"]
          },
          {
            foreignKeyName: "staff_cases_message_id_fkey"
            columns: ["message_id"]
            isOneToOne: false
            referencedRelation: "messages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "staff_cases_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "staff_cases_person_id_fkey"
            columns: ["person_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "staff_cases_question_fkey"
            columns: ["question"]
            isOneToOne: false
            referencedRelation: "desk_answer_places"
            referencedColumns: ["key"]
          },
          {
            foreignKeyName: "staff_cases_reporter_id_fkey"
            columns: ["reporter_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "staff_cases_strike_id_fkey"
            columns: ["strike_id"]
            isOneToOne: false
            referencedRelation: "standing_strikes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "staff_cases_topic_fkey"
            columns: ["topic"]
            isOneToOne: false
            referencedRelation: "help_topics"
            referencedColumns: ["key"]
          },
        ]
      }
      staff_desks: {
        Row: {
          alert_event: string
          created_at: string
          desk: string
          has_letters: boolean
          resource: string
          sort: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          alert_event: string
          created_at?: string
          desk: string
          has_letters: boolean
          resource: string
          sort: number
          updated_at?: string
        }
        Update: {
          alert_event?: string
          created_at?: string
          desk?: string
          has_letters?: boolean
          resource?: string
          sort?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "staff_desks_alert_event_fkey"
            columns: ["alert_event"]
            isOneToOne: false
            referencedRelation: "notice_events"
            referencedColumns: ["event"]
          },
        ]
      }
      standing_limits: {
        Row: {
          case_id: string | null
          created_at: string
          ended_at: string | null
          ends_at: string
          for_good: boolean
          home_country_code: string | null
          id: string
          person_id: string
          strike_id: string
          track: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          case_id?: string | null
          created_at?: string
          ended_at?: string | null
          ends_at: string
          for_good?: boolean
          home_country_code?: string | null
          id?: string
          person_id: string
          strike_id: string
          track: string
          updated_at?: string
        }
        Update: {
          case_id?: string | null
          created_at?: string
          ended_at?: string | null
          ends_at?: string
          for_good?: boolean
          home_country_code?: string | null
          id?: string
          person_id?: string
          strike_id?: string
          track?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "standing_limits_case_id_fkey"
            columns: ["case_id"]
            isOneToOne: false
            referencedRelation: "staff_cases"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "standing_limits_person_id_fkey"
            columns: ["person_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "standing_limits_strike_id_fkey"
            columns: ["strike_id"]
            isOneToOne: true
            referencedRelation: "standing_strikes"
            referencedColumns: ["id"]
          },
        ]
      }
      standing_strikes: {
        Row: {
          code: string
          created_at: string
          home_country_code: string | null
          id: string
          item_id: string
          item_kind: string
          lifted_at: string | null
          overturned_at: string | null
          person_id: string
          severe: boolean
          shop_id: string | null
          step: number
          track: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          code: string
          created_at?: string
          home_country_code?: string | null
          id?: string
          item_id: string
          item_kind: string
          lifted_at?: string | null
          overturned_at?: string | null
          person_id: string
          severe: boolean
          shop_id?: string | null
          step: number
          track: string
          updated_at?: string
        }
        Update: {
          code?: string
          created_at?: string
          home_country_code?: string | null
          id?: string
          item_id?: string
          item_kind?: string
          lifted_at?: string | null
          overturned_at?: string | null
          person_id?: string
          severe?: boolean
          shop_id?: string | null
          step?: number
          track?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "standing_strikes_item_kind_fkey"
            columns: ["item_kind"]
            isOneToOne: false
            referencedRelation: "screening_kinds"
            referencedColumns: ["kind"]
          },
          {
            foreignKeyName: "standing_strikes_person_id_fkey"
            columns: ["person_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "standing_strikes_shop_fkey"
            columns: ["shop_id"]
            isOneToOne: false
            referencedRelation: "shops"
            referencedColumns: ["id"]
          },
        ]
      }
      storage_purges: {
        Row: {
          attempts: number
          bucket: string
          created_at: string
          id: string
          key: string
          last_error: string | null
          partition: string
          reason: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          bucket?: string
          created_at?: string
          id?: string
          key: string
          last_error?: string | null
          partition?: string
          reason: string
          updated_at?: string
        }
        Update: {
          attempts?: number
          bucket?: string
          created_at?: string
          id?: string
          key?: string
          last_error?: string | null
          partition?: string
          reason?: string
          updated_at?: string
        }
        Relationships: []
      }
      telegram_codes: {
        Row: {
          code_hash: string
          created_at: string
          ends_at: string
          home_country_code: string | null
          updated_at: string
          used_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          code_hash: string
          created_at?: string
          ends_at: string
          home_country_code?: string | null
          updated_at?: string
          used_at?: string | null
          user_id: string
        }
        Update: {
          code_hash?: string
          created_at?: string
          ends_at?: string
          home_country_code?: string | null
          updated_at?: string
          used_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "telegram_codes_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      telegram_links: {
        Row: {
          chat_id: number
          created_at: string
          home_country_code: string | null
          linked_at: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          chat_id: number
          created_at?: string
          home_country_code?: string | null
          linked_at?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          chat_id?: number
          created_at?: string
          home_country_code?: string | null
          linked_at?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "telegram_links_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      translation_style: {
        Row: {
          created_at: string
          guide: string
          lang_code: string
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          guide: string
          lang_code: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          created_at?: string
          guide?: string
          lang_code?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "translation_style_lang_code_fkey"
            columns: ["lang_code"]
            isOneToOne: true
            referencedRelation: "languages"
            referencedColumns: ["code"]
          },
        ]
      }
      translation_terms: {
        Row: {
          active: boolean
          created_at: string
          id: string
          kind: string
          lang_code: string | null
          note: string | null
          source: string
          target: string | null
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          created_at?: string
          id?: string
          kind: string
          lang_code?: string | null
          note?: string | null
          source: string
          target?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          active?: boolean
          created_at?: string
          id?: string
          kind?: string
          lang_code?: string | null
          note?: string | null
          source?: string
          target?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "translation_terms_lang_code_fkey"
            columns: ["lang_code"]
            isOneToOne: false
            referencedRelation: "languages"
            referencedColumns: ["code"]
          },
        ]
      }
      translation_test_items: {
        Row: {
          codes: string[] | null
          created_at: string
          key: string
          n: number
          recorded_at: string | null
          review: string | null
          run_id: string
          same: boolean | null
          source: string
          updated_at: string
          versus: string | null
          with_value: boolean
        }
        ComputedFields: never
        Insert: {
          codes?: string[] | null
          created_at?: string
          key: string
          n: number
          recorded_at?: string | null
          review?: string | null
          run_id: string
          same?: boolean | null
          source: string
          updated_at?: string
          versus?: string | null
          with_value: boolean
        }
        Update: {
          codes?: string[] | null
          created_at?: string
          key?: string
          n?: number
          recorded_at?: string | null
          review?: string | null
          run_id?: string
          same?: boolean | null
          source?: string
          updated_at?: string
          versus?: string | null
          with_value?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "translation_test_items_run_id_fkey"
            columns: ["run_id"]
            isOneToOne: false
            referencedRelation: "translation_test_runs"
            referencedColumns: ["id"]
          },
        ]
      }
      translation_test_runs: {
        Row: {
          counts: Json | null
          created_at: string
          finished_at: string | null
          id: string
          lang_code: string
          reviewer: Json | null
          started_at: string
          started_by: string
          state: string
          tasks: Json | null
          translator: Json | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          counts?: Json | null
          created_at?: string
          finished_at?: string | null
          id?: string
          lang_code: string
          reviewer?: Json | null
          started_at?: string
          started_by: string
          state?: string
          tasks?: Json | null
          translator?: Json | null
          updated_at?: string
        }
        Update: {
          counts?: Json | null
          created_at?: string
          finished_at?: string | null
          id?: string
          lang_code?: string
          reviewer?: Json | null
          started_at?: string
          started_by?: string
          state?: string
          tasks?: Json | null
          translator?: Json | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "translation_test_runs_lang_code_fkey"
            columns: ["lang_code"]
            isOneToOne: false
            referencedRelation: "languages"
            referencedColumns: ["code"]
          },
        ]
      }
      translator_languages: {
        Row: {
          created_at: string
          lang_code: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          lang_code: string
          user_id: string
        }
        Update: {
          created_at?: string
          lang_code?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "translator_languages_lang_code_fkey"
            columns: ["lang_code"]
            isOneToOne: false
            referencedRelation: "languages"
            referencedColumns: ["code"]
          },
        ]
      }
      ui_translation_revisions: {
        Row: {
          action: string
          batch_id: string | null
          changed_at: string
          changed_by: string | null
          id: string
          key: string
          lang_code: string
          post_value: string | null
          prev_machine: boolean
          prev_status: string | null
          prev_value: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          batch_id?: string | null
          changed_at?: string
          changed_by?: string | null
          id?: string
          key: string
          lang_code: string
          post_value?: string | null
          prev_machine?: boolean
          prev_status?: string | null
          prev_value?: string | null
        }
        Update: {
          action?: string
          batch_id?: string | null
          changed_at?: string
          changed_by?: string | null
          id?: string
          key?: string
          lang_code?: string
          post_value?: string | null
          prev_machine?: boolean
          prev_status?: string | null
          prev_value?: string | null
        }
        Relationships: []
      }
      ui_translations: {
        Row: {
          ai_approved_value: string | null
          ai_note: Json | null
          approved_at: string | null
          approved_by: string | null
          approved_kind: string | null
          context: string | null
          created_at: string
          flag_note: string | null
          flagged: boolean
          key: string
          lang_code: string
          machine: boolean
          origin: string
          orphaned: boolean
          status: string
          updated_at: string
          updated_by: string | null
          value: string | null
        }
        ComputedFields: never
        Insert: {
          ai_approved_value?: string | null
          ai_note?: Json | null
          approved_at?: string | null
          approved_by?: string | null
          approved_kind?: never
          context?: string | null
          created_at?: string
          flag_note?: string | null
          flagged?: boolean
          key: string
          lang_code: string
          machine?: boolean
          origin?: string
          orphaned?: boolean
          status?: string
          updated_at?: string
          updated_by?: string | null
          value?: string | null
        }
        Update: {
          ai_approved_value?: string | null
          ai_note?: Json | null
          approved_at?: string | null
          approved_by?: string | null
          approved_kind?: never
          context?: string | null
          created_at?: string
          flag_note?: string | null
          flagged?: boolean
          key?: string
          lang_code?: string
          machine?: boolean
          origin?: string
          orphaned?: boolean
          status?: string
          updated_at?: string
          updated_by?: string | null
          value?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ui_translations_lang_code_fkey"
            columns: ["lang_code"]
            isOneToOne: false
            referencedRelation: "languages"
            referencedColumns: ["code"]
          },
        ]
      }
      unit_conversions: {
        Row: {
          created_at: string
          factor: number
          other_system: string
          other_unit: string
          unit: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          factor: number
          other_system: string
          other_unit: string
          unit: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          factor?: number
          other_system?: string
          other_unit?: string
          unit?: string
          updated_at?: string
        }
        Relationships: []
      }
      user_directory: {
        Row: {
          account_status: string
          country_source: string
          created_at: string
          handle: string | null
          home_country_changed_at: string | null
          home_country_code: string | null
          observed_at: string | null
          observed_country_code: string | null
          standing: NonNullable<Json>
          user_id: string
        }
        ComputedFields: never
        Insert: {
          account_status?: string
          country_source?: string
          created_at?: string
          handle?: string | null
          home_country_changed_at?: string | null
          home_country_code?: string | null
          observed_at?: string | null
          observed_country_code?: string | null
          standing?: NonNullable<Json>
          user_id: string
        }
        Update: {
          account_status?: string
          country_source?: string
          created_at?: string
          handle?: string | null
          home_country_changed_at?: string | null
          home_country_code?: string | null
          observed_at?: string | null
          observed_country_code?: string | null
          standing?: NonNullable<Json>
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_directory_home_country_code_fkey"
            columns: ["home_country_code"]
            isOneToOne: false
            referencedRelation: "countries"
            referencedColumns: ["code"]
          },
        ]
      }
      user_roles: {
        Row: {
          assigned_by: string | null
          created_at: string
          id: string
          role_id: string
          scope_country: string | null
          scope_type: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          assigned_by?: string | null
          created_at?: string
          id?: string
          role_id: string
          scope_country?: string | null
          scope_type?: string
          user_id: string
        }
        Update: {
          assigned_by?: string | null
          created_at?: string
          id?: string
          role_id?: string
          scope_country?: string | null
          scope_type?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_roles_role_id_fkey"
            columns: ["role_id"]
            isOneToOne: false
            referencedRelation: "roles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_roles_scope_country_fkey"
            columns: ["scope_country"]
            isOneToOne: false
            referencedRelation: "markets"
            referencedColumns: ["country_code"]
          },
        ]
      }
    }
    Views: {
      shown_locations: {
        Row: {
          aliases: string[] | null
          center_lat: number | null
          center_lng: number | null
          city_id: string | null
          country_code: string | null
          created_at: string | null
          display_order: number | null
          id: string | null
          is_active: boolean | null
          iso_3166_2: string | null
          level: string | null
          name_am: string | null
          name_en: string | null
          parent_id: string | null
          region_id: string | null
          slug: string | null
          source: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          aliases?: string[] | null
          center_lat?: number | null
          center_lng?: number | null
          city_id?: string | null
          country_code?: string | null
          created_at?: string | null
          display_order?: number | null
          id?: string | null
          is_active?: boolean | null
          iso_3166_2?: string | null
          level?: string | null
          name_am?: string | null
          name_en?: string | null
          parent_id?: string | null
          region_id?: string | null
          slug?: string | null
          source?: string | null
          updated_at?: string | null
        }
        Update: {
          aliases?: string[] | null
          center_lat?: number | null
          center_lng?: number | null
          city_id?: string | null
          country_code?: string | null
          created_at?: string | null
          display_order?: number | null
          id?: string | null
          is_active?: boolean | null
          iso_3166_2?: string | null
          level?: string | null
          name_am?: string | null
          name_en?: string | null
          parent_id?: string | null
          region_id?: string | null
          slug?: string | null
          source?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "locations_city_id_fkey"
            columns: ["city_id"]
            isOneToOne: false
            referencedRelation: "locations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "locations_city_id_fkey"
            columns: ["city_id"]
            isOneToOne: false
            referencedRelation: "shown_locations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "locations_country_code_fkey"
            columns: ["country_code"]
            isOneToOne: false
            referencedRelation: "countries"
            referencedColumns: ["code"]
          },
          {
            foreignKeyName: "locations_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "locations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "locations_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "shown_locations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "locations_region_id_fkey"
            columns: ["region_id"]
            isOneToOne: false
            referencedRelation: "locations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "locations_region_id_fkey"
            columns: ["region_id"]
            isOneToOne: false
            referencedRelation: "shown_locations"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Functions: {
      accept_legal: {
        Args: {
          p_adult: boolean
          p_data_consent?: boolean
          p_language: string
          p_version_ids: string[]
        }
        Returns: Json
      }
      account_action_apply: {
        Args: {
          p_action: string
          p_by: string
          p_case: string
          p_days: number
          p_person: string
          p_reason: string
        }
        Returns: Json
      }
      account_action_expire_core: { Args: { p_only?: string[] }; Returns: Json }
      account_action_permit: { Args: { p_uid: string }; Returns: undefined }
      account_case_open: {
        Args: {
          p_facts: Json
          p_kind: string
          p_note: string
          p_person: string
          p_reason: string
        }
        Returns: string
      }
      account_is_deactivated: { Args: { p_user_id: string }; Returns: boolean }
      account_status_set: {
        Args: { p_person: string; p_reason: string; p_status: string }
        Returns: boolean
      }
      acts_for: { Args: { p_person: string }; Returns: string[] }
      ad_translation_claim: { Args: { p_limit: number }; Returns: Json }
      ad_translation_enqueue: { Args: { p_listing: string }; Returns: number }
      ad_translation_fingerprint: {
        Args: { p_listing: string }
        Returns: string
      }
      ad_translation_language: { Args: { p_listing: string }; Returns: string }
      ad_translation_record: {
        Args: {
          p_answers?: Json
          p_claim: string
          p_codes?: Json
          p_description?: string
          p_failure?: string
          p_fingerprint: string
          p_job: string
          p_outcome: string
          p_sources?: Json
          p_title?: string
        }
        Returns: Json
      }
      ad_translation_source: { Args: { p_listing: string }; Returns: Json }
      admin_accept_category_image: { Args: { p_id: string }; Returns: Json }
      admin_account_action: {
        Args: {
          p_action: string
          p_case?: string
          p_days?: number
          p_person: string
          p_reason?: string
        }
        Returns: Json
      }
      admin_account_action_preview: {
        Args: { p_person: string }
        Returns: Json
      }
      admin_account_decisions: {
        Args: {
          p_against?: boolean
          p_before?: string
          p_before_id?: string
          p_limit?: number
          p_reviewed?: boolean
        }
        Returns: Json
      }
      admin_ad_translation_jobs: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      admin_add_category_pointer: {
        Args: { p_child_id: string; p_parent_id: string }
        Returns: Json
      }
      admin_add_category_pointer_core: {
        Args: { p_child_id: string; p_parent_id: string }
        Returns: string
      }
      admin_add_legal_translation: {
        Args: { p_body: string; p_language: string; p_version_id: string }
        Returns: Json
      }
      admin_add_screening_test_items: {
        Args: {
          p_country: string
          p_items: Json
          p_kind: string
          p_lang: string
          p_reason: string
          p_restart: boolean
        }
        Returns: Json
      }
      admin_age_phrase_set: {
        Args: {
          p_country: string
          p_form: string
          p_id: string
          p_kind: string
          p_language: string
          p_on: boolean
        }
        Returns: Json
      }
      admin_age_phrases: { Args: Record<PropertyKey, never>; Returns: Json }
      admin_ai_decision_review: {
        Args: {
          p_agree: boolean
          p_item: string
          p_kind: string
          p_note: string
        }
        Returns: Json
      }
      admin_ai_features: { Args: Record<PropertyKey, never>; Returns: Json }
      admin_ai_model_prices: { Args: Record<PropertyKey, never>; Returns: Json }
      admin_ai_provider_resume: { Args: { p_provider: string }; Returns: Json }
      admin_ai_providers: { Args: Record<PropertyKey, never>; Returns: Json }
      admin_ai_spend_days: { Args: { p_days?: number }; Returns: Json }
      admin_allow_listing_photo: { Args: { p_photo_id: string }; Returns: Json }
      admin_allow_listing_photo_core: {
        Args: { p_photo_id: string }
        Returns: Json
      }
      admin_approve_all_entity_translations: {
        Args: { p_lang: string }
        Returns: Json
      }
      admin_approve_all_translations: {
        Args: { p_lang: string }
        Returns: Json
      }
      admin_attribute_holders: {
        Args: { p_attribute_id: string; p_link_id?: string; p_value?: string }
        Returns: number
      }
      admin_attribute_option_coverage: {
        Args: Record<PropertyKey, never>
        Returns: {
          attr_key: string
          attribute_id: string
          options_total: number
          options_with_am: number
        }[]
      }
      admin_audit_facets: {
        Args: Record<PropertyKey, never>
        Returns: {
          kind: string
          value: string
        }[]
      }
      admin_audit_stats: {
        Args: { p_days?: number }
        Returns: {
          active_impersonations: number
          count_24h: number
          count_7d: number
          days: Json
          top_actions: Json
        }[]
      }
      admin_ban_hits: { Args: { p_days?: number }; Returns: Json }
      admin_case: { Args: { p_case: string }; Returns: Json }
      admin_case_assign: {
        Args: { p_case: string; p_staff: string }
        Returns: Json
      }
      admin_case_confirm_address: {
        Args: { p_case: string; p_note: string }
        Returns: Json
      }
      admin_case_counts: { Args: Record<PropertyKey, never>; Returns: Json }
      admin_case_note: {
        Args: { p_case: string; p_client: string; p_text: string }
        Returns: Json
      }
      admin_case_reply: {
        Args: { p_case: string; p_client: string; p_text: string }
        Returns: Json
      }
      admin_case_state: {
        Args: { p_case: string; p_note?: string; p_state: string }
        Returns: Json
      }
      admin_case_take: { Args: { p_case: string }; Returns: Json }
      admin_cases: {
        Args: {
          p_before?: string
          p_before_id?: string
          p_desk: string
          p_limit?: number
          p_mine?: boolean
          p_state?: string
          p_topic?: string
        }
        Returns: Json
      }
      admin_category_word_clear: { Args: { p_id: string }; Returns: Json }
      admin_category_words: {
        Args: {
          p_after?: Json
          p_category?: string[]
          p_size?: number
          p_word?: string
        }
        Returns: Json
      }
      admin_category_words_set: {
        Args: { p_apply: boolean; p_rows: Json }
        Returns: Json
      }
      admin_channel_objection_set: {
        Args: { p_on: boolean; p_person: string; p_reason: string }
        Returns: Json
      }
      admin_clear_level_override: { Args: { p_id: string }; Returns: Json }
      admin_commit_attribute_import: {
        Args: {
          p_definitions: Json
          p_digest?: string
          p_links: Json
          p_scope?: string
        }
        Returns: Json
      }
      admin_commit_category_import: {
        Args: { p_digest: string; p_rows: Json; p_scope: string }
        Returns: Json
      }
      admin_commit_location_import: {
        Args: {
          p_countries: Json
          p_digest: string
          p_locations: Json
          p_scope: string
        }
        Returns: Json
      }
      admin_conversation_end: {
        Args: { p_conversation: string; p_reason: string }
        Returns: Json
      }
      admin_conversation_open: {
        Args: {
          p_after?: number
          p_case?: string
          p_conversation: string
          p_limit?: number
          p_reason: string
        }
        Returns: Json
      }
      admin_conversation_openings: {
        Args: {
          p_before?: string
          p_conversation?: string
          p_limit?: number
          p_staff?: string
        }
        Returns: Json
      }
      admin_conversation_unblock: {
        Args: { p_block: string; p_reason: string }
        Returns: Json
      }
      admin_conversations: {
        Args: {
          p_before?: string
          p_before_id?: string
          p_limit?: number
          p_listing?: string
          p_person?: string
        }
        Returns: Json
      }
      admin_create_category: {
        Args: {
          p_allow_listings?: boolean
          p_expiry_days?: number
          p_icon?: string
          p_name_en: string
          p_parent_id?: string
          p_price_enabled?: boolean
          p_slug?: string
          p_visible_from?: string
          p_visible_until?: string
        }
        Returns: Json
      }
      admin_create_category_core: {
        Args: {
          p_allow_listings?: boolean
          p_expiry_days?: number
          p_icon?: string
          p_name_en: string
          p_parent_id?: string
          p_price_enabled?: boolean
          p_slug?: string
          p_visible_from?: string
          p_visible_until?: string
        }
        Returns: string
      }
      admin_create_role: {
        Args: {
          p_description?: string
          p_display_name?: string
          p_name: string
        }
        Returns: Json
      }
      admin_decide_appeal: {
        Args: { p_appeal: string; p_outcome: string; p_reason: string }
        Returns: Json
      }
      admin_decide_exception: {
        Args: { p_decision: string; p_listing: string; p_reason: string }
        Returns: Json
      }
      admin_decide_waiting: {
        Args: {
          p_decision: string
          p_item: string
          p_kind: string
          p_reason: string
        }
        Returns: Json
      }
      admin_delete_attribute: {
        Args: { p_confirm_key: string; p_id: string }
        Returns: Json
      }
      admin_delete_category: {
        Args: { p_confirm_slug: string; p_id: string }
        Returns: Json
      }
      admin_delete_category_core: {
        Args: { p_confirm_slug: string; p_id: string }
        Returns: undefined
      }
      admin_delete_language: { Args: { p_code: string }; Returns: Json }
      admin_delete_location: {
        Args: { p_id: string; p_slug: string }
        Returns: Json
      }
      admin_delete_role: { Args: { p_role_id: string }; Returns: Json }
      admin_desk_answer_delete: { Args: { p_key: string }; Returns: Json }
      admin_desk_answer_place: {
        Args: {
          p_buttons: Json
          p_countries: string[]
          p_key: string
          p_sort: number
          p_step: string
          p_topic: string
        }
        Returns: Json
      }
      admin_desk_answer_set: {
        Args: {
          p_answer: string
          p_key: string
          p_language: string
          p_on: boolean
          p_question: string
        }
        Returns: Json
      }
      admin_desk_answers: { Args: Record<PropertyKey, never>; Returns: Json }
      admin_desk_draft_mark: {
        Args: { p_draft: string; p_mark: string; p_note: string }
        Returns: Json
      }
      admin_desk_drafts: {
        Args: {
          p_before?: string
          p_before_id?: string
          p_limit?: number
          p_mark?: string
          p_trial?: boolean
        }
        Returns: Json
      }
      admin_desk_note_delete: { Args: { p_key: string }; Returns: Json }
      admin_desk_note_set: {
        Args: {
          p_countries: string[]
          p_key: string
          p_on: boolean
          p_text: string
        }
        Returns: Json
      }
      admin_desk_notes: { Args: Record<PropertyKey, never>; Returns: Json }
      admin_desk_proposal_close: {
        Args: { p_key?: string; p_outcome: string; p_proposal: string }
        Returns: Json
      }
      admin_desk_proposals: {
        Args: {
          p_before?: string
          p_before_id?: string
          p_limit?: number
          p_state?: string
        }
        Returns: Json
      }
      admin_desk_staff: { Args: { p_desk: string }; Returns: Json }
      admin_desk_trials_add: { Args: { p_questions: Json }; Returns: Json }
      admin_desk_writer: { Args: Record<PropertyKey, never>; Returns: Json }
      admin_desk_writer_set: {
        Args: { p_country: string; p_level: string }
        Returns: Json
      }
      admin_discard_legal_draft: {
        Args: { p_version_id: string }
        Returns: Json
      }
      admin_edit_listing: {
        Args: {
          p_changes: Json
          p_listing_id: string
          p_note?: string
          p_reason: string
        }
        Returns: Json
      }
      admin_edit_listing_core: {
        Args: {
          p_changes: Json
          p_listing_id: string
          p_note?: string
          p_reason: string
        }
        Returns: Json
      }
      admin_edit_package_price: {
        Args: {
          p_amount: number
          p_category_id?: string
          p_country_code?: string
          p_credit_cost: number
          p_currency: string
          p_id: string
          p_valid_from?: string
          p_valid_to?: string
        }
        Returns: Json
      }
      admin_end_package_price: {
        Args: { p_id: string; p_valid_to?: string }
        Returns: Json
      }
      admin_entity_translation_stats: {
        Args: { p_lang?: string }
        Returns: {
          approved: number
          edited: number
          lang_code: string
          machine_count: number
          total: number
          untranslated: number
        }[]
      }
      admin_erasure_queue: { Args: Record<PropertyKey, never>; Returns: Json }
      admin_error_groups: {
        Args: { p_days?: number; p_kind?: string }
        Returns: Json
      }
      admin_error_occurrences: {
        Args: {
          p_before_at?: string
          p_before_id?: string
          p_group: string
          p_limit?: number
        }
        Returns: Json
      }
      admin_error_stats: { Args: { p_days?: number }; Returns: Json }
      admin_export_attributes:
        | { Args: Record<PropertyKey, never>; Returns: Json }
        | { Args: { p_scope_slug: string }; Returns: Json }
      admin_export_categories: { Args: { p_scope?: string }; Returns: Json }
      admin_export_legal_acceptances: {
        Args: {
          p_after_at?: string
          p_after_id?: string
          p_limit?: number
          p_version_id: string
        }
        Returns: Json
      }
      admin_export_locations: { Args: { p_scope?: string }; Returns: Json }
      admin_export_translations: {
        Args: { p_after?: string; p_lang: string; p_limit?: number }
        Returns: {
          approved_at: string
          approved_by: string
          context: string
          flag_note: string
          flagged: boolean
          key: string
          lang_code: string
          machine: boolean
          orphaned: boolean
          source_value: string
          status: string
          updated_at: string
          updated_by: string
          value: string
        }[]
      }
      admin_fx_hand_clear: { Args: { p_currency: string }; Returns: Json }
      admin_fx_hand_set: {
        Args: { p_currency: string; p_note: string; p_per_usd: number }
        Returns: Json
      }
      admin_fx_rates: { Args: Record<PropertyKey, never>; Returns: Json }
      admin_get_category_images: {
        Args: { p_id: string }
        Returns: {
          image_accepted_at: string
          image_thumb_url: string
          image_url: string
          og_image_url: string
        }[]
      }
      admin_get_role: {
        Args: { p_role_id: string }
        Returns: {
          action: string
          assignable: boolean
          description: string
          display_name: string
          granted: boolean
          is_core: boolean
          is_system: boolean
          member_count: number
          name: string
          permission_id: string
          requires_step_up: boolean
          resource: string
          role_id: string
          user_baseline: boolean
        }[]
      }
      admin_get_translator_scope: {
        Args: { p_target: string }
        Returns: {
          eligible: boolean
          languages: string[]
        }[]
      }
      admin_get_user: {
        Args: { p_user_id: string }
        Returns: {
          account_status: string
          contact_whatsapp: boolean
          created_at: string
          display_name: string
          email: string
          home_country_code: string
          last_sign_in_at: string
          roles: string[]
          seller_alias: string
          show_phone: boolean
          show_telegram: boolean
          status_changed_at: string
          status_reason: string
          user_id: string
        }[]
      }
      admin_help_topic_set: {
        Args: {
          p_countries: string[]
          p_key: string
          p_kind: string
          p_names: Json
          p_on: boolean
          p_sort: number
        }
        Returns: Json
      }
      admin_help_topics: { Args: Record<PropertyKey, never>; Returns: Json }
      admin_hold_release: {
        Args: { p_hold: string; p_reason: string }
        Returns: Json
      }
      admin_hold_set: {
        Args: { p_id: string; p_kind: string; p_reason: string }
        Returns: Json
      }
      admin_holds: {
        Args: {
          p_before?: string
          p_before_id?: string
          p_limit?: number
          p_open?: boolean
        }
        Returns: Json
      }
      admin_import_translation_terms: {
        Args: { p_items: Json; p_lang: string }
        Returns: Json
      }
      admin_import_translations: {
        Args: { p_items: Json; p_lang: string }
        Returns: Json
      }
      admin_job_health: { Args: { p_job: string }; Returns: Json }
      admin_job_resume: { Args: { p_job: string }; Returns: Json }
      admin_jobs_health: { Args: Record<PropertyKey, never>; Returns: Json }
      admin_language_delete_preview: { Args: { p_code: string }; Returns: Json }
      admin_legal_documents: { Args: Record<PropertyKey, never>; Returns: Json }
      admin_legal_settings: { Args: Record<PropertyKey, never>; Returns: Json }
      admin_legal_version: { Args: { p_version_id: string }; Returns: Json }
      admin_link_attribute: {
        Args: {
          p_allowed_options?: string[]
          p_attribute_id: string
          p_category_id: string
          p_default_value?: Json
          p_display_order: number
          p_is_filterable: boolean
          p_is_required: boolean
          p_visible_when?: Json
        }
        Returns: Json
      }
      admin_list_ai_calls: {
        Args: {
          p_before_at?: string
          p_before_id?: string
          p_feature?: string
          p_limit?: number
          p_outcome?: string
        }
        Returns: Json
      }
      admin_list_ai_calls_core: {
        Args: {
          p_before_at: string
          p_before_id: string
          p_feature: string
          p_hide_e2e: boolean
          p_limit: number
          p_outcome: string
          p_show_person: boolean
        }
        Returns: Json
      }
      admin_list_attribute_categories: {
        Args: Record<PropertyKey, never>
        Returns: {
          attribute_id: string
          category_id: string
          category_name_en: string
          category_slug: string
          is_active: boolean
          link_id: string
        }[]
      }
      admin_list_attributes: {
        Args: Record<PropertyKey, never>
        Returns: {
          attr_key: string
          attr_type: string
          created_at: string
          decimals: number
          depends_on_key: string
          format: string
          help_text_am: string
          help_text_en: string
          id: string
          markets: string
          max_bound: string
          max_length: number
          min_bound: string
          name_am: string
          name_en: string
          options: Json
          preset: string
          unit: string
          unit_am: string
          usage_count: number
        }[]
      }
      admin_list_audit: {
        Args: {
          p_action?: string
          p_entity_type?: string
          p_from?: string
          p_limit?: number
          p_offset?: number
          p_search?: string
          p_to?: string
        }
        Returns: {
          action: string
          actor_id: string
          actor_name: string
          created_at: string
          entity_id: string
          entity_type: string
          id: string
          meta: Json
          total_count: number
        }[]
      }
      admin_list_categories: {
        Args: Record<PropertyKey, never>
        Returns: {
          allow_listings: boolean
          attribute_count: number
          card_attribute_count: number
          display_order: number
          excluded_country_codes: string[]
          exclusion_count: number
          expiry_days: number
          has_image: boolean
          icon: string
          id: string
          is_active: boolean
          is_catchall: boolean
          listing_count: number
          markets: string
          name_en: string
          parent_id: string
          price_enabled: boolean
          secondary_parent_names: string[]
          slug: string
          visible_from: string
          visible_until: string
        }[]
      }
      admin_list_category_attribute_links: {
        Args: { p_category_id: string }
        Returns: {
          allowed_options: string[]
          attr_key: string
          attr_type: string
          attribute_id: string
          card_rank: number
          default_value: Json
          depends_on_key: string
          display_order: number
          example_use: string
          fact_rank: number
          is_filterable: boolean
          is_required: boolean
          link_id: string
          markets: string
          name_en: string
          options: Json
          question_markets: string
          visible_when: Json
        }[]
      }
      admin_list_category_pointers: {
        Args: { p_category_id: string }
        Returns: {
          display_order: number
          is_primary: boolean
          parent_id: string
          parent_name_en: string
          parent_slug: string
          pointer_id: string
        }[]
      }
      admin_list_countries: {
        Args: Record<PropertyKey, never>
        Returns: {
          active_place_count: number
          anchor_active: boolean
          anchor_id: string
          code: string
          currency_code: string
          display_order: number
          is_active: boolean
          name_en: string
          place_count: number
          root_order: string[]
          scoped_role_count: number
          unit_system: string
          updated_at: string
        }[]
      }
      admin_list_effective_category_links: {
        Args: { p_category_id: string }
        Returns: {
          allowed_options: string[]
          attr_key: string
          attr_type: string
          attribute_id: string
          card_rank: number
          default_value: Json
          depends_on_key: string
          display_order: number
          example_use: string
          fact_rank: number
          inherited: boolean
          is_filterable: boolean
          is_required: boolean
          link_id: string
          markets: string
          name_en: string
          options: Json
          origin_id: string
          origin_name_en: string
          origin_slug: string
          question_markets: string
          visible_when: Json
        }[]
      }
      admin_list_entity_translations: {
        Args: {
          p_after?: Json
          p_lang: string
          p_limit?: number
          p_mark?: string
          p_offset?: number
          p_search?: string
          p_status?: string
        }
        Returns: {
          ai_note: Json
          approved_at: string
          approved_by: string
          approved_kind: string
          entity_id: string
          entity_type: string
          field: string
          flag_note: string
          flagged: boolean
          identifier: string
          label: string
          machine: boolean
          source_value: string
          status: string
          total_count: number
          updated_at: string
          updated_by: string
          value: string
        }[]
      }
      admin_list_languages: {
        Args: Record<PropertyKey, never>
        Returns: {
          ai_approval: boolean
          ai_approval_shut_at: string
          ai_test: Json
          code: string
          country_codes: string[]
          created_at: string
          enabled_admin: boolean
          enabled_public: boolean
          is_base: boolean
          name_en: string
          name_native: string
          rtl: boolean
          sort: number
          updated_at: string
        }[]
      }
      admin_list_listings: {
        Args: {
          p_category?: string[]
          p_country?: string[]
          p_from?: string
          p_limit?: number
          p_offset?: number
          p_search?: string
          p_seller?: string
          p_tier?: string
          p_to?: string
          p_view?: string
        }
        Returns: {
          category_id: string
          category_name_am: string
          category_name_en: string
          country_code: string
          cover_paths: Json
          cover_storage_path: string
          created_at: string
          expires_at: string
          id: string
          photo_count: number
          place_name_am: string
          place_name_en: string
          price_amount: number
          price_bp: number
          price_currency: string
          price_mode: string
          price_negotiable: boolean
          price_period: string
          price_unit: string
          price_unit_text: string
          published_at: string
          seller_alias: string
          seller_business_name: string
          seller_email: string
          seller_id: string
          severe: boolean
          status: string
          tier: string
          title: string
          total_count: number
          updated_at: string
        }[]
      }
      admin_list_locations: {
        Args: {
          p_active?: boolean
          p_country_code?: string[]
          p_level?: string
          p_search?: string
        }
        Returns: {
          aliases: string[]
          center_lat: number
          center_lng: number
          child_count: number
          city_id: string
          country_code: string
          coverage_count: number
          display_order: number
          id: string
          is_active: boolean
          iso_3166_2: string
          level: string
          listing_count: number
          name_en: string
          parent_id: string
          path: string
          profile_default_count: number
          region_id: string
          slug: string
          source: string
        }[]
      }
      admin_list_monetisation: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      admin_list_roles: {
        Args: Record<PropertyKey, never>
        Returns: {
          display_name: string
          is_system: boolean
          name: string
          priority: number
        }[]
      }
      admin_list_roles_detailed: {
        Args: Record<PropertyKey, never>
        Returns: {
          description: string
          display_name: string
          id: string
          is_system: boolean
          member_count: number
          name: string
          permission_count: number
        }[]
      }
      admin_list_translation_revisions: {
        Args: { p_key: string; p_lang: string; p_limit?: number }
        Returns: {
          action: string
          changed_at: string
          changed_by: string
          changed_by_name: string
          id: string
          prev_machine: boolean
          prev_status: string
          prev_value: string
        }[]
      }
      admin_list_translations: {
        Args: {
          p_after?: string
          p_flagged?: boolean
          p_lang: string
          p_limit?: number
          p_mark?: string
          p_offset?: number
          p_orphaned?: boolean
          p_search?: string
          p_status?: string
        }
        Returns: {
          ai_note: Json
          approved_at: string
          approved_by: string
          approved_kind: string
          context: string
          flag_note: string
          flagged: boolean
          key: string
          lang_code: string
          machine: boolean
          orphaned: boolean
          source_value: string
          status: string
          total_count: number
          updated_at: string
          updated_by: string
          value: string
        }[]
      }
      admin_list_users: {
        Args: {
          p_limit?: number
          p_offset?: number
          p_role?: string
          p_search?: string
          p_status?: string
        }
        Returns: {
          account_status: string
          created_at: string
          display_name: string
          email: string
          home_country_code: string
          roles: string[]
          total_count: number
          user_id: string
        }[]
      }
      admin_listing_certifications: {
        Args: { p_listing_id: string }
        Returns: Json
      }
      admin_listing_detail: { Args: { p_listing_id: string }; Returns: Json }
      admin_listing_photos: {
        Args: { p_listing_id: string }
        Returns: {
          display_order: number
          height: number
          id: string
          paths: Json
          review: Json
          storage_path: string
          unscreened: boolean
          warning: Json
          width: number
        }[]
      }
      admin_listing_report_close: {
        Args: { p_outcome: string; p_reason: string; p_report: string }
        Returns: Json
      }
      admin_listing_reports: { Args: { p_listing_id: string }; Returns: Json }
      admin_listing_reports_waiting: {
        Args: { p_after?: string; p_limit?: number }
        Returns: Json
      }
      admin_machine_entity_translation: {
        Args: {
          p_field: string
          p_id: string
          p_lang: string
          p_type: string
          p_value: string
        }
        Returns: Json
      }
      admin_machine_entity_translation_core: {
        Args: {
          p_field: string
          p_id: string
          p_lang: string
          p_type: string
          p_value: string
        }
        Returns: undefined
      }
      admin_machine_translation: {
        Args: { p_key: string; p_lang: string; p_value: string }
        Returns: Json
      }
      admin_machine_translation_core: {
        Args: { p_key: string; p_lang: string; p_value: string }
        Returns: undefined
      }
      admin_mail_stream_set: {
        Args: {
          p_daily_budget: number
          p_from_address: string
          p_from_name: string
          p_reply_to: string
          p_stream: string
        }
        Returns: Json
      }
      admin_mail_streams: { Args: Record<PropertyKey, never>; Returns: Json }
      admin_mark_legal_reviewed: {
        Args: { p_document_id: string; p_note: string }
        Returns: Json
      }
      admin_mark_reading: {
        Args: { p_mark: string; p_reason: string; p_verdict: string }
        Returns: Json
      }
      admin_market_feature_ready: {
        Args: { p_country: string; p_feature: string; p_note: string }
        Returns: Json
      }
      admin_market_feature_set: {
        Args: {
          p_country: string
          p_feature: string
          p_note: string
          p_on: boolean
        }
        Returns: Json
      }
      admin_markets: { Args: Record<PropertyKey, never>; Returns: Json }
      admin_merge_attributes: {
        Args: { p_sources: string[]; p_target: string }
        Returns: Json
      }
      admin_message_decision_reverse: {
        Args: { p_message: string; p_reason: string }
        Returns: Json
      }
      admin_message_decisions: {
        Args: {
          p_against?: boolean
          p_before?: string
          p_before_id?: string
          p_limit?: number
          p_reviewed?: boolean
          p_state?: string
        }
        Returns: Json
      }
      admin_move_category_pointer: {
        Args: { p_new_parent_id: string; p_pointer_id: string }
        Returns: Json
      }
      admin_move_category_pointer_core: {
        Args: { p_new_parent_id: string; p_pointer_id: string }
        Returns: undefined
      }
      admin_move_listing: {
        Args: {
          p_listing_id: string
          p_note?: string
          p_reason: string
          p_to: string
        }
        Returns: Json
      }
      admin_move_listing_core: {
        Args: {
          p_listing_id: string
          p_note?: string
          p_reason: string
          p_to: string
        }
        Returns: Json
      }
      admin_move_location: {
        Args: { p_id: string; p_new_parent_id: string }
        Returns: Json
      }
      admin_name_check_clear: {
        Args: {
          p_profile: string
          p_reason?: string
          p_subject: string
          p_text: string
        }
        Returns: Json
      }
      admin_name_check_list: {
        Args: {
          p_after_profile?: string
          p_after_since?: string
          p_limit?: number
        }
        Returns: Json
      }
      admin_name_check_summary: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      admin_notice_channel_set: {
        Args: { p_channel: string; p_enabled: boolean }
        Returns: Json
      }
      admin_notice_event_channel_set: {
        Args: { p_channel: string; p_enabled: boolean; p_event: string }
        Returns: Json
      }
      admin_notice_event_set: {
        Args: { p_enabled: boolean; p_event: string; p_priority: string }
        Returns: Json
      }
      admin_notice_matrix: { Args: Record<PropertyKey, never>; Returns: Json }
      admin_open_report_counts: {
        Args: { p_listing_ids: string[] }
        Returns: Json
      }
      admin_open_screening_market: {
        Args: { p_country: string; p_reason: string }
        Returns: Json
      }
      admin_photo_changes: {
        Args: Record<PropertyKey, never>
        Returns: {
          codes: string[]
          created_at: string
          id: string
          kind: string
          listing: Json
          photo_id: string
          replaced_photo_id: string
        }[]
      }
      admin_photo_link_rows: {
        Args: { p_photo_ids: string[] }
        Returns: {
          exif_stripped: boolean
          id: string
          paths: Json
        }[]
      }
      admin_photo_reviews: {
        Args: Record<PropertyKey, never>
        Returns: {
          code: string
          created_at: string
          evidence: string
          label: string
          listing: Json
          photo_id: string
        }[]
      }
      admin_preview_attribute_import: {
        Args: { p_definitions: Json; p_links: Json; p_scope?: string }
        Returns: Json
      }
      admin_preview_category_import: {
        Args: { p_rows: Json; p_scope: string }
        Returns: Json
      }
      admin_preview_location_import: {
        Args: { p_countries: Json; p_locations: Json; p_scope: string }
        Returns: Json
      }
      admin_publish_legal_version: {
        Args: {
          p_effective_at?: string
          p_material: boolean
          p_version_id: string
        }
        Returns: Json
      }
      admin_reactivate_category: { Args: { p_id: string }; Returns: Json }
      admin_reactivate_category_core: {
        Args: { p_id: string }
        Returns: undefined
      }
      admin_record_ai_credit: {
        Args: { p_amount_cents: number; p_kind: string; p_provider: string }
        Returns: Json
      }
      admin_remove_category_pointer: {
        Args: { p_pointer_id: string }
        Returns: Json
      }
      admin_remove_category_pointer_core: {
        Args: { p_pointer_id: string }
        Returns: undefined
      }
      admin_reorder_categories: {
        Args: { p_ordered_child_ids: string[]; p_parent_id: string }
        Returns: Json
      }
      admin_reorder_categories_core: {
        Args: { p_ordered_child_ids: string[]; p_parent_id: string }
        Returns: undefined
      }
      admin_reorder_locations: {
        Args: { p_ids: string[]; p_parent_id: string }
        Returns: Json
      }
      admin_retire_category: {
        Args: { p_id: string; p_reassign_to: string }
        Returns: Json
      }
      admin_retire_category_core: {
        Args: { p_id: string; p_reassign_to: string }
        Returns: undefined
      }
      admin_reveal_listing_contact: {
        Args: { p_channel: string; p_listing_id: string }
        Returns: Json
      }
      admin_review_listing: {
        Args: {
          p_listing_id: string
          p_new_status: string
          p_note?: string
          p_reason?: string
        }
        Returns: Json
      }
      admin_review_photo_change: {
        Args: { p_change_id: string }
        Returns: Json
      }
      admin_review_photo_change_core: {
        Args: { p_change_id: string }
        Returns: Json
      }
      admin_save_entity_translation: {
        Args: {
          p_field: string
          p_id: string
          p_lang: string
          p_type: string
          p_value: string
        }
        Returns: Json
      }
      admin_save_entity_translation_core: {
        Args: {
          p_field: string
          p_id: string
          p_lang: string
          p_type: string
          p_value: string
        }
        Returns: undefined
      }
      admin_save_legal_draft: {
        Args: {
          p_body_am: string
          p_body_en: string
          p_changelog: string
          p_country: string
          p_kind: string
          p_label: string
          p_texts?: Json
        }
        Returns: Json
      }
      admin_save_level_override: {
        Args: {
          p_badge?: boolean
          p_category_id?: string
          p_country_code?: string
          p_days?: number
          p_level_key: string
          p_max_photos?: number
          p_placement?: string
        }
        Returns: Json
      }
      admin_save_listing_package: {
        Args: {
          p_badge?: boolean
          p_caps?: Json
          p_days: number
          p_enabled: boolean
          p_extends_lifetime: boolean
          p_key: string
          p_kind: string
          p_max_photos?: number
          p_name_am?: string
          p_name_en: string
          p_placement?: string
          p_self_serve: boolean
          p_sort?: number
        }
        Returns: Json
      }
      admin_save_market_settings: {
        Args: {
          p_country_code?: string
          p_free_regular_ads: number
          p_included_reach: string
          p_launch_credits?: number
          p_launch_days?: number
          p_paid_levels: boolean
        }
        Returns: Json
      }
      admin_save_package_price: {
        Args: {
          p_amount: number
          p_category_id?: string
          p_country_code?: string
          p_credit_cost: number
          p_currency: string
          p_package_key: string
          p_valid_from?: string
          p_valid_to?: string
        }
        Returns: Json
      }
      admin_save_translation: {
        Args: { p_key: string; p_lang: string; p_value: string }
        Returns: Json
      }
      admin_save_translation_core: {
        Args: { p_key: string; p_lang: string; p_value: string }
        Returns: undefined
      }
      admin_screening_dials: { Args: Record<PropertyKey, never>; Returns: Json }
      admin_screening_exceptions: {
        Args: { p_kind: string; p_limit?: number; p_offset?: number }
        Returns: Json
      }
      admin_screening_facts: { Args: { p_listing_id: string }; Returns: Json }
      admin_screening_log: {
        Args: {
          p_decision?: string
          p_from?: string
          p_limit?: number
          p_listing?: string
          p_offset?: number
          p_to?: string
        }
        Returns: Json
      }
      admin_screening_notices: {
        Args: { p_before?: string; p_limit?: number }
        Returns: Json
      }
      admin_screening_overview: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      admin_screening_policy: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      admin_screening_queue: {
        Args: {
          p_country?: string[]
          p_limit?: number
          p_offset?: number
          p_search?: string
          p_seller?: string
          p_tier?: string
        }
        Returns: Json
      }
      admin_screening_readings: {
        Args: { p_limit?: number; p_marked?: boolean; p_offset?: number }
        Returns: Json
      }
      admin_screening_tests: { Args: Record<PropertyKey, never>; Returns: Json }
      admin_screening_words: { Args: Record<PropertyKey, never>; Returns: Json }
      admin_seal_screening_dial: {
        Args: {
          p_ceiling: number
          p_dial: string
          p_floor: number
          p_reason: string
          p_value: number
        }
        Returns: Json
      }
      admin_seal_screening_test_set: {
        Args: {
          p_country: string
          p_kind: string
          p_lang: string
          p_reason: string
        }
        Returns: Json
      }
      admin_search_fold_clear: { Args: { p_from: string }; Returns: Json }
      admin_search_fold_set: {
        Args: { p_from: string; p_note: string; p_script: string; p_to: string }
        Returns: Json
      }
      admin_search_languages: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      admin_search_name_clear: { Args: { p_id: string }; Returns: Json }
      admin_search_name_set: {
        Args: { p_other: string; p_term: string }
        Returns: Json
      }
      admin_search_number_set: {
        Args: { p_key: string; p_value: number }
        Returns: Json
      }
      admin_search_prepare: { Args: { p_language: string }; Returns: Json }
      admin_search_rules: { Args: Record<PropertyKey, never>; Returns: Json }
      admin_seller_profile: { Args: { p_user: string }; Returns: Json }
      admin_set_account_status: {
        Args: { p_reason?: string; p_status: string; p_user_id: string }
        Returns: Json
      }
      admin_set_ai_day_budget: {
        Args: { p_daily_budget_cents: number; p_feature: string }
        Returns: Json
      }
      admin_set_ai_feature: {
        Args: {
          p_enabled: boolean
          p_feature: string
          p_monthly_budget_cents: number
          p_unit_cost_microusd: number
        }
        Returns: Json
      }
      admin_set_ai_model_price: {
        Args: {
          p_cached: number
          p_input: number
          p_model: string
          p_output: number
          p_starts_on: string
        }
        Returns: Json
      }
      admin_set_ai_provider: {
        Args: {
          p_limit_percent: number
          p_low_days: number
          p_monthly_cap_cents: number
          p_monthly_limit_cents: number
          p_provider: string
          p_reload_amount_cents: number
          p_reload_below_cents: number
          p_reload_on: boolean
          p_stale_days: number
        }
        Returns: Json
      }
      admin_set_attribute_link_order: {
        Args: { p_category_id: string; p_ordered_link_ids: string[] }
        Returns: Json
      }
      admin_set_card_attributes: {
        Args: { p_category_id: string; p_ordered_attribute_ids: string[] }
        Returns: Json
      }
      admin_set_category_images: {
        Args: {
          p_generation_prompt: string
          p_id: string
          p_image_thumb_url: string
          p_image_url: string
          p_og_image_url: string
        }
        Returns: Json
      }
      admin_set_category_markets: {
        Args: { p_id: string; p_markets: string }
        Returns: Json
      }
      admin_set_category_scope_core: {
        Args: { p_id: string; p_scope: Json }
        Returns: undefined
      }
      admin_set_category_window: {
        Args: { p_id: string; p_visible_from: string; p_visible_until: string }
        Returns: Json
      }
      admin_set_category_window_core: {
        Args: { p_id: string; p_visible_from: string; p_visible_until: string }
        Returns: undefined
      }
      admin_set_country_active: {
        Args: { p_active: boolean; p_code: string; p_force_hide?: boolean }
        Returns: Json
      }
      admin_set_country_root_order: {
        Args: { p_category_ids: string[]; p_code: string }
        Returns: Json
      }
      admin_set_entity_translation_status: {
        Args: {
          p_action: string
          p_field: string
          p_id: string
          p_lang: string
          p_type: string
        }
        Returns: Json
      }
      admin_set_fact_attributes: {
        Args: { p_category_id: string; p_ordered_attribute_ids: string[] }
        Returns: Json
      }
      admin_set_key_context: {
        Args: { p_context: string; p_key: string }
        Returns: Json
      }
      admin_set_language_ai_approval: {
        Args: { p_lang: string; p_on: boolean }
        Returns: Json
      }
      admin_set_language_flags: {
        Args: {
          p_code: string
          p_enabled_admin: boolean
          p_enabled_public: boolean
        }
        Returns: Json
      }
      admin_set_language_order: { Args: { p_codes: string[] }; Returns: Json }
      admin_set_legal_settings: { Args: { p_settings: Json }; Returns: Json }
      admin_set_listing_policy: {
        Args: { p_renew_allowed: boolean; p_renew_days: number }
        Returns: Json
      }
      admin_set_listing_tier: {
        Args: {
          p_days?: number
          p_listing_id: string
          p_note?: string
          p_reason: string
          p_tier: string
        }
        Returns: Json
      }
      admin_set_location_active: {
        Args: { p_active: boolean; p_id: string }
        Returns: Json
      }
      admin_set_market: {
        Args: { p_changes: Json; p_country: string }
        Returns: Json
      }
      admin_set_pause: {
        Args: { p_paused: boolean; p_switch: string }
        Returns: Json
      }
      admin_set_primary_pointer: {
        Args: { p_pointer_id: string }
        Returns: Json
      }
      admin_set_role_permission: {
        Args: { p_granted: boolean; p_permission_id: string; p_role_id: string }
        Returns: Json
      }
      admin_set_screening_dial: {
        Args: {
          p_country: string
          p_dial: string
          p_reason: string
          p_value: number
        }
        Returns: Json
      }
      admin_set_screening_meaning: {
        Args: {
          p_allows: string
          p_code: string
          p_reason: string
          p_refuses: string
        }
        Returns: Json
      }
      admin_set_screening_names: {
        Args: {
          p_code: string
          p_country: string
          p_names: string
          p_reason: string
        }
        Returns: Json
      }
      admin_set_screening_policy: {
        Args: {
          p_active: boolean
          p_code: string
          p_country: string
          p_kind: string
          p_reason: string
        }
        Returns: Json
      }
      admin_set_screening_word: {
        Args: {
          p_active: boolean
          p_country: string
          p_reason: string
          p_word: string
        }
        Returns: Json
      }
      admin_set_translation_status: {
        Args: { p_action: string; p_key: string; p_lang: string }
        Returns: Json
      }
      admin_set_translation_style: {
        Args: { p_guide: string; p_lang: string }
        Returns: Json
      }
      admin_set_translation_term: {
        Args: { p_item: Json; p_lang: string }
        Returns: Json
      }
      admin_set_translator_languages: {
        Args: { p_langs: string[]; p_user: string }
        Returns: Json
      }
      admin_site_channel_posts: {
        Args: {
          p_before?: string
          p_before_id?: string
          p_channel: string
          p_limit?: number
          p_state?: string
        }
        Returns: Json
      }
      admin_site_channel_set: {
        Args: {
          p_category: string
          p_country: string
          p_id: string
          p_language: string
          p_name: string
          p_on: boolean
          p_place: string
        }
        Returns: Json
      }
      admin_site_channels: { Args: Record<PropertyKey, never>; Returns: Json }
      admin_standing_case: { Args: { p_case: string }; Returns: Json }
      admin_standing_cases: {
        Args: {
          p_before?: string
          p_before_id?: string
          p_kind?: string
          p_limit?: number
          p_state?: string
        }
        Returns: Json
      }
      admin_standing_decide: {
        Args: {
          p_case: string
          p_decision: string
          p_evidence?: string
          p_reason: string
        }
        Returns: Json
      }
      admin_start_screening_test: {
        Args: {
          p_country: string
          p_kind: string
          p_lang: string
          p_reason: string
        }
        Returns: Json
      }
      admin_start_translation_test: { Args: { p_lang: string }; Returns: Json }
      admin_stop_screening: { Args: { p_reason: string }; Returns: Json }
      admin_sync_ui_keys: { Args: { p_am?: Json; p_en: Json }; Returns: Json }
      admin_translation_kit: { Args: { p_lang: string }; Returns: Json }
      admin_translation_pipeline_kit: {
        Args: { p_keys: string[]; p_lang: string }
        Returns: Json
      }
      admin_translation_stats: {
        Args: { p_lang?: string }
        Returns: {
          approved: number
          edited: number
          flagged: number
          lang_code: string
          machine_count: number
          orphaned: number
          reviewable: number
          total: number
          untranslated: number
        }[]
      }
      admin_undo_attribute_import: { Args: { p_batch: string }; Returns: Json }
      admin_undo_category_import: { Args: { p_batch: string }; Returns: Json }
      admin_undo_import: { Args: { p_batch: string }; Returns: Json }
      admin_undo_listing_edit: {
        Args: { p_at: string; p_listing_id: string; p_note?: string }
        Returns: Json
      }
      admin_undo_location_import: { Args: { p_batch: string }; Returns: Json }
      admin_unlink_attribute: { Args: { p_link_id: string }; Returns: Json }
      admin_update_attribute_link: {
        Args: {
          p_allowed_options?: string[]
          p_clear_cells?: string[]
          p_default_value?: Json
          p_example_use?: string
          p_is_filterable?: boolean
          p_is_required?: boolean
          p_link_id: string
          p_markets?: string
          p_visible_when?: Json
        }
        Returns: Json
      }
      admin_update_category: {
        Args: {
          p_allow_listings: boolean
          p_display_order: number
          p_expiry_days: number
          p_icon: string
          p_id: string
          p_name_en: string
          p_price_enabled: boolean
        }
        Returns: Json
      }
      admin_update_category_core: {
        Args: {
          p_allow_listings: boolean
          p_display_order: number
          p_expiry_days: number
          p_icon: string
          p_id: string
          p_name_en: string
          p_price_enabled: boolean
        }
        Returns: undefined
      }
      admin_update_profile: {
        Args: {
          p_display_name: string
          p_home_country_code?: string
          p_reason?: string
          p_seller_alias?: string
          p_user_id: string
        }
        Returns: Json
      }
      admin_update_role: {
        Args: {
          p_description?: string
          p_display_name?: string
          p_role_id: string
        }
        Returns: Json
      }
      admin_upsert_attribute: {
        Args: {
          p_attr_key: string
          p_attr_type: string
          p_decimals?: number
          p_depends_on?: string
          p_format?: string
          p_help_text_am?: string
          p_help_text_en: string
          p_id: string
          p_markets?: string
          p_max_bound?: string
          p_max_length?: number
          p_min_bound?: string
          p_name_en: string
          p_options: Json
          p_preset?: string
          p_unit?: string
          p_unit_am?: string
        }
        Returns: Json
      }
      admin_upsert_country: {
        Args: {
          p_code: string
          p_currency_code: string
          p_display_order: number
          p_name_en: string
          p_unit_system: string
        }
        Returns: Json
      }
      admin_upsert_language: {
        Args: {
          p_code: string
          p_country_codes?: string[]
          p_name_en: string
          p_name_native: string
          p_rtl?: boolean
        }
        Returns: Json
      }
      admin_upsert_location: {
        Args: {
          p_aliases: string[]
          p_center_lat: number
          p_center_lng: number
          p_display_order: number
          p_id: string
          p_iso_3166_2: string
          p_level: string
          p_name_en: string
          p_parent_id: string
          p_slug: string
        }
        Returns: Json
      }
      admin_user_activity: {
        Args: { p_limit?: number; p_user_id: string }
        Returns: {
          action: string
          actor_id: string
          created_at: string
          entity_id: string
          entity_type: string
          id: string
          meta: Json
        }[]
      }
      admin_user_legal_history: { Args: { p_user_id: string }; Returns: Json }
      admin_warned_listings: {
        Args: { p_listing_ids: string[] }
        Returns: {
          codes: string[]
          listing_id: string
        }[]
      }
      age_check_on: { Args: { p_country: string }; Returns: boolean }
      age_item: {
        Args: { p_item: string; p_kind: string }
        Returns: {
          conversation_id: string
          country: string
          person_id: string
          seq: number
          words: string
        }[]
      }
      age_words_done: {
        Args: {
          p_found: boolean
          p_item: string
          p_kind: string
          p_turn: string
        }
        Returns: string
      }
      age_words_next: {
        Args: { p_limit: number }
        Returns: {
          item_id: string
          item_kind: string
          min_age: number
          phrases: Json
          turn: string
          words: string
        }[]
      }
      ai_call_cost: {
        Args: {
          p_cached: number
          p_input: number
          p_model: string
          p_output: number
          p_thought: number
        }
        Returns: number
      }
      ai_calls_prune: { Args: Record<PropertyKey, never>; Returns: number }
      ai_credit_review: { Args: Record<PropertyKey, never>; Returns: Json }
      ai_credit_review_one: { Args: { p_provider: string }; Returns: Json }
      ai_feature_gate: {
        Args: { p_country?: string; p_feature: string }
        Returns: Json
      }
      ai_feature_on: {
        Args: { p_country: string; p_feature: string }
        Returns: boolean
      }
      ai_provider_figures: { Args: { p_provider: string }; Returns: Json }
      ai_record_call: {
        Args: {
          p_actor?: string
          p_cached_tokens?: number
          p_fake: boolean
          p_feature: string
          p_input_hash: string
          p_input_tokens?: number
          p_latency_ms: number
          p_model: string
          p_outcome: string
          p_output_tokens?: number
          p_provider_status?: number
          p_task: string
          p_task_version: number
          p_thought_tokens?: number
          p_unusable_cause?: string
        }
        Returns: string
      }
      ai_record_spend: {
        Args: {
          p_cached_tokens?: number
          p_feature: string
          p_input_tokens?: number
          p_model?: string
          p_output_tokens?: number
          p_thought_tokens?: number
          p_units: number
        }
        Returns: Json
      }
      ai_review_resource: { Args: { p_kind: string }; Returns: string }
      alias_next_change_at: { Args: { p_uid: string }; Returns: string }
      alias_reason: { Args: { p_rule: string }; Returns: string }
      alias_rule: {
        Args: { p_alias: string; p_shape?: boolean }
        Returns: string
      }
      alias_taken: {
        Args: { p_alias: string; p_uid: string }
        Returns: boolean
      }
      alias_verdict: { Args: { p_alias: string; p_uid: string }; Returns: Json }
      appeal_decision_undo: {
        Args: { p_appeal: string; p_reviewer: string }
        Returns: string
      }
      appeal_judged_kept: {
        Args: { p_appeal: string; p_verdict: string }
        Returns: undefined
      }
      appeal_listing: {
        Args: { p_listing: string; p_sentence: string }
        Returns: Json
      }
      appeal_person_apply: {
        Args: { p_appeal: string; p_outcome: string; p_reviewer: string }
        Returns: string
      }
      appeal_strike: {
        Args: { p_sentence: string; p_strike: string }
        Returns: Json
      }
      appeal_to_person: { Args: { p_appeal: string }; Returns: Json }
      approve_all_entity_translations_impl: {
        Args: { p_lang: string }
        Returns: Json
      }
      approve_all_translations_impl: { Args: { p_lang: string }; Returns: Json }
      assert_caller_active: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      assert_parent_not_catchall: {
        Args: { p_parent_id: string }
        Returns: undefined
      }
      assign_role: {
        Args: {
          p_role_name: string
          p_scope_country?: string
          p_target_user: string
        }
        Returns: Json
      }
      attr_allowed_check: {
        Args: {
          p_defs?: Json
          p_links: Json
          p_options: Json
          p_owner_key: string
        }
        Returns: Json
      }
      attr_answer_other_text: { Args: { p_val: Json }; Returns: string }
      attr_answer_tokens: { Args: { p_val: Json }; Returns: string[] }
      attr_bound_ok: { Args: { p_bound: string }; Returns: boolean }
      attr_bound_value: { Args: { p_bound: string }; Returns: number }
      attr_bounds_targets: { Args: { p_options: Json }; Returns: string[] }
      attr_cats_expand: { Args: { p_cats: string[] }; Returns: string[] }
      attr_cell_check: {
        Args: {
          p_decimals: number
          p_format: string
          p_help_am: string
          p_help_en: string
          p_max: string
          p_max_length: number
          p_min: string
          p_preset: string
          p_type: string
          p_unit: string
          p_unit_am?: string
        }
        Returns: string
      }
      attr_contact_like: { Args: { p_text: string }; Returns: boolean }
      attr_dep_cycle: {
        Args: { p_id: string; p_parent: string }
        Returns: boolean
      }
      attr_export_payload: { Args: { p_scope_slug: string }; Returns: Json }
      attr_import_holders: { Args: { p_plan: Json }; Returns: Json }
      attr_import_plan: {
        Args: { p_definitions: Json; p_links: Json; p_scope: string }
        Returns: Json
      }
      attr_inherited_ranks: {
        Args: { p_cat: string; p_links: Json }
        Returns: {
          attr_key: string
          card_rank: number
          origin_slug: string
        }[]
      }
      attr_json_or_null: { Args: { p_text: string }; Returns: Json }
      attr_link_cells_refusal: {
        Args: {
          p_allowed: string[]
          p_attribute_id: string
          p_category_id: string
          p_default: Json
          p_visible_when: Json
        }
        Returns: string
      }
      attr_link_origin: {
        Args: { p_cat: string; p_key: string }
        Returns: string
      }
      attr_link_path: { Args: { p_cat: string }; Returns: string }
      attr_option_norm: { Args: { p_options: Json }; Returns: Json }
      attr_option_norm_v2: { Args: { p_options: Json }; Returns: Json }
      attr_option_shape: {
        Args: { p_key: string; p_options: Json }
        Returns: string
      }
      attr_option_values: { Args: { p_id: string }; Returns: string[] }
      attr_postplan_cats: {
        Args: { p_key: string; p_links: Json }
        Returns: string[]
      }
      attr_preset_ok: { Args: { p_preset: string }; Returns: boolean }
      attr_rank_conflict: {
        Args: {
          p_attr_key: string
          p_cat: string
          p_links: Json
          p_rank: number
        }
        Returns: string
      }
      attr_split_option_cell: { Args: { p_cell: string }; Returns: string[] }
      attr_visible_when_met: {
        Args: { p_attrs: Json; p_prior: Json; p_vw: Json }
        Returns: boolean
      }
      attr_visible_when_ok: { Args: { p_vw: Json }; Returns: boolean }
      attribute_holders: {
        Args: { p_attribute_id: string; p_link_id?: string; p_value?: string }
        Returns: number
      }
      ban_mark: { Args: { p_kind: string; p_value: string }; Returns: string }
      ban_mark_hit: {
        Args: { p_kind: string; p_value: string }
        Returns: string
      }
      base_languages: { Args: Record<PropertyKey, never>; Returns: Json }
      baseline_level_key: { Args: Record<PropertyKey, never>; Returns: string }
      begin_impersonation: {
        Args: { p_reason: string; p_target: string }
        Returns: Json
      }
      business_name_rule: { Args: { p_name: string }; Returns: string }
      business_reason: { Args: { p_rule: string }; Returns: string }
      case_address_confirm: { Args: { p_token_hash: string }; Returns: boolean }
      case_close: { Args: Record<PropertyKey, never>; Returns: number }
      case_close_core: { Args: { p_only?: string[] }; Returns: number }
      case_closes_at: { Args: { p_case: string }; Returns: string }
      case_contact_mailed: {
        Args: { p_case: string; p_sent: boolean }
        Returns: boolean
      }
      case_contact_open: {
        Args: {
          p_client: string
          p_email: string
          p_language: string
          p_person: string
          p_question?: string
          p_subject: string
          p_text: string
          p_token_hash: string
          p_topic?: string
        }
        Returns: Json
      }
      case_due: {
        Args: { p_at: string; p_country: string; p_kind: string }
        Returns: string
      }
      case_letter_write: {
        Args: {
          p_author: string
          p_author_id: string
          p_body: string
          p_case: string
          p_client: string
          p_internal: boolean
        }
        Returns: Json
      }
      case_mail_claim: {
        Args: { p_limit: number }
        Returns: {
          body: string
          email: string
          language: string
          letter: string
          subject: string
        }[]
      }
      case_mail_claim_core: {
        Args: { p_limit: number; p_only?: string[] }
        Returns: {
          body: string
          email: string
          language: string
          letter: string
          subject: string
        }[]
      }
      case_mail_record: {
        Args: { p_letter: string; p_sent: boolean }
        Returns: boolean
      }
      case_move: {
        Args: {
          p_act: string
          p_case: string
          p_note?: string
          p_owner: string
          p_state: string
        }
        Returns: undefined
      }
      case_open: {
        Args: {
          p_client: string
          p_facts?: Json
          p_kind: string
          p_question?: string
          p_subject: string
          p_text: string
          p_topic?: string
        }
        Returns: Json
      }
      case_reply: {
        Args: { p_case: string; p_client: string; p_text: string }
        Returns: Json
      }
      case_seen: { Args: { p_case: string; p_seq: number }; Returns: Json }
      case_start: {
        Args: {
          p_client: string
          p_facts: Json
          p_kind: string
          p_language: string
          p_person: string
          p_question?: string
          p_subject: string
          p_text: string
          p_topic?: string
        }
        Returns: string
      }
      case_text: {
        Args: { p_lines: boolean; p_max: number; p_text: string }
        Returns: string
      }
      cases_prune: { Args: Record<PropertyKey, never>; Returns: number }
      cases_prune_core: { Args: { p_only?: string[] }; Returns: number }
      cat_bool: {
        Args: { p_default: boolean; p_text: string }
        Returns: boolean
      }
      cat_descendants: {
        Args: { p_root: string }
        Returns: {
          id: string
        }[]
      }
      cat_export_row: { Args: { p_id: string }; Returns: Json }
      cat_export_rows: { Args: { p_scope: string }; Returns: Json }
      cat_import_plan: {
        Args: { p_rows: Json; p_scope: string }
        Returns: Json
      }
      cat_import_undo_order: {
        Args: { p_batch: string }
        Returns: {
          pos: number
          revision_id: string
        }[]
      }
      cat_int: { Args: { p_text: string }; Returns: number }
      cat_pipe: { Args: { p_text: string }; Returns: string[] }
      cat_primary_parent: { Args: { p_id: string }; Returns: string }
      cat_primary_pointer: {
        Args: { p_id: string }
        Returns: {
          display_order: number
          parent_id: string
          pointer_id: string
        }[]
      }
      cat_text: { Args: { p_text: string }; Returns: string }
      cat_ts: { Args: { p_text: string }; Returns: string }
      catalog_find: {
        Args: { lang: string; lim?: number; p_market?: string; q: string }
        Returns: {
          icon: string
          leaf_id: string
          matches: Json
          path: string[]
          score: number
          slug: string
        }[]
      }
      catalog_find_norm: { Args: { p: string }; Returns: string }
      catalog_find_path: {
        Args: { p_id: string; p_lang: string }
        Returns: string[]
      }
      catalog_find_rebuild: { Args: Record<PropertyKey, never>; Returns: Json }
      catalog_find_refresh: { Args: { p_force: boolean }; Returns: number }
      catalog_find_sweep: { Args: Record<PropertyKey, never>; Returns: number }
      catalog_find_version: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      catalog_order_violations: {
        Args: { p_category_ids: string[] }
        Returns: Json
      }
      catalog_scope_fault: {
        Args: { p_attr_key: string; p_scope: Json }
        Returns: boolean
      }
      catalog_scope_ok: { Args: { p_scope: Json }; Returns: boolean }
      catalog_scope_rank: {
        Args: { p_market: string; p_scope: Json }
        Returns: number
      }
      catalog_scope_read: { Args: { p_text: string }; Returns: Json }
      catalog_scope_text: { Args: { p_scope: Json }; Returns: string }
      catalog_search: {
        Args: {
          lang: string
          lim: number
          p_market?: string
          p_rate_key: string
          p_rate_limit?: number
          q: string
        }
        Returns: Json
      }
      catalogue_answer_version: {
        Args: { p_form: number; p_market: string }
        Returns: string
      }
      catalogue_held_answer: {
        Args: { p_form: number; p_kind: string; p_market: string }
        Returns: Json
      }
      category_compares: { Args: Record<PropertyKey, never>; Returns: string[] }
      category_example_question: {
        Args: { p_category_id: string; p_market: string }
        Returns: string
      }
      category_examples_view: { Args: { p_market: string }; Returns: Json }
      category_examples_view_build: {
        Args: { p_market: string }
        Returns: Json
      }
      category_group: { Args: { p_category: string }; Returns: string }
      category_in_market: {
        Args: { p_category_id: string; p_market: string }
        Returns: boolean
      }
      category_market_view: { Args: { p_market: string }; Returns: Json }
      category_market_view_build: { Args: { p_market: string }; Returns: Json }
      category_scope: { Args: { p_category_id: string }; Returns: Json }
      category_slug_candidate: { Args: { p_name: string }; Returns: string }
      change_home_country: { Args: { p_country: string }; Returns: Json }
      channel_post_key: {
        Args: {
          p_ad: Omit<
            Database["public"]["Tables"]["listings"]["Row"],
            Database["public"]["Tables"]["listings"]["ComputedFields"]
          >
        }
        Returns: string
      }
      channel_post_record: {
        Args: {
          p_claim: string
          p_failure?: string
          p_message?: number
          p_outcome: string
          p_post: string
          p_wait_seconds?: number
          p_with_photo?: boolean
        }
        Returns: boolean
      }
      channel_posts_claim: {
        Args: { p_claim: string; p_limit?: number; p_only?: string[] }
        Returns: {
          attempts: number
          channel_id: string
          chat_id: number
          language: string
          listing: string
          message_id: number
          next: string
          post_id: string
          service: string
          with_photo: boolean
        }[]
      }
      channel_posts_find: { Args: { p_only?: string[] }; Returns: number }
      channel_posts_look: {
        Args: { p_only?: string[] }
        Returns: {
          channel_id: string
          content_key: string
          live_at: string
          next: string
          post_id: string
        }[]
      }
      check_seller_alias: { Args: { p_alias: string }; Returns: Json }
      clear_seller_place: { Args: Record<PropertyKey, never>; Returns: Json }
      confirm_home_country: { Args: { p_country: string }; Returns: undefined }
      consume_catalog_find_rate: {
        Args: { p_key: string; p_limit?: number }
        Returns: Json
      }
      consume_rate_limit: {
        Args: {
          p_action: string
          p_key: string
          p_limit: number
          p_window: string
        }
        Returns: Json
      }
      conversation_archive: {
        Args: { p_archived: boolean; p_conversation: string }
        Returns: Json
      }
      conversation_assign: {
        Args: { p_conversation: string; p_member?: string }
        Returns: Json
      }
      conversation_block: { Args: { p_conversation: string }; Returns: Json }
      conversation_end: { Args: { p_conversation: string }; Returns: Json }
      conversation_messages: {
        Args: { p_after_seq: number; p_conversation: string; p_limit: number }
        Returns: Json
      }
      conversation_report: {
        Args: {
          p_conversation: string
          p_note?: string
          p_reason: string
          p_seq: number
        }
        Returns: Json
      }
      conversation_seen: {
        Args: { p_conversation: string; p_seq: number }
        Returns: Json
      }
      conversation_side: {
        Args: { p_conversation: string; p_person: string }
        Returns: string
      }
      conversation_unblock_staff: {
        Args: { p_block: string; p_reason: string }
        Returns: string
      }
      conversations_erase: { Args: Record<PropertyKey, never>; Returns: Json }
      conversations_erase_core: { Args: { p_only?: string[] }; Returns: Json }
      copy_my_listing: { Args: { p_listing_id: string }; Returns: Json }
      count_listing_share: {
        Args: {
          p_channel: string
          p_public_id: string
          p_rate_key: string
          p_viewer?: string
        }
        Returns: boolean
      }
      count_listing_view: {
        Args: { p_public_id: string; p_rate_key: string; p_viewer?: string }
        Returns: boolean
      }
      country_export_row: { Args: { p_code: string }; Returns: Json }
      country_row_right: {
        Args: {
          p_activate: boolean
          p_code: string
          p_fields: boolean
          p_root_order: boolean
        }
        Returns: {
          allowed: boolean
          detail: string
          refused: string
        }[]
      }
      deal_group: {
        Args: { p_has_unit: boolean; p_key: string }
        Returns: string
      }
      deal_keys: { Args: { p_category_id: string }; Returns: string[] }
      delete_draft: { Args: { p_listing_id: string }; Returns: Json }
      designation_sweep_core: {
        Args: { p_only?: string[] }
        Returns: {
          n_expired: number
          n_level_ended: number
          n_level_paused: number
          n_reach_ended: number
          n_reminded: number
        }[]
      }
      desk_assist_claim: {
        Args: { p_limit: number }
        Returns: {
          body: string
          claim: string
          id: string
          kind: string
          kinds: string[]
          may_answer: boolean
          subject: string
        }[]
      }
      desk_assist_claim_core: {
        Args: { p_limit: number; p_only?: string[] }
        Returns: {
          body: string
          claim: string
          id: string
          kind: string
          kinds: string[]
          may_answer: boolean
          subject: string
        }[]
      }
      desk_assist_failed: {
        Args: { p_case: string; p_claim: string }
        Returns: boolean
      }
      desk_assist_record: {
        Args: {
          p_answer?: string
          p_case: string
          p_claim: string
          p_kind: string
          p_language: string
          p_summary: string
          p_urgency: string
        }
        Returns: string
      }
      desk_learn_claim: {
        Args: { p_limit: number }
        Returns: {
          country: string
          id: string
          letter: string
          reply: string
          subject: string
        }[]
      }
      desk_learn_claim_core: {
        Args: { p_limit: number; p_only?: string[] }
        Returns: {
          country: string
          id: string
          letter: string
          reply: string
          subject: string
        }[]
      }
      desk_learn_record: {
        Args: {
          p_answer?: string
          p_case: string
          p_proposal?: string
          p_question?: string
        }
        Returns: string
      }
      desk_own_words: {
        Args: { p_body: string; p_sources: Json }
        Returns: boolean
      }
      desk_write_claim: {
        Args: { p_limit: number; p_stamp: string }
        Returns: {
          claim: string
          country: string
          id: string
          language: string
          letter: string
          person: string
          request: string
          subject: string
          trial: boolean
        }[]
      }
      desk_write_claim_core: {
        Args: { p_limit: number; p_only?: string[] }
        Returns: {
          claim: string
          country: string
          id: string
          language: string
          letter: string
          person: string
          request: string
          subject: string
          trial: boolean
        }[]
      }
      desk_write_record: {
        Args: {
          p_claim: string
          p_draft: string
          p_outcome: string
          p_sources?: Json
          p_stamp?: string
          p_text?: string
          p_why?: string
        }
        Returns: string
      }
      desk_write_redraft_core: {
        Args: { p_changed: boolean; p_only?: string[]; p_stamp: string }
        Returns: number
      }
      desk_writer_bar: { Args: { p_stamp: string }; Returns: Json }
      desk_writer_closed: { Args: { p_person: string }; Returns: boolean }
      desk_writer_facts: { Args: { p_person: string }; Returns: Json }
      desk_writer_fall_back: { Args: { p_cause: string }; Returns: number }
      desk_writer_level: { Args: { p_country: string }; Returns: string }
      desk_writer_runs: {
        Args: { p_country: string; p_stamp: string }
        Returns: string
      }
      desk_writer_since: { Args: { p_country: string }; Returns: string }
      desk_writer_slips: {
        Args: {
          p_count: number
          p_marks: number
          p_right: number
          p_share: number
        }
        Returns: boolean
      }
      dial_in_market: {
        Args: { p_country: string; p_dial: string }
        Returns: number
      }
      door_audit: {
        Args: {
          p_action: string
          p_ctx: Database["public"]["CompositeTypes"]["door_ctx"]
          p_entity_id: string
          p_entity_type: string
          p_new?: Json
          p_old?: Json
        }
        Returns: undefined
      }
      door_context: {
        Args: {
          p_action?: string
          p_class: string
          p_country?: string
          p_dial?: string
          p_resource?: string
          p_scope_mode?: string
        }
        Returns: Database["public"]["CompositeTypes"]["door_ctx"]
        SetofOptions: {
          from: "*"
          to: "door_ctx"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      door_filter_categories: {
        Args: { p_field: string; p_values: string[] }
        Returns: string[]
      }
      door_filter_countries: {
        Args: { p_field: string; p_values: string[] }
        Returns: string[]
      }
      door_refusal_status: { Args: { p_code: string }; Returns: string }
      door_refuse: {
        Args: { p_code: string; p_detail?: string }
        Returns: undefined
      }
      door_refused: {
        Args: { p_dial: string; p_door: string; p_message: string }
        Returns: Json
      }
      e2e_migration_ledger: {
        Args: Record<PropertyKey, never>
        Returns: string[]
      }
      edit_my_listing: {
        Args: {
          p_certified?: string[]
          p_changes: Json
          p_language?: string
          p_listing_id: string
        }
        Returns: Json
      }
      effective_category_links: {
        Args: { p_category_id: string }
        Returns: {
          attribute_id: string
          card_rank: number
          display_order: number
          fact_rank: number
          inherited: boolean
          is_filterable: boolean
          is_required: boolean
          is_searchable: boolean
          link_id: string
          origin_id: string
        }[]
      }
      effective_category_links_for: {
        Args: { p_category_id: string; p_market: string }
        Returns: {
          attribute_id: string
          card_rank: number
          display_order: number
          fact_rank: number
          inherited: boolean
          is_filterable: boolean
          is_required: boolean
          is_searchable: boolean
          link_id: string
          origin_id: string
          scope_rank: number
        }[]
      }
      end_impersonation: { Args: { p_session: string }; Returns: Json }
      entity_source_value: {
        Args: { p_field: string; p_id: string; p_type: string }
        Returns: string
      }
      entity_translation_verdict: {
        Args: {
          p_actor: string
          p_codes: string[]
          p_field: string
          p_id: string
          p_lang: string
          p_review: string
          p_source: string
          p_tasks: Json
          p_type: string
          p_value: string
        }
        Returns: string
      }
      erasure_queue_add: {
        Args: { p_person: string; p_reason: string }
        Returns: boolean
      }
      erasure_queue_drop: {
        Args: { p_person: string; p_reason: string }
        Returns: boolean
      }
      error_groups_core: {
        Args: { p_days: number; p_kind: string; p_only: string[] }
        Returns: Json
      }
      error_occurrences_core: {
        Args: {
          p_before_at: string
          p_before_id: string
          p_group: string
          p_limit: number
          p_only: string[]
        }
        Returns: Json
      }
      error_report_kinds: {
        Args: Record<PropertyKey, never>
        Returns: string[]
      }
      error_reports_prune: { Args: Record<PropertyKey, never>; Returns: number }
      error_reports_prune_core: { Args: { p_only: string[] }; Returns: number }
      error_stats_core: {
        Args: { p_days: number; p_only: string[] }
        Returns: Json
      }
      expire_stale_listings: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      facet_sizes_rebuild: { Args: { p_only?: string[] }; Returns: number }
      feed_bench: {
        Args: {
          p_after: Json
          p_category_id: string
          p_location_id: string
          p_runs: number
        }
        Returns: Json
      }
      feed_find_off: { Args: { p_only: string[] }; Returns: string[] }
      feed_find_repair: { Args: { p_only: string[] }; Returns: number }
      feed_index_check: { Args: { p_listing_id?: string }; Returns: Json }
      feed_index_check_sweep: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      feed_index_refresh: { Args: { p_listing_id: string }; Returns: number }
      feed_index_rows_check: { Args: { p_listing_id: string }; Returns: Json }
      feed_keys: {
        Args: { p_category_id: string; p_location_ids: string[] }
        Returns: {
          category_key: string
          place_key: string
        }[]
      }
      feed_page: {
        Args: {
          p_after?: Json
          p_category_id?: string
          p_location_id?: string
          p_size?: number
        }
        Returns: Json
      }
      feed_reindex_enqueue_categories: {
        Args: { p_category_ids: string[] }
        Returns: number
      }
      feed_reindex_enqueue_listings: {
        Args: { p_listing_ids: string[] }
        Returns: number
      }
      feed_reindex_enqueue_places: {
        Args: { p_location_ids: string[] }
        Returns: number
      }
      feed_reindex_sweep: { Args: { p_limit?: number }; Returns: number }
      feed_reindex_wake: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      find_bench: {
        Args: {
          p_category_id: string
          p_count: boolean
          p_find: Json
          p_location_id: string
          p_runs: number
        }
        Returns: Json
      }
      find_cards: { Args: { p_public_ids: string[] }; Returns: Json }
      find_cmp_price: {
        Args: { p_amount: number; p_currency: string; p_mode: string }
        Returns: number
      }
      find_count: {
        Args: { p_category_id: string; p_find: Json; p_location_id: string }
        Returns: Json
      }
      find_facets_off: { Args: { p_only: string[] }; Returns: string[] }
      find_filter_set: {
        Args: { p_filter: Json; p_limit: number }
        Returns: string[]
      }
      find_filters: { Args: { p_category_id: string }; Returns: Json }
      find_ids: {
        Args: {
          p_after: Json
          p_category_key: string
          p_f: Json
          p_limit: number
          p_place_key: string
          p_prev_place_key: string
          p_sort: string
        }
        Returns: {
          cmp_price: number
          listing_id: string
          published_at: string
          tier_rank: number
        }[]
      }
      find_last_step: {
        Args: { p_category_key: string; p_f: Json; p_steps: string[] }
        Returns: number
      }
      find_links: {
        Args: { p_category_id: string }
        Returns: {
          allowed_options: string[]
          attribute_id: string
          category_id: string
          display_order: number
          filter_rank: number
        }[]
      }
      find_normalise: {
        Args: { p_category_id: string; p_find_in: Json }
        Returns: Json
      }
      find_page: {
        Args: {
          p_after: Json
          p_category_id: string
          p_find: Json
          p_location_id: string
          p_size: number
        }
        Returns: Json
      }
      find_passes: {
        Args: { p_f: Json; p_listing_id: string }
        Returns: boolean
      }
      find_passing: { Args: { p_f: Json; p_ids: string[] }; Returns: string[] }
      find_refresh_run: { Args: { p_only?: string[] }; Returns: Json }
      find_scope: {
        Args: { p_category_id: string; p_location_id: string }
        Returns: Record<string, unknown>
      }
      find_search_off: { Args: { p_only: string[] }; Returns: string[] }
      find_takes_periods: { Args: { p_category_id: string }; Returns: boolean }
      fx_apply: { Args: { p_only?: string[] }; Returns: Json }
      fx_convert: {
        Args: { p_amount: number; p_from: string; p_to: string }
        Returns: number
      }
      fx_day: { Args: Record<PropertyKey, never>; Returns: string }
      fx_rate: { Args: { p_currency: string }; Returns: number }
      fx_reference: { Args: Record<PropertyKey, never>; Returns: string }
      fx_store: { Args: { p_day: string; p_rates: Json }; Returns: Json }
      fx_table: { Args: Record<PropertyKey, never>; Returns: Json }
      fx_used_currencies: {
        Args: Record<PropertyKey, never>
        Returns: {
          code: string
        }[]
      }
      geo_distance_km: {
        Args: { lat1: number; lat2: number; lng1: number; lng2: number }
        Returns: number
      }
      get_active_impersonation: {
        Args: Record<PropertyKey, never>
        Returns: {
          expires_at: string
          id: string
          target_id: string
          target_name: string
        }[]
      }
      get_attribute_options: {
        Args: { p_attribute_id: string; p_market?: string }
        Returns: Json
      }
      get_attribute_options_version: {
        Args: { p_attribute_id: string }
        Returns: string
      }
      get_attribute_options_version_read: {
        Args: { p_attribute_id: string }
        Returns: string
      }
      get_category_tree_version: {
        Args: { p_market?: string }
        Returns: string
      }
      get_entity_bundle: { Args: { p_lang: string }; Returns: Json }
      get_location_tree: {
        Args: { p_country_code: string }
        Returns: {
          center_lat: number
          center_lng: number
          city_id: string
          display_order: number
          id: string
          iso_3166_2: string
          level: string
          name_en: string
          parent_id: string
          region_id: string
          slug: string
        }[]
      }
      get_location_tree_version: {
        Args: { p_country_code: string }
        Returns: string
      }
      get_my_permissions: {
        Args: Record<PropertyKey, never>
        Returns: {
          permission: string
        }[]
      }
      get_my_translator_languages: {
        Args: Record<PropertyKey, never>
        Returns: {
          lang_code: string
        }[]
      }
      get_open_countries: {
        Args: Record<PropertyKey, never>
        Returns: {
          anchor_id: string
          anchor_slug: string
          code: string
          currency_code: string
          display_order: number
          name_en: string
          unit_system: string
        }[]
      }
      get_posting_schema: {
        Args: { p_category_id: string; p_market?: string }
        Returns: Json
      }
      get_role_hierarchy: { Args: { p_role_id: string }; Returns: string[] }
      get_ui_bundle_parts: { Args: { p_lang: string }; Returns: Json }
      get_ui_bundle_version: { Args: { p_lang: string }; Returns: string }
      has_password: { Args: Record<PropertyKey, never>; Returns: boolean }
      has_permission: {
        Args: { p_action: string; p_resource: string; p_user_id: string }
        Returns: boolean
      }
      has_permission_core: {
        Args: { p_action: string; p_resource: string; p_user_id: string }
        Returns: boolean
      }
      has_permission_scoped: {
        Args: {
          p_action: string
          p_country?: string
          p_mode?: string
          p_resource: string
          p_user_id: string
        }
        Returns: {
          allowed: boolean
          countries: string[]
          detail: string
        }[]
      }
      has_permission_scoped_core: {
        Args: {
          p_action: string
          p_country?: string
          p_mode?: string
          p_resource: string
          p_user_id: string
        }
        Returns: {
          allowed: boolean
          countries: string[]
          detail: string
        }[]
      }
      help_answers: { Args: { p_language: string }; Returns: Json }
      help_letter_bad: {
        Args: { p_question: string; p_topic: string }
        Returns: string
      }
      help_letter_topic: {
        Args: { p_question: string; p_topic: string }
        Returns: string
      }
      help_page: {
        Args: { p_country: string; p_language: string }
        Returns: Json
      }
      help_step_ok: { Args: { p_step: string }; Returns: boolean }
      hook_before_user_created: { Args: { event: Json }; Returns: Json }
      impersonated_get_profile: {
        Args: { p_session: string }
        Returns: {
          account_status: string
          created_at: string
          display_name: string
          home_country_code: string
          seller_alias: string
          target_id: string
        }[]
      }
      impersonated_list_listings: {
        Args: { p_limit?: number; p_offset?: number; p_session: string }
        Returns: {
          created_at: string
          id: string
          price_amount: number
          price_bp: number
          price_currency: string
          price_mode: string
          price_negotiable: boolean
          status: string
          title: string
          total_count: number
        }[]
      }
      impersonation_target: { Args: { p_session: string }; Returns: string }
      import_gate_audit: {
        Args: {
          p_actor: string
          p_batch: string
          p_counts: Json
          p_event: string
          p_family: string
        }
        Returns: undefined
      }
      import_guide_refusals: {
        Args: { p_kind: string; p_refusals: Json; p_rows: Json }
        Returns: Json
      }
      import_is_slug: { Args: { p_value: string }; Returns: boolean }
      import_norm: {
        Args: { p_column: string; p_value: string }
        Returns: string
      }
      import_norm_bool: { Args: { p_value: string }; Returns: boolean }
      import_norm_date: { Args: { p_value: string }; Returns: string }
      import_norm_pipe: { Args: { p_value: string }; Returns: string[] }
      import_norm_text: { Args: { p_value: string }; Returns: string }
      import_readonly_ignored: {
        Args: { p_kind: string; p_rows: Json }
        Returns: Json
      }
      import_sanitize: { Args: { p_payload: Json }; Returns: Json }
      is_country_code: { Args: { p_code: string }; Returns: boolean }
      is_super_admin: { Args: { p_user_id: string }; Returns: boolean }
      job_call: { Args: { p_job: string }; Returns: Json }
      job_health_core: {
        Args: { p_job: string; p_run?: string }
        Returns: Json
      }
      job_lease_release: {
        Args: { p_holder: string; p_job: string }
        Returns: boolean
      }
      job_lease_take: {
        Args: { p_holder: string; p_job: string; p_seconds: number }
        Returns: boolean
      }
      job_pause_clear: { Args: { p_job: string }; Returns: boolean }
      job_pause_read: { Args: { p_job: string }; Returns: Json }
      job_pause_set: {
        Args: { p_job: string; p_reason: string }
        Returns: undefined
      }
      job_run: { Args: { p_job: string }; Returns: Json }
      job_run_claim: { Args: { p_job: string; p_ts: number }; Returns: string }
      job_run_finish: {
        Args: {
          p_asked: number
          p_clean: number
          p_imitates: number
          p_outcome: string
          p_reason: string
          p_run: string
          p_unavailable: number
        }
        Returns: boolean
      }
      job_runs_prune: { Args: Record<PropertyKey, never>; Returns: number }
      job_runs_prune_core: { Args: { p_only: string[] }; Returns: number }
      join_code_hash: { Args: { p_code: string }; Returns: string }
      join_code_holder: { Args: { p_code: string }; Returns: string }
      join_code_make: { Args: Record<PropertyKey, never>; Returns: Json }
      json_boolean: { Args: { p_json: Json; p_key: string }; Returns: boolean }
      json_currency: { Args: { p_json: Json; p_key: string }; Returns: string }
      json_integer: { Args: { p_json: Json; p_key: string }; Returns: number }
      json_numeric: { Args: { p_json: Json; p_key: string }; Returns: number }
      json_uuid: { Args: { p_json: Json; p_key: string }; Returns: string }
      json_uuid_array: {
        Args: { p_json: Json; p_key: string }
        Returns: string[]
      }
      language_code: { Args: { p_role: string }; Returns: string }
      legal_acceptance_pending: {
        Args: { p_listing_id: string; p_uid: string }
        Returns: boolean
      }
      legal_certify: {
        Args: {
          p_action: string
          p_certified: string[]
          p_language: string
          p_listing_id: string
          p_uid: string
        }
        Returns: undefined
      }
      legal_in_force: {
        Args: { p_country?: string; p_kind: string }
        Returns: Json
      }
      legal_kind_signed_in_only: { Args: { p_kind: string }; Returns: boolean }
      legal_listing_certified: {
        Args: { p_ids: string[]; p_listing_id: string }
        Returns: boolean
      }
      legal_listing_countries: {
        Args: { p_listing_id: string }
        Returns: string[]
      }
      legal_publishing_set: { Args: { p_listing_id: string }; Returns: Json }
      legal_review_due: { Args: { p_document_id: string }; Returns: string }
      legal_review_overdue: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      legal_scheduled: {
        Args: { p_country?: string; p_kind: string }
        Returns: Json
      }
      legal_signed_in_unaccepted: {
        Args: { p_version_id: string }
        Returns: number
      }
      legal_text_fact_problem: {
        Args: { p_snapshot: Json; p_text: string }
        Returns: string
      }
      level_perks_for: {
        Args: {
          p_category_id: string
          p_country_code: string
          p_level_key: string
        }
        Returns: Json
      }
      like_contains: { Args: { p: string }; Returns: string }
      limits_reached_read: {
        Args: { p_hours?: number; p_limits: Json }
        Returns: Json
      }
      link_is_ours: { Args: { p_link: string }; Returns: boolean }
      listing_caps: {
        Args: { p_country?: string; p_listing: string }
        Returns: Json
      }
      listing_cards: {
        Args: { p_ids: string[]; p_steps: number[] }
        Returns: Json
      }
      listing_contact_banned: {
        Args: { p_person: string; p_pref: Json }
        Returns: boolean
      }
      listing_contact_refusals: { Args: { p_pref: Json }; Returns: Json }
      listing_contact_refusals_read: { Args: { p_pref: Json }; Returns: Json }
      listing_counts: { Args: { p_listing_id: string }; Returns: Json }
      listing_decision_told: { Args: { p_listing: string }; Returns: Json }
      listing_effective_reach: {
        Args: { p_country?: string; p_listing: string }
        Returns: string
      }
      listing_facets_expected: {
        Args: { p_listing_id: string }
        Returns: {
          facet: string
          num_value: number
          text_value: string
        }[]
      }
      listing_facets_refresh: {
        Args: { p_listing_id: string }
        Returns: number
      }
      listing_find_refresh: { Args: { p_listing_id: string }; Returns: number }
      listing_group_of: { Args: { p_status: string }; Returns: string }
      listing_history: { Args: { p_listing_id: string }; Returns: Json }
      listing_is_public: {
        Args: { p_cutoff: string; p_sold_at: string; p_status: string }
        Returns: boolean
      }
      listing_messaging: { Args: { p_listing: string }; Returns: Json }
      listing_photo_cap: { Args: { p_listing: string }; Returns: number }
      listing_photo_review_label: {
        Args: { p_review: Json; p_unscreened: boolean }
        Returns: string
      }
      listing_place_country: { Args: { p_listing: string }; Returns: string }
      listing_places_trim: { Args: { p_listing_id: string }; Returns: string[] }
      listing_preferred_contact: { Args: { p_pref: Json }; Returns: string }
      listing_question_answer: {
        Args: { p_public: boolean; p_question: string; p_text: string }
        Returns: Json
      }
      listing_question_ask: {
        Args: { p_listing: string; p_text: string }
        Returns: Json
      }
      listing_questions: {
        Args: {
          p_before: string
          p_before_id: string
          p_limit: number
          p_listing: string
        }
        Returns: Json
      }
      listing_report_close: {
        Args: { p_by: string; p_outcome: string; p_report: string }
        Returns: boolean
      }
      listing_report_codes: { Args: { p_listing: string }; Returns: Json }
      listing_report_judged_reason: {
        Args: { p_reason: string }
        Returns: boolean
      }
      listing_report_reading: { Args: { p_listing: string }; Returns: string }
      listing_report_settle: {
        Args: { p_report: string; p_staff: boolean }
        Returns: string
      }
      listing_reveal_count: { Args: { p_listing_id: string }; Returns: number }
      listing_search_expected: {
        Args: { p_listing_id: string }
        Returns: {
          langs: string[]
          tsv: unknown
        }[]
      }
      listing_search_refresh: {
        Args: { p_listing_id: string }
        Returns: number
      }
      listing_still_available: { Args: { p_listing: string }; Returns: Json }
      listing_viewer_state: { Args: { p_public_id: string }; Returns: Json }
      loc_export_row: { Args: { p_id: string }; Returns: Json }
      loc_id_of_key: { Args: { p_key: string }; Returns: string }
      loc_import_plan: {
        Args: { p_countries: Json; p_locations: Json; p_scope: string }
        Returns: Json
      }
      loc_key_of: { Args: { p_id: string }; Returns: string }
      loc_num: { Args: { p_text: string }; Returns: number }
      loc_path_of: { Args: { p_id: string }; Returns: string }
      location_slug_candidate: {
        Args: { p_name: string; p_parent_id: string }
        Returns: string
      }
      log_audit: {
        Args: {
          p_action: string
          p_entity_id: string
          p_entity_type: string
          p_meta: Json
        }
        Returns: undefined
      }
      maintenance_prune_audit: {
        Args: { p_actor_ids: string[]; p_cutoff: string }
        Returns: number
      }
      maintenance_prune_audit_orphans: {
        Args: { p_cutoff: string }
        Returns: number
      }
      maintenance_prune_e2e_audit: {
        Args: {
          p_batch?: number
          p_cutoff: string
          p_include_orphans?: boolean
        }
        Returns: number
      }
      mark_sold: { Args: { p_listing_id: string }; Returns: Json }
      market_feature_on: {
        Args: { p_country: string; p_feature: string }
        Returns: boolean
      }
      market_feature_row: {
        Args: { p_country: string; p_feature: string }
        Returns: {
          changed_by: string | null
          country_code: string | null
          created_at: string
          feature: string
          id: string
          on_since: string | null
          own: boolean
          state: string
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "market_features"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      market_feature_write: {
        Args: {
          p_by: string
          p_country: string
          p_feature: string
          p_since: string
          p_state: string
        }
        Returns: undefined
      }
      market_features_of: { Args: { p_country: string }; Returns: Json }
      market_features_open: {
        Args: { p_by: string; p_country: string }
        Returns: string[]
      }
      market_partition: { Args: { p_country: string }; Returns: string }
      market_settings_for: {
        Args: { p_country_code: string }
        Returns: {
          country_code: string | null
          created_at: string
          created_by: string | null
          free_regular_ads: number
          id: string
          included_reach: string
          launch_credits: number | null
          launch_days: number | null
          updated_at: string
          updated_by: string | null
        }
        SetofOptions: {
          from: "*"
          to: "market_settings"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      merge_attributes_impl: {
        Args: { p_sources: string[]; p_target: string }
        Returns: Json
      }
      message_body_limit: { Args: Record<PropertyKey, never>; Returns: number }
      message_decision_undo: {
        Args: { p_message: string; p_note: string; p_reviewer: string }
        Returns: string
      }
      message_fallback: { Args: { p_message: string }; Returns: string }
      message_frozen: { Args: { p_sender: string }; Returns: boolean }
      message_gate: {
        Args: {
          p_conversation?: string
          p_listing: string
          p_other?: string
          p_sender: string
        }
        Returns: string
      }
      message_gate_answer: { Args: { p_gate: string }; Returns: Json }
      message_gate_refuse: { Args: { p_gate: string }; Returns: undefined }
      message_notify_received: { Args: { p_message: string }; Returns: string }
      message_person_decide: {
        Args: {
          p_code: string
          p_decision: string
          p_message: string
          p_reviewer: string
        }
        Returns: string
      }
      message_release_refusal: { Args: { p_message: string }; Returns: string }
      message_remind_core: {
        Args: { p_at: string; p_only: string[] }
        Returns: number
      }
      message_remind_run: { Args: Record<PropertyKey, never>; Returns: number }
      message_report_settle: {
        Args: { p_case: string; p_staff: boolean }
        Returns: string
      }
      message_starter_answer: {
        Args: { p_answer: string; p_conversation: string; p_starter: string }
        Returns: Json
      }
      message_store: {
        Args: {
          p_body: string
          p_client_id: string
          p_conversation: string
          p_kind?: string
          p_listing_public_id: string
          p_question?: string
          p_sender: string
        }
        Returns: Json
      }
      message_verdict_outcome: {
        Args: { p_codes: Json; p_decision: string }
        Returns: Json
      }
      minor_appeal_claim: {
        Args: { p_limit: number }
        Returns: {
          before: string
          claim: string
          country: string
          id: string
          min_age: number
          quoted: string
          statement: string
        }[]
      }
      minor_appeal_claim_core: {
        Args: { p_limit: number; p_only?: string[] }
        Returns: {
          before: string
          claim: string
          country: string
          id: string
          min_age: number
          quoted: string
          statement: string
        }[]
      }
      minor_appeal_failed: {
        Args: { p_appeal: string; p_claim: string; p_final?: boolean }
        Returns: string
      }
      minor_appeal_open: { Args: { p_statement: string }; Returns: Json }
      minor_appeal_record: {
        Args: {
          p_appeal: string
          p_claim: string
          p_model: string
          p_note: string
          p_outcome: string
          p_reason: string
          p_version: string
        }
        Returns: string
      }
      minor_appeal_to_person: { Args: { p_pause: string }; Returns: undefined }
      minor_case_check: { Args: { p_case: string }; Returns: string }
      minor_case_close: {
        Args: {
          p_by: string
          p_check: string
          p_decision: string
          p_note: string
        }
        Returns: undefined
      }
      minor_case_open: {
        Args: {
          p_case?: string
          p_item: string
          p_kind: string
          p_source: string
        }
        Returns: string
      }
      minor_check_claim: {
        Args: { p_limit: number }
        Returns: {
          before: string
          claim: string
          country: string
          id: string
          min_age: number
          own: string
        }[]
      }
      minor_check_claim_core: {
        Args: { p_limit: number; p_only?: string[] }
        Returns: {
          before: string
          claim: string
          country: string
          id: string
          min_age: number
          own: string
        }[]
      }
      minor_check_failed: {
        Args: { p_check: string; p_claim: string; p_final?: boolean }
        Returns: string
      }
      minor_check_record: {
        Args: {
          p_check: string
          p_claim: string
          p_model: string
          p_note: string
          p_outcome: string
          p_quote: string
          p_reason: string
          p_version: string
        }
        Returns: string
      }
      minor_close: { Args: Record<PropertyKey, never>; Returns: Json }
      minor_close_at: { Args: { p_pause: string }; Returns: string }
      minor_close_core: { Args: { p_only?: string[] }; Returns: Json }
      minor_pause_end: {
        Args: { p_by: string; p_pause: string; p_reason: string }
        Returns: boolean
      }
      minor_pause_resume: {
        Args: { p_by: string; p_pause: string; p_reason: string }
        Returns: boolean
      }
      minor_pause_write: {
        Args: {
          p_by: string
          p_check: string
          p_quote: string
          p_reason: string
        }
        Returns: string
      }
      minor_paused: { Args: { p_person: string }; Returns: boolean }
      minor_quote_ok: {
        Args: {
          p_conversation?: string
          p_item: string
          p_kind: string
          p_person: string
          p_quote: string
        }
        Returns: boolean
      }
      minor_quote_said: {
        Args: {
          p_country: string
          p_forms?: string[]
          p_item: string
          p_kind: string
          p_min?: number
          p_person: string
          p_quote: string
          p_reason: string
        }
        Returns: boolean
      }
      minor_quote_states: {
        Args: { p_country: string; p_quote: string; p_reason: string }
        Returns: boolean
      }
      minor_quote_states_core: {
        Args: {
          p_forms: string[]
          p_min: number
          p_quote: string
          p_reason: string
        }
        Returns: boolean
      }
      minor_state: { Args: { p_person: string }; Returns: Json }
      minor_to_person: { Args: { p_check: string }; Returns: undefined }
      move_listing_photo: {
        Args: { p_listing_id: string; p_photo_id: string; p_position: number }
        Returns: Json
      }
      my_account_appeal: { Args: { p_sentence: string }; Returns: Json }
      my_account_state: { Args: Record<PropertyKey, never>; Returns: Json }
      my_case: {
        Args: { p_after?: number; p_case: string; p_limit?: number }
        Returns: Json
      }
      my_cases: {
        Args: { p_before?: string; p_before_id?: string; p_limit?: number }
        Returns: Json
      }
      my_conversations: {
        Args: {
          p_archived: boolean
          p_before: string
          p_before_id: string
          p_limit: number
          p_role: string
        }
        Returns: Json
      }
      my_last_listing_private: { Args: { p_exclude?: string }; Returns: Json }
      my_legal_history: { Args: Record<PropertyKey, never>; Returns: Json }
      my_legal_status: { Args: { p_kinds?: string[] }; Returns: Json }
      my_legal_version: { Args: { p_version_id: string }; Returns: Json }
      my_listing: { Args: { p_listing_id: string }; Returns: Json }
      my_listing_certification: {
        Args: { p_listing_id: string }
        Returns: Json
      }
      my_listing_private: { Args: { p_listing_id: string }; Returns: Json }
      my_listing_questions: {
        Args: { p_before: string; p_before_id: string; p_limit: number }
        Returns: Json
      }
      my_listing_result: { Args: { p_listing: string }; Returns: Json }
      my_listings: {
        Args: {
          p_category?: string[]
          p_group: string
          p_limit?: number
          p_mark?: string
          p_offset?: number
          p_search?: string
        }
        Returns: Json
      }
      my_messaging_pref_set: {
        Args: { p_key: string; p_on: boolean }
        Returns: Json
      }
      my_messaging_prefs: { Args: Record<PropertyKey, never>; Returns: Json }
      my_notice_pref_set: {
        Args: { p_channel: string; p_event: string; p_on: boolean }
        Returns: Json
      }
      my_notice_prefs: { Args: Record<PropertyKey, never>; Returns: Json }
      my_notices: {
        Args: { p_before?: string; p_limit?: number }
        Returns: Json
      }
      my_notices_seen: { Args: { p_audience: string }; Returns: Json }
      my_notices_unseen: { Args: Record<PropertyKey, never>; Returns: Json }
      my_panel_notices: {
        Args: {
          p_before?: string
          p_group?: string
          p_limit?: number
          p_panel: string
        }
        Returns: Json
      }
      my_panel_seen: { Args: { p_panel: string }; Returns: Json }
      my_permission_answer: {
        Args: { p_action: string; p_resource: string }
        Returns: string
      }
      my_recent_categories: { Args: { p_market?: string }; Returns: Json }
      my_saved_listings: {
        Args: { p_after?: Json; p_size?: number }
        Returns: Json
      }
      my_saved_searches: { Args: Record<PropertyKey, never>; Returns: Json }
      my_seller_line: { Args: Record<PropertyKey, never>; Returns: Json }
      my_seller_place: { Args: Record<PropertyKey, never>; Returns: Json }
      my_seller_profile: { Args: Record<PropertyKey, never>; Returns: Json }
      my_seller_tools: { Args: Record<PropertyKey, never>; Returns: Json }
      my_shops: { Args: Record<PropertyKey, never>; Returns: Json }
      my_standing: { Args: Record<PropertyKey, never>; Returns: Json }
      my_telegram: { Args: Record<PropertyKey, never>; Returns: Json }
      my_unseen: { Args: Record<PropertyKey, never>; Returns: Json }
      my_viewing_location: { Args: Record<PropertyKey, never>; Returns: Json }
      name_brand_folds: { Args: Record<PropertyKey, never>; Returns: string[] }
      name_check_mark: {
        Args: {
          p_of?: string
          p_profile: string
          p_state: string
          p_subject: string
          p_text: string
        }
        Returns: boolean
      }
      name_check_queue_page: {
        Args: {
          p_after_profile: string
          p_after_since: string
          p_limit: number
          p_only?: string[]
          p_show_names: boolean
        }
        Returns: Json
      }
      name_claim_folds: { Args: Record<PropertyKey, never>; Returns: string[] }
      name_fold: { Args: { p: string }; Returns: string }
      name_fold_am: { Args: { p: string }; Returns: string }
      name_fold_latin: { Args: { p: string }; Returns: string }
      name_folds_protected: { Args: { p: string }; Returns: boolean }
      name_folds_rebuild: { Args: Record<PropertyKey, never>; Returns: number }
      name_institution_claim: {
        Args: { p_fold: string; p_parts: string[] }
        Returns: boolean
      }
      name_near_protected: { Args: { p: string }; Returns: boolean }
      name_near_protected_am: { Args: { p: string }; Returns: boolean }
      name_one_edit: { Args: { a: string; b: string }; Returns: boolean }
      name_protected_folds: {
        Args: Record<PropertyKey, never>
        Returns: string[]
      }
      name_second_fold: { Args: { p_value: string }; Returns: string }
      name_unaccent: { Args: { p: string }; Returns: string }
      new_public_id: { Args: Record<PropertyKey, never>; Returns: string }
      next_language_sort: { Args: Record<PropertyKey, never>; Returns: number }
      notice_channel_reaches: {
        Args: { p_channel: string; p_user: string }
        Returns: boolean
      }
      notice_delivery_record: {
        Args: { p_at: string; p_kind: string; p_provider_id: string }
        Returns: Json
      }
      notice_facts_ok: { Args: { p_facts: Json }; Returns: boolean }
      notice_outbox_claim: {
        Args: { p_channel: string; p_limit: number }
        Returns: Json
      }
      notice_outbox_claim_core: {
        Args: { p_channel: string; p_limit: number; p_only: string[] }
        Returns: Json
      }
      notice_outbox_record: {
        Args: {
          p_claim: string
          p_failure: string
          p_id: string
          p_outcome: string
          p_provider_id: string
          p_wait_seconds?: number
        }
        Returns: Json
      }
      notice_panel_unseen: {
        Args: { p_panel: string; p_user: string }
        Returns: number
      }
      notice_people: {
        Args: {
          p_conversation?: string
          p_event: string
          p_person: string
          p_shop?: string
        }
        Returns: string[]
      }
      notice_unsubscribe: {
        Args: { p_channel: string; p_event: string; p_user: string }
        Returns: Json
      }
      notices_prune: { Args: Record<PropertyKey, never>; Returns: number }
      notices_staff_scope: {
        Args: { p_user: string }
        Returns: {
          countries: string[]
          event: string
        }[]
      }
      notify_emit: {
        Args: {
          p_cause: string
          p_country: string
          p_event: string
          p_facts: Json
          p_user: string
        }
        Returns: string
      }
      pause_state: { Args: Record<PropertyKey, never>; Returns: Json }
      peek_rate_limit: {
        Args: {
          p_action: string
          p_key: string
          p_limit: number
          p_window: string
        }
        Returns: Json
      }
      photo_file_refs: {
        Args: { p_paths: Json; p_storage_path: string }
        Returns: {
          file_key: string
          file_partition: string
        }[]
      }
      place_is_shown: { Args: { p_id: string }; Returns: boolean }
      price_basis_conflict: {
        Args: { p_attr_key: string; p_category_id: string; p_links: Json }
        Returns: string
      }
      price_basis_in_force: {
        Args: { p_attrs: Json; p_category_id: string; p_prior: Json }
        Returns: Json
      }
      price_basis_keys: { Args: { p_category_id: string }; Returns: string[] }
      price_shape_for_basis: {
        Args: { p_value: string }
        Returns: {
          forced_mode: string
          period: string
        }[]
      }
      price_unit_labels: { Args: Record<PropertyKey, never>; Returns: Json }
      product_price_for: {
        Args: {
          p_category_id: string
          p_country_code: string
          p_product_key: string
        }
        Returns: Json
      }
      promote_options: { Args: { p_listing_id: string }; Returns: Json }
      promote_to_super_admin: {
        Args: { p_target_user: string }
        Returns: undefined
      }
      public_listing: {
        Args: { p_language?: string; p_public_id: string }
        Returns: Json
      }
      public_listing_json: {
        Args: {
          l: Omit<
            Database["public"]["Tables"]["listings"]["Row"],
            Database["public"]["Tables"]["listings"]["ComputedFields"]
          >
          p_viewer: string
        }
        Returns: Json
      }
      public_listing_translation: {
        Args: {
          p_language: string
          p_on: boolean
          p_row: Omit<
            Database["public"]["Tables"]["listings"]["Row"],
            Database["public"]["Tables"]["listings"]["ComputedFields"]
          >
        }
        Returns: Json
      }
      publish_listing: {
        Args: {
          p_certified?: string[]
          p_language?: string
          p_listing_id: string
        }
        Returns: Json
      }
      question_person_hide: {
        Args: { p_code: string; p_question: string; p_reviewer: string }
        Returns: boolean
      }
      question_verdict_outcome: {
        Args: { p_codes: Json; p_decision: string }
        Returns: Json
      }
      rate_gate: { Args: { p_action: string }; Returns: Json }
      rate_gate_core: { Args: { p_action: string }; Returns: Json }
      rate_gate_for: {
        Args: { p_action: string; p_user: string }
        Returns: Json
      }
      rate_limits_prune: { Args: Record<PropertyKey, never>; Returns: number }
      record_error_report: {
        Args: {
          p_app_version: string
          p_browser: string
          p_browser_version: string
          p_code: string
          p_device: string
          p_engine: string
          p_kind: string
          p_language: string
          p_message: string
          p_path: string
          p_place: string
          p_signed_in: boolean
        }
        Returns: string
      }
      record_held: { Args: { p_id: string; p_kind: string }; Returns: boolean }
      record_hold_turn: { Args: Record<PropertyKey, never>; Returns: undefined }
      record_legal_notice: {
        Args: {
          p_channel: string
          p_provider_ref?: string
          p_status: string
          p_user_id: string
          p_version_id: string
        }
        Returns: Json
      }
      register_listing_photo: {
        Args: {
          p_bytes: number
          p_certified?: string[]
          p_height: number
          p_language?: string
          p_listing_id: string
          p_paths: Json
          p_photo_id: string
          p_review?: Json
          p_unscreened?: boolean
          p_warnings?: string[]
          p_width: number
        }
        Returns: Json
      }
      remove_listing_photo: {
        Args: { p_listing_id: string; p_photo_id: string }
        Returns: Json
      }
      remove_own_password: { Args: Record<PropertyKey, never>; Returns: Json }
      renew_listing: {
        Args: {
          p_certified?: string[]
          p_language?: string
          p_listing_id: string
        }
        Returns: Json
      }
      replace_listing_photo: {
        Args: {
          p_bytes: number
          p_certified?: string[]
          p_height: number
          p_language?: string
          p_listing_id: string
          p_old_photo_id: string
          p_paths: Json
          p_photo_id: string
          p_review?: Json
          p_unscreened?: boolean
          p_warnings?: string[]
          p_width: number
        }
        Returns: Json
      }
      reply_speed_core: {
        Args: { p_at: string; p_only: string[] }
        Returns: number
      }
      reply_speed_due: {
        Args: { p_at: string; p_only: string[]; p_stale_cap?: number }
        Returns: string[]
      }
      reply_speed_run: { Args: Record<PropertyKey, never>; Returns: number }
      report_confirm_code: {
        Args: { p_message: string; p_reason: string }
        Returns: string
      }
      report_listing: {
        Args: { p_note?: string; p_public_id: string; p_reason: string }
        Returns: Json
      }
      reporter_limit: {
        Args: { p_at?: string; p_country: string; p_reporter: string }
        Returns: string
      }
      require_recent_password: { Args: { p_window?: string }; Returns: string }
      require_step_up_if_needed: {
        Args: { p_action: string; p_resource: string }
        Returns: undefined
      }
      residency_country_for: {
        Args: { p_request_country: string; p_user_id: string }
        Returns: string
      }
      resume_listing: { Args: { p_listing_id: string }; Returns: Json }
      reveal_listing_contact: { Args: { p_public_id: string }; Returns: Json }
      revoke_role: {
        Args: { p_role_name: string; p_target_user: string }
        Returns: Json
      }
      save_listing: { Args: { p_public_id: string }; Returns: Json }
      save_listing_note: {
        Args: { p_note: string; p_public_id: string }
        Returns: Json
      }
      save_posting_identity: {
        Args: {
          p_alias?: string
          p_business_name?: string
          p_contact_pref?: Json
          p_first_name?: string
          p_home_country_code?: string
          p_last_name?: string
          p_seller_type?: string
        }
        Returns: Json
      }
      save_search: {
        Args: {
          p_alerts: boolean
          p_category_id: string
          p_find: Json
          p_location_id: string
          p_name: string
        }
        Returns: Json
      }
      save_seller_place: { Args: { p_listing_id: string }; Returns: Json }
      saved_find: { Args: { p_find: Json }; Returns: Json }
      saved_moved: {
        Args: { p_from: string; p_to: string }
        Returns: {
          cause: string
          currency: string
          listing_id: string
          moved_at: string
          was_amount: number
          was_cmp: number
        }[]
      }
      saved_news_tell: { Args: { p_only?: string[] }; Returns: Json }
      saved_reply_delete: { Args: { p_reply: string }; Returns: Json }
      saved_reply_set: {
        Args: { p_reply: string; p_text: string }
        Returns: Json
      }
      saved_search_delete: { Args: { p_id: string }; Returns: Json }
      saved_search_match: {
        Args: { p_from?: string; p_only?: string[] }
        Returns: Json
      }
      saved_search_opened: { Args: { p_id: string }; Returns: Json }
      saved_search_read: { Args: { p_id: string }; Returns: undefined }
      saved_search_set: {
        Args: { p_alerts: boolean; p_id: string; p_name: string }
        Returns: Json
      }
      saved_state: { Args: { p_public_ids: string[] }; Returns: Json }
      screening_answer_read: {
        Args: {
          p_answer: Json
          p_country: string
          p_pass: string
          p_photos: Json
        }
        Returns: Json
      }
      screening_appeal_check: { Args: { p_listing: string }; Returns: Json }
      screening_appeal_close_core: {
        Args: { p_answer_verdict: string; p_appeal: string; p_state: string }
        Returns: undefined
      }
      screening_appeal_for_person: {
        Args: { p_appeal: string }
        Returns: boolean
      }
      screening_appeal_person_decides: {
        Args: { p_country: string; p_level: number }
        Returns: boolean
      }
      screening_apply: {
        Args: { p_claim: string; p_job: string }
        Returns: Json
      }
      screening_ask_check: {
        Args: { p_appeal: string; p_user: string }
        Returns: string
      }
      screening_claim: {
        Args: {
          p_item?: string
          p_job?: string
          p_limit: number
          p_rules_version: string
        }
        Returns: Json
      }
      screening_code_names: {
        Args: { p_code: string; p_country: string }
        Returns: string
      }
      screening_codes_ok: { Args: { p_codes: Json }; Returns: boolean }
      screening_decision_status: {
        Args: { p_decision: string }
        Returns: string
      }
      screening_dial: {
        Args: { p_country?: string; p_dial: string }
        Returns: number
      }
      screening_dial_private: { Args: { p_dial: string }; Returns: boolean }
      screening_enqueue: {
        Args: { p_appeal?: string; p_item: string; p_kind: string }
        Returns: string
      }
      screening_fingerprint: {
        Args: { p_item: string; p_kind: string }
        Returns: string
      }
      screening_fingerprint_of: { Args: { p_material: Json }; Returns: string }
      screening_first_unread: { Args: { p_job: string }; Returns: boolean }
      screening_fit_ok: { Args: { p_fit: Json }; Returns: boolean }
      screening_gate: {
        Args: { p_item: string; p_kind: string; p_new_status: string }
        Returns: undefined
      }
      screening_item_country: {
        Args: { p_item: string; p_kind: string }
        Returns: string
      }
      screening_item_refused: {
        Args: { p_item: string; p_kind: string }
        Returns: boolean
      }
      screening_language_proven: {
        Args: { p_country: string; p_language: string; p_rules_version: string }
        Returns: boolean
      }
      screening_material: {
        Args: { p_item: string; p_kind: string }
        Returns: Json
      }
      screening_person_verdict: {
        Args: {
          p_codes?: Json
          p_decision: string
          p_item: string
          p_kind: string
          p_reviewer: string
        }
        Returns: string
      }
      screening_policy_version: { Args: { p_country: string }; Returns: string }
      screening_posting_gate: { Args: { p_seller: string }; Returns: undefined }
      screening_proof_read: {
        Args: {
          p_country: string
          p_language: string
          p_policy_half?: boolean
          p_rules_version: string
        }
        Returns: boolean
      }
      screening_question_decide: {
        Args: {
          p_code: string
          p_decision: string
          p_part: string
          p_question: string
          p_reviewer: string
        }
        Returns: string
      }
      screening_reading_reason: { Args: { p_verdict: string }; Returns: string }
      screening_reasons: { Args: Record<PropertyKey, never>; Returns: Json }
      screening_record: {
        Args: {
          p_answer: Json
          p_claim: string
          p_fingerprint: string
          p_job: string
          p_pass: string
        }
        Returns: Json
      }
      screening_route_core: {
        Args: {
          p_codes: Json
          p_country: string
          p_earlier: Json
          p_forced: boolean
          p_pass: string
          p_risk: number
        }
        Returns: Json
      }
      screening_rulebook: { Args: { p_country: string }; Returns: Json }
      screening_rules_version: {
        Args: { p_code_version: string; p_country: string }
        Returns: string
      }
      screening_severe_stop: {
        Args: { p_country: string; p_item: string; p_kind: string }
        Returns: boolean
      }
      screening_spent_stage: { Args: { p_stage: string }; Returns: string }
      screening_status_decision: { Args: { p_status: string }; Returns: string }
      screening_test_abandon: { Args: { p_run: string }; Returns: boolean }
      screening_test_apply: {
        Args: { p_claim: string; p_job: string }
        Returns: Json
      }
      screening_test_args: {
        Args: {
          p_country: string
          p_kind: string
          p_lang: string
          p_reason: string
        }
        Returns: string
      }
      screening_test_claim: {
        Args: { p_limit: number; p_rules_version: string; p_set?: string }
        Returns: Json
      }
      screening_test_close: { Args: { p_run: string }; Returns: Json }
      screening_test_marks_sealed: {
        Args: { p_country: string }
        Returns: boolean
      }
      screening_test_material_ok: {
        Args: { p_material: Json }
        Returns: boolean
      }
      screening_test_photo_decode: {
        Args: { p_data: string; p_mime: string }
        Returns: string
      }
      screening_test_photos: {
        Args: { p_claim: string; p_job: string }
        Returns: Json
      }
      screening_test_record: {
        Args: {
          p_answer: Json
          p_claim: string
          p_fingerprint: string
          p_job: string
          p_pass: string
        }
        Returns: Json
      }
      screening_unread_core: {
        Args: { p_country: string; p_limit: number; p_tell: boolean }
        Returns: number
      }
      screening_unread_enqueue: {
        Args: { p_country?: string; p_limit?: number }
        Returns: number
      }
      screening_waiting_decide: {
        Args: {
          p_decision: string
          p_item: string
          p_kind: string
          p_reviewer: string
        }
        Returns: string
      }
      screening_waiting_item: {
        Args: { p_item: string; p_kind: string }
        Returns: {
          part: string
          since: string
          why: string
          writer: string
        }[]
      }
      screening_word_ok: { Args: { p_word: string }; Returns: boolean }
      screening_wordlist: { Args: { p_country: string }; Returns: Json }
      search_category_of: { Args: { p_words: string }; Returns: string }
      search_count: { Args: { p_tsq: string }; Returns: number }
      search_ids: {
        Args: {
          p_after: Json
          p_category_key: string
          p_f: Json
          p_limit: number
          p_place_key: string
          p_prev_place_key: string
        }
        Returns: {
          listing_id: string
          published_at: string
          score: number
          tier_rank: number
        }[]
      }
      search_key: { Args: { p: string }; Returns: string }
      search_miss_claim: {
        Args: { p_limit: number }
        Returns: {
          asks: number
          word: string
        }[]
      }
      search_miss_note: {
        Args: { p_who: string; p_words: string[] }
        Returns: number
      }
      search_miss_record: { Args: { p_rows: Json }; Returns: Json }
      search_names_gone: { Args: { p_held: Json }; Returns: Json }
      search_names_held: { Args: Record<PropertyKey, never>; Returns: Json }
      search_norm: { Args: { p: string }; Returns: string }
      search_number: { Args: { p_key: string }; Returns: number }
      search_page: {
        Args: {
          p_after: Json
          p_category_id: string
          p_find: Json
          p_location_id: string
          p_q: string
          p_size: number
        }
        Returns: Json
      }
      search_query: { Args: { p_q: string }; Returns: Json }
      search_roman_key: { Args: { p: string }; Returns: string }
      search_roman_of: { Args: { p: string }; Returns: string }
      search_stem: { Args: { p_word: string }; Returns: string }
      search_terms_rebuild: { Args: { p_only?: string[] }; Returns: number }
      search_vector: {
        Args: { p_text: string; p_weight: string }
        Returns: unknown
      }
      second_factor_ready: { Args: { p_person: string }; Returns: boolean }
      second_factor_session: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      security_lints: { Args: Record<PropertyKey, never>; Returns: Json }
      seller_away_return_core: {
        Args: { p_at: string; p_only: string[] }
        Returns: number
      }
      seller_away_return_run: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      seller_away_set: {
        Args: { p_hide?: boolean; p_text: string; p_until: string }
        Returns: Json
      }
      seller_feed_page: {
        Args: { p_after?: Json; p_seller_key: string; p_size?: number }
        Returns: Json
      }
      seller_level: { Args: { p_person: string }; Returns: string }
      seller_name_sweep: { Args: Record<PropertyKey, never>; Returns: number }
      seller_public_alias: {
        Args: { p_profile: string; p_subject?: string }
        Returns: string
      }
      seller_public_previous_alias: {
        Args: { p_profile: string }
        Returns: string
      }
      seller_regular_live:
        | {
            Args: { p_country_code: string; p_seller: string }
            Returns: number
          }
        | {
            Args: {
              p_country_code: string
              p_exclude: string
              p_seller: string
            }
            Returns: number
          }
      seller_reply_speed: { Args: { p_listing: string }; Returns: Json }
      seller_role_key: { Args: { p_key: string }; Returns: boolean }
      seller_role_links: {
        Args: { p_group: string }
        Returns: {
          allowed_options: string[]
          attr_key: string
          attribute_id: string
          group_id: string
        }[]
      }
      seller_shop: { Args: { p_seller: string }; Returns: string }
      set_cover_photo: {
        Args: { p_listing_id: string; p_photo_id: string }
        Returns: Json
      }
      set_language_order_impl: {
        Args: { p_codes: string[] }
        Returns: undefined
      }
      set_listing_level: {
        Args: { p_level_key: string; p_listing_id: string }
        Returns: Json
      }
      set_listing_photos_soon: {
        Args: { p_listing_id: string; p_on: boolean }
        Returns: Json
      }
      set_listing_pin: {
        Args: {
          p_directions?: string
          p_lat?: number
          p_listing_id: string
          p_lng?: number
          p_precision?: string
          p_street?: string
          p_zoom?: number
        }
        Returns: Json
      }
      set_listing_reach: {
        Args: { p_listing_id: string; p_reach_key: string }
        Returns: Json
      }
      set_listing_reserved: {
        Args: { p_listing_id: string; p_reserved: boolean }
        Returns: Json
      }
      set_usual_role: {
        Args: { p_group: string; p_question: string; p_role: string }
        Returns: Json
      }
      shop_activity: {
        Args: {
          p_before?: string
          p_before_id?: string
          p_limit?: number
          p_shop: string
        }
        Returns: Json
      }
      shop_assign: {
        Args: {
          p_actor: string
          p_conversation: string
          p_member: string
          p_shop: string
        }
        Returns: boolean
      }
      shop_conversations: {
        Args: {
          p_before?: string
          p_before_id?: string
          p_filter?: string
          p_limit?: number
          p_shop: string
        }
        Returns: Json
      }
      shop_gate: {
        Args: { p_person: string; p_right: string; p_shop: string }
        Returns: undefined
      }
      shop_leave: { Args: { p_shop: string }; Returns: Json }
      shop_log: {
        Args: {
          p_actor: string
          p_conversation?: string
          p_kind: string
          p_member?: string
          p_role?: string
          p_role_before?: string
          p_shop: string
        }
        Returns: string
      }
      shop_member_add: {
        Args: { p_code: string; p_role: string; p_shop: string }
        Returns: Json
      }
      shop_member_name: { Args: { p_person: string }; Returns: string }
      shop_member_preview: {
        Args: { p_code: string; p_shop: string }
        Returns: Json
      }
      shop_member_remove: {
        Args: { p_member: string; p_shop: string }
        Returns: Json
      }
      shop_member_role_set: {
        Args: { p_member: string; p_role: string; p_shop: string }
        Returns: Json
      }
      shop_members: { Args: { p_shop: string }; Returns: Json }
      shop_open: { Args: Record<PropertyKey, never>; Returns: Json }
      shop_part: {
        Args: {
          p_actor: string
          p_kind: string
          p_member: string
          p_shop: string
        }
        Returns: undefined
      }
      shop_right: {
        Args: { p_person: string; p_right: string; p_shop: string }
        Returns: boolean
      }
      shop_state_set: {
        Args: { p_open: boolean; p_shop: string }
        Returns: Json
      }
      show_limit: { Args: Record<PropertyKey, never>; Returns: number }
      show_trgm: { Args: { "": string }; Returns: string[] }
      site_bot_audit: {
        Args: { p_actor: string; p_code: string }
        Returns: undefined
      }
      site_channel_checked: {
        Args: {
          p_channel: string
          p_chat: number
          p_code: string
          p_name: string
        }
        Returns: boolean
      }
      site_channel_target: { Args: { p_channel: string }; Returns: Json }
      sitemap_listing_count: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      sitemap_listing_page: {
        Args: { p_after: string; p_limit: number }
        Returns: {
          id: string
          public_id: string
          title: string
          updated_at: string
        }[]
      }
      sold_cutoff: { Args: Record<PropertyKey, never>; Returns: string }
      sold_visible_days: { Args: Record<PropertyKey, never>; Returns: number }
      staff_desk_resource: { Args: { p_desk: string }; Returns: string }
      staff_holders: {
        Args: { p_action: string; p_country: string; p_resource: string }
        Returns: string[]
      }
      staff_reason: { Args: { p_text: string }; Returns: string }
      staff_session_holds: {
        Args: { p_action: string; p_resource: string; p_user_id: string }
        Returns: boolean
      }
      standing_apply: {
        Args: {
          p_at?: string
          p_cause_item: string
          p_cause_kind: string
          p_code: string
          p_person: string
          p_track: string
        }
        Returns: string
      }
      standing_case_close: {
        Args: {
          p_by: string
          p_case: string
          p_decision: string
          p_note: string
          p_outcome: string
        }
        Returns: undefined
      }
      standing_decider_session: {
        Args: { p_country: string; p_person: string }
        Returns: boolean
      }
      standing_limit_live: {
        Args: {
          p_at: string
          p_case: string
          p_ends: string
          p_for_good: boolean
        }
        Returns: boolean
      }
      standing_restore: {
        Args: { p_item: string; p_kind: string }
        Returns: boolean
      }
      standing_state: {
        Args: { p_at?: string; p_person: string }
        Returns: Json
      }
      standing_track_close: {
        Args: { p_person: string; p_strike: string; p_track: string }
        Returns: boolean
      }
      submit_listing: {
        Args: {
          p_attributes: Json
          p_category_id: string
          p_contact_pref: Json
          p_coverage: string[]
          p_description: string
          p_listing_id: string
          p_poster_expires_at: string
          p_price_amount: number
          p_price_bp?: number
          p_price_currency: string
          p_price_mode: string
          p_price_negotiable?: boolean
          p_price_period: string
          p_step: number
          p_title: string
          p_video_url: string
        }
        Returns: Json
      }
      suggest_seller_aliases: {
        Args: {
          p_business_name?: string
          p_category_id?: string
          p_first_name?: string
          p_last_name?: string
        }
        Returns: Json
      }
      telegram_bot_name: { Args: Record<PropertyKey, never>; Returns: string }
      telegram_chat_end: {
        Args: { p_at: string; p_chat: number }
        Returns: Json
      }
      telegram_chat_language: { Args: { p_chat: number }; Returns: string }
      telegram_code_hash: { Args: { p_code: string }; Returns: string }
      telegram_language: { Args: { p_user: string }; Returns: string }
      telegram_link_drop: { Args: { p_user: string }; Returns: boolean }
      telegram_link_start: { Args: Record<PropertyKey, never>; Returns: Json }
      telegram_link_take: {
        Args: { p_chat: number; p_code: string }
        Returns: Json
      }
      telegram_unlink: { Args: Record<PropertyKey, never>; Returns: Json }
      text_has_foreign_link: { Args: { p_text: string }; Returns: boolean }
      transition_listing: {
        Args: { p_listing_id: string; p_new_status: string }
        Returns: Json
      }
      transition_listing_core: {
        Args: { p_listing_id: string; p_new_status: string }
        Returns: Json
      }
      translation_ai_approval_shut: {
        Args: { p_actor: string; p_detail: Json; p_lang: string; p_why: string }
        Returns: boolean
      }
      translation_ai_approval_take: {
        Args: { p_actor: string; p_lang: string; p_tasks: Json }
        Returns: boolean
      }
      translation_kit_core: {
        Args: { p_keys: string[]; p_lang: string }
        Returns: Json
      }
      translation_kit_language: {
        Args: { p_lang: string; p_null_ok: boolean }
        Returns: undefined
      }
      translation_placeholders: { Args: { p_text: string }; Returns: string[] }
      translation_scope_ok: { Args: { p_lang: string }; Returns: boolean }
      translation_scope_ok_read: { Args: { p_lang: string }; Returns: boolean }
      translation_term_put_core: {
        Args: {
          p_actor: string
          p_item: Json
          p_lang: string
          p_replace: boolean
        }
        Returns: Json
      }
      translation_test_bar: {
        Args: {
          p_clean: number
          p_review_ok: number
          p_same: number
          p_total: number
        }
        Returns: boolean
      }
      translation_test_chunk: {
        Args: { p_actor: string; p_run: string }
        Returns: Json
      }
      translation_test_record: {
        Args: {
          p_actor: string
          p_items: Json
          p_reviewer: Json
          p_run: string
          p_tasks: Json
          p_translator: Json
        }
        Returns: Json
      }
      translation_verdict_note: {
        Args: { p_codes: string[]; p_review: string; p_tasks: Json }
        Returns: Json
      }
      ui_sync_mark_orphans: { Args: { p_en: Json }; Returns: Json }
      ui_text_written: {
        Args: { p_key: string; p_lang: string }
        Returns: boolean
      }
      ui_translation_reviewable: {
        Args: { p_flagged: boolean; p_orphaned: boolean; p_status: string }
        Returns: boolean
      }
      ui_translation_verdict: {
        Args: {
          p_actor: string
          p_codes: string[]
          p_key: string
          p_lang: string
          p_review: string
          p_source: string
          p_tasks: Json
          p_value: string
        }
        Returns: string
      }
      unsave_listing: { Args: { p_public_id: string }; Returns: Json }
      user_has_translation_permission: {
        Args: { p_target: string }
        Returns: boolean
      }
      user_set_preferred_language: { Args: { p_code: string }; Returns: Json }
      user_set_viewing_location: { Args: { p_location: string }; Returns: Json }
      validate_listing_attributes: {
        Args: {
          p_attrs: Json
          p_category_id: string
          p_defer_keys?: string[]
          p_prior?: Json
        }
        Returns: Json
      }
      validate_listing_attributes_for: {
        Args: {
          p_attrs: Json
          p_category_id: string
          p_defer_keys: string[]
          p_kept: Json
          p_markets: string[]
          p_prior: Json
        }
        Returns: Json
      }
      validate_listing_draft: {
        Args: {
          p_attributes: Json
          p_category_id: string
          p_contact_pref: Json
          p_coverage: string[]
          p_description: string
          p_listing_id?: string
          p_poster_expires_at: string
          p_price_amount: number
          p_price_bp?: number
          p_price_currency: string
          p_price_mode: string
          p_price_negotiable?: boolean
          p_price_period: string
          p_prior: Json
          p_step: number
          p_title: string
          p_uid: string
          p_video_url: string
        }
        Returns: Json
      }
      words_as_read: { Args: { p_text: string }; Returns: string }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      door_ctx: {
        uid: string | null
        role: string | null
        countries: string[] | null
        dial_remaining: number | null
        resets_at: string | null
      }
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
