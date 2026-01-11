export interface User {
  id: string;
  email: string;
  name: string;
  organizationId: string;
  role: 'admin' | 'member';
  createdAt: string;
}

export interface Organization {
  id: string;
  name: string;
  domain: string;
  plan: 'free' | 'starter' | 'professional' | 'enterprise';
  linkedinCredits: number;
  mailCredits: number;
  createdAt: string;
}

export interface Contact {
  id: string;
  organizationId: string;
  firstName: string;
  lastName: string;
  email: string;
  company?: string;
  title?: string;
  phone?: string;
  linkedinUrl?: string;
  tags: string[];
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface LeadSearchFilters {
  sector?: string;
  city?: string;
  role?: string;
  companySize?: string;
  tenure?: string;
  limit: number;
}

export interface Lead {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  company: string;
  title: string;
  city: string;
  sector: string;
  companySize: string;
  linkedinUrl: string;
}

export interface Campaign {
  id: string;
  organizationId: string;
  name: string;
  status: 'draft' | 'active' | 'paused' | 'completed';
  recurrence: 'one-off' | 'weekly' | 'monthly';
  subject: string;
  contentType: 'text' | 'html' | 'image';
  content: string;
  audienceFilters?: string[];
  contactIds?: string[];
  attachments: CampaignAttachment[];
  scheduledAt?: string;
  lastSentAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CampaignAttachment {
  id: string;
  name: string;
  size: number;
  type: string;
  dataUrl: string;
}

export interface EmailHistory {
  id: string;
  organizationId: string;
  campaignId?: string;
  recipientCount: number;
  status: 'pending' | 'sent' | 'failed';
  webhookUrl: string;
  errorMessage?: string;
  sentAt: string;
}

export interface WebhookConfig {
  organizationId: string;
  webhookUrl: string;
  webhookSecret?: string;
  isActive: boolean;
  lastTestedAt?: string;
  lastTestStatus?: 'success' | 'failed';
}

export interface AppState {
  currentUser: User | null;
  organizations: Organization[];
  contacts: Contact[];
  campaigns: Campaign[];
  emailHistory: EmailHistory[];
  webhookConfigs: WebhookConfig[];
  leadSearchResults: Lead[];
}
