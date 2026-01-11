/*
  # Mail Panel Database Schema

  This migration creates the complete database schema for the Mail Panel application.

  ## New Tables

  ### 1. organizations
  - `id` (uuid, primary key)
  - `name` (text) - Organization name
  - `domain` (text) - Organization domain
  - `plan` (text) - Subscription plan: free, starter, professional, enterprise
  - `linkedin_credits` (integer) - Remaining LinkedIn search credits
  - `mail_credits` (integer) - Remaining email credits
  - `created_at` (timestamptz)
  - `updated_at` (timestamptz)

  ### 2. users
  - `id` (uuid, primary key, references auth.users)
  - `email` (text)
  - `name` (text)
  - `organization_id` (uuid, references organizations)
  - `role` (text) - User role: admin, member
  - `created_at` (timestamptz)

  ### 3. contacts
  - `id` (uuid, primary key)
  - `organization_id` (uuid, references organizations)
  - `first_name` (text)
  - `last_name` (text)
  - `email` (text)
  - `company` (text, optional)
  - `title` (text, optional)
  - `phone` (text, optional)
  - `linkedin_url` (text, optional)
  - `tags` (text[], array of tags)
  - `notes` (text, optional)
  - `created_at` (timestamptz)
  - `updated_at` (timestamptz)

  ### 4. campaigns
  - `id` (uuid, primary key)
  - `organization_id` (uuid, references organizations)
  - `name` (text)
  - `status` (text) - Campaign status: draft, active, paused, completed
  - `recurrence` (text) - Frequency: one-off, weekly, monthly
  - `subject` (text)
  - `content_type` (text) - Content type: text, html, image
  - `content` (text)
  - `audience_filters` (text[], optional)
  - `contact_ids` (uuid[], optional)
  - `scheduled_at` (timestamptz, optional)
  - `last_sent_at` (timestamptz, optional)
  - `created_at` (timestamptz)
  - `updated_at` (timestamptz)

  ### 5. campaign_attachments
  - `id` (uuid, primary key)
  - `campaign_id` (uuid, references campaigns)
  - `name` (text)
  - `size` (integer) - File size in bytes
  - `type` (text) - MIME type
  - `data_url` (text) - Base64 encoded file data
  - `created_at` (timestamptz)

  ### 6. email_history
  - `id` (uuid, primary key)
  - `organization_id` (uuid, references organizations)
  - `campaign_id` (uuid, optional, references campaigns)
  - `recipient_count` (integer)
  - `status` (text) - Status: pending, sent, failed
  - `webhook_url` (text)
  - `error_message` (text, optional)
  - `sent_at` (timestamptz)

  ### 7. webhook_configs
  - `organization_id` (uuid, primary key, references organizations)
  - `webhook_url` (text)
  - `webhook_secret` (text, optional)
  - `is_active` (boolean)
  - `last_tested_at` (timestamptz, optional)
  - `last_test_status` (text, optional) - Status: success, failed
  - `created_at` (timestamptz)
  - `updated_at` (timestamptz)

  ### 8. leads
  - `id` (uuid, primary key)
  - `organization_id` (uuid, references organizations)
  - `first_name` (text)
  - `last_name` (text)
  - `email` (text)
  - `company` (text)
  - `title` (text)
  - `city` (text)
  - `sector` (text)
  - `company_size` (text)
  - `linkedin_url` (text)
  - `created_at` (timestamptz)

  ## Security

  - RLS (Row Level Security) is enabled on all tables
  - Users can only access data from their own organization
  - Authenticated users can read and write their organization's data
  - Admin users have additional privileges
*/

-- Create organizations table
CREATE TABLE IF NOT EXISTS organizations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  domain text,
  plan text NOT NULL DEFAULT 'free' CHECK (plan IN ('free', 'starter', 'professional', 'enterprise')),
  linkedin_credits integer NOT NULL DEFAULT 0,
  mail_credits integer NOT NULL DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create users table (extends auth.users)
CREATE TABLE IF NOT EXISTS users (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text NOT NULL,
  name text NOT NULL,
  organization_id uuid NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  role text NOT NULL DEFAULT 'member' CHECK (role IN ('admin', 'member')),
  created_at timestamptz DEFAULT now()
);

-- Create contacts table
CREATE TABLE IF NOT EXISTS contacts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  first_name text NOT NULL,
  last_name text NOT NULL,
  email text NOT NULL,
  company text,
  title text,
  phone text,
  linkedin_url text,
  tags text[] DEFAULT '{}',
  notes text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create campaigns table
CREATE TABLE IF NOT EXISTS campaigns (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  name text NOT NULL,
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'active', 'paused', 'completed')),
  recurrence text NOT NULL DEFAULT 'one-off' CHECK (recurrence IN ('one-off', 'weekly', 'monthly')),
  subject text NOT NULL,
  content_type text NOT NULL DEFAULT 'text' CHECK (content_type IN ('text', 'html', 'image')),
  content text NOT NULL,
  audience_filters text[],
  contact_ids uuid[],
  scheduled_at timestamptz,
  last_sent_at timestamptz,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create campaign_attachments table
