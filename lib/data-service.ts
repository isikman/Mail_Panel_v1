import { User, Organization, Contact, Campaign, EmailHistory, WebhookConfig, Lead } from './types';
import { supabase } from './supabase';

// Helper function to get current user's organization
async function getCurrentUserOrganization(): Promise<string | null> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const { data } = await supabase
    .from('users')
    .select('organization_id')
    .eq('id', user.id)
    .maybeSingle();

  return data?.organization_id || null;
}

export const authService = {
  async getCurrentUser(): Promise<User | null> {
    const { data: { user: authUser } } = await supabase.auth.getUser();
    if (!authUser) return null;

    const { data } = await supabase
      .from('users')
      .select('*')
      .eq('id', authUser.id)
      .maybeSingle();

    if (!data) return null;

    return {
      id: data.id,
      email: data.email,
      name: data.name,
      organizationId: data.organization_id,
      role: data.role as 'admin' | 'member',
      createdAt: data.created_at,
    };
  },

  async signup(email: string, password: string, name: string, organizationName: string) {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          name,
          organization_name: organizationName,
        },
      },
    });

    return { data, error };
  },

  async login(email: string, password: string): Promise<User | null> {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error || !data.user) {
      console.error('Login error:', error);
      return null;
    }

    return await this.getCurrentUser();
  },

  async logout(): Promise<void> {
    await supabase.auth.signOut();
  },

  async isAuthenticated(): Promise<boolean> {
    const { data: { session } } = await supabase.auth.getSession();
    return !!session;
  },
};

export const organizationService = {
  async getCurrentOrganization(): Promise<Organization | null> {
    const orgId = await getCurrentUserOrganization();
    if (!orgId) return null;

    const { data } = await supabase
      .from('organizations')
      .select('*')
      .eq('id', orgId)
      .maybeSingle();

    if (!data) return null;

    return {
      id: data.id,
      name: data.name,
      domain: data.domain || '',
      plan: data.plan as 'free' | 'starter' | 'professional' | 'enterprise',
      linkedinCredits: data.linkedin_credits,
      mailCredits: data.mail_credits,
      createdAt: data.created_at,
    };
  },

  async updateOrganization(updates: Partial<Organization>): Promise<void> {
    const orgId = await getCurrentUserOrganization();
    if (!orgId) return;

    const dbUpdates: any = {};
    if (updates.name !== undefined) dbUpdates.name = updates.name;
    if (updates.domain !== undefined) dbUpdates.domain = updates.domain;
    if (updates.plan !== undefined) dbUpdates.plan = updates.plan;
    if (updates.linkedinCredits !== undefined) dbUpdates.linkedin_credits = updates.linkedinCredits;
    if (updates.mailCredits !== undefined) dbUpdates.mail_credits = updates.mailCredits;

    await supabase
      .from('organizations')
      .update(dbUpdates)
      .eq('id', orgId);
  },

  async decreaseCredits(linkedinCredits: number = 0, mailCredits: number = 0): Promise<void> {
    const orgId = await getCurrentUserOrganization();
    if (!orgId) return;

    const org = await this.getCurrentOrganization();
    if (!org) return;

    await supabase
      .from('organizations')
      .update({
        linkedin_credits: Math.max(0, org.linkedinCredits - linkedinCredits),
        mail_credits: Math.max(0, org.mailCredits - mailCredits),
      })
      .eq('id', orgId);
  },
};

