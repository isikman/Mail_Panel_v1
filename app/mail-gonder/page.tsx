'use client';

import { useEffect, useState } from 'react';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { PageHeader } from '@/components/shared/page-header';
import { StatCard } from '@/components/shared/stat-card';
import { DataTable, Column } from '@/components/shared/data-table';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import {
  contactService,
  campaignService,
  emailHistoryService,
  webhookService,
  organizationService,
} from '@/lib/data-service';
import { EmailHistory, Contact, Campaign } from '@/lib/types';
import { toast } from 'sonner';
import { Send, Mail, CheckCircle, XCircle, Clock, Loader2 } from 'lucide-react';

export default function MailSendPage() {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [history, setHistory] = useState<EmailHistory[]>([]);
  const [isSending, setIsSending] = useState(false);
  const [selectedContacts, setSelectedContacts] = useState<Contact[]>([]);

  const [formData, setFormData] = useState({
    campaignId: '',
    subject: '',
    content: '',
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const [contactsData, campaignsData, historyData] = await Promise.all([
      contactService.getAll(),
      campaignService.getAll(),
      emailHistoryService.getAll(),
    ]);
    setContacts(contactsData);
    setCampaigns(campaignsData);
    setHistory(historyData);
  };

  const handleSend = async () => {
    if (!formData.subject || !formData.content) {
      toast.error('Lütfen konu ve içerik alanlarını doldurun');
      return;
    }

    if (selectedContacts.length === 0) {
      toast.error('Lütfen en az bir kişi seçin');
      return;
    }

    const webhookConfig = await webhookService.getConfig();
    const recipientCount = selectedContacts.length;

    await organizationService.decreaseCredits(0, recipientCount);

    setIsSending(true);

    try {
      const payload = {
        campaignId: formData.campaignId || null,
        campaignName: formData.campaignId
          ? campaigns.find((c) => c.id === formData.campaignId)?.name
          : 'Manuel Gönderim',
        subject: formData.subject,
        recipients: selectedContacts.map((c) => ({
          email: c.email,
          firstName: c.firstName,
          lastName: c.lastName,
        })),
        content: {
          type: 'text',
          body: formData.content,
        },
        attachments: [],
        timestamp: new Date().toISOString(),
      };

      if (webhookConfig?.webhookUrl && webhookConfig.isActive) {
        const response = await fetch(webhookConfig.webhookUrl, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...(webhookConfig.webhookSecret && {
              'X-Webhook-Secret': webhookConfig.webhookSecret,
            }),
          },
          body: JSON.stringify(payload),
        });

        if (!response.ok) {
          throw new Error(`Webhook error: ${response.status}`);
        }

        await emailHistoryService.create({
          campaignId: formData.campaignId || undefined,
          recipientCount,
          status: 'sent',
          webhookUrl: webhookConfig.webhookUrl,
        });

        toast.success(`${recipientCount} kişiye e-posta gönderildi!`);
      } else {
        await emailHistoryService.create({
          campaignId: formData.campaignId || undefined,
          recipientCount,
          status: 'sent',
          webhookUrl: 'simulated',
        });

        toast.success(
          `${recipientCount} kişiye e-posta gönderildi! (Webhook yapılandırılmamış, simüle edildi)`
        );
      }

      await loadData();
      setFormData({ campaignId: '', subject: '', content: '' });
      setSelectedContacts([]);
    } catch (error) {
      await emailHistoryService.create({
        campaignId: formData.campaignId || undefined,
        recipientCount,
        status: 'failed',
        webhookUrl: webhookConfig?.webhookUrl || 'unknown',
        errorMessage: (error as Error).message,
      });

      toast.error(`Gönderim başarısız: ${(error as Error).message}`);
      await loadData();
    } finally {
      setIsSending(false);
    }
  };

  const handleCampaignSelect = (campaignId: string) => {
    const campaign = campaigns.find((c) => c.id === campaignId);
    if (campaign) {
      setFormData({
        campaignId: campaign.id,
        subject: campaign.subject,
        content: campaign.content,
      });
    }
  };

  const historyColumns: Column<EmailHistory>[] = [
    {
      header: 'Kampanya',
      accessor: (history) => {
        if (!history.campaignId) return 'Manuel Gönderim';
        const campaign = campaigns.find((c) => c.id === history.campaignId);
        return campaign?.name || 'Silinmiş Kampanya';
      },
    },
    {
      header: 'Alıcı Sayısı',
      accessor: 'recipientCount',
    },
    {
      header: 'Durum',
      accessor: 'status',
      cell: (value) => {
        const config = {
          sent: { icon: CheckCircle, color: 'text-green-600', label: 'Gönderildi' },
          failed: { icon: XCircle, color: 'text-red-600', label: 'Başarısız' },
          pending: { icon: Clock, color: 'text-yellow-600', label: 'Bekliyor' },
        };
        const { icon: Icon, color, label } = config[value as keyof typeof config];
        return (
          <div className="flex items-center gap-2">
            <Icon className={`h-4 w-4 ${color}`} />
            <span>{label}</span>
          </div>
        );
      },
    },
    {
      header: 'Tarih',
      accessor: 'sentAt',
      cell: (value) => new Date(value).toLocaleString('tr-TR'),
    },
  ];

  const sentCount = history.filter((h) => h.status === 'sent').length;
  const failedCount = history.filter((h) => h.status === 'failed').length;
  const totalRecipients = history.reduce((sum, h) => sum + h.recipientCount, 0);

  return (
    <DashboardLayout>
      <div className="p-8">
        <PageHeader
          title="Mail Gönder"
          description="Seçili kişilere e-posta gönderin"
        />

        <div className="mt-6 grid gap-6 md:grid-cols-3">
          <StatCard
            title="Toplam Gönderim"
            value={history.length}
            icon={Send}
            description={`${totalRecipients} alıcı`}
          />
          <StatCard
            title="Başarılı"
            value={sentCount}
            icon={CheckCircle}
            description="Gönderildi"
          />
          <StatCard
            title="Başarısız"
            value={failedCount}
            icon={XCircle}
            description="Hata oluştu"
          />
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>E-posta Oluştur</CardTitle>
                <CardDescription>
                  Yeni bir e-posta oluşturun veya mevcut kampanyadan seçin
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="campaign">Kampanya (Opsiyonel)</Label>
                  <Select value={formData.campaignId} onValueChange={handleCampaignSelect}>
                    <SelectTrigger id="campaign">
                      <SelectValue placeholder="Kampanya seçin veya manuel oluşturun" />
                    </SelectTrigger>
                    <SelectContent>
                      {campaigns.map((campaign) => (
                        <SelectItem key={campaign.id} value={campaign.id}>
                          {campaign.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="subject">Konu *</Label>
                  <Input
                    id="subject"
                    value={formData.subject}
                    onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                    placeholder="E-posta konusu"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="content">İçerik *</Label>
                  <Textarea
                    id="content"
                    value={formData.content}
                    onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                    placeholder="E-posta içeriği..."
                    rows={10}
                  />
                </div>

                <Button
                  onClick={handleSend}
                  disabled={isSending || selectedContacts.length === 0}
                  className="w-full"
                  size="lg"
                >
                  {isSending ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Gönderiliyor...
                    </>
                  ) : (
                    <>
                      <Send className="mr-2 h-4 w-4" />
                      {selectedContacts.length > 0
                        ? `${selectedContacts.length} Kişiye Gönder`
                        : 'Kişi Seçin'}
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>
          </div>

          <div>
            <Card>
              <CardHeader>
                <CardTitle>Alıcılar</CardTitle>
                <CardDescription>
                  {selectedContacts.length > 0
                    ? `${selectedContacts.length} kişi seçildi`
                    : 'Kişi seçin'}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 max-h-96 overflow-y-auto">
                  {contacts.map((contact) => {
                    const isSelected = selectedContacts.some((c) => c.id === contact.id);
                    return (
                      <div
                        key={contact.id}
                        onClick={() => {
                          if (isSelected) {
                            setSelectedContacts(selectedContacts.filter((c) => c.id !== contact.id));
                          } else {
                            setSelectedContacts([...selectedContacts, contact]);
                          }
                        }}
                        className={`cursor-pointer rounded-lg border p-3 transition-colors ${
                          isSelected ? 'border-blue-600 bg-blue-50' : 'hover:bg-slate-50'
                        }`}
                      >
                        <p className="font-medium text-slate-900">
                          {contact.firstName} {contact.lastName}
                        </p>
                        <p className="text-sm text-slate-500">{contact.email}</p>
                      </div>
                    );
                  })}
                </div>
                {selectedContacts.length > 0 && (
                  <Button
                    variant="outline"
                    onClick={() => setSelectedContacts([])}
                    className="mt-4 w-full"
                  >
                    Seçimi Temizle
                  </Button>
                )}
              </CardContent>
            </Card>
          </div>
        </div>

        <div className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Gönderim Geçmişi</CardTitle>
              <CardDescription>
                Tüm e-posta gönderimlerinizi görüntüleyin
              </CardDescription>
            </CardHeader>
            <CardContent>
              <DataTable data={history} columns={historyColumns} />
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}