CREATE TABLE IF NOT EXISTS campaign_attachments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  campaign_id uuid NOT NULL REFERENCES campaigns(id) ON DELETE CASCADE,
  name text NOT NULL,
  size integer NOT NULL,
  type text NOT NULL,
  data_url text NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Create email_history table
CREATE TABLE IF NOT EXISTS email_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  campaign_id uuid REFERENCES campaigns(id) ON DELETE SET NULL,
  recipient_count integer NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'sent', 'failed')),
  webhook_url text NOT NULL,
  error_message text,
  sent_at timestamptz DEFAULT now()
);

-- Create webhook_configs table
CREATE TABLE IF NOT EXISTS webhook_configs (
  organization_id uuid PRIMARY KEY REFERENCES organizations(id) ON DELETE CASCADE,
  webhook_url text NOT NULL,
  webhook_secret text,
  is_active boolean NOT NULL DEFAULT true,
  last_tested_at timestamptz,
  last_test_status text CHECK (last_test_status IN ('success', 'failed')),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create leads table (temporary search results)
CREATE TABLE IF NOT EXISTS leads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  first_name text NOT NULL,
  last_name text NOT NULL,
  email text NOT NULL,
  company text NOT NULL,
  title text NOT NULL,
  city text NOT NULL,
  sector text NOT NULL,
  company_size text NOT NULL,
  linkedin_url text NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_users_organization ON users(organization_id);
CREATE INDEX IF NOT EXISTS idx_contacts_organization ON contacts(organization_id);
CREATE INDEX IF NOT EXISTS idx_contacts_email ON contacts(email);
CREATE INDEX IF NOT EXISTS idx_campaigns_organization ON campaigns(organization_id);
CREATE INDEX IF NOT EXISTS idx_campaigns_status ON campaigns(status);
CREATE INDEX IF NOT EXISTS idx_campaign_attachments_campaign ON campaign_attachments(campaign_id);
CREATE INDEX IF NOT EXISTS idx_email_history_organization ON email_history(organization_id);
CREATE INDEX IF NOT EXISTS idx_email_history_campaign ON email_history(campaign_id);
CREATE INDEX IF NOT EXISTS idx_leads_organization ON leads(organization_id);

-- Enable Row Level Security on all tables
ALTER TABLE organizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE contacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE campaigns ENABLE ROW LEVEL SECURITY;
ALTER TABLE campaign_attachments ENABLE ROW LEVEL SECURITY;
ALTER TABLE email_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE webhook_configs ENABLE ROW LEVEL SECURITY;
ALTER TABLE leads ENABLE ROW LEVEL SECURITY;

-- RLS Policies for organizations
CREATE POLICY "Users can view own organization"
  ON organizations FOR SELECT
  TO authenticated
  USING (
    id IN (
      SELECT organization_id FROM users WHERE id = auth.uid()
    )
  );

CREATE POLICY "Admins can update own organization"
  ON organizations FOR UPDATE
  TO authenticated
  USING (
    id IN (
      SELECT organization_id FROM users WHERE id = auth.uid() AND role = 'admin'
    )
  )
  WITH CHECK (
    id IN (
      SELECT organization_id FROM users WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- RLS Policies for users
CREATE POLICY "Users can view users in own organization"
  ON users FOR SELECT
  TO authenticated
  USING (
    organization_id IN (
      SELECT organization_id FROM users WHERE id = auth.uid()
    )
  );

CREATE POLICY "Users can view own profile"
  ON users FOR SELECT
  TO authenticated
  USING (id = auth.uid());

CREATE POLICY "Users can update own profile"
  ON users FOR UPDATE
  TO authenticated
  USING (id = auth.uid())
  WITH CHECK (id = auth.uid());

-- RLS Policies for contacts
CREATE POLICY "Users can view contacts in own organization"
  ON contacts FOR SELECT
  TO authenticated
  USING (
    organization_id IN (
      SELECT organization_id FROM users WHERE id = auth.uid()
    )
  );

CREATE POLICY "Users can create contacts in own organization"
  ON contacts FOR INSERT
  TO authenticated
  WITH CHECK (
    organization_id IN (
      SELECT organization_id FROM users WHERE id = auth.uid()
    )
  );

CREATE POLICY "Users can update contacts in own organization"
  ON contacts FOR UPDATE
  TO authenticated
  USING (
    organization_id IN (
      SELECT organization_id FROM users WHERE id = auth.uid()
    )
  )
  WITH CHECK (
    organization_id IN (
      SELECT organization_id FROM users WHERE id = auth.uid()
    )
  );

CREATE POLICY "Users can delete contacts in own organization"
  ON contacts FOR DELETE
  TO authenticated
  USING (
    organization_id IN (
      SELECT organization_id FROM users WHERE id = auth.uid()
    )
  );

-- RLS Policies for campaigns
CREATE POLICY "Users can view campaigns in own organization"
  ON campaigns FOR SELECT
  TO authenticated
  USING (
    organization_id IN (
      SELECT organization_id FROM users WHERE id = auth.uid()
    )
  );

CREATE POLICY "Users can create campaigns in own organization"
  ON campaigns FOR INSERT
  TO authenticated
  WITH CHECK (
    organization_id IN (
      SELECT organization_id FROM users WHERE id = auth.uid()
    )
  );

CREATE POLICY "Users can update campaigns in own organization"
  ON campaigns FOR UPDATE
  TO authenticated
  USING (
    organization_id IN (
      SELECT organization_id FROM users WHERE id = auth.uid()
    )
  )
  WITH CHECK (
    organization_id IN (
      SELECT organization_id FROM users WHERE id = auth.uid()
    )
  );

CREATE POLICY "Users can delete campaigns in own organization"
  ON campaigns FOR DELETE
  TO authenticated
  USING (
    organization_id IN (
      SELECT organization_id FROM users WHERE id = auth.uid()
    )
  );

-- RLS Policies for campaign_attachments
CREATE POLICY "Users can view attachments for own organization campaigns"
  ON campaign_attachments FOR SELECT
  TO authenticated
  USING (
    campaign_id IN (
      SELECT id FROM campaigns WHERE organization_id IN (
        SELECT organization_id FROM users WHERE id = auth.uid()
      )
    )
  );

CREATE POLICY "Users can create attachments for own organization campaigns"
  ON campaign_attachments FOR INSERT
  TO authenticated
  WITH CHECK (
    campaign_id IN (
      SELECT id FROM campaigns WHERE organization_id IN (
        SELECT organization_id FROM users WHERE id = auth.uid()
      )
    )
  );

CREATE POLICY "Users can delete attachments for own organization campaigns"
  ON campaign_attachments FOR DELETE
  TO authenticated
  USING (
    campaign_id IN (
      SELECT id FROM campaigns WHERE organization_id IN (
        SELECT organization_id FROM users WHERE id = auth.uid()
      )
    )
  );

-- RLS Policies for email_history
CREATE POLICY "Users can view email history in own organization"
  ON email_history FOR SELECT
  TO authenticated
  USING (
    organization_id IN (
      SELECT organization_id FROM users WHERE id = auth.uid()
    )
  );

CREATE POLICY "Users can create email history in own organization"
  ON email_history FOR INSERT
  TO authenticated
  WITH CHECK (
    organization_id IN (
      SELECT organization_id FROM users WHERE id = auth.uid()
    )
  );

-- RLS Policies for webhook_configs
CREATE POLICY "Users can view webhook config in own organization"
  ON webhook_configs FOR SELECT
  TO authenticated
  USING (
    organization_id IN (
      SELECT organization_id FROM users WHERE id = auth.uid()
    )
  );

CREATE POLICY "Users can create webhook config in own organization"
  ON webhook_configs FOR INSERT
  TO authenticated
  WITH CHECK (
    organization_id IN (
      SELECT organization_id FROM users WHERE id = auth.uid()
    )
  );

CREATE POLICY "Users can update webhook config in own organization"
  ON webhook_configs FOR UPDATE
  TO authenticated
  USING (
    organization_id IN (
      SELECT organization_id FROM users WHERE id = auth.uid()
    )
  )
  WITH CHECK (
    organization_id IN (
      SELECT organization_id FROM users WHERE id = auth.uid()
    )
  );

-- RLS Policies for leads
CREATE POLICY "Users can view leads in own organization"
  ON leads FOR SELECT
  TO authenticated
  USING (
    organization_id IN (
      SELECT organization_id FROM users WHERE id = auth.uid()
    )
  );

CREATE POLICY "Users can create leads in own organization"
  ON leads FOR INSERT
  TO authenticated
  WITH CHECK (
    organization_id IN (
      SELECT organization_id FROM users WHERE id = auth.uid()
    )
  );

CREATE POLICY "Users can delete leads in own organization"
  ON leads FOR DELETE
  TO authenticated
  USING (
    organization_id IN (
      SELECT organization_id FROM users WHERE id = auth.uid()
    )
  );

-- Create function to automatically update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create triggers for updated_at columns
CREATE TRIGGER update_organizations_updated_at
  BEFORE UPDATE ON organizations
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_contacts_updated_at
  BEFORE UPDATE ON contacts
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_campaigns_updated_at
  BEFORE UPDATE ON campaigns
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_webhook_configs_updated_at
  BEFORE UPDATE ON webhook_configs
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();
