import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type Database = {
  public: {
    Tables: {
      organizations: {
        Row: {
          id: string;
          name: string;
          domain: string | null;
          plan: 'free' | 'starter' | 'professional' | 'enterprise';
          linkedin_credits: number;
          mail_credits: number;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['organizations']['Row'], 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Database['public']['Tables']['organizations']['Insert']>;
      };
      users: {
        Row: {
          id: string;
          email: string;
          name: string;
          organization_id: string;
          role: 'admin' | 'member';
          created_at: string;
        };
        Insert: Omit<Database['public']['Tables']['users']['Row'], 'created_at'>;
        Update: Partial<Database['public']['Tables']['users']['Insert']>;
      };
      contacts: {
        Row: {
          id: string;
          organization_id: string;
          first_name: string;
          last_name: string;
          email: string;
          company: string | null;
          title: string | null;
          phone: string | null;
          linkedin_url: string | null;
          tags: string[];
          notes: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['contacts']['Row'], 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Database['public']['Tables']['contacts']['Insert']>;
      };
      campaigns: {
        Row: {
          id: string;
          organization_id: string;
          name: string;
          status: 'draft' | 'active' | 'paused' | 'completed';
          recurrence: 'one-off' | 'weekly' | 'monthly';
          subject: string;
          content_type: 'text' | 'html' | 'image';
          content: string;
          audience_filters: string[] | null;
          contact_ids: string[] | null;
          scheduled_at: string | null;
          last_sent_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['campaigns']['Row'], 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Database['public']['Tables']['campaigns']['Insert']>;
      };
      campaign_attachments: {
        Row: {
          id: string;
          campaign_id: string;
          name: string;
          size: number;
          type: string;
          data_url: string;
          created_at: string;
        };
        Insert: Omit<Database['public']['Tables']['campaign_attachments']['Row'], 'id' | 'created_at'>;
        Update: Partial<Database['public']['Tables']['campaign_attachments']['Insert']>;
      };
      email_history: {
        Row: {
          id: string;
          organization_id: string;
          campaign_id: string | null;
          recipient_count: number;
          status: 'pending' | 'sent' | 'failed';
          webhook_url: string;
          error_message: string | null;
          sent_at: string;
        };
        Insert: Omit<Database['public']['Tables']['email_history']['Row'], 'id' | 'sent_at'>;
        Update: Partial<Database['public']['Tables']['email_history']['Insert']>;
      };
      webhook_configs: {
        Row: {
          organization_id: string;
          webhook_url: string;
          webhook_secret: string | null;
          is_active: boolean;
          last_tested_at: string | null;
          last_test_status: 'success' | 'failed' | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['webhook_configs']['Row'], 'created_at' | 'updated_at'>;
        Update: Partial<Database['public']['Tables']['webhook_configs']['Insert']>;
      };
      leads: {
        Row: {
          id: string;
          organization_id: string;
          first_name: string;
          last_name: string;
          email: string;
          company: string;
          title: string;
          city: string;
          sector: string;
          company_size: string;
          linkedin_url: string;
          created_at: string;
        };
        Insert: Omit<Database['public']['Tables']['leads']['Row'], 'id' | 'created_at'>;
        Update: Partial<Database['public']['Tables']['leads']['Insert']>;
      };
    };
  };
};