export const contactService = {
  async getAll(): Promise<Contact[]> {
    const orgId = await getCurrentUserOrganization();
    if (!orgId) return [];

    const { data } = await supabase
      .from('contacts')
      .select('*')
      .eq('organization_id', orgId)
      .order('created_at', { ascending: false });

    if (!data) return [];

    return data.map(c => ({
      id: c.id,
      organizationId: c.organization_id,
      firstName: c.first_name,
      lastName: c.last_name,
      email: c.email,
      company: c.company || undefined,
      title: c.title || undefined,
      phone: c.phone || undefined,
      linkedinUrl: c.linkedin_url || undefined,
      tags: c.tags || [],
      notes: c.notes || undefined,
      createdAt: c.created_at,
      updatedAt: c.updated_at,
    }));
  },

  async getById(id: string): Promise<Contact | null> {
    const { data } = await supabase
      .from('contacts')
      .select('*')
      .eq('id', id)
      .maybeSingle();

    if (!data) return null;

    return {
      id: data.id,
      organizationId: data.organization_id,
      firstName: data.first_name,
      lastName: data.last_name,
      email: data.email,
      company: data.company || undefined,
      title: data.title || undefined,
      phone: data.phone || undefined,
      linkedinUrl: data.linkedin_url || undefined,
      tags: data.tags || [],
      notes: data.notes || undefined,
      createdAt: data.created_at,
      updatedAt: data.updated_at,
    };
  },

  async create(contact: Omit<Contact, 'id' | 'organizationId' | 'createdAt' | 'updatedAt'>): Promise<Contact> {
    const orgId = await getCurrentUserOrganization();
    if (!orgId) throw new Error('Not authenticated');

    const { data, error } = await supabase
      .from('contacts')
      .insert({
        organization_id: orgId,
        first_name: contact.firstName,
        last_name: contact.lastName,
        email: contact.email,
        company: contact.company || null,
        title: contact.title || null,
        phone: contact.phone || null,
        linkedin_url: contact.linkedinUrl || null,
        tags: contact.tags || [],
        notes: contact.notes || null,
      })
      .select()
      .single();

    if (error) throw error;

    return {
      id: data.id,
      organizationId: data.organization_id,
      firstName: data.first_name,
      lastName: data.last_name,
      email: data.email,
      company: data.company || undefined,
      title: data.title || undefined,
      phone: data.phone || undefined,
      linkedinUrl: data.linkedin_url || undefined,
      tags: data.tags || [],
      notes: data.notes || undefined,
      createdAt: data.created_at,
      updatedAt: data.updated_at,
    };
  },

  async update(id: string, updates: Partial<Contact>): Promise<Contact | null> {
    const dbUpdates: any = {};
    if (updates.firstName !== undefined) dbUpdates.first_name = updates.firstName;
    if (updates.lastName !== undefined) dbUpdates.last_name = updates.lastName;
    if (updates.email !== undefined) dbUpdates.email = updates.email;
    if (updates.company !== undefined) dbUpdates.company = updates.company || null;
    if (updates.title !== undefined) dbUpdates.title = updates.title || null;
    if (updates.phone !== undefined) dbUpdates.phone = updates.phone || null;
    if (updates.linkedinUrl !== undefined) dbUpdates.linkedin_url = updates.linkedinUrl || null;
    if (updates.tags !== undefined) dbUpdates.tags = updates.tags;
    if (updates.notes !== undefined) dbUpdates.notes = updates.notes || null;

    const { data, error } = await supabase
      .from('contacts')
      .update(dbUpdates)
      .eq('id', id)
      .select()
      .single();

    if (error) return null;

    return {
      id: data.id,
      organizationId: data.organization_id,
      firstName: data.first_name,
      lastName: data.last_name,
      email: data.email,
      company: data.company || undefined,
      title: data.title || undefined,
      phone: data.phone || undefined,
      linkedinUrl: data.linkedin_url || undefined,
      tags: data.tags || [],
      notes: data.notes || undefined,
      createdAt: data.created_at,
      updatedAt: data.updated_at,
    };
  },

  async delete(id: string): Promise<boolean> {
    const { error } = await supabase
      .from('contacts')
      .delete()
      .eq('id', id);

    return !error;
  },

  async bulkCreate(contacts: Omit<Contact, 'id' | 'organizationId' | 'createdAt' | 'updatedAt'>[]): Promise<Contact[]> {
    const orgId = await getCurrentUserOrganization();
    if (!orgId) throw new Error('Not authenticated');

    const insertData = contacts.map(contact => ({
      organization_id: orgId,
      first_name: contact.firstName,
      last_name: contact.lastName,
      email: contact.email,
      company: contact.company || null,
      title: contact.title || null,
      phone: contact.phone || null,
      linkedin_url: contact.linkedinUrl || null,
      tags: contact.tags || [],
      notes: contact.notes || null,
    }));

    const { data, error } = await supabase
      .from('contacts')
      .insert(insertData)
      .select();

    if (error) throw error;

    return data.map(c => ({
      id: c.id,
      organizationId: c.organization_id,
      firstName: c.first_name,
      lastName: c.last_name,
      email: c.email,
      company: c.company || undefined,
      title: c.title || undefined,
      phone: c.phone || undefined,
      linkedinUrl: c.linkedin_url || undefined,
      tags: c.tags || [],
      notes: c.notes || undefined,
      createdAt: c.created_at,
      updatedAt: c.updated_at,
    }));
  },

  async search(query: string): Promise<Contact[]> {
    const contacts = await this.getAll();
    const lowerQuery = query.toLowerCase();
    return contacts.filter(c =>
      c.firstName.toLowerCase().includes(lowerQuery) ||
      c.lastName.toLowerCase().includes(lowerQuery) ||
      c.email.toLowerCase().includes(lowerQuery) ||
      c.company?.toLowerCase().includes(lowerQuery) ||
      c.title?.toLowerCase().includes(lowerQuery)
    );
  },
};

