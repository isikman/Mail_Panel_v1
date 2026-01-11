'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { PageHeader } from '@/components/shared/page-header';
import { DataTable, Column } from '@/components/shared/data-table';
import { EmptyState } from '@/components/shared/empty-state';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { leadService, contactService } from '@/lib/data-service';
import { Lead } from '@/lib/types';
import { toast } from 'sonner';
import { ArrowLeft, Save, Trash2, Search } from 'lucide-react';

export default function LeadResultsPage() {
  const router = useRouter();
  const [leads, setLeads] = useState<Lead[]>([]);
  const [selectedLeads, setSelectedLeads] = useState<Lead[]>([]);

  useEffect(() => {
    const loadResults = async () => {
      const results = await leadService.getSearchResults();
      if (results.length === 0) {
        router.push('/kisi-bul');
      }
      setLeads(results);
    };
    loadResults();
  }, [router]);

  const handleSaveToContacts = async () => {
    if (selectedLeads.length === 0) {
      toast.error('Lütfen en az bir kişi seçin');
      return;
    }

    const contactsToCreate = selectedLeads.map((lead) => ({
      firstName: lead.firstName,
      lastName: lead.lastName,
      email: lead.email,
      company: lead.company,
      title: lead.title,
      linkedinUrl: lead.linkedinUrl,
      tags: [],
      notes: `${lead.sector} - ${lead.city}`,
    }));

    await contactService.bulkCreate(contactsToCreate);

    for (const lead of selectedLeads) {
      await leadService.removeFromResults(lead.id);
    }

    const updatedResults = await leadService.getSearchResults();
    setLeads(updatedResults);
    setSelectedLeads([]);
    toast.success(`${contactsToCreate.length} kişi müşterilerinize eklendi`);
  };

  const handleDeleteFromResults = async (leadId: string) => {
    await leadService.removeFromResults(leadId);
    const updatedResults = await leadService.getSearchResults();
    setLeads(updatedResults);
    setSelectedLeads(selectedLeads.filter((l) => l.id !== leadId));
    toast.success('Sonuçtan kaldırıldı');
  };

  const handleClearResults = async () => {
    await leadService.clearResults();
    router.push('/kisi-bul');
  };

  const columns: Column<Lead>[] = [
    {
      header: 'Ad Soyad',
      accessor: (lead) => `${lead.firstName} ${lead.lastName}`,
    },
    {
      header: 'E-posta',
      accessor: 'email',
    },
    {
      header: 'Şirket',
      accessor: 'company',
    },
    {
      header: 'Pozisyon',
      accessor: 'title',
    },
    {
      header: 'Şehir',
      accessor: 'city',
      cell: (value) => <Badge variant="secondary">{value}</Badge>,
    },
    {
      header: 'Sektör',
      accessor: 'sector',
      cell: (value) => <Badge variant="outline">{value}</Badge>,
    },
  ];

  if (leads.length === 0) {
    return (
      <DashboardLayout>
        <div className="p-8">
          <EmptyState
            icon={Search}
            title="Sonuç bulunamadı"
            description="Yeni bir arama yapın"
            action={{
              label: 'Yeni Arama',
              onClick: () => router.push('/kisi-bul'),
            }}
          />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="p-8">
        <div className="mb-6 flex items-center gap-4">
          <Button variant="ghost" onClick={() => router.push('/kisi-bul')}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Geri
          </Button>
          <div className="flex-1">
            <PageHeader
              title="Arama Sonuçları"
              description={`${leads.length} kişi bulundu`}
            />
          </div>
        </div>

        <div className="mb-4 flex items-center justify-between rounded-lg border bg-white p-4">
          <div className="flex items-center gap-3">
            <p className="text-sm text-slate-600">
              {selectedLeads.length > 0 ? (
                <span className="font-medium text-slate-900">
                  {selectedLeads.length} kişi seçildi
                </span>
              ) : (
                'Müşterilerinize eklemek için kişileri seçin'
              )}
            </p>
          </div>
          <div className="flex gap-3">
            <Button
              variant="outline"
              onClick={handleClearResults}
            >
              Sonuçları Temizle
            </Button>
            <Button
              onClick={handleSaveToContacts}
              disabled={selectedLeads.length === 0}
            >
              <Save className="mr-2 h-4 w-4" />
              Müşterilere Ekle ({selectedLeads.length})
            </Button>
          </div>
        </div>

        <DataTable
          data={leads}
          columns={columns}
          selectable
          onSelectionChange={setSelectedLeads}
          actions={(lead) => (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => handleDeleteFromResults(lead.id)}
            >
              <Trash2 className="h-4 w-4 text-red-600" />
            </Button>
          )}
        />
      </div>
    </DashboardLayout>
  );
}
