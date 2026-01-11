'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { CreditCard, Receipt, Download } from 'lucide-react';

const mockInvoices = [
  {
    id: 'inv-001',
    date: '2024-12-01',
    amount: 999,
    status: 'paid',
    plan: 'Professional',
  },
  {
    id: 'inv-002',
    date: '2024-11-01',
    amount: 999,
    status: 'paid',
    plan: 'Professional',
  },
  {
    id: 'inv-003',
    date: '2024-10-01',
    amount: 999,
    status: 'paid',
    plan: 'Professional',
  },
];

export default function PaymentsPage() {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <CreditCard className="h-5 w-5 text-blue-600" />
            <CardTitle>Ödeme Yöntemi</CardTitle>
          </div>
          <CardDescription>
            Varsayılan ödeme yönteminizi yönetin
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between rounded-lg border p-4">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-slate-100">
                <CreditCard className="h-6 w-6 text-slate-600" />
              </div>
              <div>
                <p className="font-medium text-slate-900">•••• •••• •••• 4242</p>
                <p className="text-sm text-slate-500">Son kullanma: 12/25</p>
              </div>
              <Badge>Varsayılan</Badge>
            </div>
            <Button variant="outline">Düzenle</Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Receipt className="h-5 w-5 text-blue-600" />
              <CardTitle>Fatura Geçmişi</CardTitle>
            </div>
            <Button variant="outline" size="sm">
              <Download className="mr-2 h-4 w-4" />
              Tümünü İndir
            </Button>
          </div>
          <CardDescription>
            Geçmiş ödemelerinizi görüntüleyin ve faturalarınızı indirin
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {mockInvoices.map((invoice) => (
              <div
                key={invoice.id}
                className="flex items-center justify-between rounded-lg border p-4"
              >
                <div className="flex items-center gap-4">
                  <div>
                    <p className="font-medium text-slate-900">
                      {new Date(invoice.date).toLocaleDateString('tr-TR', {
                        year: 'numeric',
                        month: 'long',
                      })}
                    </p>
                    <p className="text-sm text-slate-500">{invoice.plan} Plan</p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <p className="font-semibold text-slate-900">₺{invoice.amount}</p>
                    <Badge
                      variant={invoice.status === 'paid' ? 'default' : 'secondary'}
                      className="mt-1"
                    >
                      {invoice.status === 'paid' ? 'Ödendi' : 'Bekliyor'}
                    </Badge>
                  </div>
                  <Button variant="ghost" size="sm">
                    <Download className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Fatura Bilgileri</CardTitle>
          <CardDescription>
            Faturalarınızda görünecek bilgileri yönetin
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3 text-sm">
            <div>
              <span className="text-slate-500">Şirket Adı:</span>
              <span className="ml-2 font-medium text-slate-900">Acme Corp</span>
            </div>
            <div>
              <span className="text-slate-500">Vergi Numarası:</span>
              <span className="ml-2 font-medium text-slate-900">1234567890</span>
            </div>
            <div>
              <span className="text-slate-500">Adres:</span>
              <span className="ml-2 font-medium text-slate-900">
                Örnek Mahallesi, Test Sokak No:1, İstanbul
              </span>
            </div>
          </div>
          <Button variant="outline" className="mt-4">
            Düzenle
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