export const campaignService = {
  async getAll(): Promise<Campaign[]> {
    const orgId = await getCurrentUserOrganization();
    if (!orgId) return [];

    const { data } = await supabase
      .from('campaigns')
      .select(`
        *,
        campaign_attachments (*)
      `)
      .eq('organization_id', orgId)
      .order('created_at', { ascending: false });

    if (!data) return [];

    return data.map(c => ({
      id: c.id,
      organizationId: c.organization_id,
      name: c.name,
      status: c.status as 'draft' | 'active' | 'paused' | 'completed',
      recurrence: c.recurrence as 'one-off' | 'weekly' | 'monthly',
      subject: c.subject,
      contentType: c.content_type as 'text' | 'html' | 'image',
      content: c.content,
      audienceFilters: c.audience_filters || undefined,
      contactIds: c.contact_ids || undefined,
      attachments: (c.campaign_attachments as any[] || []).map((a: any) => ({
        id: a.id,
        name: a.name,
        size: a.size,
        type: a.type,
        dataUrl: a.data_url,
      })),
      scheduledAt: c.scheduled_at || undefined,
      lastSentAt: c.last_sent_at || undefined,
      createdAt: c.created_at,
      updatedAt: c.updated_at,
    }));
  },

  async getById(id: string): Promise<Campaign | null> {
    const { data } = await supabase
      .from('campaigns')
      .select(`
        *,
        campaign_attachments (*)
      `)
      .eq('id', id)
      .maybeSingle();

    if (!data) return null;

    return {
      id: data.id,
      organizationId: data.organization_id,
      name: data.name,
      status: data.status as 'draft' | 'active' | 'paused' | 'completed',
      recurrence: data.recurrence as 'one-off' | 'weekly' | 'monthly',
      subject: data.subject,
      contentType: data.content_type as 'text' | 'html' | 'image',
      content: data.content,
      audienceFilters: data.audience_filters || undefined,
      contactIds: data.contact_ids || undefined,
      attachments: (data.campaign_attachments as any[] || []).map((a: any) => ({
        id: a.id,
        name: a.name,
        size: a.size,
        type: a.type,
        dataUrl: a.data_url,
      })),
      scheduledAt: data.scheduled_at || undefined,
      lastSentAt: data.last_sent_at || undefined,
      createdAt: data.created_at,
      updatedAt: data.updated_at,
    };
  },

  async create(campaign: Omit<Campaign, 'id' | 'organizationId' | 'createdAt' | 'updatedAt'>): Promise<Campaign> {
    const orgId = await getCurrentUserOrganization();
    if (!orgId) throw new Error('Not authenticated');

    const { data, error } = await supabase
      .from('campaigns')
      .insert({
        organization_id: orgId,
        name: campaign.name,
        status: campaign.status,
        recurrence: campaign.recurrence,
        subject: campaign.subject,
        content_type: campaign.contentType,
        content: campaign.content,
        audience_filters: campaign.audienceFilters || null,
        contact_ids: campaign.contactIds || null,
        scheduled_at: campaign.scheduledAt || null,
        last_sent_at: campaign.lastSentAt || null,
      })
      .select()
      .single();

    if (error) throw error;

    if (campaign.attachments && campaign.attachments.length > 0) {
      const attachments = campaign.attachments.map(a => ({
        campaign_id: data.id,
        name: a.name,
        size: a.size,
        type: a.type,
        data_url: a.dataUrl,
      }));

      await supabase.from('campaign_attachments').insert(attachments);
    }

    return await this.getById(data.id) as Campaign;
  },

  async update(id: string, updates: Partial<Campaign>): Promise<Campaign | null> {
    const dbUpdates: any = {};
    if (updates.name !== undefined) dbUpdates.name = updates.name;
    if (updates.status !== undefined) dbUpdates.status = updates.status;
    if (updates.recurrence !== undefined) dbUpdates.recurrence = updates.recurrence;
    if (updates.subject !== undefined) dbUpdates.subject = updates.subject;
    if (updates.contentType !== undefined) dbUpdates.content_type = updates.contentType;
    if (updates.content !== undefined) dbUpdates.content = updates.content;
    if (updates.audienceFilters !== undefined) dbUpdates.audience_filters = updates.audienceFilters || null;
    if (updates.contactIds !== undefined) dbUpdates.contact_ids = updates.contactIds || null;
    if (updates.scheduledAt !== undefined) dbUpdates.scheduled_at = updates.scheduledAt || null;
    if (updates.lastSentAt !== undefined) dbUpdates.last_sent_at = updates.lastSentAt || null;

    const { error } = await supabase
      .from('campaigns')
      .update(dbUpdates)
      .eq('id', id);

    if (error) return null;

    if (updates.attachments !== undefined) {
      await supabase.from('campaign_attachments').delete().eq('campaign_id', id);

      if (updates.attachments.length > 0) {
        const attachments = updates.attachments.map(a => ({
          campaign_id: id,
          name: a.name,
          size: a.size,
          type: a.type,
          data_url: a.dataUrl,
        }));

        await supabase.from('campaign_attachments').insert(attachments);
      }
    }

    return await this.getById(id);
  },

  async delete(id: string): Promise<boolean> {
    const { error } = await supabase
      .from('campaigns')
      .delete()
      .eq('id', id);

    return !error;
  },
};

