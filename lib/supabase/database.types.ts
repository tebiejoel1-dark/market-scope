import "@supabase/ssr";

type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

declare module "@supabase/ssr" {
  interface Database {
    public: {
      Tables: {
        workspaces: {
          Row: {
            id: string;
            name: string;
            created_at: string;
            updated_at: string;
          };
          Insert: {
            id?: string;
            name: string;
            created_at?: string;
            updated_at?: string;
          };
          Update: {
            id?: string;
            name?: string;
            created_at?: string;
            updated_at?: string;
          };
        };
        workspace_members: {
          Row: {
            id: string;
            workspace_id: string;
            user_id: string;
            role: "admin" | "member";
            created_at: string;
          };
          Insert: {
            id?: string;
            workspace_id: string;
            user_id: string;
            role?: "admin" | "member";
            created_at?: string;
          };
          Update: {
            id?: string;
            workspace_id?: string;
            user_id?: string;
            role?: "admin" | "member";
            created_at?: string;
          };
        };
        company_profiles: {
          Row: {
            id: string;
            workspace_id: string;
            company_name: string;
            website_url: string | null;
            sector: string | null;
            offer_description: string | null;
            target_markets: string[];
            product_categories: string[];
            monitored_topics: string[];
            updated_at: string;
          };
          Insert: {
            id?: string;
            workspace_id: string;
            company_name: string;
            website_url?: string | null;
            sector?: string | null;
            offer_description?: string | null;
            target_markets?: string[];
            product_categories?: string[];
            monitored_topics?: string[];
            updated_at?: string;
          };
          Update: {
            id?: string;
            workspace_id?: string;
            company_name?: string;
            website_url?: string | null;
            sector?: string | null;
            offer_description?: string | null;
            target_markets?: string[];
            product_categories?: string[];
            monitored_topics?: string[];
            updated_at?: string;
          };
        };
        competitors: {
          Row: {
            id: string;
            workspace_id: string;
            name: string;
            website_url: string | null;
            sector: string | null;
            main_market: string | null;
            description: string | null;
            products_to_watch: string[];
            groups: string[];
            priority: string;
            personal_notes: string | null;
            is_active: boolean;
            created_at: string;
            updated_at: string;
          };
          Insert: {
            id?: string;
            workspace_id: string;
            name: string;
            website_url?: string | null;
            sector?: string | null;
            main_market?: string | null;
            description?: string | null;
            products_to_watch?: string[];
            groups?: string[];
            priority?: string;
            personal_notes?: string | null;
            is_active?: boolean;
            created_at?: string;
            updated_at?: string;
          };
          Update: {
            id?: string;
            workspace_id?: string;
            name?: string;
            website_url?: string | null;
            sector?: string | null;
            main_market?: string | null;
            description?: string | null;
            products_to_watch?: string[];
            groups?: string[];
            priority?: string;
            personal_notes?: string | null;
            is_active?: boolean;
            created_at?: string;
            updated_at?: string;
          };
        };
        monitored_sources: {
          Row: {
            id: string;
            workspace_id: string;
            competitor_id: string;
            url: string;
            page_type: string;
            status: string;
            last_status_message: string | null;
            last_checked_at: string | null;
            created_at: string;
          };
          Insert: {
            id?: string;
            workspace_id: string;
            competitor_id: string;
            url: string;
            page_type?: string;
            status?: string;
            last_status_message?: string | null;
            last_checked_at?: string | null;
            created_at?: string;
          };
          Update: {
            id?: string;
            workspace_id?: string;
            competitor_id?: string;
            url?: string;
            page_type?: string;
            status?: string;
            last_status_message?: string | null;
            last_checked_at?: string | null;
            created_at?: string;
          };
        };
        source_snapshots: {
          Row: {
            id: string;
            workspace_id: string;
            monitored_source_id: string;
            collected_at: string;
            published_at: string | null;
            extracted_content: string | null;
            content_hash: string | null;
            collection_status: string;
            error_message: string | null;
            created_at: string;
          };
          Insert: {
            id?: string;
            workspace_id: string;
            monitored_source_id: string;
            collected_at?: string;
            published_at?: string | null;
            extracted_content?: string | null;
            content_hash?: string | null;
            collection_status?: string;
            error_message?: string | null;
            created_at?: string;
          };
          Update: {
            id?: string;
            workspace_id?: string;
            monitored_source_id?: string;
            collected_at?: string;
            published_at?: string | null;
            extracted_content?: string | null;
            content_hash?: string | null;
            collection_status?: string;
            error_message?: string | null;
            created_at?: string;
          };
        };
        change_events: {
          Row: {
            id: string;
            workspace_id: string;
            competitor_id: string;
            monitored_source_id: string | null;
            category: string;
            title: string;
            summary: string;
            old_value: string | null;
            new_value: string | null;
            importance: string;
            certainty: string;
            fingerprint: string;
            detected_at: string;
            published_at: string | null;
            source_url: string | null;
            is_read: boolean;
            is_saved: boolean;
            is_flagged_incorrect: boolean;
            incorrect_reason: string | null;
            personal_note: string | null;
            created_at: string;
            updated_at: string;
          };
          Insert: {
            id?: string;
            workspace_id: string;
            competitor_id: string;
            monitored_source_id?: string | null;
            category: string;
            title: string;
            summary: string;
            old_value?: string | null;
            new_value?: string | null;
            importance?: string;
            certainty?: string;
            fingerprint: string;
            detected_at?: string;
            published_at?: string | null;
            source_url?: string | null;
            is_read?: boolean;
            is_saved?: boolean;
            is_flagged_incorrect?: boolean;
            incorrect_reason?: string | null;
            personal_note?: string | null;
            created_at?: string;
            updated_at?: string;
          };
          Update: {
            id?: string;
            workspace_id?: string;
            competitor_id?: string;
            monitored_source_id?: string | null;
            category?: string;
            title?: string;
            summary?: string;
            old_value?: string | null;
            new_value?: string | null;
            importance?: string;
            certainty?: string;
            fingerprint?: string;
            detected_at?: string;
            published_at?: string | null;
            source_url?: string | null;
            is_read?: boolean;
            is_saved?: boolean;
            is_flagged_incorrect?: boolean;
            incorrect_reason?: string | null;
            personal_note?: string | null;
            created_at?: string;
            updated_at?: string;
          };
        };
        offer_records: {
          Row: {
            id: string;
            workspace_id: string;
            competitor_id: string;
            monitored_source_id: string | null;
            offer_name: string;
            price_amount: number | null;
            currency: string | null;
            billing_period: string | null;
            features: string[];
            limits_summary: string | null;
            promotion_text: string | null;
            commercial_terms: string | null;
            certainty: string;
            source_url: string | null;
            last_observed_at: string;
            created_at: string;
            updated_at: string;
          };
          Insert: {
            id?: string;
            workspace_id: string;
            competitor_id: string;
            monitored_source_id?: string | null;
            offer_name: string;
            price_amount?: number | null;
            currency?: string | null;
            billing_period?: string | null;
            features?: string[];
            limits_summary?: string | null;
            promotion_text?: string | null;
            commercial_terms?: string | null;
            certainty?: string;
            source_url?: string | null;
            last_observed_at?: string;
            created_at?: string;
            updated_at?: string;
          };
          Update: {
            id?: string;
            workspace_id?: string;
            competitor_id?: string;
            monitored_source_id?: string | null;
            offer_name?: string;
            price_amount?: number | null;
            currency?: string | null;
            billing_period?: string | null;
            features?: string[];
            limits_summary?: string | null;
            promotion_text?: string | null;
            commercial_terms?: string | null;
            certainty?: string;
            source_url?: string | null;
            last_observed_at?: string;
            created_at?: string;
            updated_at?: string;
          };
        };
        offer_price_history: {
          Row: {
            id: string;
            workspace_id: string;
            offer_record_id: string;
            previous_price: number | null;
            new_price: number | null;
            currency: string | null;
            billing_period: string | null;
            change_type: string;
            observed_at: string;
            source_url: string | null;
          };
          Insert: {
            id?: string;
            workspace_id: string;
            offer_record_id: string;
            previous_price?: number | null;
            new_price?: number | null;
            currency?: string | null;
            billing_period?: string | null;
            change_type: string;
            observed_at?: string;
            source_url?: string | null;
          };
          Update: {
            id?: string;
            workspace_id?: string;
            offer_record_id?: string;
            previous_price?: number | null;
            new_price?: number | null;
            currency?: string | null;
            billing_period?: string | null;
            change_type?: string;
            observed_at?: string;
            source_url?: string | null;
          };
        };
        ai_analyses: {
          Row: {
            id: string;
            workspace_id: string;
            change_event_id: string;
            observed_facts: string[];
            interpretations: string[];
            hypotheses: string[];
            recommendations: string[];
            target_segments: string[];
            source_urls: string[];
            source_event_ids: string[];
            model_info: string | null;
            user_feedback: string | null;
            feedback_note: string | null;
            created_at: string;
            updated_at: string;
          };
          Insert: {
            id?: string;
            workspace_id: string;
            change_event_id: string;
            observed_facts: string[];
            interpretations: string[];
            hypotheses: string[];
            recommendations: string[];
            target_segments: string[];
            source_urls: string[];
            source_event_ids: string[];
            model_info?: string | null;
            user_feedback?: string | null;
            feedback_note?: string | null;
            created_at?: string;
            updated_at?: string;
          };
          Update: {
            id?: string;
            workspace_id?: string;
            change_event_id?: string;
            observed_facts?: string[];
            interpretations?: string[];
            hypotheses?: string[];
            recommendations?: string[];
            target_segments?: string[];
            source_urls?: string[];
            source_event_ids?: string[];
            model_info?: string | null;
            user_feedback?: string | null;
            feedback_note?: string | null;
            created_at?: string;
            updated_at?: string;
          };
        };
        assistant_threads: {
          Row: {
            id: string;
            workspace_id: string;
            user_id: string;
            title: string | null;
            created_at: string;
            updated_at: string;
          };
          Insert: {
            id?: string;
            workspace_id: string;
            user_id: string;
            title?: string | null;
            created_at?: string;
            updated_at?: string;
          };
          Update: {
            id?: string;
            workspace_id?: string;
            user_id?: string;
            title?: string | null;
            created_at?: string;
            updated_at?: string;
          };
        };
        assistant_messages: {
          Row: {
            id: string;
            workspace_id: string;
            thread_id: string;
            role: string;
            content: string;
            insufficient_data: boolean;
            cited_sources: Json;
            created_at: string;
          };
          Insert: {
            id?: string;
            workspace_id: string;
            thread_id: string;
            role: string;
            content: string;
            insufficient_data?: boolean;
            cited_sources?: Json;
            created_at?: string;
          };
          Update: {
            id?: string;
            workspace_id?: string;
            thread_id?: string;
            role?: string;
            content?: string;
            insufficient_data?: boolean;
            cited_sources?: Json;
            created_at?: string;
          };
        };
        competitor_comparisons: {
          Row: {
            id: string;
            workspace_id: string;
            created_by: string;
            title: string;
            competitor_ids: string[];
            criteria: string[];
            summary_notes: string | null;
            created_at: string;
          };
          Insert: {
            id?: string;
            workspace_id: string;
            created_by: string;
            title: string;
            competitor_ids: string[];
            criteria: string[];
            summary_notes?: string | null;
            created_at?: string;
          };
          Update: {
            id?: string;
            workspace_id?: string;
            created_by?: string;
            title?: string;
            competitor_ids?: string[];
            criteria?: string[];
            summary_notes?: string | null;
            created_at?: string;
          };
        };
        notification_preferences: {
          Row: {
            id: string;
            workspace_id: string;
            user_id: string;
            categories: string[];
            frequency: string;
            only_important: boolean;
            email_enabled: boolean;
            in_app_enabled: boolean;
            updated_at: string;
          };
          Insert: {
            id?: string;
            workspace_id: string;
            user_id: string;
            categories: string[];
            frequency: string;
            only_important?: boolean;
            email_enabled?: boolean;
            in_app_enabled?: boolean;
            updated_at?: string;
          };
          Update: {
            id?: string;
            workspace_id?: string;
            user_id?: string;
            categories?: string[];
            frequency?: string;
            only_important?: boolean;
            email_enabled?: boolean;
            in_app_enabled?: boolean;
            updated_at?: string;
          };
        };
        alerts: {
          Row: {
            id: string;
            workspace_id: string;
            competitor_id: string | null;
            change_event_id: string | null;
            category: string;
            title: string;
            message: string;
            importance: string;
            is_read: boolean;
            read_at: string | null;
            created_at: string;
          };
          Insert: {
            id?: string;
            workspace_id: string;
            competitor_id?: string | null;
            change_event_id?: string | null;
            category: string;
            title: string;
            message: string;
            importance?: string;
            is_read?: boolean;
            read_at?: string | null;
            created_at?: string;
          };
          Update: {
            id?: string;
            workspace_id?: string;
            competitor_id?: string | null;
            change_event_id?: string | null;
            category?: string;
            title?: string;
            message?: string;
            importance?: string;
            is_read?: boolean;
            read_at?: string | null;
            created_at?: string;
          };
        };
        reports: {
          Row: {
            id: string;
            workspace_id: string;
            created_by: string | null;
            title: string;
            schedule_type: string;
            detail_level: string;
            period_start: string;
            period_end: string;
            competitor_ids: string[];
            included_categories: string[];
            highlighted_topics: string[];
            executive_summary: string | null;
            content_sections: Json;
            sources_snapshot: Json;
            has_confirmed_data: boolean;
            pdf_storage_path: string | null;
            status: string;
            next_run_at: string | null;
            created_at: string;
            updated_at: string;
          };
          Insert: {
            id?: string;
            workspace_id: string;
            created_by?: string | null;
            title: string;
            schedule_type: string;
            detail_level: string;
            period_start: string;
            period_end: string;
            competitor_ids: string[];
            included_categories: string[];
            highlighted_topics: string[];
            executive_summary?: string | null;
            content_sections?: Json;
            sources_snapshot?: Json;
            has_confirmed_data?: boolean;
            pdf_storage_path?: string | null;
            status?: string;
            next_run_at?: string | null;
            created_at?: string;
            updated_at?: string;
          };
          Update: {
            id?: string;
            workspace_id?: string;
            created_by?: string | null;
            title?: string;
            schedule_type?: string;
            detail_level?: string;
            period_start?: string;
            period_end?: string;
            competitor_ids?: string[];
            included_categories?: string[];
            highlighted_topics?: string[];
            executive_summary?: string | null;
            content_sections?: Json;
            sources_snapshot?: Json;
            has_confirmed_data?: boolean;
            pdf_storage_path?: string | null;
            status?: string;
            next_run_at?: string | null;
            created_at?: string;
            updated_at?: string;
          };
        };
        subscription_plans: {
          Row: {
            id: string;
            code: string;
            name: string;
            description: string | null;
            max_competitors: number;
            max_sources: number;
            collection_frequency: string;
            max_ai_analyses_per_month: number;
            max_reports_per_month: number;
            max_members: number;
            is_active: boolean;
            created_at: string;
          };
          Insert: {
            id?: string;
            code: string;
            name: string;
            description?: string | null;
            max_competitors: number;
            max_sources: number;
            collection_frequency: string;
            max_ai_analyses_per_month: number;
            max_reports_per_month: number;
            max_members: number;
            is_active?: boolean;
            created_at?: string;
          };
          Update: {
            id?: string;
            code?: string;
            name?: string;
            description?: string | null;
            max_competitors?: number;
            max_sources?: number;
            collection_frequency?: string;
            max_ai_analyses_per_month?: number;
            max_reports_per_month?: number;
            max_members?: number;
            is_active?: boolean;
            created_at?: string;
          };
        };
        workspace_subscriptions: {
          Row: {
            id: string;
            workspace_id: string;
            plan_id: string;
            status: string;
            auto_renew: boolean;
            current_period_start: string;
            current_period_end: string;
            billing_email: string | null;
            billing_company_name: string | null;
            updated_at: string;
          };
          Insert: {
            id?: string;
            workspace_id: string;
            plan_id: string;
            status?: string;
            auto_renew?: boolean;
            current_period_start?: string;
            current_period_end?: string;
            billing_email?: string | null;
            billing_company_name?: string | null;
            updated_at?: string;
          };
          Update: {
            id?: string;
            workspace_id?: string;
            plan_id?: string;
            status?: string;
            auto_renew?: boolean;
            current_period_start?: string;
            current_period_end?: string;
            billing_email?: string | null;
            billing_company_name?: string | null;
            updated_at?: string;
          };
        };
        workspace_usage_counters: {
          Row: {
            id: string;
            workspace_id: string;
            period_start: string;
            period_end: string;
            ai_analyses_used: number;
            reports_generated: number;
            updated_at: string;
          };
          Insert: {
            id?: string;
            workspace_id: string;
            period_start: string;
            period_end: string;
            ai_analyses_used?: number;
            reports_generated?: number;
            updated_at?: string;
          };
          Update: {
            id?: string;
            workspace_id?: string;
            period_start?: string;
            period_end?: string;
            ai_analyses_used?: number;
            reports_generated?: number;
            updated_at?: string;
          };
        };
        subscription_invoices: {
          Row: {
            id: string;
            workspace_id: string;
            subscription_id: string | null;
            invoice_number: string;
            amount: number;
            currency: string;
            status: string;
            issued_at: string;
            paid_at: string | null;
            invoice_url: string | null;
          };
          Insert: {
            id?: string;
            workspace_id: string;
            subscription_id?: string | null;
            invoice_number: string;
            amount: number;
            currency?: string;
            status?: string;
            issued_at?: string;
            paid_at?: string | null;
            invoice_url?: string | null;
          };
          Update: {
            id?: string;
            workspace_id?: string;
            subscription_id?: string | null;
            invoice_number?: string;
            amount?: number;
            currency?: string;
            status?: string;
            issued_at?: string;
            paid_at?: string | null;
            invoice_url?: string | null;
          };
        };
      };
      Views: {};
      Functions: {};
      Enums: {};
      CompositeTypes: {};
    };
  }
}
