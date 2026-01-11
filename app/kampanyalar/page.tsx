'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { PageHeader } from '@/components/shared/page-header';
import { DataTable, Column } from '@/components/shared/data-table';
import { EmptyState } from '@/components/shared/empty-state';
import { ConfirmDialog } from '@/components/shared/confirm-dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { campaignService } from '@/lib/data-service';
import { Campaign } from '@/lib/types';
import { toast } from 'sonner';
import {
  Plus,
  Megaphone,
  Play,
  Pause,
  Pencil,
  Trash2,
  Calendar,
} from 'lucide-react';

export default function CampaignsPage() {
  const router = useRouter();
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedCampaign, setSelectedCampaign] = useState<Campaign | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    subject: '',
    recurrence: 'one-off' as 'one-off' | 'weekly' | 'monthly',
    contentType: 'text' as 'text' | 'html' | 'image',
    content: '',
    scheduledAt: '',
  });

  useEffect(() => {
    loadCampaigns();
  }, []);

  const loadCampaigns = async () => {
    const allCampaigns = await campaignService.getAll();
    setCampaigns(allCampaigns);
  };

  const handleCreate = async () => {
    if (!formData.name || !formData.subject || !formData.content) {
      toast.error('Lütfen zorunlu alanları doldurun');
      return;
    }

    await campaignService.create({
      name: formData.name,
      subject: formData.subject,
      status: 'draft',
      recurrence: formData.recurrence,
      contentType: formData.contentType,
      content: formData.content,
      attachments: [],
      scheduledAt: formData.scheduledAt || undefined,
    });

    await loadCampaigns();
    setIsCreateDialogOpen(false);
    resetForm();
    toast.success('Kampanya oluşturuldu');
  };

  const handleToggleStatus = async (campaign: Campaign) => {
    const newStatus = campaign.status === 'active' ? 'paused' : 'active';
    await campaignService.update(campaign.id, { status: newStatus });
    await loadCampaigns();
    toast.success(
      newStatus === 'active' ? 'Kampanya aktif edildi' : 'Kampanya duraklatıldı'
    );
  };

  const handleDelete = async () => {
    if (!selectedCampaign) return;

    await campaignService.delete(selectedCampaign.id);
    await loadCampaigns();
    setIsDeleteDialogOpen(false);
    setSelectedCampaign(null);
    toast.success('Kampanya silindi');
  };

  const openDeleteDialog = (campaign: Campaign) => {
    setSelectedCampaign(campaign);
    setIsDeleteDialogOpen(true);
  };

  const resetForm = () => {
    setFormData({
      name: '',
      subject: '',
      recurrence: 'one-off',
      contentType: 'text',
      content: '',
      scheduledAt: '',
    });
  };

  const getStatusBadge = (status: Campaign['status']) => {
    const variants = {
      draft: { variant: 'secondary' as const, label: 'Taslak' },
      active: { variant: 'default' as const, label: 'Aktif' },
      paused: { variant: 'outline' as const, label: 'Duraklatıldı' },
      completed: { variant: 'secondary' as const, label: 'Tamamlandı' },
    };
    const config = variants[status];
    return <Badge variant={config.variant}>{config.label}</Badge>;
  };

  const columns: Column<Campaign>[] = [
    {
      header: 'Kampanya Adı',
      accessor: 'name',
    },
    {
      header: 'Konu',
      accessor: 'subject',
    },
    {
      header: 'Tekrar',
      accessor: 'recurrence',
      cell: (value) => {
        const labels = {
          'one-off': 'Tek seferlik',
          weekly: 'Haftalık',
          monthly: 'Aylık',
        };
        return labels[value as keyof typeof labels];
      },
    },
    {
      header: 'Durum',
      accessor: 'status',
      cell: (value) => getStatusBadge(value as Campaign['status']),
    },
    {
      header: 'Oluşturulma',
      accessor: 'createdAt',
      cell: (value) => new Date(value).toLocaleDateString('tr-TR'),
    },
  ];

  return (
    <DashboardLayout>
      <div className="p-8">
        <PageHeader
          title="Kampanyalar"
          description="E-posta kampanyalarınızı oluşturun ve yönetin"
          action={{
            label: 'Yeni Kampanya',
            onClick: () => setIsCreateDialogOpen(true),
            icon: <Plus className="mr-2 h-4 w-4" />,
          }}
        />

        <div className="mt-6">
          {campaigns.length === 0 ? (
            <EmptyState
              icon={Megaphone}
              title="Henüz kampanya yok"
              description="İlk e-posta kampanyanızı oluşturarak başlayın"
              action={{
                label: 'Yeni Kampanya Oluştur',
                onClick: () => setIsCreateDialogOpen(true),
              }}
            />
          ) : (
            <DataTable
              data={campaigns}
              columns={columns}
              actions={(campaign) => (
                <div className="flex gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleToggleStatus(campaign)}
                    disabled={campaign.status === 'completed'}
                  >
                    {campaign.status === 'active' ? (
                      <Pause className="h-4 w-4" />
                    ) : (
                      <Play className="h-4 w-4" />
                    )}
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => openDeleteDialog(campaign)}
                  >
                    <Trash2 className="h-4 w-4 text-red-600" />
                  </Button>
                </div>
              )}
            />
          )}
        </div>

        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Yeni Kampanya Oluştur</DialogTitle>
              <DialogDescription>
                E-posta kampanyanızı yapılandırın
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="name">Kampanya Adı *</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="Q4 Product Launch"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="recurrence">Tekrar</Label>
                  <Select
                    value={formData.recurrence}
                    onValueChange={(value) =>
                      setFormData({
                        ...formData,
                        recurrence: value as 'one-off' | 'weekly' | 'monthly',
                      })
                    }
                  >
                    <SelectTrigger id="recurrence">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="one-off">Tek seferlik</SelectItem>
                      <SelectItem value="weekly">Haftalık</SelectItem>
                      <SelectItem value="monthly">Aylık</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="subject">E-posta Konusu *</Label>
                <Input
                  id="subject"
                  value={formData.subject}
                  onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                  placeholder="Introducing Our New Platform"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="scheduledAt">Zamanlanmış Tarih (Opsiyonel)</Label>
                <Input
                  id="scheduledAt"
                  type="datetime-local"
                  value={formData.scheduledAt}
                  onChange={(e) => setFormData({ ...formData, scheduledAt: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <Label>İçerik *</Label>
                <Tabs
                  value={formData.contentType}
                  onValueChange={(value) =>
                    setFormData({
                      ...formData,
                      contentType: value as 'text' | 'html' | 'image',
                    })
                  }
                >
                  <TabsList className="grid w-full grid-cols-3">
                    <TabsTrigger value="text">Metin</TabsTrigger>
                    <TabsTrigger value="html">HTML</TabsTrigger>
                    <TabsTrigger value="image">Görsel</TabsTrigger>
                  </TabsList>
                  <TabsContent value="text" className="mt-4">
                    <Textarea
                      placeholder="E-posta içeriğinizi yazın..."
                      value={formData.content}
                      onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                      rows={8}
                    />
                  </TabsContent>
                  <TabsContent value="html" className="mt-4">
                    <Textarea
                      placeholder="<html>...</html>"
                      value={formData.content}
                      onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                      rows={8}
                      className="font-mono text-sm"
                    />
                  </TabsContent>
                  <TabsContent value="image" className="mt-4">
                    <div className="rounded-lg border border-dashed p-8 text-center">
                      <p className="text-sm text-slate-500">
                        Görsel yükleme özelliği yakında eklenecek
                      </p>
                    </div>
                  </TabsContent>
                </Tabs>
              </div>
            </div>
            <div className="flex justify-end gap-3">
              <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                İptal
              </Button>
              <Button onClick={handleCreate}>Oluştur</Button>
            </div>
          </DialogContent>
        </Dialog>

        <ConfirmDialog
          open={isDeleteDialogOpen}
          onOpenChange={setIsDeleteDialogOpen}
          title="Kampanyayı Sil"
          description="Bu kampanyayı silmek istediğinizden emin misiniz? Bu işlem geri alınamaz."
          onConfirm={handleDelete}
          confirmLabel="Sil"
          variant="destructive"
        />
      </div>
    </DashboardLayout>
  );
}