export const emailHistoryService = {
  async getAll(): Promise<EmailHistory[]> {
    const orgId = await getCurrentUserOrganization();
    if (!orgId) return [];

    const { data } = await supabase
      .from('email_history')
      .select('*')
      .eq('organization_id', orgId)
      .order('sent_at', { ascending: false });

    if (!data) return [];

    return data.map(h => ({
      id: h.id,
      organizationId: h.organization_id,
      campaignId: h.campaign_id || undefined,
      recipientCount: h.recipient_count,
      status: h.status as 'pending' | 'sent' | 'failed',
      webhookUrl: h.webhook_url,
      errorMessage: h.error_message || undefined,
      sentAt: h.sent_at,
    }));
  },

  async create(history: Omit<EmailHistory, 'id' | 'organizationId' | 'sentAt'>): Promise<EmailHistory> {
    const orgId = await getCurrentUserOrganization();
    if (!orgId) throw new Error('Not authenticated');

    const { data, error } = await supabase
      .from('email_history')
      .insert({
        organization_id: orgId,
        campaign_id: history.campaignId || null,
        recipient_count: history.recipientCount,
        status: history.status,
        webhook_url: history.webhookUrl,
        error_message: history.errorMessage || null,
      })
      .select()
      .single();

    if (error) throw error;

    return {
      id: data.id,
      organizationId: data.organization_id,
      campaignId: data.campaign_id || undefined,
      recipientCount: data.recipient_count,
      status: data.status as 'pending' | 'sent' | 'failed',
      webhookUrl: data.webhook_url,
      errorMessage: data.error_message || undefined,
      sentAt: data.sent_at,
    };
  },
};

