'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { organizationService, authService } from '@/lib/data-service';
import { Organization, User } from '@/lib/types';
import { toast } from 'sonner';
import { CreditCard, Building, Users as UsersIcon } from 'lucide-react';

export default function MembershipPage() {
  const [org, setOrg] = useState<Organization | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [orgName, setOrgName] = useState('');
  const [orgDomain, setOrgDomain] = useState('');

  useEffect(() => {
    const loadData = async () => {
      const organization = await organizationService.getCurrentOrganization();
      const currentUser = await authService.getCurrentUser();
      setOrg(organization);
      setUser(currentUser);
      if (organization) {
        setOrgName(organization.name);
        setOrgDomain(organization.domain);
      }
    };
    loadData();
  }, []);

  const handleSaveOrg = async () => {
    if (!orgName || !orgDomain) {
      toast.error('Lütfen tüm alanları doldurun');
      return;
    }

    await organizationService.updateOrganization({ name: orgName, domain: orgDomain });
    setOrg(await organizationService.getCurrentOrganization());
    toast.success('Organizasyon bilgileri güncellendi');
  };

  if (!org || !user) return null;

  const planDetails = {
    free: { name: 'Free', price: '₺0', features: ['100 LinkedIn kredi/ay', '500 Mail kredi/ay'] },
    starter: { name: 'Starter', price: '₺299', features: ['1,000 LinkedIn kredi/ay', '5,000 Mail kredi/ay'] },
    professional: { name: 'Professional', price: '₺999', features: ['5,000 LinkedIn kredi/ay', '25,000 Mail kredi/ay'] },
    enterprise: { name: 'Enterprise', price: 'Özel Fiyat', features: ['Sınırsız LinkedIn kredi', 'Sınırsız Mail kredi'] },
  };

  const currentPlan = planDetails[org.plan];

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Mevcut Plan</CardTitle>
          <CardDescription>
            Planınızı ve kullanım limitlerini görüntüleyin
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-3">
                <h3 className="text-2xl font-bold text-slate-900">{currentPlan.name}</h3>
                <Badge variant="outline" className="capitalize">
                  Aktif
                </Badge>
              </div>
              <p className="mt-1 text-lg text-slate-600">{currentPlan.price}/ay</p>
              <ul className="mt-4 space-y-2">
                {currentPlan.features.map((feature, index) => (
                  <li key={index} className="flex items-center gap-2 text-sm text-slate-600">
                    <div className="h-1.5 w-1.5 rounded-full bg-blue-600" />
                    {feature}
                  </li>
                ))}
              </ul>
            </div>
            <Button>Planı Yükselt</Button>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <CreditCard className="h-5 w-5 text-blue-600" />
              <CardTitle>Kredi Kullanımı</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-600">LinkedIn Kredi</span>
                <span className="font-semibold text-slate-900">
                  {org.linkedinCredits.toLocaleString()}
                </span>
              </div>
              <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-200">
                <div
                  className="h-full bg-blue-600"
                  style={{ width: `${Math.min((org.linkedinCredits / 5000) * 100, 100)}%` }}
                />
              </div>
            </div>
            <div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-600">Mail Kredi</span>
                <span className="font-semibold text-slate-900">
                  {org.mailCredits.toLocaleString()}
                </span>
              </div>
              <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-200">
                <div
                  className="h-full bg-green-600"
                  style={{ width: `${Math.min((org.mailCredits / 10000) * 100, 100)}%` }}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <UsersIcon className="h-5 w-5 text-blue-600" />
              <CardTitle>Kullanıcı Bilgileri</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <Label className="text-xs text-slate-500">İsim</Label>
              <p className="text-sm font-medium text-slate-900">{user.name}</p>
            </div>
            <div>
              <Label className="text-xs text-slate-500">E-posta</Label>
              <p className="text-sm font-medium text-slate-900">{user.email}</p>
            </div>
            <div>
              <Label className="text-xs text-slate-500">Rol</Label>
              <p className="text-sm font-medium capitalize text-slate-900">{user.role}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Building className="h-5 w-5 text-blue-600" />
            <CardTitle>Organizasyon Bilgileri</CardTitle>
          </div>
          <CardDescription>
            Organizasyonunuzun genel bilgilerini yönetin
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="orgName">Organizasyon Adı</Label>
              <Input
                id="orgName"
                value={orgName}
                onChange={(e) => setOrgName(e.target.value)}
                placeholder="Acme Corp"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="orgDomain">Domain</Label>
              <Input
                id="orgDomain"
                value={orgDomain}
                onChange={(e) => setOrgDomain(e.target.value)}
                placeholder="acme.com"
              />
            </div>
          </div>
          <Button onClick={handleSaveOrg}>Kaydet</Button>
        </CardContent>
      </Card>
    </div>
  );
}
