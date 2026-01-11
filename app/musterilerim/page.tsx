'use client';

import { useEffect, useState } from 'react';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { PageHeader } from '@/components/shared/page-header';
import { DataTable, Column } from '@/components/shared/data-table';
import { EmptyState } from '@/components/shared/empty-state';
import { ConfirmDialog } from '@/components/shared/confirm-dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { contactService } from '@/lib/data-service';
import { Contact } from '@/lib/types';
import { toast } from 'sonner';
import { Plus, Search, Upload, Download, Pencil, Trash2, Users } from 'lucide-react';

export default function ContactsPage() {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedContact, setSelectedContact] = useState<Contact | null>(null);
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    company: '',
    title: '',
    phone: '',
    linkedinUrl: '',
    tags: [] as string[],
    notes: '',
  });

  useEffect(() => {
    loadContacts();
  }, []);

  const loadContacts = async () => {
    const allContacts = await contactService.getAll();
    setContacts(allContacts);
  };

  const handleSearch = async () => {
    if (searchQuery.trim()) {
      const results = await contactService.search(searchQuery);
      setContacts(results);
    } else {
      loadContacts();
    }
  };

  const handleCreate = async () => {
    if (!formData.firstName || !formData.lastName || !formData.email) {
      toast.error('Lütfen zorunlu alanları doldurun');
      return;
    }

    await contactService.create(formData);
    loadContacts();
    setIsCreateDialogOpen(false);
    resetForm();
    toast.success('Kişi oluşturuldu');
  };

  const handleEdit = async () => {
    if (!selectedContact) return;

    if (!formData.firstName || !formData.lastName || !formData.email) {
      toast.error('Lütfen zorunlu alanları doldurun');
      return;
    }

    await contactService.update(selectedContact.id, formData);
    loadContacts();
    setIsEditDialogOpen(false);
    setSelectedContact(null);
    resetForm();
    toast.success('Kişi güncellendi');
  };

  const handleDelete = async () => {
    if (!selectedContact) return;

    await contactService.delete(selectedContact.id);
    loadContacts();
    setIsDeleteDialogOpen(false);
    setSelectedContact(null);
    toast.success('Kişi silindi');
  };

  const openEditDialog = (contact: Contact) => {
    setSelectedContact(contact);
    setFormData({
      firstName: contact.firstName,
      lastName: contact.lastName,
      email: contact.email,
      company: contact.company || '',
      title: contact.title || '',
      phone: contact.phone || '',
      linkedinUrl: contact.linkedinUrl || '',
      tags: contact.tags,
      notes: contact.notes || '',
    });
    setIsEditDialogOpen(true);
  };

  const openDeleteDialog = (contact: Contact) => {
    setSelectedContact(contact);
    setIsDeleteDialogOpen(true);
  };

  const resetForm = () => {
    setFormData({
      firstName: '',
      lastName: '',
      email: '',
      company: '',
      title: '',
      phone: '',
      linkedinUrl: '',
      tags: [],
      notes: '',
    });
  };

  const exportToCSV = () => {
    const headers = ['Ad', 'Soyad', 'E-posta', 'Şirket', 'Pozisyon', 'Telefon'];
    const rows = contacts.map(c => [
      c.firstName,
      c.lastName,
      c.email,
      c.company || '',
      c.title || '',
      c.phone || '',
    ]);

    const csv = [headers, ...rows].map(row => row.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `contacts-${Date.now()}.csv`;
    link.click();
    toast.success('CSV dışa aktarıldı');
  };

  const columns: Column<Contact>[] = [
    {
      header: 'Ad Soyad',
      accessor: (contact) => `${contact.firstName} ${contact.lastName}`,
    },
    {
      header: 'E-posta',
      accessor: 'email',
    },
    {
      header: 'Şirket',
      accessor: 'company',
      cell: (value) => value || '-',
    },
    {
      header: 'Pozisyon',
      accessor: 'title',
      cell: (value) => value || '-',
    },
    {
      header: 'Etiketler',
      accessor: 'tags',
      cell: (tags: string[]) => (
        <div className="flex gap-1">
          {tags.slice(0, 2).map((tag, i) => (
            <Badge key={i} variant="secondary" className="text-xs">
              {tag}
            </Badge>
          ))}
          {tags.length > 2 && (
            <Badge variant="secondary" className="text-xs">
              +{tags.length - 2}
            </Badge>
          )}
        </div>
      ),
    },
  ];

  return (
    <DashboardLayout>
      <div className="p-8">
        <PageHeader
          title="Müşterilerim"
          description="Kişilerinizi yönetin ve takip edin"
          action={{
            label: 'Yeni Kişi',
            onClick: () => setIsCreateDialogOpen(true),
            icon: <Plus className="mr-2 h-4 w-4" />,
          }}
        />

        <div className="mt-6 flex items-center gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <Input
              placeholder="Kişi ara..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
              className="pl-10"
            />
          </div>
          <Button onClick={handleSearch} variant="secondary">
            Ara
          </Button>
          <Button variant="outline" onClick={exportToCSV} disabled={contacts.length === 0}>
            <Download className="mr-2 h-4 w-4" />
            CSV İndir
          </Button>
          <Button variant="outline">
            <Upload className="mr-2 h-4 w-4" />
            İçe Aktar
          </Button>
        </div>

        <div className="mt-6">
          {contacts.length === 0 ? (
            <EmptyState
              icon={Users}
              title="Henüz kişi yok"
              description="İlk kişinizi oluşturarak başlayın veya toplu içe aktarma yapın"
              action={{
                label: 'Yeni Kişi Ekle',
                onClick: () => setIsCreateDialogOpen(true),
              }}
            />
          ) : (
            <DataTable
              data={contacts}
              columns={columns}
              actions={(contact) => (
                <div className="flex gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => openEditDialog(contact)}
                  >
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => openDeleteDialog(contact)}
                  >
                    <Trash2 className="h-4 w-4 text-red-600" />
                  </Button>
                </div>
              )}
            />
          )}
        </div>

        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Yeni Kişi Ekle</DialogTitle>
              <DialogDescription>
                Yeni bir kişi oluşturmak için bilgileri girin
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="firstName">Ad *</Label>
                  <Input
                    id="firstName"
                    value={formData.firstName}
                    onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="lastName">Soyad *</Label>
                  <Input
                    id="lastName"
                    value={formData.lastName}
                    onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">E-posta *</Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="company">Şirket</Label>
                  <Input
                    id="company"
                    value={formData.company}
                    onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="title">Pozisyon</Label>
                  <Input
                    id="title"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="phone">Telefon</Label>
                  <Input
                    id="phone"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="linkedinUrl">LinkedIn URL</Label>
                  <Input
                    id="linkedinUrl"
                    value={formData.linkedinUrl}
                    onChange={(e) => setFormData({ ...formData, linkedinUrl: e.target.value })}
                  />
                </div>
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

        <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Kişiyi Düzenle</DialogTitle>
              <DialogDescription>
                Kişi bilgilerini güncelleyin
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="edit-firstName">Ad *</Label>
                  <Input
                    id="edit-firstName"
                    value={formData.firstName}
                    onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-lastName">Soyad *</Label>
                  <Input
                    id="edit-lastName"
                    value={formData.lastName}
                    onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-email">E-posta *</Label>
                <Input
                  id="edit-email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="edit-company">Şirket</Label>
                  <Input
                    id="edit-company"
                    value={formData.company}
                    onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-title">Pozisyon</Label>
                  <Input
                    id="edit-title"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  />
                </div>
              </div>
            </div>
            <div className="flex justify-end gap-3">
              <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>
                İptal
              </Button>
              <Button onClick={handleEdit}>Güncelle</Button>
            </div>
          </DialogContent>
        </Dialog>

        <ConfirmDialog
          open={isDeleteDialogOpen}
          onOpenChange={setIsDeleteDialogOpen}
          title="Kişiyi Sil"
          description="Bu kişiyi silmek istediğinizden emin misiniz? Bu işlem geri alınamaz."
          onConfirm={handleDelete}
          confirmLabel="Sil"
          variant="destructive"
        />
      </div>
    </DashboardLayout>
  );
}