export const webhookService = {
  async getConfig(): Promise<WebhookConfig | null> {
    const orgId = await getCurrentUserOrganization();
    if (!orgId) return null;

    const { data } = await supabase
      .from('webhook_configs')
      .select('*')
      .eq('organization_id', orgId)
      .maybeSingle();

    if (!data) return null;

    return {
      organizationId: data.organization_id,
      webhookUrl: data.webhook_url,
      webhookSecret: data.webhook_secret || undefined,
      isActive: data.is_active,
      lastTestedAt: data.last_tested_at || undefined,
      lastTestStatus: (data.last_test_status as 'success' | 'failed') || undefined,
    };
  },

  async saveConfig(config: Omit<WebhookConfig, 'organizationId'>): Promise<WebhookConfig> {
    const orgId = await getCurrentUserOrganization();
    if (!orgId) throw new Error('Not authenticated');

    const { data, error } = await supabase
      .from('webhook_configs')
      .upsert({
        organization_id: orgId,
        webhook_url: config.webhookUrl,
        webhook_secret: config.webhookSecret || null,
        is_active: config.isActive,
        last_tested_at: config.lastTestedAt || null,
        last_test_status: config.lastTestStatus || null,
      })
      .select()
      .single();

    if (error) throw error;

    return {
      organizationId: data.organization_id,
      webhookUrl: data.webhook_url,
      webhookSecret: data.webhook_secret || undefined,
      isActive: data.is_active,
      lastTestedAt: data.last_tested_at || undefined,
      lastTestStatus: (data.last_test_status as 'success' | 'failed') || undefined,
    };
  },

  async testWebhook(url: string): Promise<{ success: boolean; error?: string }> {
    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ test: true, timestamp: new Date().toISOString() }),
      });

      if (!response.ok) {
        return { success: false, error: `HTTP ${response.status}: ${response.statusText}` };
      }

      return { success: true };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  },
};

export const leadService = {
  async getSearchResults(): Promise<Lead[]> {
    const orgId = await getCurrentUserOrganization();
    if (!orgId) return [];

    const { data } = await supabase
      .from('leads')
      .select('*')
      .eq('organization_id', orgId)
      .order('created_at', { ascending: false });

    if (!data) return [];

    return data.map(l => ({
      id: l.id,
      firstName: l.first_name,
      lastName: l.last_name,
      email: l.email,
      company: l.company,
      title: l.title,
      city: l.city,
      sector: l.sector,
      companySize: l.company_size,
      linkedinUrl: l.linkedin_url,
    }));
  },

  async search(filters: any): Promise<Lead[]> {
    const mockLeads: Lead[] = Array.from({ length: Math.min(filters.limit || 50, 50) }, (_, i) => ({
      id: `lead-temp-${Date.now()}-${i}`,
      firstName: ['Ahmet', 'Mehmet', 'Ayşe', 'Fatma', 'Ali', 'Zeynep'][i % 6],
      lastName: ['Yılmaz', 'Kaya', 'Demir', 'Çelik', 'Şahin', 'Özkan'][i % 6],
      email: `user${i}@example.com`,
      company: ['Tech Corp', 'Digital Solutions', 'Startup Hub', 'Innovation Labs'][i % 4],
      title: ['CEO', 'CTO', 'Marketing Director', 'Sales Manager', 'Product Manager'][i % 5],
      city: filters.city || ['İstanbul', 'Ankara', 'İzmir'][i % 3],
      sector: filters.sector || ['Technology', 'Finance', 'Healthcare'][i % 3],
      companySize: filters.companySize || ['1-10', '11-50', '51-200'][i % 3],
      linkedinUrl: `https://linkedin.com/in/user${i}`,
    }));

    const orgId = await getCurrentUserOrganization();
    if (!orgId) return mockLeads;

    await supabase.from('leads').delete().eq('organization_id', orgId);

    const insertData = mockLeads.map(lead => ({
      organization_id: orgId,
      first_name: lead.firstName,
      last_name: lead.lastName,
      email: lead.email,
      company: lead.company,
      title: lead.title,
      city: lead.city,
      sector: lead.sector,
      company_size: lead.companySize,
      linkedin_url: lead.linkedinUrl,
    }));

    await supabase.from('leads').insert(insertData);

    return await this.getSearchResults();
  },

  async clearResults(): Promise<void> {
    const orgId = await getCurrentUserOrganization();
    if (!orgId) return;

    await supabase
      .from('leads')
      .delete()
      .eq('organization_id', orgId);
  },

  async removeFromResults(leadId: string): Promise<void> {
    await supabase
      .from('leads')
      .delete()
      .eq('id', leadId);
  },
};
